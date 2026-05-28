import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

// GET a single memorial (full detail for edit form)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return unauthorized()
  const { id } = await params

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("memorials")
    .select("*")
    .eq("id", id)
    .single()

  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ memorial: data })
}

// PATCH — edit any memorial field (admin only)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return unauthorized()
  const { id } = await params

  const body = await req.json()

  // Fields the admin is allowed to update
  const allowedFields = [
    "deceased_name", "contact_name", "contact_email", "contact_phone",
    "visibility", "is_hidden", "payment_status",
    "birth_date", "death_date", "place_of_origin",
    "cause_of_death", "religion", "occupation", "children", "partner",
    "story_childhood", "story_adult", "story_later",
    "who_they_were", "music_links", "external_links",
    "service_info", "donation_links", "charity_info",
  ]

  const updates: Record<string, unknown> = {}
  for (const field of allowedFields) {
    if (field in body) updates[field] = body[field]
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from("memorials").update(updates).eq("id", id)
  if (error) return NextResponse.json({ error: "Update failed" }, { status: 500 })

  return NextResponse.json({ ok: true })
}
