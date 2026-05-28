import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { rateLimit } from "@/lib/utils/rateLimit"

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`search:${ip}`, 20, 60_000)
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const name = req.nextUrl.searchParams.get("name")?.trim()
  if (!name || name.length < 2) {
    return NextResponse.json({ results: [] })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("memorials")
    .select("slug, deceased_name, birth_date, death_date")
    .eq("visibility", "public")
    .eq("payment_status", "active")
    .eq("is_hidden", false)
    .ilike("deceased_name", `%${name}%`)
    .order("deceased_name")
    .limit(10)

  if (error) {
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }

  return NextResponse.json({ results: data || [] })
}
