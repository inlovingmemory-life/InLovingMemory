"use client"

import { useState, useCallback } from "react"
import type { CreateFormData } from "@/types"
import Section1YourInfo from "./sections/Section1YourInfo"
import Section2AboutThem from "./sections/Section2AboutThem"
import Section3LifeStory from "./sections/Section3LifeStory"
import Section4WhoTheyWere from "./sections/Section4WhoTheyWere"
import Section5MusicLinks from "./sections/Section5MusicLinks"
import Section6ServiceSupport from "./sections/Section6ServiceSupport"
import Section7Visibility from "./sections/Section7Visibility"
import Section8Legal from "./sections/Section8Legal"
import Section9Review from "./sections/Section9Review"

const EMPTY_FORM: CreateFormData = {
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  deceased_name: "",
  main_photo: null,
  additional_files: [],
  external_video_links: [],
  birth_date: "",
  death_date: "",
  place_of_origin: "",
  cause_of_death: "",
  religion: "",
  occupation: "",
  children: "",
  partner: "",
  story_childhood: "",
  story_childhood_photo: null,
  story_adult: "",
  story_adult_photo: null,
  story_later: "",
  story_later_photo: null,
  who_they_were: {},
  music_links: [],
  external_links: [],
  service_info: "",
  donation_links: {},
  charity_info: {},
  visibility: "public",
  legal_confirmed: false,
  plan: null,
}

const SECTIONS = [
  { id: 1, label: "Your info" },
  { id: 2, label: "About them" },
  { id: 3, label: "Life story" },
  { id: 4, label: "Who they were" },
  { id: 5, label: "Music & links" },
  { id: 6, label: "Service & support" },
  { id: 7, label: "Visibility" },
  { id: 8, label: "Legal" },
  { id: 9, label: "Review & pay" },
]

async function uploadFile(file: File, folder: string): Promise<string> {
  const fd = new FormData()
  fd.append("file", file)
  fd.append("folder", folder)
  const res = await fetch("/api/upload", { method: "POST", body: fd })
  if (!res.ok) throw new Error("Upload failed")
  const data = await res.json()
  return data.url as string
}

