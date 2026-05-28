import Stripe from "stripe"

let _stripe: Stripe | null = null

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-05-27.dahlia",
    })
  }
  return _stripe
}

export const PLAN_PRICES: Record<string, string> = {
  monthly: process.env.STRIPE_PRICE_MONTHLY || "",
  yearly: process.env.STRIPE_PRICE_YEARLY || "",
  one_time: process.env.STRIPE_PRICE_ONE_TIME || "",
}

export const PLAN_LABELS: Record<string, string> = {
  monthly: "Monthly — $3.99/mo",
  yearly: "Yearly — $25/yr",
  one_time: "One-Time — $50",
}

// Number of successful payments after which subscription auto-cancels
export const PLAN_MAX_PAYMENTS: Record<string, number | null> = {
  monthly: 24,
  yearly: 2,
  one_time: null, // single payment
}
