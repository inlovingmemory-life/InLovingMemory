"use client"

import type { MusicLink } from "@/types"
import { Music } from "lucide-react"

interface Props {
  musicLinks: MusicLink[]
}

function getEmbedUrl(url: string): { type: "spotify" | "youtube" | "apple" | "generic"; embedUrl: string } | null {
  try {
    const u = new URL(url)

    // Spotify
    if (u.hostname.includes("spotify.com")) {
      const path = u.pathname.replace("/track/", "/embed/track/")
        .replace("/playlist/", "/embed/playlist/")
        .replace("/album/", "/embed/album/")
      return {
        type: "spotify",
        embedUrl: `https://open.spotify.com${path}?utm_source=generator&theme=0`,
      }
    }

    // YouTube
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      let videoId = u.searchParams.get("v")
      if (!videoId && u.hostname.includes("youtu.be")) {
        videoId = u.pathname.slice(1)
      }
      if (videoId) {
        return {
          type: "youtube",
          embedUrl: `https://www.youtube.com/embed/${videoId}`,
        }
      }
    }

    // Apple Music
    if (u.hostname.includes("music.apple.com")) {
      const embedUrl = url.replace("music.apple.com", "embed.music.apple.com")
      return { type: "apple", embedUrl }
    }

    return null
  } catch {
    return null
  }
}

export default function MusicSection({ musicLinks }: Props) {
  if (!musicLinks || musicLinks.length === 0) return null

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Music size={14} className="text-[#888]" />
        <span className="font-sans text-xs text-[#888] uppercase tracking-wider">Music they loved</span>
      </div>

      <div className="flex flex-col gap-3">
        {musicLinks.map((m, i) => {
          const embed = getEmbedUrl(m.url)

          if (embed?.type === "spotify") {
            return (
              <div key={i} className="overflow-hidden">
                {m.label && (
                  <p className="font-sans text-xs text-[#888] mb-1">{m.label}</p>
                )}
                <iframe
                  src={embed.embedUrl}
                  width="100%"
                  height="80"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  title={m.label || `Song ${i + 1}`}
                />
              </div>
            )
          }

          if (embed?.type === "youtube") {
            return (
              <div key={i}>
                {m.label && (
                  <p className="font-sans text-xs text-[#888] mb-1">{m.label}</p>
                )}
                <div className="aspect-video w-full">
                  <iframe
                    src={embed.embedUrl}
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    title={m.label || `Video ${i + 1}`}
                    className="w-full h-full"
                  />
                </div>
              </div>
            )
          }

          if (embed?.type === "apple") {
            return (
              <div key={i}>
                {m.label && (
                  <p className="font-sans text-xs text-[#888] mb-1">{m.label}</p>
                )}
                <iframe
                  allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
                  frameBorder="0"
                  height="150"
                  style={{ width: "100%", overflow: "hidden", borderRadius: "10px" }}
                  sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
                  src={embed.embedUrl}
                  title={m.label || `Song ${i + 1}`}
                />
              </div>
            )
          }

          // Generic link
          return (
            <a
              key={i}
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-sans text-sm text-[#1a1a1a] hover:underline"
            >
              <Music size={14} className="text-[#aaa]" />
              {m.label || m.url}
            </a>
          )
        })}
      </div>
    </div>
  )
}
