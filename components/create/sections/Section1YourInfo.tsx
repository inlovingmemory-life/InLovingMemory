"use client"

import { Input } from "@/components/ui/Input"
import type { CreateFormData } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
  errors: Partial<Record<keyof CreateFormData, string>>
}

export default function Section1YourInfo({ data, onChange, errors }: Props) {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">Your information</h2>
        <p className="font-sans text-sm text-[#888]">
          This is how we reach you. Your contact email will also receive messages sent privately through the memorial.
        </p>
      </div>

      <Input
        label="Your name"
        required
        value={data.contact_name}
        onChange={(e) => onChange("contact_name", e.target.value)}
        placeholder="Full name"
        error={errors.contact_name}
      />
      <Input
        label="Email"
        type="email"
        required
        value={data.contact_email}
        onChange={(e) => onChange("contact_email", e.target.value)}
        placeholder="your@email.com"
        error={errors.contact_email}
      />
      <Input
        label="Phone"
        type="tel"
        required
        value={data.contact_phone}
        onChange={(e) => onChange("contact_phone", e.target.value)}
        placeholder="Phone number"
        error={errors.contact_phone}
      />
    </section>
  )
}
