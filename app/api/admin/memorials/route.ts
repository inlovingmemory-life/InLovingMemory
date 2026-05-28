import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const supabase = createAdminClient()
  const page = parseInt(req.nextUrl.searchParams.get("page") || "1")
  const search = req.nextUrl.searchParams.get("search") || ""
  const perPage = 20
  const from = (page - 1) * perPage
  const to = from + perPage - 1

  let query = supabase
    .from("memorials")
    .select("id, slug, deceased_name, contact_email, visibility, payment_status, plan, is_hidden, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)

  if (search) {
    query = query.or(`deceased_name.ilike.%${search}%,contact_email.ilike.%${search}%`)
  }

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })

  return NextResponse.json({ memorials: data || [], total: count || 0 })
}

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const body = await req.json()
  const { id, ...updates } = body

  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  // Only allow safe admin-controlled fields
  const allowed = ["is_hidden", "visibility", "payment_status"]
  const filtered: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in updates) filtered[key] = updates[key]
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from("memorials").update(filtered).eq("id", id)
  if (error) return NextResponse.json({ error: "Update failed" }, { status: 500 })

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from("memorials").delete().eq("id", id)
  if (error) return NextResponse.json({ error: "Delete failed" }, { status: 500 })

  return NextResponse.json({ ok: true })
}
