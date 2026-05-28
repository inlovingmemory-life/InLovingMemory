"use client"

import { useState } from "react"
import Modal from "@/components/ui/Modal"

interface Props {
  memorialId: string
  deceasedName: string
}

export default function PrivateMessageForm({ memorialId, deceasedName }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    email: "",
    relation: "",
    message: "",
    honeypot: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (form.honeypot) { setOpen(false); return }
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Name, email, and message are required.")
      return
    }

    setSubmitting(true)
    setError("")

    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memorial_id: memorialId,
          type: "private_message",
          name: form.name,
          email: form.email,
          relation: form.relation || null,
          content: form.message,
          honeypot: form.honeypot,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to send")
      setDone(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  function handleClose() {
    setOpen(false)
    setDone(false)
    setForm({ name: "", email: "", relation: "", message: "", honeypot: "" })
    setError("")
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-sans text-sm border border-[#d4d4d4] px-5 py-2.5 hover:border-[#1a1a1a] transition-colors"
      >
        Send the family a message
      </button>

      <Modal
        open={open}
        onClose={handleClose}
        title="Send the family a message"
        size="md"
      >
        {done ? (
          <div className="py-6 text-center">
            <p className="font-sans text-sm text-[#555]">
              Your message has been sent to the family. It won&rsquo;t appear publicly on this page.
            </p>
            <button
              onClick={handleClose}
              className="mt-5 font-sans text-sm text-[#1a1a1a] underline"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="font-sans text-xs text-[#888]">
              This message goes directly to the family. It won&rsquo;t appear on the memorial page.
            </p>

            {/* Honeypot */}
            <input
              type="text"
              value={form.honeypot}
              onChange={(e) => update("honeypot", e.target.value)}
              aria-hidden
              tabIndex={-1}
              className="absolute opacity-0 pointer-events-none h-0"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                  Your name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
                />
              </div>
              <div>
                <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                  Your email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                Relation to {deceasedName.split(" ")[0]} (optional)
              </label>
              <input
                type="text"
                value={form.relation}
                onChange={(e) => update("relation", e.target.value)}
                placeholder="Friend, neighbor…"
                className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>

            <div>
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder="Write your message to the family…"
                className="w-full border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] min-h-[140px] resize-y"
              />
            </div>

            {error && <p className="font-sans text-xs text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#1a1a1a] text-white font-sans text-sm py-3 hover:bg-[#333] transition-colors disabled:opacity-50"
            >
              {submitting ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </Modal>
    </>
  )
}
