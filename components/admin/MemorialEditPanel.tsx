"use client"

import { useState, useEffect } from "react"
import Modal from "@/components/ui/Modal"
import { Trash2, X } from "lucide-react"
import type { Memorial, MediaItem } from "@/types"

interface Props {
  memorialId: string | null
  onClose: () => void
  onSaved: () => void
}

const EDITABLE_FIELDS: { key: keyof Memorial; label: string; type?: string; multiline?: boolean }[] = [
  { key: "deceased_name", label: "Name" },
  { key: "contact_name", label: "Contact name" },
  { key: "contact_email", label: "Contact email", type: "email" },
  { key: "contact_phone", label: "Contact phone", type: "tel" },
  { key: "birth_date", label: "Birth date", type: "date" },
  { key: "death_date", label: "Death date", type: "date" },
  { key: "place_of_origin", label: "Place of origin" },
  { key: "cause_of_death", label: "Cause of death" },
  { key: "religion", label: "Religion" },
  { key: "occupation", label: "Occupation" },
  { key: "children", label: "Children" },
  { key: "partner", label: "Partner" },
  { key: "story_childhood", label: "Childhood story", multiline: true },
  { key: "story_adult", label: "Adult life story", multiline: true },
  { key: "story_later", label: "Later life story", multiline: true },
  { key: "service_info", label: "Service info", multiline: true },
]

export default function MemorialEditPanel({ memorialId, onClose, onSaved }: Props) {
  const [memorial, setMemorial] = useState<Memorial | null>(null)
  const [media, setMedia] = useState<MediaItem[]>([])
  const [edits, setEdits] = useState<Partial<Memorial>>({})
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"details" | "media">("details")

  useEffect(() => {
    if (!memorialId) return
    setLoading(true)
    setEdits({})
    setActiveTab("details")

    Promise.all([
      fetch(`/api/admin/memorials/${memorialId}`).then((r) => r.json()),
      fetch(`/api/admin/media?memorial_id=${memorialId}`).then((r) => r.json()),
    ]).then(([mData, mediaData]) => {
      setMemorial(mData.memorial || null)
      setMedia(mediaData.media || [])
      setLoading(false)
    })
  }, [memorialId])

  async function handleSave() {
    if (!memorialId || Object.keys(edits).length === 0) return
    setSaving(true)
    const res = await fetch(`/api/admin/memorials/${memorialId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edits),
    })
    setSaving(false)
    if (res.ok) { onSaved(); onClose() }
  }

  async function handleDeleteMedia(id: string) {
    if (!confirm("Remove this photo/video?")) return
    await fetch(`/api/admin/media?id=${id}`, { method: "DELETE" })
    setMedia((prev) => prev.filter((m) => m.id !== id))
  }

  const currentValue = (key: keyof Memorial): string => {
    if (key in edits) return (edits[key] as string) || ""
    return (memorial?.[key] as string) || ""
  }

  return (
    <Modal open={!!memorialId} onClose={onClose} title={memorial?.deceased_name || "Edit memorial"} size="lg">
      {loading ? (
        <p className="font-sans text-sm text-[#888] py-8 text-center">Loading…</p>
      ) : !memorial ? (
        <p className="font-sans text-sm text-red-500">Could not load memorial.</p>
      ) : (
        <div>
          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-[#e5e5e5] -mx-5 px-5">
            {(["details", "media"] as const).map((t) => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`font-sans text-sm px-3 py-2 capitalize border-b-2 -mb-px transition-colors ${
                  activeTab === t ? "border-[#1a1a1a] text-[#1a1a1a]" : "border-transparent text-[#888] hover:text-[#1a1a1a]"
                }`}>
                {t}
              </button>
            ))}
          </div>

          {/* Details tab */}
          {activeTab === "details" && (
            <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Visibility + status toggles */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Visibility</label>
                  <select
                    value={currentValue("visibility")}
                    onChange={(e) => setEdits((p) => ({ ...p, visibility: e.target.value as "public" | "private" }))}
                    className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] bg-white"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Hidden</label>
                  <select
                    value={String(("is_hidden" in edits ? edits.is_hidden : memorial.is_hidden))}
                    onChange={(e) => setEdits((p) => ({ ...p, is_hidden: e.target.value === "true" }))}
                    className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] bg-white"
                  >
                    <option value="false">Visible</option>
                    <option value="true">Hidden</option>
                  </select>
                </div>
              </div>

              {EDITABLE_FIELDS.map((f) => (
                <div key={f.key}>
                  <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">{f.label}</label>
                  {f.multiline ? (
                    <textarea
                      value={currentValue(f.key)}
                      onChange={(e) => setEdits((p) => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] min-h-[100px] resize-y"
                    />
                  ) : (
                    <input
                      type={f.type || "text"}
                      value={currentValue(f.key)}
                      onChange={(e) => setEdits((p) => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Media tab */}
          {activeTab === "media" && (
            <div className="max-h-[60vh] overflow-y-auto">
              {media.length === 0 ? (
                <p className="font-sans text-sm text-[#888] text-center py-8">No media uploaded.</p>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {media.map((m) => (
                    <div key={m.id} className="relative group aspect-square">
                      {m.file_type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.file_url} alt={m.caption || ""} className="w-full h-full object-cover" />
                      ) : (
                        <video src={m.file_url} className="w-full h-full object-cover" muted />
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                      <div className="absolute bottom-0 left-0 right-0 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="font-sans text-xs text-white truncate">{m.section}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(m.id)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Save bar */}
          {activeTab === "details" && (
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-[#e5e5e5]">
              <button onClick={onClose} className="font-sans text-sm text-[#888] hover:text-[#1a1a1a]">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || Object.keys(edits).length === 0}
                className="font-sans text-sm bg-[#1a1a1a] text-white px-6 py-2.5 hover:bg-[#333] transition-colors disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
