"use client"

import { useState } from "react"
import type { MediaItem, CommunityPost } from "@/types"
import Modal from "@/components/ui/Modal"

interface GalleryItem {
  url: string
  caption?: string
  type: "image" | "video"
}

interface Props {
  familyPhotos: MediaItem[]
  communityPhotos: CommunityPost[]
}

export default function PhotoGallery({ familyPhotos, communityPhotos }: Props) {
  const [selected, setSelected] = useState<GalleryItem | null>(null)

  const items: GalleryItem[] = [
    ...familyPhotos.map((p) => ({
      url: p.file_url,
      caption: p.caption,
      type: p.file_type as "image" | "video",
    })),
    ...communityPhotos.flatMap((p) =>
      (p.media_urls as string[] || []).map((url) => ({
        url,
        caption: p.content || undefined,
        type: "image" as const,
      }))
    ),
  ]

  if (items.length === 0) return null

  return (
    <section className="py-8 border-t border-[#e5e5e5]">
      <h3 className="text-base font-normal mb-6">Photos</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSelected(item)}
            className="photo-card aspect-square overflow-hidden bg-[#f5f5f5] relative group"
          >
            {item.type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.url}
                alt={item.caption || ""}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <video
                src={item.url}
                className="w-full h-full object-cover"
                muted
                playsInline
              />
            )}
            {item.caption && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end">
                <p className="opacity-0 group-hover:opacity-100 transition-opacity font-sans text-xs text-white p-2 leading-tight">
                  {item.caption}
                </p>
              </div>
            )}
          </button>
        ))}
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        size="xl"
      >
        {selected && (
          <div className="flex flex-col items-center gap-4">
            {selected.type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.url}
                alt={selected.caption || ""}
                className="max-h-[70vh] w-auto max-w-full object-contain"
              />
            ) : (
              <video
                src={selected.url}
                controls
                className="max-h-[70vh] w-auto max-w-full"
              />
            )}
            {selected.caption && (
              <p className="font-sans text-sm text-[#555] text-center">{selected.caption}</p>
            )}
          </div>
        )}
      </Modal>
    </section>
  )
}
