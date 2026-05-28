"use client"

import { Plus, X } from "lucide-react"
import type { CreateFormData, MusicLink, ExternalLink } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
}

const PLATFORMS = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "interview", label: "Interview" },
  { value: "writing", label: "Writing" },
  { value: "archived", label: "Archived message" },
  { value: "other", label: "Other" },
]

export default function Section5MusicLinks({ data, onChange }: Props) {
  // Music
  function addMusic() {
    if (data.music_links.length >= 5) return
    onChange("music_links", [...data.music_links, { url: "", label: "" }])
  }
  function updateMusic(i: number, field: keyof MusicLink, value: string) {
    const updated = [...data.music_links]
    updated[i] = { ...updated[i], [field]: value }
    onChange("music_links", updated)
  }
  function removeMusic(i: number) {
    onChange("music_links", data.music_links.filter((_, idx) => idx !== i))
  }

  // External links
  function addLink() {
    onChange("external_links", [...data.external_links, { url: "", platform: "other", label: "" }])
  }
  function updateLink(i: number, field: keyof ExternalLink, value: string) {
    const updated = [...data.external_links]
    updated[i] = { ...updated[i], [field]: value }
    onChange("external_links", updated)
  }
  function removeLink(i: number) {
    onChange("external_links", data.external_links.filter((_, idx) => idx !== i))
  }

  return (
    <section className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-normal mb-1">Music and links</h2>
        <p className="font-sans text-sm text-[#888]">
          All optional. Music can be played directly on the memorial page. Links open in a new tab.
        </p>
      </div>

      {/* Music */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-sans font-medium text-[#1a1a1a]">
            Songs <span className="font-normal text-[#888]">(up to 5)</span>
          </label>
          {data.music_links.length < 5 && (
            <button
              type="button"
              onClick={addMusic}
              className="flex items-center gap-1 font-sans text-xs text-[#1a1a1a] underline hover:text-[#555]"
            >
              <Plus size={12} /> Add song
            </button>
          )}
        </div>

        <p className="font-sans text-xs text-[#888]">
          Spotify, Apple Music, YouTube, or any direct audio link.
        </p>

        {data.music_links.map((m, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={m.url}
              onChange={(e) => updateMusic(i, "url", e.target.value)}
              placeholder="https://open.spotify.com/…"
              className="flex-1 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
            />
            <input
              type="text"
              value={m.label || ""}
              onChange={(e) => updateMusic(i, "label", e.target.value)}
              placeholder="Song title (optional)"
              className="w-full sm:w-44 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
            />
            <button
              type="button"
              onClick={() => removeMusic(i)}
              className="self-center text-[#888] hover:text-red-500 transition-colors"
              aria-label="Remove"
            >
              <X size={16} />
            </button>
          </div>
        ))}

        {data.music_links.length === 0 && (
          <button
            type="button"
            onClick={addMusic}
            className="border border-dashed border-[#d4d4d4] p-4 text-sm font-sans text-[#aaa] hover:border-[#1a1a1a] hover:text-[#1a1a1a] transition-colors text-center"
          >
            + Add a song
          </button>
        )}
      </div>

      {/* External links */}
      <div className="flex flex-col gap-4 border-t border-[#e5e5e5] pt-6">
        <div className="flex items-center justify-between">
          <label className="text-sm font-sans font-medium text-[#1a1a1a]">Additional links</label>
          <button
            type="button"
            onClick={addLink}
            className="flex items-center gap-1 font-sans text-xs text-[#1a1a1a] underline hover:text-[#555]"
          >
            <Plus size={12} /> Add link
          </button>
        </div>

        <p className="font-sans text-xs text-[#888]">
          Instagram, Facebook, YouTube channel, interviews, writings, archived messages, anything.
        </p>

        {data.external_links.map((l, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-2">
            <select
              value={l.platform}
              onChange={(e) => updateLink(i, "platform", e.target.value)}
              className="w-full sm:w-36 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors bg-white"
            >
              {PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <input
              type="url"
              value={l.url}
              onChange={(e) => updateLink(i, "url", e.target.value)}
              placeholder="https://…"
              className="flex-1 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
            />
            <input
              type="text"
              value={l.label || ""}
              onChange={(e) => updateLink(i, "label", e.target.value)}
              placeholder="Label (optional)"
              className="w-full sm:w-40 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
            />
            <button
              type="button"
              onClick={() => removeLink(i)}
              className="self-center text-[#888] hover:text-red-500 transition-colors"
              aria-label="Remove"
            >
              <X size={16} />
            </button>
          </div>
        ))}

        {data.external_links.length === 0 && (
          <button
            type="button"
            onClick={addLink}
            className="border border-dashed border-[#d4d4d4] p-4 text-sm font-sans text-[#aaa] hover:border-[#1a1a1a] hover:text-[#1a1a1a] transition-colors text-center"
          >
            + Add a link
          </button>
        )}
      </div>
    </section>
  )
}
