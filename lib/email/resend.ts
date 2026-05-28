import { Resend } from "resend"

const BUSINESS_EMAIL = process.env.BUSINESS_EMAIL || "lifeinlovingmemory@gmail.com"

let _resend: Resend | null = null

function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY)
  }
  return _resend
}

interface SendEmailOptions {
  to: string | string[]
  bcc?: string | string[]
  subject: string
  html: string
  replyTo?: string
}

export async function sendEmail(opts: SendEmailOptions): Promise<void> {
  const resend = getResend()
  const { error } = await resend.emails.send({
    from: `InLovingMemory <${BUSINESS_EMAIL}>`,
    to: Array.isArray(opts.to) ? opts.to : [opts.to],
    bcc: opts.bcc
      ? Array.isArray(opts.bcc)
        ? opts.bcc
        : [opts.bcc]
      : undefined,
    subject: opts.subject,
    html: opts.html,
    replyTo: opts.replyTo || BUSINESS_EMAIL,
  })

  if (error) {
    console.error("[Email Error]", error)
    throw new Error(`Failed to send email: ${error.message}`)
  }
}

export { BUSINESS_EMAIL }
