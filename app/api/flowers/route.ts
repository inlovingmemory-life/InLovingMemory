import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getStripe } from "@/lib/stripe/client"
import { rateLimit } from "@/lib/utils/rateLimit"

const MIN_AMOUNT = 50_00 // $50 in cents
const MAX_AMOUNT = 100_00 // $100 in cents

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`flowers:${ip}`, 5, 60_000 * 10)
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const body = await req.json()
  const { memorial_id, sender_name, sender_email, card_message, flower_preference, amount_cents } = body

  if (!memorial_id || !sender_name || !sender_email || !amount_cents) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const amount = parseInt(amount_cents, 10)
  if (isNaN(amount) || amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
    return NextResponse.json({ error: "Amount must be between $50 and $100" }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data: memorial } = await supabase
    .from("memorials")
    .select("id, deceased_name, slug")
    .eq("id", memorial_id)
    .eq("payment_status", "active")
    .maybeSingle()

  if (!memorial) {
    return NextResponse.json({ error: "Memorial not found" }, { status: 404 })
  }

  // Create pending flower order
  const { data: order } = await supabase
    .from("flower_orders")
    .insert({
      memorial_id,
      sender_name,
      sender_email,
      card_message: card_message || null,
      flower_type_preference: flower_preference || null,
      amount_paid: amount,
      status: "new",
    })
    .select()
    .single()

  const stripe = getStripe()
  const baseUrl = process.env.APP_BASE_URL || "https://inlovingmemory.life"

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: amount,
          product_data: {
            name: `Flowers for ${memorial.deceased_name}`,
            description: flower_preference || "Flower arrangement",
          },
        },
        quantity: 1,
      },
    ],
    customer_email: sender_email,
    success_url: `${baseUrl}/${memorial.slug}?flowers=success`,
    cancel_url: `${baseUrl}/${memorial.slug}`,
    metadata: {
      flower_order_id: order?.id || "",
      memorial_id,
    },
    payment_method_types: ["card"],
  })

  return NextResponse.json({ checkoutUrl: session.url })
}
