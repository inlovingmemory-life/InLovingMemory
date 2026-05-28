"use client"

import type { CreateFormData } from "@/types"
import { clsx } from "clsx"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
  onSubmit: () => void
  submitting: boolean
  submitError: string
}

const plans = [
  {
    id: "monthly" as const,
    label: "Monthly",
    price: "$3.99 / month",
    detail: "Billed monthly. Page stays live.",
  },
  {
    id: "yearly" as const,
    label: "Yearly",
    price: "$25 / year",
    detail: "Best value. Page stays live.",
  },
  {
    id: "one_time" as const,
    label: "One-time",
    price: "$50",
    detail: "Single payment. Page stays live permanently.",
  },
]

export default function Section9Review({ data, onChange, onSubmit, submitting, submitError }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-normal mb-1">Review and payment</h2>
        <p className="font-sans text-sm text-[#888]">
          Review your details and choose a plan before continuing to checkout.
        </p>
      </div>

      {/* Summary */}
      <div className="border border-[#e5e5e5] divide-y divide-[#e5e5e5]">
        <div className="flex justify-between items-center px-5 py-3.5">
          <span className="font-sans text-sm text-[#888]">Memorial for</span>
          <span className="font-sans text-sm font-medium">{data.deceased_name || "—"}</span>
        </div>
        <div className="flex justify-between items-center px-5 py-3.5">
          <span className="font-sans text-sm text-[#888]">Visibility</span>
          <span className="font-sans text-sm">
            {data.visibility === "public" ? "Public" : "Private / unlisted"}
          </span>
        </div>
        <div className="flex justify-between items-center px-5 py-3.5">
          <span className="font-sans text-sm text-[#888]">Contact email</span>
          <span className="font-sans text-sm">{data.contact_email || "—"}</span>
        </div>
      </div>

      {/* Plan selection */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-sans font-medium text-[#1a1a1a]">
          Choose a plan <span className="text-red-500">*</span>
        </label>

        {plans.map((p) => {
          const selected = data.plan === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange("plan", p.id)}
              className={clsx(
                "flex items-center justify-between border p-5 text-left transition-all",
                selected
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                  : "border-[#d4d4d4] hover:border-[#1a1a1a]"
              )}
            >
              <div>
                <p className="font-sans text-sm font-medium">{p.label}</p>
                <p className={clsx("font-sans text-xs mt-0.5", selected ? "text-[#ccc]" : "text-[#888]")}>
                  {p.detail}
                </p>
              </div>
              <span className="font-sans text-base font-medium">{p.price}</span>
            </button>
          )
        })}
      </div>

      {/* Refund notice */}
      <div className="bg-[#f9f9f9] border border-[#e5e5e5] px-5 py-4">
        <p className="font-sans text-xs text-[#555] leading-relaxed">
          <strong>7-day money-back guarantee.</strong> If you are not happy with the memorial page,
          contact us within 7 days of creation for a full refund at{" "}
          <a href="mailto:lifeinlovingmemory@gmail.com" className="underline">
            lifeinlovingmemory@gmail.com
          </a>
          .
        </p>
      </div>

      {submitError && (
        <p className="font-sans text-sm text-red-500">{submitError}</p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={submitting || !data.plan}
        className="w-full bg-[#1a1a1a] text-white font-sans text-sm tracking-wide py-4 hover:bg-[#333] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Preparing checkout…" : "Continue to payment →"}
      </button>

      <p className="font-sans text-xs text-[#888] text-center">
        Supports Apple Pay, Google Pay, and all major cards.
      </p>
    </section>
  )
}
