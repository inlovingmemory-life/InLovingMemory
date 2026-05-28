import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getAdminSession } from "@/lib/auth/admin"

// Supabase free tier storage limit: 1 GB
const STORAGE_LIMIT_BYTES = 1 * 1024 * 1024 * 1024
const WARN_THRESHOLD = 0.80 // warn at 80%

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = createAdminClient()

  // Sum all file sizes from the media table as a proxy for storage usage
  // (Supabase doesn't expose a direct storage usage API in the JS SDK)
  const { data, error } = await supabase
    .from("media")
    .select("id")

  if (error) return NextResponse.json({ error: "Failed to fetch" }, { status: 500 })

  // We can't get actual byte sizes without listing every storage object,
  // so we count files as a rough proxy and flag if count is high
  const fileCount = data?.length || 0

  // Attempt to list storage objects to get a real count
  const { data: storageList } = await supabase.storage
    .from("memorials")
    .list("", { limit: 1000 })

  const objectCount = storageList?.length || fileCount

  // Rough estimate: average 3 MB per file
  const estimatedBytes = objectCount * 3 * 1024 * 1024
  const usageRatio = estimatedBytes / STORAGE_LIMIT_BYTES
  const warning = usageRatio >= WARN_THRESHOLD

  return NextResponse.json({
    objectCount,
    estimatedMB: Math.round(estimatedBytes / (1024 * 1024)),
    limitMB: Math.round(STORAGE_LIMIT_BYTES / (1024 * 1024)),
    usagePercent: Math.round(usageRatio * 100),
    warning,
  })
}