export default function CreateForm() {
  const [form, setForm] = useState<CreateFormData>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof CreateFormData, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [currentSection, setCurrentSection] = useState(1)

  const handleChange = useCallback(
    (field: keyof CreateFormData, value: unknown) => {
      setForm((prev) => ({ ...prev, [field]: value }))
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    },
    []
  )

  function validate(): boolean {
    const errs: Partial<Record<keyof CreateFormData, string>> = {}

    if (!form.contact_name.trim()) errs.contact_name = "Required"
    if (!form.contact_email.trim()) errs.contact_email = "Required"
    if (!form.contact_phone.trim()) errs.contact_phone = "Required"
    if (!form.deceased_name.trim()) errs.deceased_name = "Required"
    if (!form.legal_confirmed) errs.legal_confirmed = "You must confirm before continuing."
    if (!form.plan) errs.plan = "Please choose a plan."

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSubmit() {
    if (!validate()) {
      setSubmitError("Please fill in all required fields.")
      // Scroll to first error
      const firstErrorSection = getFirstErrorSection()
      if (firstErrorSection) setCurrentSection(firstErrorSection)
      return
    }

    setSubmitting(true)
    setSubmitError("")

    try {
      // Upload files
      let main_photo_url: string | undefined
      if (form.main_photo) {
        main_photo_url = await uploadFile(form.main_photo, "photos")
      }

      const media_items: { url: string; type: string; caption?: string; section: string }[] = []

      // Additional files
      for (const file of form.additional_files) {
        const url = await uploadFile(file, "photos")
        media_items.push({
          url,
          type: file.type.startsWith("video/") ? "video" : "image",
          section: "gallery",
        })
      }

      // Story photos
      const storyPhotoMap: [File | null, string][] = [
        [form.story_childhood_photo, "childhood"],
        [form.story_adult_photo, "adult"],
        [form.story_later_photo, "later"],
      ]

      for (const [file, section] of storyPhotoMap) {
        if (file) {
          const url = await uploadFile(file, "photos")
          media_items.push({ url, type: "image", section })
        }
      }

      // QR code
      const qrFile = (form.donation_links as Record<string, unknown>)?._qr_file as File | null
      let qrUrl: string | undefined
      if (qrFile instanceof File) {
        qrUrl = await uploadFile(qrFile, "qr")
        media_items.push({ url: qrUrl, type: "image", section: "qr" })
      }

      // Strip file object from donation_links before sending
      const donationLinks = { ...form.donation_links }
      delete (donationLinks as Record<string, unknown>)._qr_file
      if (qrUrl) (donationLinks as Record<string, unknown>).qr_code_url = qrUrl

      const payload = {
        contact_name: form.contact_name,
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
        deceased_name: form.deceased_name,
        main_photo_url,
        birth_date: form.birth_date || null,
        death_date: form.death_date || null,
        place_of_origin: form.place_of_origin || null,
        cause_of_death: form.cause_of_death || null,
        religion: form.religion || null,
        occupation: form.occupation || null,
        children: form.children || null,
        partner: form.partner || null,
        story_childhood: form.story_childhood || null,
        story_adult: form.story_adult || null,
        story_later: form.story_later || null,
        who_they_were: form.who_they_were,
        music_links: form.music_links,
        external_links: [
          ...form.external_links,
          ...form.external_video_links
            .filter(Boolean)
            .map((url) => ({ url, platform: "youtube", label: "" })),
        ],
        service_info: form.service_info || null,
        donation_links: donationLinks,
        charity_info: form.charity_info,
        visibility: form.visibility,
        plan: form.plan,
        media_items,
      }

      const res = await fetch("/api/memorials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")

      // Redirect to Stripe checkout
      window.location.href = data.checkoutUrl
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  function getFirstErrorSection(): number | null {
    if (errors.contact_name || errors.contact_email || errors.contact_phone) return 1
    if (errors.deceased_name) return 2
    if (errors.legal_confirmed) return 8
    if (errors.plan) return 9
    return null
  }

  function scrollToSection(id: number) {
    const el = document.getElementById(`section-${id}`)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
    setCurrentSection(id)
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      {/* Progress nav */}
      <nav className="flex gap-2 flex-wrap mb-12">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollToSection(s.id)}
            className={`font-sans text-xs px-3 py-1.5 border transition-colors ${
              currentSection === s.id
                ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                : "border-[#d4d4d4] text-[#888] hover:border-[#1a1a1a] hover:text-[#1a1a1a]"
            }`}
          >
            {s.id}. {s.label}
          </button>
        ))}
      </nav>

      <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-16">
        <div id="section-1" onFocus={() => setCurrentSection(1)}>
          <Section1YourInfo data={form} onChange={handleChange} errors={errors} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-2" onFocus={() => setCurrentSection(2)}>
          <Section2AboutThem data={form} onChange={handleChange} errors={errors} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-3" onFocus={() => setCurrentSection(3)}>
          <Section3LifeStory data={form} onChange={handleChange} errors={errors} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-4" onFocus={() => setCurrentSection(4)}>
          <Section4WhoTheyWere data={form} onChange={handleChange} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-5" onFocus={() => setCurrentSection(5)}>
          <Section5MusicLinks data={form} onChange={handleChange} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-6" onFocus={() => setCurrentSection(6)}>
          <Section6ServiceSupport data={form} onChange={handleChange} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-7" onFocus={() => setCurrentSection(7)}>
          <Section7Visibility data={form} onChange={handleChange} />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-8" onFocus={() => setCurrentSection(8)}>
          <Section8Legal
            data={form}
            onChange={handleChange}
            error={errors.legal_confirmed}
          />
        </div>

        <hr className="border-[#e5e5e5]" />

        <div id="section-9" onFocus={() => setCurrentSection(9)}>
          <Section9Review
            data={form}
            onChange={handleChange}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitError={submitError}
          />
        </div>
      </form>
    </div>
  )
}
