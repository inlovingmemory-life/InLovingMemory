"use client"

import type { CreateFormData } from "@/types"
import { Globe, Lock } from "lucide-react"
import { clsx } from "clsx"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
}

const options = [
  {
    value: "public" as const,
    icon: Globe,
    label: "Public",
    description:
      "Searchable by name on this site. Anyone with the link or who searches the name can find it.",
  },
  {
    value: "private" as const,
    icon: Lock,
    label: "Private / unlisted",
    description:
      "Not searchable. Only people you share the direct link with can access it. The URL includes a random code that's hard to guess.",
  },
]

export default function Section7Visibility({ data, onChange }: Props) {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">Page visibility</h2>
        <p className="font-sans text-sm text-[#888]">
          You can request a change after publishing by emailing us.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {options.map((opt) => {
          const Icon = opt.icon
          const selected = data.visibility === opt.value

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange("visibility", opt.value)}
              className={clsx(
                "flex-1 text-left border p-5 transition-all",
                selected
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                  : "border-[#d4d4d4] hover:border-[#1a1a1a]"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={selected ? "text-white" : "text-[#888]"} />
                <span className="font-sans text-sm font-medium">{opt.label}</span>
              </div>
              <p className={clsx("font-sans text-xs leading-relaxed", selected ? "text-[#ccc]" : "text-[#888]")}>
                {opt.description}
              </p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
