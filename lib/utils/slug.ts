import { nanoid } from "nanoid"
import { createAdminClient } from "@/lib/supabase/admin"

function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60)
}

export async function generateSlug(
  deceasedName: string,
  visibility: "public" | "private"
): Promise<string> {
  const supabase = createAdminClient()
  const base = nameToSlug(deceasedName)

  if (visibility === "private") {
    // Private: always append random suffix
    return `${base}-${nanoid(6).toLowerCase()}`
  }

  // Public: try base slug, then base-2, base-3, etc.
  let candidate = base
  let attempt = 1

  while (true) {
    const { data } = await supabase
      .from("memorials")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle()

    if (!data) return candidate

    attempt++
    candidate = `${base}-${attempt}`
  }
}
