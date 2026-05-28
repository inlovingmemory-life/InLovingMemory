import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const status = req.nextUrl.searchParams.get("status") || "open"
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from("reports")
    .select("*, memorials(deceased_name, slug)")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(100)

  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  return NextResponse.json({ reports: data || [] })
}

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const body = await req.json()
  const { id, status } = body

  if (!id || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from("reports").update({ status }).eq("id", id)
  if (error) return NextResponse.json({ error: "Update failed" }, { status: 500 })

  return NextResponse.json({ ok: true })
}
