import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id")
  if (!sessionId) return NextResponse.json({ error: "Missing session_id" }, { status: 400 })

  const supabase = createAdminClient()

  const { data } = await supabase
    .from("payments")
    .select("memorial_id, memorials(slug, payment_status)")
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle()

  if (!data) return NextResponse.json({ slug: null })

  const memorial = (Array.isArray(data.memorials) ? data.memorials[0] : data.memorials) as { slug: string; payment_status: string } | null
  if (!memorial || memorial.payment_status !== "active") {
    return NextResponse.json({ slug: null })
  }

  return NextResponse.json({ slug: memorial.slug })
}
