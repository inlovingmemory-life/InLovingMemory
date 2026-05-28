"use client"

import { Input } from "@/components/ui/Input"
import FileUpload from "@/components/create/FileUpload"
import type { CreateFormData } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
  errors: Partial<Record<keyof CreateFormData, string>>
}

export default function Section2AboutThem({ data, onChange, errors }: Props) {
  function handleAddVideoLink() {
    onChange("external_video_links", [...data.external_video_links, ""])
  }

  function handleVideoLinkChange(index: number, value: string) {
    const updated = [...data.external_video_links]
    updated[index] = value
    onChange("external_video_links", updated)
  }

  function handleRemoveVideoLink(index: number) {
    onChange("external_video_links", data.external_video_links.filter((_, i) => i !== index))
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">About them</h2>
        <p className="font-sans text-sm text-[#888]">The basic details that will appear on the memorial page.</p>
      </div>

      <Input
        label="Name"
        required
        value={data.deceased_name}
        onChange={(e) => onChange("deceased_name", e.target.value)}
        placeholder="Full name"
        error={errors.deceased_name}
      />

      <FileUpload
        label="Main photo"
        hint="This is the primary portrait displayed on the memorial."
        accept="image/*"
        maxFiles={1}
        maxSizeMB={25}
        onFiles={(files) => onChange("main_photo", files[0] || null)}
      />

      <FileUpload
        label="Additional photos and videos"
        hint="Up to 10 files. Images and short videos, max 25 MB each."
        accept="image/*,video/*"
        maxFiles={10}
        maxSizeMB={25}
        multiple
        onFiles={(files) => onChange("additional_files", files)}
      />

      {/* External video links */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-sans font-medium text-[#1a1a1a]">
          External video links{" "}
          <span className="font-normal text-[#888]">(optional)</span>
        </label>
        <p className="text-xs font-sans text-[#888]">YouTube, Vimeo, or other direct video URLs.</p>
        {data.external_video_links.map((link, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="url"
              value={link}
              onChange={(e) => handleVideoLinkChange(i, e.target.value)}
              placeholder="https://youtube.com/..."
              className="flex-1 border border-[#d4d4d4] px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-[#1a1a1a] transition-colors"
            />
            <button
              type="button"
              onClick={() => handleRemoveVideoLink(i)}
              className="font-sans text-xs text-[#888] hover:text-red-500 px-3 border border-[#d4d4d4] transition-colors"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddVideoLink}
          className="font-sans text-sm text-[#1a1a1a] underline self-start hover:text-[#555] transition-colors"
        >
          + Add video link
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Input
          label="Date of birth"
          type="date"
          value={data.birth_date}
          onChange={(e) => onChange("birth_date", e.target.value)}
        />
        <Input
          label="Date of passing"
          type="date"
          value={data.death_date}
          onChange={(e) => onChange("death_date", e.target.value)}
        />
      </div>

      <Input
        label="Place of birth / origin"
        value={data.place_of_origin}
        onChange={(e) => onChange("place_of_origin", e.target.value)}
        placeholder="City, country"
      />

      <div className="border-t border-[#e5e5e5] pt-6">
        <p className="font-sans text-sm text-[#888] mb-5">Optional — only include what feels right.</p>
        <div className="flex flex-col gap-5">
          <Input
            label="Cause of death"
            value={data.cause_of_death}
            onChange={(e) => onChange("cause_of_death", e.target.value)}
            placeholder="Optional"
          />
          <Input
            label="Religion / faith"
            value={data.religion}
            onChange={(e) => onChange("religion", e.target.value)}
            placeholder="Optional"
          />
          <Input
            label="Occupation"
            value={data.occupation}
            onChange={(e) => onChange("occupation", e.target.value)}
            placeholder="Optional"
          />
          <Input
            label="Children"
            value={data.children}
            onChange={(e) => onChange("children", e.target.value)}
            placeholder="Names or number"
          />
          <Input
            label="Partner / spouse"
            value={data.partner}
            onChange={(e) => onChange("partner", e.target.value)}
            placeholder="Optional"
          />
        </div>
      </div>
    </section>
  )
}
