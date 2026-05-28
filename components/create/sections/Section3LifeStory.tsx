"use client"

import { Textarea } from "@/components/ui/Input"
import FileUpload from "@/components/create/FileUpload"
import type { CreateFormData } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
  errors: Partial<Record<keyof CreateFormData, string>>
}

const sections = [
  {
    field: "story_childhood" as keyof CreateFormData,
    photoField: "story_childhood_photo" as keyof CreateFormData,
    label: "Childhood / Early life",
    placeholder: "Where did they grow up? What shaped their early years?",
  },
  {
    field: "story_adult" as keyof CreateFormData,
    photoField: "story_adult_photo" as keyof CreateFormData,
    label: "Adult life",
    placeholder: "Career, relationships, milestones, where they lived…",
  },
  {
    field: "story_later" as keyof CreateFormData,
    photoField: "story_later_photo" as keyof CreateFormData,
    label: "Later life",
    placeholder: "Their later years, what they valued, how they spent their time…",
  },
]

export default function Section3LifeStory({ data, onChange, errors }: Props) {
  return (
    <section className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-normal mb-1">Their life story</h2>
        <p className="font-sans text-sm text-[#888]">
          Write as much or as little as you like. Each section can optionally include a photo displayed beside it.
        </p>
      </div>

      {sections.map((s) => (
        <div key={s.field} className="flex flex-col gap-4 pb-8 border-b border-[#e5e5e5] last:border-0 last:pb-0">
          <Textarea
            label={s.label}
            value={(data[s.field] as string) || ""}
            onChange={(e) => onChange(s.field, e.target.value)}
            placeholder={s.placeholder}
            className="min-h-[160px]"
            error={errors[s.field] as string | undefined}
          />
          <FileUpload
            label="Photo from this time (optional)"
            hint="Displayed beside this section on the memorial page."
            accept="image/*"
            maxFiles={1}
            maxSizeMB={25}
            onFiles={(files) => onChange(s.photoField, files[0] || null)}
          />
        </div>
      ))}
    </section>
  )
}
