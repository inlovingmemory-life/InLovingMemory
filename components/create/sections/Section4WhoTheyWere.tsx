"use client"

import { Textarea } from "@/components/ui/Input"
import type { CreateFormData, WhoTheyWere } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
}

const fields: { key: keyof WhoTheyWere; label: string; placeholder: string }[] = [
  {
    key: "how_remembered",
    label: "How they wanted to be remembered",
    placeholder: "In their own words, or how you feel they'd answer this…",
  },
  {
    key: "favorite_memories",
    label: "Favorite memories",
    placeholder: "Moments that come to mind right away…",
  },
  {
    key: "important_relationships",
    label: "Most important friendships and relationships",
    placeholder: "The people who mattered most to them…",
  },
  {
    key: "pets",
    label: "Pets they loved",
    placeholder: "Names, types, stories…",
  },
  {
    key: "influences",
    label: "People who influenced them most",
    placeholder: "Who shaped who they became…",
  },
  {
    key: "favorite_quote",
    label: "A favorite quote from them",
    placeholder: "Something they said, often or just once…",
  },
  {
    key: "favorite_story",
    label: "A favorite story involving them",
    placeholder: "One that captures who they were…",
  },
]

export default function Section4WhoTheyWere({ data, onChange }: Props) {
  function handleFieldChange(key: keyof WhoTheyWere, value: string) {
    onChange("who_they_were", { ...data.who_they_were, [key]: value })
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">Who they were</h2>
        <p className="font-sans text-sm text-[#888]">
          All of these are optional. Answer what feels natural.
        </p>
      </div>

      {fields.map((f) => (
        <Textarea
          key={f.key}
          label={f.label}
          value={(data.who_they_were?.[f.key] as string) || ""}
          onChange={(e) => handleFieldChange(f.key, e.target.value)}
          placeholder={f.placeholder}
          className="min-h-[100px]"
        />
      ))}
    </section>
  )
}
