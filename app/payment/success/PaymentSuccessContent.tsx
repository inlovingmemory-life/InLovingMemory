"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

export default function PaymentSuccessContent() {
  const params = useSearchParams()
  const sessionId = params.get("session_id")
  const [slug, setSlug] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionId) { setLoading(false); return }

    // Poll briefly for memorial to become active
    let attempts = 0
    const interval = setInterval(async () => {
      attempts++
      try {
        const res = await fetch(`/api/payment/session?session_id=${sessionId}`)
        const data = await res.json()
        if (data.slug) {
          setSlug(data.slug)
          clearInterval(interval)
        }
      } catch {}
      if (attempts > 10) {
        clearInterval(interval)
      }
      setLoading(false)
    }, 1500)

    return () => clearInterval(interval)
  }, [sessionId])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center">
      <div className="max-w-md">
        <div className="w-12 h-12 rounded-full bg-[#f0f0f0] flex items-center justify-center mx-auto mb-6">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <polyline points="20 6 9 17 4 12" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 className="text-2xl font-normal mb-3">The memorial page is live.</h1>
        <p className="font-sans text-sm text-[#6b6b6b] mb-8 leading-relaxed">
          A confirmation with the direct link has been sent to your email. You can also access it below.
        </p>

        {slug ? (
          <Link
            href={`/${slug}`}
            className="inline-block bg-[#1a1a1a] text-white font-sans text-sm px-7 py-3.5 hover:bg-[#333] transition-colors"
          >
            View the memorial →
          </Link>
        ) : loading ? (
          <p className="font-sans text-sm text-[#888]">Locating your memorial…</p>
        ) : (
          <p className="font-sans text-sm text-[#888]">
            Your memorial will be ready shortly. Check your email for the link.
          </p>
        )}

        <p className="font-sans text-xs text-[#aaa] mt-8">
          7-day money-back guarantee. Questions?{" "}
          <a href="mailto:lifeinlovingmemory@gmail.com" className="underline">
            Contact us.
          </a>
        </p>
      </div>
    </div>
  )
}
