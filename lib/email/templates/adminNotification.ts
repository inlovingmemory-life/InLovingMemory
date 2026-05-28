interface NewMemorialData {
  deceasedName: string
  contactName: string
  contactEmail: string
  contactPhone: string
  plan: string
  visibility: string
  memorialUrl: string
  amount: string
}

export function newMemorialHtml(data: NewMemorialData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>
  body { font-family: -apple-system, sans-serif; color: #1a1a1a; }
  .container { max-width: 560px; margin: 32px auto; padding: 0 24px; }
  h2 { font-size: 18px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 0; border-bottom: 1px solid #eee; }
  td:first-child { color: #666; width: 160px; }
  .link { display: inline-block; margin-top: 20px; background: #1a1a1a; color: #fff; text-decoration: none; padding: 10px 20px; font-size: 14px; }
</style></head>
<body>
<div class="container">
  <h2>New memorial created</h2>
  <table>
    <tr><td>Deceased</td><td>${data.deceasedName}</td></tr>
    <tr><td>Contact name</td><td>${data.contactName}</td></tr>
    <tr><td>Contact email</td><td>${data.contactEmail}</td></tr>
    <tr><td>Contact phone</td><td>${data.contactPhone}</td></tr>
    <tr><td>Plan</td><td>${data.plan}</td></tr>
    <tr><td>Amount</td><td>${data.amount}</td></tr>
    <tr><td>Visibility</td><td>${data.visibility}</td></tr>
  </table>
  <a class="link" href="${data.memorialUrl}">View Memorial</a>
</div>
</body>
</html>
  `.trim()
}

interface FlowerOrderData {
  deceasedName: string
  memorialUrl: string
  senderName: string
  senderEmail: string
  cardMessage?: string
  flowerPreference?: string
  amount: string
}

export function flowerOrderHtml(data: FlowerOrderData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>
  body { font-family: -apple-system, sans-serif; color: #1a1a1a; }
  .container { max-width: 560px; margin: 32px auto; padding: 0 24px; }
  h2 { font-size: 18px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 0; border-bottom: 1px solid #eee; }
  td:first-child { color: #666; width: 160px; }
</style></head>
<body>
<div class="container">
  <h2>New flower order</h2>
  <table>
    <tr><td>Memorial</td><td><a href="${data.memorialUrl}">${data.deceasedName}</a></td></tr>
    <tr><td>From</td><td>${data.senderName} (${data.senderEmail})</td></tr>
    <tr><td>Amount paid</td><td>${data.amount}</td></tr>
    <tr><td>Flower preference</td><td>${data.flowerPreference || "None specified"}</td></tr>
    <tr><td>Card message</td><td>${data.cardMessage || "—"}</td></tr>
  </table>
</div>
</body>
</html>
  `.trim()
}

interface ContactFormData {
  name: string
  email: string
  phone: string
  question: string
}

export function contactFormHtml(data: ContactFormData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>
  body { font-family: -apple-system, sans-serif; color: #1a1a1a; }
  .container { max-width: 560px; margin: 32px auto; padding: 0 24px; }
  h2 { font-size: 18px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 0; border-bottom: 1px solid #eee; }
  td:first-child { color: #666; width: 120px; }
  .message { background: #f9f9f9; padding: 16px; margin-top: 16px; font-size: 14px; line-height: 1.6; }
</style></head>
<body>
<div class="container">
  <h2>Contact form submission</h2>
  <table>
    <tr><td>Name</td><td>${data.name}</td></tr>
    <tr><td>Email</td><td>${data.email}</td></tr>
    <tr><td>Phone</td><td>${data.phone}</td></tr>
  </table>
  <div class="message">${data.question.replace(/\n/g, "<br />")}</div>
</div>
</body>
</html>
  `.trim()
}

interface ReportedContentData {
  memorialName: string
  memorialUrl: string
  contentType: string
  contentId: string
  reason?: string
  reporterEmail?: string
}

export function reportedContentHtml(data: ReportedContentData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>
  body { font-family: -apple-system, sans-serif; color: #1a1a1a; }
  .container { max-width: 560px; margin: 32px auto; padding: 0 24px; }
  h2 { font-size: 18px; color: #c00; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 0; border-bottom: 1px solid #eee; }
  td:first-child { color: #666; width: 160px; }
</style></head>
<body>
<div class="container">
  <h2>Content reported</h2>
  <table>
    <tr><td>Memorial</td><td><a href="${data.memorialUrl}">${data.memorialName}</a></td></tr>
    <tr><td>Content type</td><td>${data.contentType}</td></tr>
    <tr><td>Content ID</td><td>${data.contentId}</td></tr>
    <tr><td>Reason</td><td>${data.reason || "—"}</td></tr>
    <tr><td>Reporter email</td><td>${data.reporterEmail || "—"}</td></tr>
  </table>
</div>
</body>
</html>
  `.trim()
}

interface PrivateMessageData {
  deceasedName: string
  memorialUrl: string
  senderName: string
  senderEmail: string
  relation?: string
  message: string
}

export function privateFamilyMessageHtml(data: PrivateMessageData): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><style>
  body { font-family: Georgia, serif; color: #1a1a1a; }
  .container { max-width: 560px; margin: 40px auto; padding: 0 24px; }
  h2 { font-size: 20px; font-weight: normal; }
  .meta { font-size: 13px; color: #666; margin-bottom: 20px; }
  .message { border-left: 3px solid #ddd; padding-left: 16px; font-size: 15px; line-height: 1.8; color: #333; }
  .footer { margin-top: 32px; font-size: 13px; color: #888; }
</style></head>
<body>
<div class="container">
  <h2>A message for the family of ${data.deceasedName}</h2>
  <p class="meta">
    From: <strong>${data.senderName}</strong> (${data.senderEmail})
    ${data.relation ? `&nbsp;&middot;&nbsp;${data.relation}` : ""}
  </p>
  <div class="message">${data.message.replace(/\n/g, "<br />")}</div>
  <p class="footer">Sent via the memorial page at <a href="${data.memorialUrl}">${data.memorialUrl}</a></p>
</div>
</body>
</html>
  `.trim()
}
