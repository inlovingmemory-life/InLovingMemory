"use client"

import { useState } from "react"
import type { CommunityPost } from "@/types"
import Modal from "@/components/ui/Modal"
import { Flag, ImagePlus } from "lucide-react"
import { validateFiles } from "@/lib/utils/fileValidation"

interface Props {
  memorialId: string
  deceasedName: string
  initialPosts: CommunityPost[]
}

type ActiveForm = "memory" | "message" | "photo" | null

const EMPTY_BASE = { name: "", email: "", relation: "", honeypot: "" }

export default function CommunitySection({ memorialId, deceasedName, initialPosts }: Props) {
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts)
  const [activeForm, setActiveForm] = useState<ActiveForm>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Memory / message form state
  const [textForm, setTextForm] = useState({ ...EMPTY_BASE, content: "", files: [] as File[] })

  // Photo upload form state
  const [photoForm, setPhotoForm] = useState({ ...EMPTY_BASE, caption: "", files: [] as File[] })

  // Report state
  const [reportingId, setReportingId] = useState<string | null>(null)
  const [reportReason, setReportReason] = useState("")
  const [reportEmail, setReportEmail] = useState("")
  const [reportSubmitting, setReportSubmitting] = useState(false)

  function openForm(type: ActiveForm) {
    setActiveForm(type)
    setError("")
    setTextForm({ ...EMPTY_BASE, content: "", files: [] })
    setPhotoForm({ ...EMPTY_BASE, caption: "", files: [] })
  }

  async function uploadFiles(files: File[]): Promise<string[]> {
    const urls: string[] = []
    for (const file of files) {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("folder", "community")
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      if (!res.ok) throw new Error("Upload failed")
      const data = await res.json()
      urls.push(data.url)
    }
    return urls
  }

  async function submitPost(payload: Record<string, unknown>) {
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memorial_id: memorialId, ...payload }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || "Failed to post")
    return data.post as CommunityPost
  }

  // ── Submit memory or message ─────────────────────────────────────────────
  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (textForm.honeypot) { setActiveForm(null); return }
    if (!textForm.content.trim()) { setError("Please write something."); return }

    setSubmitting(true)
    setError("")
    try {
      const validation = validateFiles(textForm.files, 3)
      if (!validation.valid) { setError(validation.error || "Invalid files"); return }

      const mediaUrls = textForm.files.length > 0 ? await uploadFiles(textForm.files) : []

      const post = await submitPost({
        type: activeForm, // "memory" | "message"
        name: textForm.name.trim() || null,
        email: textForm.email.trim() || null,
        relation: textForm.relation.trim() || null,
        content: textForm.content.trim(),
        media_urls: mediaUrls,
        honeypot: textForm.honeypot,
      })
      setPosts((prev) => [post, ...prev])
      setActiveForm(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  // ── Submit photo upload ──────────────────────────────────────────────────
  async function handlePhotoSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (photoForm.honeypot) { setActiveForm(null); return }
    if (photoForm.files.length === 0) { setError("Please select at least one photo."); return }

    setSubmitting(true)
    setError("")
    try {
      const validation = validateFiles(photoForm.files, 3)
      if (!validation.valid) { setError(validation.error || "Invalid files"); return }

      const mediaUrls = await uploadFiles(photoForm.files)

      const post = await submitPost({
        type: "photo",
        name: photoForm.name.trim() || null,
        email: photoForm.email.trim() || null,
        relation: photoForm.relation.trim() || null,
        content: photoForm.caption.trim() || null,
        media_urls: mediaUrls,
        honeypot: photoForm.honeypot,
      })
      setPosts((prev) => [post, ...prev])
      setActiveForm(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReport() {
    if (!reportingId) return
    setReportSubmitting(true)
    try {
      const post = posts.find((p) => p.id === reportingId)
      await fetch("/api/community/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memorial_id: memorialId,
          content_type: post?.type || "message",
          content_id: reportingId,
          reason: reportReason,
          reporter_email: reportEmail,
        }),
      })
    } catch {}
    setReportingId(null)
    setReportReason("")
    setReportEmail("")
    setReportSubmitting(false)
  }

  const textPosts = posts.filter((p) => p.type === "memory" || p.type === "message")
  const photoPosts = posts.filter((p) => p.type === "photo")

  const firstName = deceasedName.split(" ")[0]

  return (
    <section className="py-8">
      <h3 className="text-base font-normal mb-2">
        How people remember {firstName}
      </h3>
      <p className="font-sans text-xs text-[#888] mb-6">
        Share a memory, leave a message, or upload a photo.
      </p>

      {/* ── Action buttons ── */}
      <div className="flex flex-wrap gap-3 mb-8">
        <button
          type="button"
          onClick={() => openForm("memory")}
          className="font-sans text-sm border border-[#1a1a1a] px-5 py-2.5 hover:bg-[#1a1a1a] hover:text-white transition-colors"
        >
          Share a memory
        </button>
        <button
          type="button"
          onClick={() => openForm("message")}
          className="font-sans text-sm border border-[#d4d4d4] px-5 py-2.5 hover:border-[#1a1a1a] transition-colors"
        >
          Leave a message
        </button>
        <button
          type="button"
          onClick={() => openForm("photo")}
          className="flex items-center gap-2 font-sans text-sm border border-[#d4d4d4] px-5 py-2.5 hover:border-[#1a1a1a] transition-colors"
        >
          <ImagePlus size={14} />
          Upload a photo
        </button>
      </div>

      {/* ── Community photo grid ── */}
      {photoPosts.length > 0 && (
        <div className="mb-8">
          <p className="font-sans text-xs text-[#888] uppercase tracking-wider mb-3">Photos from the community</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {photoPosts.flatMap((p) =>
              (p.media_urls as string[] || []).map((url, i) => (
                <div key={`${p.id}-${i}`} className="relative group aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={p.content || ""} className="w-full h-full object-cover" />
                  {p.name && (
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end">
                      <p className="opacity-0 group-hover:opacity-100 transition-opacity font-sans text-xs text-white p-1.5 leading-tight">
                        {p.name}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setReportingId(p.id)}
                    className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 p-1"
                    aria-label="Report"
                  >
                    <Flag size={10} className="text-[#888]" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── Text posts ── */}
      {textPosts.length > 0 && (
        <div className="flex flex-col gap-5">
          {textPosts.map((post) => (
            <div key={post.id} className="border-b border-[#f0f0f0] pb-5 last:border-0">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {post.name && (
                      <span className="font-sans text-sm font-medium text-[#1a1a1a]">{post.name}</span>
                    )}
                    {post.relation && (
                      <span className="font-sans text-xs text-[#888]">· {post.relation}</span>
                    )}
                    <span className="font-sans text-xs text-[#bbb]">
                      {new Date(post.created_at).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </span>
                  </div>
                  {post.content && (
                    <p className="text-sm leading-relaxed text-[#333]">{post.content}</p>
                  )}
                  {Array.isArray(post.media_urls) && (post.media_urls as string[]).length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {(post.media_urls as string[]).map((url, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={url} alt="" className="w-16 h-16 object-cover border border-[#e5e5e5]" />
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setReportingId(post.id)}
                  className="text-[#ccc] hover:text-[#888] transition-colors flex-shrink-0 mt-0.5"
                  aria-label="Report"
                >
                  <Flag size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Memory / message form ── */}
      <Modal
        open={activeForm === "memory" || activeForm === "message"}
        onClose={() => { setActiveForm(null); setError("") }}
        title={activeForm === "memory" ? "Share a memory" : "Leave a message"}
        size="md"
      >
        <form onSubmit={handleTextSubmit} className="flex flex-col gap-4">
          <input type="text" value={textForm.honeypot} onChange={(e) => setTextForm(p => ({ ...p, honeypot: e.target.value }))}
            aria-hidden tabIndex={-1} className="absolute opacity-0 pointer-events-none h-0" />

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Your name</label>
              <input type="text" value={textForm.name} onChange={(e) => setTextForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Optional" className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
            </div>
            <div className="flex-1">
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Relation</label>
              <input type="text" value={textForm.relation} onChange={(e) => setTextForm(p => ({ ...p, relation: e.target.value }))}
                placeholder="Friend, family…" className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
            </div>
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
              {activeForm === "memory" ? "Memory" : "Message"} <span className="text-red-500">*</span>
            </label>
            <textarea value={textForm.content} onChange={(e) => setTextForm(p => ({ ...p, content: e.target.value }))} required
              placeholder={activeForm === "memory" ? "A moment, a story, something they said…" : "Write your message…"}
              className="w-full border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] min-h-[120px] resize-y" />
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Photo (optional, max 3, 25 MB each)</label>
            <input type="file" accept="image/*" multiple
              onChange={(e) => setTextForm(p => ({ ...p, files: Array.from(e.target.files || []).slice(0, 3) }))}
              className="font-sans text-xs text-[#888]" />
          </div>

          {error && <p className="font-sans text-xs text-red-500">{error}</p>}

          <button type="submit" disabled={submitting}
            className="bg-[#1a1a1a] text-white font-sans text-sm py-3 hover:bg-[#333] transition-colors disabled:opacity-50">
            {submitting ? "Posting…" : "Post"}
          </button>
        </form>
      </Modal>

      {/* ── Photo upload form ── */}
      <Modal
        open={activeForm === "photo"}
        onClose={() => { setActiveForm(null); setError("") }}
        title="Upload a photo"
        size="md"
      >
        <form onSubmit={handlePhotoSubmit} className="flex flex-col gap-4">
          <input type="text" value={photoForm.honeypot} onChange={(e) => setPhotoForm(p => ({ ...p, honeypot: e.target.value }))}
            aria-hidden tabIndex={-1} className="absolute opacity-0 pointer-events-none h-0" />

          <p className="font-sans text-xs text-[#888]">Up to 3 photos, 25 MB each.</p>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
              Photos <span className="text-red-500">*</span>
            </label>
            <input type="file" accept="image/*" multiple required
              onChange={(e) => setPhotoForm(p => ({ ...p, files: Array.from(e.target.files || []).slice(0, 3) }))}
              className="font-sans text-xs text-[#888]" />
            {photoForm.files.length > 0 && (
              <div className="flex gap-2 mt-3">
                {photoForm.files.map((f, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={URL.createObjectURL(f)} alt="" className="w-16 h-16 object-cover border border-[#e5e5e5]" />
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Caption (optional)</label>
            <input type="text" value={photoForm.caption} onChange={(e) => setPhotoForm(p => ({ ...p, caption: e.target.value }))}
              placeholder="Describe the photo…" maxLength={200}
              className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Your name (optional)</label>
              <input type="text" value={photoForm.name} onChange={(e) => setPhotoForm(p => ({ ...p, name: e.target.value }))}
                className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
            </div>
            <div className="flex-1">
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">Relation (optional)</label>
              <input type="text" value={photoForm.relation} onChange={(e) => setPhotoForm(p => ({ ...p, relation: e.target.value }))}
                placeholder="Friend, family…"
                className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
            </div>
          </div>

          {error && <p className="font-sans text-xs text-red-500">{error}</p>}

          <button type="submit" disabled={submitting}
            className="bg-[#1a1a1a] text-white font-sans text-sm py-3 hover:bg-[#333] transition-colors disabled:opacity-50">
            {submitting ? "Uploading…" : "Upload"}
          </button>
        </form>
      </Modal>

      {/* ── Report modal ── */}
      <Modal open={!!reportingId} onClose={() => setReportingId(null)} title="Report this post" size="sm">
        <div className="flex flex-col gap-4">
          <p className="font-sans text-sm text-[#555]">If this content is inappropriate, let us know and we'll review it.</p>
          <textarea value={reportReason} onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason (optional)"
            className="w-full border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] min-h-[80px]" />
          <input type="email" value={reportEmail} onChange={(e) => setReportEmail(e.target.value)}
            placeholder="Your email (optional)"
            className="w-full border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]" />
          <button type="button" onClick={handleReport} disabled={reportSubmitting}
            className="bg-[#1a1a1a] text-white font-sans text-sm py-2.5 hover:bg-[#333] transition-colors disabled:opacity-50">
            {reportSubmitting ? "Submitting…" : "Submit report"}
          </button>
        </div>
      </Modal>
    </section>
  )
}
