import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

// GET media for a memorial
export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const memorialId = req.nextUrl.searchParams.get("memorial_id")
  if (!memorialId) return NextResponse.json({ error: "Missing memorial_id" }, { status: 400 })

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("media")
    .select("*")
    .eq("memorial_id", memorialId)
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })
  return NextResponse.json({ media: data || [] })
}

// DELETE a media item (removes DB record + storage file)
export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) return unauthorized()

  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const supabase = createAdminClient()

  // Get file path before deleting record
  const { data: mediaItem } = await supabase
    .from("media")
    .select("file_url")
    .eq("id", id)
    .single()

  // Delete DB record
  const { error } = await supabase.from("media").delete().eq("id", id)
  if (error) return NextResponse.json({ error: "Delete failed" }, { status: 500 })

  // Best-effort: remove from Supabase Storage
  if (mediaItem?.file_url) {
    try {
      // Extract storage path from public URL
      const url = new URL(mediaItem.file_url)
      const pathMatch = url.pathname.match(/\/object\/public\/memorials\/(.+)/)
      if (pathMatch?.[1]) {
        await supabase.storage.from("memorials").remove([pathMatch[1]])
      }
    } catch (err) {
      console.error("[Storage Delete]", err)
    }
  }

  return NextResponse.json({ ok: true })
}
