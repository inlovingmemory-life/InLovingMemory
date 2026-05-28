"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Search } from "lucide-react"

export default function Hero() {
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<{ slug: string; deceased_name: string; birth_date?: string; death_date?: string }[] | null>(null)
  const router = useRouter()

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setResults(null)

    try {
      const res = await fetch(`/api/search?name=${encodeURIComponent(query.trim())}`)
      const data = await res.json()
      setResults(data.results || [])
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex flex-col items-center justify-center text-center pt-24 pb-20 px-5">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal text-[#1a1a1a] leading-tight max-w-3xl mb-8">
        Remember your loved ones<br className="hidden md:block" /> the right way
      </h1>

      <Link
        href="/create"
        className="inline-block bg-[#1a1a1a] text-white font-sans text-sm tracking-wide px-8 py-3.5 hover:bg-[#333] transition-colors mb-14"
      >
        Create a Memorial
      </Link>

      {/* Search */}
      <div id="search" className="w-full max-w-xl">
        <p className="font-sans text-sm text-[#6b6b6b] mb-3 tracking-wide">
          Search For Your Loved Ones.
        </p>
        <form onSubmit={handleSearch} className="flex items-stretch gap-0">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter a name…"
            className="flex-1 border border-[#d4d4d4] border-r-0 px-4 py-3 text-sm font-sans text-[#1a1a1a] placeholder-[#aaa] focus:outline-none focus:border-[#1a1a1a] transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-[#1a1a1a] text-white px-5 flex items-center justify-center hover:bg-[#333] transition-colors disabled:opacity-60"
            aria-label="Search"
          >
            <Search size={16} />
          </button>
        </form>

        {/* Results */}
        {results !== null && (
          <div className="mt-4 text-left">
            {results.length === 0 ? (
              <div className="border border-[#e5e5e5] p-5 text-center">
                <p className="font-sans text-sm text-[#6b6b6b] mb-4">
                  No memorial found for &ldquo;{query}&rdquo;.
                </p>
                <Link
                  href="/create"
                  className="inline-block font-sans text-sm bg-[#1a1a1a] text-white px-5 py-2.5 hover:bg-[#333] transition-colors"
                >
                  Create a Memorial
                </Link>
              </div>
            ) : (
              <div className="border border-[#e5e5e5] divide-y divide-[#e5e5e5]">
                {results.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/${r.slug}`}
                    className="flex items-center justify-between px-5 py-3.5 hover:bg-[#f9f9f9] transition-colors group"
                  >
                    <div>
                      <p className="font-sans text-sm font-medium text-[#1a1a1a] group-hover:underline">
                        {r.deceased_name}
                      </p>
                      {(r.birth_date || r.death_date) && (
                        <p className="font-sans text-xs text-[#888] mt-0.5">
                          {r.birth_date
                            ? new Date(r.birth_date).getFullYear()
                            : ""}
                          {r.birth_date && r.death_date ? " – " : ""}
                          {r.death_date
                            ? new Date(r.death_date).getFullYear()
                            : ""}
                        </p>
                      )}
                    </div>
                    <span className="font-sans text-xs text-[#888] group-hover:text-[#1a1a1a]">
                      View →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
