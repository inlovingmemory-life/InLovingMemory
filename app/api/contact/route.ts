import { NextRequest, NextResponse } from "next/server"
import { rateLimit } from "@/lib/utils/rateLimit"
import { sendEmail, BUSINESS_EMAIL } from "@/lib/email/resend"
import { contactFormHtml } from "@/lib/email/templates/adminNotification"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`contact:${ip}`, 5, 60_000 * 10) // 5 per 10 min
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const body = await req.json()
  const { name, phone, email, question, website } = body

  // Honeypot check
  if (website) {
    return NextResponse.json({ ok: true }) // Silently drop
  }

  if (!name?.trim() || !email?.trim() || !question?.trim()) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  try {
    await sendEmail({
      to: BUSINESS_EMAIL,
      subject: `Contact form: ${name}`,
      html: contactFormHtml({ name, phone: phone || "—", email, question }),
      replyTo: email,
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Failed to send" }, { status: 500 })
  }
}
