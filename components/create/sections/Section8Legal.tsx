"use client"

import type { CreateFormData } from "@/types"
import { clsx } from "clsx"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
  error?: string
}

export default function Section8Legal({ data, onChange, error }: Props) {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">Before you continue</h2>
      </div>

      <label
        className={clsx(
          "flex gap-4 border p-5 cursor-pointer transition-colors",
          data.legal_confirmed ? "border-[#1a1a1a]" : "border-[#d4d4d4] hover:border-[#1a1a1a]",
          error && "border-red-400"
        )}
      >
        <input
          type="checkbox"
          checked={data.legal_confirmed}
          onChange={(e) => onChange("legal_confirmed", e.target.checked)}
          className="mt-0.5 flex-shrink-0 accent-[#1a1a1a]"
        />
        <p className="font-sans text-sm text-[#333] leading-relaxed">
          I confirm that I have permission to submit this information, photos, videos, links, and
          memories, and I understand that they may be published on this memorial page.
        </p>
      </label>

      {error && <p className="font-sans text-xs text-red-500">{error}</p>}

      <p className="font-sans text-xs text-[#888] leading-relaxed">
        To request edits or removal of a memorial page, email{" "}
        <a
          href="mailto:lifeinlovingmemory@gmail.com"
          className="underline hover:text-[#1a1a1a]"
        >
          lifeinlovingmemory@gmail.com
        </a>
        .
      </p>
    </section>
  )
}
