"use client"

import { Input, Textarea } from "@/components/ui/Input"
import FileUpload from "@/components/create/FileUpload"
import type { CreateFormData } from "@/types"

interface Props {
  data: CreateFormData
  onChange: (field: keyof CreateFormData, value: unknown) => void
}

export default function Section6ServiceSupport({ data, onChange }: Props) {
  function updateDonation(key: string, value: string) {
    onChange("donation_links", { ...data.donation_links, [key]: value })
  }
  function updateCharity(key: string, value: string) {
    onChange("charity_info", { ...data.charity_info, [key]: value })
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-normal mb-1">Memorial service and support</h2>
        <p className="font-sans text-sm text-[#888]">
          All optional. Only sections you fill in will appear on the memorial page.
          We do not collect donations — links open externally.
        </p>
      </div>

      <Textarea
        label="Memorial service information"
        value={data.service_info}
        onChange={(e) => onChange("service_info", e.target.value)}
        placeholder="Date, time, location, or any service details…"
        className="min-h-[100px]"
      />

      <div className="flex flex-col gap-4 border-t border-[#e5e5e5] pt-5">
        <label className="text-sm font-sans font-medium text-[#1a1a1a]">
          Family fund links{" "}
          <span className="font-normal text-[#888]">(optional)</span>
        </label>

        <Input
          label="GoFundMe"
          type="url"
          value={data.donation_links?.gofundme || ""}
          onChange={(e) => updateDonation("gofundme", e.target.value)}
          placeholder="https://gofundme.com/…"
        />
        <Input
          label="Venmo"
          type="url"
          value={data.donation_links?.venmo || ""}
          onChange={(e) => updateDonation("venmo", e.target.value)}
          placeholder="https://venmo.com/…"
        />
        <Input
          label="Cash App"
          type="url"
          value={data.donation_links?.cashapp || ""}
          onChange={(e) => updateDonation("cashapp", e.target.value)}
          placeholder="https://cash.app/…"
        />
        <Input
          label="PayPal"
          type="url"
          value={data.donation_links?.paypal || ""}
          onChange={(e) => updateDonation("paypal", e.target.value)}
          placeholder="https://paypal.me/…"
        />
        <FileUpload
          label="QR code for family payment (optional)"
          hint="Upload an image of a payment QR code."
          accept="image/*"
          maxFiles={1}
          maxSizeMB={25}
          onFiles={(files) => onChange("donation_links", { ...data.donation_links, _qr_file: files[0] || null })}
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-[#e5e5e5] pt-5">
        <label className="text-sm font-sans font-medium text-[#1a1a1a]">
          Favorite charity{" "}
          <span className="font-normal text-[#888]">(optional)</span>
        </label>

        <Input
          label="Charity name"
          value={data.charity_info?.name || ""}
          onChange={(e) => updateCharity("name", e.target.value)}
          placeholder="Name of charity or cause"
        />
        <Input
          label="Donation link"
          type="url"
          value={data.charity_info?.url || ""}
          onChange={(e) => updateCharity("url", e.target.value)}
          placeholder="https://…"
        />
        <Textarea
          label="Why they loved it"
          value={data.charity_info?.reason || ""}
          onChange={(e) => updateCharity("reason", e.target.value)}
          placeholder="Why this cause mattered to them…"
          className="min-h-[80px]"
        />
      </div>
    </section>
  )
}
