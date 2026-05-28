"use client"

import Link from "next/link"

export default function Header() {
  return (
    <header className="w-full border-b border-[#e5e5e5] bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
        {/* Left nav */}
        <nav className="flex items-center gap-6">
          <Link
            href="#search"
            className="text-sm font-sans text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors"
          >
            Search Loved Ones
          </Link>
        </nav>

        {/* Center brand */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold tracking-tight text-[#1a1a1a] font-sans whitespace-nowrap"
        >
          InLovingMemory
        </Link>

        {/* Right nav */}
        <nav className="flex items-center gap-5">
          <Link
            href="#story"
            className="text-sm font-sans text-[#6b6b6b] hover:text-[#1a1a1a] transition-colors"
          >
            Our Story
          </Link>
          <Link
            href="/create"
            className="text-sm font-sans bg-[#1a1a1a] text-white px-4 py-2 hover:bg-[#333] transition-colors"
          >
            Create a Memorial
          </Link>
        </nav>
      </div>
    </header>
  )
}
