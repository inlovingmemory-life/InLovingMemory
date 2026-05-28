"use client"

import { useState } from "react"
import Modal from "@/components/ui/Modal"
import { Flower } from "lucide-react"

interface Props {
  memorialId: string
  deceasedName: string
}

export default function FlowerOrder({ memorialId, deceasedName }: Props) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    sender_name: "",
    sender_email: "",
    card_message: "",
    flower_preference: "",
    amount: "50",
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    const amount = parseInt(form.amount)
    if (isNaN(amount) || amount < 50 || amount > 100) {
      setError("Amount must be between $50 and $100.")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/flowers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memorial_id: memorialId,
          sender_name: form.sender_name,
          sender_email: form.sender_email,
          card_message: form.card_message || null,
          flower_preference: form.flower_preference || null,
          amount_cents: amount * 100,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")
      window.location.href = data.checkoutUrl
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 font-sans text-sm border border-[#d4d4d4] px-5 py-2.5 hover:border-[#1a1a1a] transition-colors"
      >
        <Flower size={14} />
        Send flowers
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Send flowers for ${deceasedName}`}
        size="md"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="font-sans text-xs text-[#888] leading-relaxed">
            We&rsquo;ll fulfill your flower order and reach out if we have any questions. No delivery address is needed — we handle the details.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                Your name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.sender_name}
                onChange={(e) => update("sender_name", e.target.value)}
                className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
            <div>
              <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={form.sender_email}
                onChange={(e) => update("sender_email", e.target.value)}
                className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
              Amount ($50 – $100) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-sans text-sm text-[#888]">$</span>
              <input
                type="number"
                min="50"
                max="100"
                required
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
                className="w-full border border-[#d4d4d4] pl-7 pr-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
              Flower preference (optional)
            </label>
            <input
              type="text"
              value={form.flower_preference}
              onChange={(e) => update("flower_preference", e.target.value)}
              placeholder="e.g. white lilies, mixed arrangement…"
              className="w-full border border-[#d4d4d4] px-3 py-2 text-sm font-sans focus:outline-none focus:border-[#1a1a1a]"
            />
          </div>

          <div>
            <label className="text-xs font-sans font-medium text-[#1a1a1a] block mb-1">
              Card message (optional)
            </label>
            <textarea
              value={form.card_message}
              onChange={(e) => update("card_message", e.target.value)}
              placeholder="A note to accompany the flowers…"
              className="w-full border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] min-h-[80px] resize-y"
            />
          </div>

          {error && <p className="font-sans text-xs text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#1a1a1a] text-white font-sans text-sm py-3 hover:bg-[#333] transition-colors disabled:opacity-50"
          >
            {submitting ? "Redirecting to checkout…" : "Continue to payment →"}
          </button>
        </form>
      </Modal>
    </>
  )
}
