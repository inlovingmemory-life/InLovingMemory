"use client"

import { useState } from "react"
import type { CommunityPost } from "@/types"
import { clsx } from "clsx"

interface Props {
  memorialId: string
  deceasedName: string
  initialCandles: CommunityPost[]
}

function CandleSVG({ lit, animateIn }: { lit: boolean; animateIn?: boolean }) {
  return (
    <svg
      width="28"
      height="48"
      viewBox="0 0 28 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={animateIn ? "candle-appear" : ""}
    >
      {/* Flame */}
      {lit && (
        <g className="candle-flame">
          <ellipse cx="14" cy="8" rx="4" ry="6" fill="#FFA726" opacity="0.9" />
          <ellipse cx="14" cy="9" rx="2.5" ry="4" fill="#FFD54F" />
          <ellipse cx="14" cy="11" rx="1.2" ry="2" fill="#FFF9C4" />
        </g>
      )}
      {/* Wick */}
      <line x1="14" y1={lit ? "14" : "12"} x2="14" y2="16" stroke="#555" strokeWidth="1.5" strokeLinecap="round" />
      {/* Body */}
      <rect x="8" y="16" width="12" height="26" rx="1" fill="#F5F0E8" stroke="#D4C9B0" strokeWidth="0.75" />
      {/* Base */}
      <rect x="6" y="42" width="16" height="4" rx="1" fill="#D4C9B0" />
      {/* Wax drip detail */}
      {lit && (
        <ellipse cx="14" cy="16.5" rx="6" ry="1.5" fill="#EDE4D0" />
      )}
    </svg>
  )
}

export default function CandleSection({ memorialId, deceasedName, initialCandles }: Props) {
  const [candles, setCandles] = useState<CommunityPost[]>(initialCandles)
  const [name, setName] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [newCandleId, setNewCandleId] = useState<string | null>(null)
  const [honeypot, setHoneypot] = useState("")

  async function lightCandle() {
    if (submitting) return
    setSubmitting(true)

    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memorial_id: memorialId,
          type: "candle",
          name: name.trim() || null,
          honeypot,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setCandles((prev) => [data.post, ...prev])
      setNewCandleId(data.post.id)
      setName("")

      // Scroll to candle section
      document.getElementById("candles")?.scrollIntoView({ behavior: "smooth", block: "center" })
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const displayCount = candles.length

  return (
    <section id="candles" className="py-8">
      <h3 className="text-base font-normal mb-2">
        {displayCount === 0
          ? "Light a candle"
          : `${displayCount} candle${displayCount !== 1 ? "s" : ""} lit`}
      </h3>
      <p className="font-sans text-xs text-[#888] mb-6">
        A small gesture. It shows up on the page for everyone who visits.
      </p>

      {/* Light candle form */}
      <div className="flex gap-2 mb-8">
        {/* Honeypot */}
        <input
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          aria-hidden
          tabIndex={-1}
          className="absolute opacity-0 pointer-events-none h-0"
          autoComplete="off"
        />
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name (optional)"
          className="flex-1 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
          maxLength={80}
        />
        <button
          type="button"
          onClick={lightCandle}
          disabled={submitting}
          className="bg-[#1a1a1a] text-white font-sans text-sm px-5 py-2.5 hover:bg-[#333] transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {submitting ? "…" : "Light a candle"}
        </button>
      </div>

      {/* Candle grid */}
      {candles.length > 0 && (
        <div className="flex flex-wrap gap-6">
          {candles.map((c) => (
            <div key={c.id} className="flex flex-col items-center gap-2">
              <CandleSVG lit animateIn={c.id === newCandleId} />
              {c.name && (
                <p className="font-sans text-xs text-[#888] text-center max-w-[64px] leading-tight">
                  {c.name}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
