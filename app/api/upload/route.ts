import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { validateFile, ALLOWED_TYPES } from "@/lib/utils/fileValidation"
import { rateLimit } from "@/lib/utils/rateLimit"

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown"
  const { allowed } = rateLimit(`upload:${ip}`, 30, 60_000 * 5)
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })
  }

  const formData = await req.formData()
  const file = formData.get("file") as File | null
  const folder = (formData.get("folder") as string) || "general"

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 })
  }

  const validation = validateFile(file)
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  // Sanitize folder to prevent path traversal
  const safeFolder = folder.replace(/[^a-z0-9-_/]/gi, "").slice(0, 100)
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin"
  const filename = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const supabase = createAdminClient()
  const buffer = await file.arrayBuffer()

  const { error } = await supabase.storage
    .from("memorials")
    .upload(filename, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    console.error("[Upload Error]", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }

  const { data: publicData } = supabase.storage
    .from("memorials")
    .getPublicUrl(filename)

  return NextResponse.json({ url: publicData.publicUrl, path: filename })
}
