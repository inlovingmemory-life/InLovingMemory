import type { Metadata } from "next"
import Link from "next/link"
import CreateForm from "@/components/create/CreateForm"

export const metadata: Metadata = {
  title: "Create a Memorial — InLovingMemory",
  description: "Create a permanent memorial page for someone you love.",
}

export default function CreatePage() {
  return (
    <div className="min-h-screen">
      {/* Minimal header */}
      <header className="border-b border-[#e5e5e5] px-5 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-sans text-sm text-[#888] hover:text-[#1a1a1a] transition-colors">
            ← Back
          </Link>
          <span className="font-sans text-sm font-semibold text-[#1a1a1a]">
            InLovingMemory
          </span>
          <span className="w-16" />
        </div>
      </header>

      <CreateForm />
    </div>
  )
}
