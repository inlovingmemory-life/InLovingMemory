import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { rateLimit } from "@/lib/utils/rateLimit"
import { sendEmail, BUSINESS_EMAIL } from "@/lib/email/resend"
import { reportedContentHtml } from "@/lib/email/templates/adminNotification"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`report:${ip}`, 10, 60_000 * 10)
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const body = await req.json()
  const { memorial_id, content_type, content_id, reason, reporter_email } = body

  if (!memorial_id || !content_type || !content_id) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { error } = await supabase.from("reports").insert({
    memorial_id,
    reported_content_type: content_type,
    reported_content_id: content_id,
    reason: reason || null,
    reporter_email: reporter_email || null,
    status: "open",
  })

  if (error) return NextResponse.json({ error: "Failed to submit report" }, { status: 500 })

  // Get memorial info for email
  const { data: memorial } = await supabase
    .from("memorials")
    .select("deceased_name, slug")
    .eq("id", memorial_id)
    .single()

  const baseUrl = process.env.APP_BASE_URL || "https://inlovingmemory.life"

  try {
    await sendEmail({
      to: BUSINESS_EMAIL,
      subject: `Content reported on ${memorial?.deceased_name || "a memorial"}`,
      html: reportedContentHtml({
        memorialName: memorial?.deceased_name || "Unknown",
        memorialUrl: `${baseUrl}/${memorial?.slug || ""}`,
        contentType: content_type,
        contentId: content_id,
        reason: reason || undefined,
        reporterEmail: reporter_email || undefined,
      }),
    })
  } catch (err) {
    console.error("[Report Email]", err)
  }

  return NextResponse.json({ ok: true })
}
