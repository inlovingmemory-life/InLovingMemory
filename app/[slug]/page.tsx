import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { createAdminClient } from "@/lib/supabase/admin"
import type { Memorial, MediaItem, CommunityPost } from "@/types"
import MemorialClient from "./MemorialClient"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = createAdminClient()

  const { data } = await supabase
    .from("memorials")
    .select("deceased_name, birth_date, death_date")
    .eq("slug", slug)
    .eq("payment_status", "active")
    .eq("is_hidden", false)
    .maybeSingle()

  if (!data) return { title: "Memorial — InLovingMemory" }

  return {
    title: `${data.deceased_name} — InLovingMemory`,
    description: `A memorial for ${data.deceased_name}.`,
  }
}

export default async function MemorialPage({ params }: Props) {
  const { slug } = await params
  const supabase = createAdminClient()

  const { data: memorial } = await supabase
    .from("memorials")
    .select("*")
    .eq("slug", slug)
    .eq("payment_status", "active")
    .eq("is_hidden", false)
    .maybeSingle()

  if (!memorial) notFound()

  // Fetch media
  const { data: media } = await supabase
    .from("media")
    .select("*")
    .eq("memorial_id", memorial.id)
    .order("created_at", { ascending: true })

  // Fetch community posts
  const { data: communityPosts } = await supabase
    .from("community_posts")
    .select("*")
    .eq("memorial_id", memorial.id)
    .eq("status", "active")
    .order("created_at", { ascending: false })

  return (
    <MemorialClient
      memorial={memorial as Memorial}
      media={(media || []) as MediaItem[]}
      communityPosts={(communityPosts || []) as CommunityPost[]}
    />
  )
}
