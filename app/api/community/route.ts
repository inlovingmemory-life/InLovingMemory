import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { rateLimit } from "@/lib/utils/rateLimit"
import { sendEmail, BUSINESS_EMAIL } from "@/lib/email/resend"
import { reportedContentHtml, privateFamilyMessageHtml } from "@/lib/email/templates/adminNotification"

// GET — fetch community posts for a memorial
export async function GET(req: NextRequest) {
  const memorialId = req.nextUrl.searchParams.get("memorial_id")
  const type = req.nextUrl.searchParams.get("type") // optional filter

  if (!memorialId) {
    return NextResponse.json({ error: "Missing memorial_id" }, { status: 400 })
  }

  const supabase = createAdminClient()
  let query = supabase
    .from("community_posts")
    .select("*")
    .eq("memorial_id", memorialId)
    .eq("status", "active")
    .order("created_at", { ascending: false })

  if (type) query = query.eq("type", type)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })

  return NextResponse.json({ posts: data || [] })
}

// POST — create community post or private message
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`community:${ip}`, 10, 60_000 * 5)
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const body = await req.json()
  const { memorial_id, type, name, email, relation, content, media_urls, honeypot } = body

  // Honeypot
  if (honeypot) return NextResponse.json({ ok: true })

  if (!memorial_id || !type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Verify memorial exists and is active
  const { data: memorial } = await supabase
    .from("memorials")
    .select("id, deceased_name, contact_email, is_hidden, payment_status")
    .eq("id", memorial_id)
    .maybeSingle()

  if (!memorial || memorial.is_hidden || memorial.payment_status !== "active") {
    return NextResponse.json({ error: "Memorial not found" }, { status: 404 })
  }

  const baseUrl = process.env.APP_BASE_URL || "https://inlovingmemory.life"

  // Private family message — stored separately, emailed to family
  if (type === "private_message") {
    if (!name?.trim() || !email?.trim() || !content?.trim()) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data: msg, error: msgError } = await supabase
      .from("private_family_messages")
      .insert({
        memorial_id,
        sender_name: name,
        sender_email: email,
        relation: relation || null,
        message: content,
        emailed_to_family: false,
      })
      .select()
      .single()

    if (msgError) return NextResponse.json({ error: "Failed to save message" }, { status: 500 })

    // Email family
    const { data: memorialWithSlug } = await supabase
      .from("memorials")
      .select("slug")
      .eq("id", memorial_id)
      .single()

    try {
      await sendEmail({
        to: memorial.contact_email,
        bcc: BUSINESS_EMAIL,
        subject: `Private message for the family of ${memorial.deceased_name}`,
        html: privateFamilyMessageHtml({
          deceasedName: memorial.deceased_name,
          memorialUrl: `${baseUrl}/${memorialWithSlug?.slug || ""}`,
          senderName: name,
          senderEmail: email,
          relation,
          message: content,
        }),
        replyTo: email,
      })

      await supabase
        .from("private_family_messages")
        .update({ emailed_to_family: true })
        .eq("id", msg.id)
    } catch (err) {
      console.error("[Private Message Email]", err)
    }

    return NextResponse.json({ ok: true })
  }

  // Public community post
  const allowedTypes = ["memory", "photo", "candle", "message"]
  if (!allowedTypes.includes(type)) {
    return NextResponse.json({ error: "Invalid post type" }, { status: 400 })
  }

  const { data: post, error: postError } = await supabase
    .from("community_posts")
    .insert({
      memorial_id,
      type,
      name: name || null,
      email: email || null,
      relation: relation || null,
      content: content || null,
      media_urls: media_urls || [],
      status: "active",
    })
    .select()
    .single()

  if (postError) return NextResponse.json({ error: "Failed to post" }, { status: 500 })

  return NextResponse.json({ post })
}
