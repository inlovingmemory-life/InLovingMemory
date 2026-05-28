import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const memorialId = req.nextUrl.searchParams.get("memorial_id")
  const supabase = createAdminClient()

  let query = supabase
    .from("community_posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100)

  if (memorialId) query = query.eq("memorial_id", memorialId)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })

  return NextResponse.json({ posts: data || [] })
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("community_posts")
    .update({ status: "removed" })
    .eq("id", id)

  if (error) return NextResponse.json({ error: "Failed to remove" }, { status: 500 })
  return NextResponse.json({ ok: true })
}
