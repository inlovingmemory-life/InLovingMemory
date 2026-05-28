import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { generateSlug } from "@/lib/utils/slug"
import { getStripe, PLAN_PRICES, PLAN_LABELS } from "@/lib/stripe/client"
import { rateLimit } from "@/lib/utils/rateLimit"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`create:${ip}`, 5, 60_000 * 60) // 5 per hour
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const body = await req.json()

  // Required field validation
  const required = ["contact_name", "contact_email", "contact_phone", "deceased_name", "plan", "visibility"]
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 })
    }
  }

  const plan = body.plan as string
  const priceId = PLAN_PRICES[plan]
  if (!priceId) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 })
  }

  const supabase = createAdminClient()
  const stripe = getStripe()

  // Generate slug
  const slug = await generateSlug(body.deceased_name, body.visibility)

  // Create memorial in pending state
  const { data: memorial, error: insertError } = await supabase
    .from("memorials")
    .insert({
      slug,
      visibility: body.visibility,
      contact_name: body.contact_name,
      contact_email: body.contact_email,
      contact_phone: body.contact_phone,
      deceased_name: body.deceased_name,
      main_photo_url: body.main_photo_url || null,
      birth_date: body.birth_date || null,
      death_date: body.death_date || null,
      place_of_origin: body.place_of_origin || null,
      cause_of_death: body.cause_of_death || null,
      religion: body.religion || null,
      occupation: body.occupation || null,
      children: body.children || null,
      partner: body.partner || null,
      story_childhood: body.story_childhood || null,
      story_adult: body.story_adult || null,
      story_later: body.story_later || null,
      who_they_were: body.who_they_were || null,
      music_links: body.music_links || [],
      external_links: body.external_links || [],
      service_info: body.service_info || null,
      donation_links: body.donation_links || {},
      charity_info: body.charity_info || {},
      payment_status: "pending",
      plan,
    })
    .select()
    .single()

  if (insertError || !memorial) {
    console.error("[Memorial Insert Error]", insertError)
    return NextResponse.json({ error: "Failed to create memorial" }, { status: 500 })
  }

  // Insert media records
  if (body.media_items && Array.isArray(body.media_items)) {
    const mediaRows = body.media_items.map((m: { url: string; type: string; caption?: string; section: string }) => ({
      memorial_id: memorial.id,
      file_url: m.url,
      file_type: m.type,
      caption: m.caption || null,
      section: m.section,
      uploaded_by_type: "family",
    }))
    await supabase.from("media").insert(mediaRows)
  }

  const baseUrl = process.env.APP_BASE_URL || "http://localhost:3000"

  // Create Stripe Checkout session
  const isSubscription = plan === "monthly" || plan === "yearly"
  const sessionConfig: Parameters<typeof stripe.checkout.sessions.create>[0] = {
    mode: isSubscription ? "subscription" : "payment",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/payment/cancel`,
    customer_email: body.contact_email,
    metadata: {
      memorial_id: memorial.id,
      plan,
      slug,
    },
    payment_method_types: ["card"],
  }

  const session = await stripe.checkout.sessions.create(sessionConfig)

  // Store initial payment record
  await supabase.from("payments").insert({
    memorial_id: memorial.id,
    stripe_checkout_session_id: session.id,
    plan,
    amount: session.amount_total || 0,
    status: "pending",
    payment_count: 0,
  })

  return NextResponse.json({ checkoutUrl: session.url, memorialId: memorial.id, slug })
}
