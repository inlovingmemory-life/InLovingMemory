import { NextRequest, NextResponse } from "next/server"
import { getStripe, PLAN_MAX_PAYMENTS } from "@/lib/stripe/client"
import { createAdminClient } from "@/lib/supabase/admin"
import { sendEmail, BUSINESS_EMAIL } from "@/lib/email/resend"
import {
  familyConfirmationHtml,
  familyConfirmationSubject,
} from "@/lib/email/templates/familyConfirmation"
import {
  newMemorialHtml,
  flowerOrderHtml,
} from "@/lib/email/templates/adminNotification"
import Stripe from "stripe"

export const config = { api: { bodyParser: false } }

// Raw body needed for Stripe signature verification
export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

  let event: Stripe.Event

  try {
    const rawBody = await req.text()
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(rawBody, sig!, webhookSecret)
  } catch (err) {
    console.error("[Webhook Signature Error]", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = createAdminClient()
  const baseUrl = process.env.APP_BASE_URL || "https://inlovingmemory.life"

  // ─── checkout.session.completed ─────────────────────────────────────────────
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    // ── Flower order payment ────────────────────────────────────────────────
    if (session.metadata?.flower_order_id) {
      const orderId = session.metadata.flower_order_id
      const memorialId = session.metadata.memorial_id

      // Confirm payment on the order
      await supabase
        .from("flower_orders")
        .update({ stripe_payment_id: session.payment_intent as string })
        .eq("id", orderId)

      // Fetch order + memorial details for the email
      const { data: order } = await supabase
        .from("flower_orders")
        .select("*, memorials(deceased_name, slug)")
        .eq("id", orderId)
        .single()

      if (order) {
        const memorial = order.memorials as { deceased_name: string; slug: string } | null
        try {
          await sendEmail({
            to: BUSINESS_EMAIL,
            subject: `Flower order: ${memorial?.deceased_name || "memorial"}`,
            html: flowerOrderHtml({
              deceasedName: memorial?.deceased_name || "Unknown",
              memorialUrl: `${baseUrl}/${memorial?.slug || ""}`,
              senderName: order.sender_name,
              senderEmail: order.sender_email,
              cardMessage: order.card_message || undefined,
              flowerPreference: order.flower_type_preference || undefined,
              amount: `$${(order.amount_paid / 100).toFixed(2)}`,
            }),
          })
        } catch (err) {
          console.error("[Email] Flower order failed", err)
        }
      }

      return NextResponse.json({ ok: true })
    }

    // ── Memorial payment ────────────────────────────────────────────────────
    const memorialId = session.metadata?.memorial_id
    const plan = session.metadata?.plan
    const slug = session.metadata?.slug

    if (!memorialId || !plan || !slug) {
      console.error("[Webhook] Missing metadata on session", session.id)
      return NextResponse.json({ ok: true })
    }

    // Activate memorial
    const { data: memorial } = await supabase
      .from("memorials")
      .update({ payment_status: "active" })
      .eq("id", memorialId)
      .select()
      .single()

    if (!memorial) {
      console.error("[Webhook] Memorial not found", memorialId)
      return NextResponse.json({ ok: true })
    }

    // Update payment record
    await supabase
      .from("payments")
      .update({
        stripe_checkout_session_id: session.id,
        stripe_customer_id: session.customer as string | null,
        stripe_subscription_id: session.subscription as string | null,
        amount: session.amount_total || 0,
        status: "active",
        payment_count: 1,
      })
      .eq("memorial_id", memorialId)

    const memorialUrl = `${baseUrl}/${slug}`

    // Send family confirmation email
    try {
      await sendEmail({
        to: memorial.contact_email,
        bcc: BUSINESS_EMAIL,
        subject: familyConfirmationSubject(memorial.deceased_name),
        html: familyConfirmationHtml({
          contactName: memorial.contact_name,
          deceasedName: memorial.deceased_name,
          memorialUrl,
          plan,
          visibility: memorial.visibility,
        }),
      })
    } catch (err) {
      console.error("[Email] Family confirmation failed", err)
    }

    // Send admin notification
    try {
      const amountStr =
        plan === "monthly"
          ? "$3.99/mo"
          : plan === "yearly"
          ? "$25/yr"
          : "$50"

      await sendEmail({
        to: BUSINESS_EMAIL,
        subject: `New memorial: ${memorial.deceased_name}`,
        html: newMemorialHtml({
          deceasedName: memorial.deceased_name,
          contactName: memorial.contact_name,
          contactEmail: memorial.contact_email,
          contactPhone: memorial.contact_phone,
          plan,
          visibility: memorial.visibility,
          memorialUrl,
          amount: amountStr,
        }),
      })
    } catch (err) {
      console.error("[Email] Admin notification failed", err)
    }
  }

  // ─── invoice.payment_succeeded (subscriptions) ──────────────────────────────
  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object as Stripe.Invoice & { subscription?: string }
    const subscriptionId = invoice.subscription as string | undefined

    if (!subscriptionId) return NextResponse.json({ ok: true })

    // Find payment record
    const { data: paymentRecord } = await supabase
      .from("payments")
      .select("*")
      .eq("stripe_subscription_id", subscriptionId)
      .maybeSingle()

    if (!paymentRecord) return NextResponse.json({ ok: true })

    const newCount = (paymentRecord.payment_count || 0) + 1
    await supabase
      .from("payments")
      .update({ payment_count: newCount, status: "active" })
      .eq("id", paymentRecord.id)

    // Check if subscription should auto-cancel
    const maxPayments = PLAN_MAX_PAYMENTS[paymentRecord.plan]
    if (maxPayments && newCount >= maxPayments) {
      const stripe = getStripe()
      try {
        await stripe.subscriptions.cancel(subscriptionId)
        await supabase
          .from("payments")
          .update({ status: "cancelled" })
          .eq("id", paymentRecord.id)
        // Page stays live — internal logic only
        await supabase
          .from("memorials")
          .update({ payment_status: "cancelled" })
          .eq("id", paymentRecord.memorial_id)
      } catch (err) {
        console.error("[Stripe Cancel Sub]", err)
      }
    }
  }

  // ─── customer.subscription.deleted ──────────────────────────────────────────
  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription
    // Page stays live per internal policy
    await supabase
      .from("payments")
      .update({ status: "cancelled" })
      .eq("stripe_subscription_id", sub.id)
  }

  return NextResponse.json({ ok: true })
}
