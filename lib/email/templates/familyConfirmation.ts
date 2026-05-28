interface FamilyConfirmationData {
  contactName: string
  deceasedName: string
  memorialUrl: string
  plan: string
  visibility: string
}

const planLabel: Record<string, string> = {
  monthly: "Monthly ($3.99/mo)",
  yearly: "Yearly ($25/yr)",
  one_time: "One-Time ($50)",
}

export function familyConfirmationHtml(data: FamilyConfirmationData): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Georgia, serif; color: #1a1a1a; background: #fff; margin: 0; padding: 0; }
    .container { max-width: 560px; margin: 40px auto; padding: 0 24px; }
    h1 { font-size: 22px; font-weight: normal; margin-bottom: 8px; }
    p { line-height: 1.7; font-size: 15px; color: #333; }
    .link { display: inline-block; margin: 20px 0; background: #1a1a1a; color: #fff; text-decoration: none; padding: 12px 24px; font-size: 14px; letter-spacing: 0.03em; }
    .detail { margin: 4px 0; font-size: 14px; color: #555; }
    .divider { border: none; border-top: 1px solid #eee; margin: 28px 0; }
    .footer { font-size: 13px; color: #888; }
  </style>
</head>
<body>
  <div class="container">
    <h1>A memorial has been created for ${data.deceasedName}.</h1>
    <p>Thank you, ${data.contactName}. The memorial page is now live and accessible at the link below.</p>
    <a class="link" href="${data.memorialUrl}">View Memorial</a>
    <hr class="divider" />
    <p class="detail"><strong>Page:</strong> ${data.deceasedName}</p>
    <p class="detail"><strong>Plan:</strong> ${planLabel[data.plan] || data.plan}</p>
    <p class="detail"><strong>Visibility:</strong> ${data.visibility === "public" ? "Public (searchable by name)" : "Private (direct link only)"}</p>
    <hr class="divider" />
    <p>This memorial includes a <strong>7-day money-back guarantee</strong>. If you are not satisfied, contact us within 7 days of creation for a full refund.</p>
    <p>To request edits or removal of this memorial, email <a href="mailto:lifeinlovingmemory@gmail.com">lifeinlovingmemory@gmail.com</a>.</p>
    <hr class="divider" />
    <p class="footer">InLovingMemory &mdash; <a href="https://inlovingmemory.life">inlovingmemory.life</a></p>
  </div>
</body>
</html>
  `.trim()
}

export function familyConfirmationSubject(deceasedName: string): string {
  return `Memorial created for ${deceasedName} — InLovingMemory`
}
