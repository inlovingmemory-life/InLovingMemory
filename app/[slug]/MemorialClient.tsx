"use client"

import type { Memorial, MediaItem, CommunityPost, ExternalLink } from "@/types"
import Link from "next/link"
import { format } from "date-fns"
import CandleSection from "@/components/memorial/CandleSection"
import CommunitySection from "@/components/memorial/CommunitySection"
import PhotoGallery from "@/components/memorial/PhotoGallery"
import MusicSection from "@/components/memorial/MusicSection"
import FlowerOrder from "@/components/memorial/FlowerOrder"
import PrivateMessageForm from "@/components/memorial/PrivateMessageForm"
import { Globe, ExternalLink as ExternalLinkIcon, Play, Link as LinkIcon } from "lucide-react"

interface Props {
  memorial: Memorial
  media: MediaItem[]
  communityPosts: CommunityPost[]
}

function formatDate(d?: string | null) {
  if (!d) return ""
  try { return format(new Date(d), "MMMM d, yyyy") } catch { return d }
}

function formatYear(d?: string | null) {
  if (!d) return ""
  try { return format(new Date(d), "yyyy") } catch { return d }
}

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === "youtube" || platform === "interview") return <Play size={14} />
  if (platform === "instagram" || platform === "facebook") return <LinkIcon size={14} />
  return <ExternalLinkIcon size={14} />
}

function hasDonationLinks(links: Memorial["donation_links"]): boolean {
  if (!links) return false
  return !!(links.gofundme || links.venmo || links.cashapp || links.paypal || links.qr_code_url)
}

export default function MemorialClient({ memorial, media, communityPosts }: Props) {
  const galleryPhotos = media.filter((m) => m.section === "gallery" && m.uploaded_by_type === "family")
  const childhoodPhoto = media.find((m) => m.section === "childhood")
  const adultPhoto = media.find((m) => m.section === "adult")
  const laterPhoto = media.find((m) => m.section === "later")
  const qrCode = media.find((m) => m.section === "qr")

  const candles = communityPosts.filter((p) => p.type === "candle")
  const photos = communityPosts.filter((p) => p.type === "photo")
  const conversationPosts = communityPosts.filter((p) => p.type === "memory" || p.type === "message")

  const externalLinks = (memorial.external_links || []) as ExternalLink[]
  const musicLinks = memorial.music_links || []

  const dates = [formatYear(memorial.birth_date), formatYear(memorial.death_date)]
    .filter(Boolean)
    .join(" – ")

  const hasDonations = hasDonationLinks(memorial.donation_links)
  const hasCharity = !!(memorial.charity_info?.name)
  const hasService = !!memorial.service_info
  const hasSupportSection = hasDonations || hasCharity || hasService

  return (
    <div className="min-h-screen">
      {/* Minimal top bar */}
      <div className="border-b border-[#e5e5e5] px-5 py-3.5 flex items-center justify-between">
        <Link href="/" className="font-sans text-sm text-[#888] hover:text-[#1a1a1a] transition-colors">
          InLovingMemory
        </Link>
        <Link href="/create" className="font-sans text-xs text-[#888] hover:text-[#1a1a1a] transition-colors">
          Create a memorial
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* ── LEFT COLUMN (sticky) ─────────────────────────────────── */}
          <aside className="lg:w-72 flex-shrink-0">
            <div className="lg:sticky lg:top-10 flex flex-col gap-5">
              {/* Main photo */}
              {memorial.main_photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={memorial.main_photo_url}
                  alt={memorial.deceased_name}
                  className="w-full aspect-square object-cover"
                />
              ) : (
                <div className="w-full aspect-square bg-[#f5f5f5] flex items-center justify-center">
                  <span className="font-sans text-4xl text-[#ccc]">
                    {memorial.deceased_name.charAt(0)}
                  </span>
                </div>
              )}

              {/* Name and dates */}
              <div>
                <h1 className="text-2xl font-normal leading-snug">{memorial.deceased_name}</h1>
                {dates && (
                  <p className="font-sans text-sm text-[#888] mt-1">{dates}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => document.getElementById("candles")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                  className="w-full font-sans text-sm bg-[#1a1a1a] text-white py-2.5 hover:bg-[#333] transition-colors"
                >
                  Light a candle
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById("community")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="w-full font-sans text-sm border border-[#d4d4d4] py-2.5 hover:border-[#1a1a1a] transition-colors"
                >
                  Share a memory
                </button>
                <PrivateMessageForm
                  memorialId={memorial.id}
                  deceasedName={memorial.deceased_name}
                />
                <FlowerOrder
                  memorialId={memorial.id}
                  deceasedName={memorial.deceased_name}
                />
              </div>

              {/* Music */}
              {musicLinks.length > 0 && (
                <MusicSection musicLinks={musicLinks} />
              )}

              {/* External links */}
              {externalLinks.length > 0 && (
                <div className="flex flex-col gap-2 border-t border-[#e5e5e5] pt-4">
                  {externalLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 font-sans text-xs text-[#555] hover:text-[#1a1a1a] transition-colors"
                    >
                      <PlatformIcon platform={link.platform} />
                      {link.label || link.platform}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* ── RIGHT COLUMN (scrolling) ─────────────────────────────── */}
          <main className="flex-1 min-w-0">

            {/* Life story */}
            {(memorial.story_childhood || memorial.story_adult || memorial.story_later) && (
              <section className="mb-10">
                <h2 className="text-base font-normal text-[#888] uppercase tracking-widest mb-8 font-sans text-xs">
                  Life story
                </h2>

                {memorial.story_childhood && (
                  <StorySection
                    title="Childhood"
                    content={memorial.story_childhood}
                    photo={childhoodPhoto}
                  />
                )}
                {memorial.story_adult && (
                  <StorySection
                    title="Adult life"
                    content={memorial.story_adult}
                    photo={adultPhoto}
                  />
                )}
                {memorial.story_later && (
                  <StorySection
                    title="Later life"
                    content={memorial.story_later}
                    photo={laterPhoto}
                  />
                )}
              </section>
            )}

            {/* Who they were */}
            {memorial.who_they_were && Object.values(memorial.who_they_were).some(Boolean) && (
              <section className="mb-10 border-t border-[#e5e5e5] pt-10">
                <h2 className="text-base font-normal text-[#888] uppercase tracking-widest mb-8 font-sans text-xs">
                  Who they were
                </h2>
                <WhoTheyWereSection data={memorial.who_they_were} />
              </section>
            )}

            {/* Photos */}
            {(galleryPhotos.length > 0 || photos.length > 0) && (
              <div className="border-t border-[#e5e5e5] pt-10 mb-10">
                <PhotoGallery
                  familyPhotos={galleryPhotos}
                  communityPhotos={photos}
                />
              </div>
            )}

            {/* Candles */}
            <div className="border-t border-[#e5e5e5] pt-10 mb-10">
              <CandleSection
                memorialId={memorial.id}
                deceasedName={memorial.deceased_name}
                initialCandles={candles}
              />
            </div>

            {/* Community */}
            <div id="community" className="border-t border-[#e5e5e5] pt-10 mb-10">
              <CommunitySection
                memorialId={memorial.id}
                deceasedName={memorial.deceased_name}
                initialPosts={conversationPosts}
              />
            </div>

            {/* Support section */}
            {hasSupportSection && (
              <section className="border-t border-[#e5e5e5] pt-10 mb-10">
                <h2 className="text-base font-normal text-[#888] uppercase tracking-widest mb-6 font-sans text-xs">
                  Memorial & support
                </h2>

                {hasService && (
                  <div className="mb-6">
                    <h3 className="font-sans text-sm font-medium mb-2">Service information</h3>
                    <p className="text-sm leading-relaxed text-[#333] whitespace-pre-line">
                      {memorial.service_info}
                    </p>
                  </div>
                )}

                {hasDonations && (
                  <div className="mb-6">
                    <h3 className="font-sans text-sm font-medium mb-3">Support the family</h3>
                    <div className="flex flex-wrap gap-3">
                      {memorial.donation_links?.gofundme && (
                        <a href={memorial.donation_links.gofundme} target="_blank" rel="noopener noreferrer"
                          className="font-sans text-sm border border-[#d4d4d4] px-4 py-2 hover:border-[#1a1a1a] transition-colors">
                          GoFundMe
                        </a>
                      )}
                      {memorial.donation_links?.venmo && (
                        <a href={memorial.donation_links.venmo} target="_blank" rel="noopener noreferrer"
                          className="font-sans text-sm border border-[#d4d4d4] px-4 py-2 hover:border-[#1a1a1a] transition-colors">
                          Venmo
                        </a>
                      )}
                      {memorial.donation_links?.cashapp && (
                        <a href={memorial.donation_links.cashapp} target="_blank" rel="noopener noreferrer"
                          className="font-sans text-sm border border-[#d4d4d4] px-4 py-2 hover:border-[#1a1a1a] transition-colors">
                          Cash App
                        </a>
                      )}
                      {memorial.donation_links?.paypal && (
                        <a href={memorial.donation_links.paypal} target="_blank" rel="noopener noreferrer"
                          className="font-sans text-sm border border-[#d4d4d4] px-4 py-2 hover:border-[#1a1a1a] transition-colors">
                          PayPal
                        </a>
                      )}
                    </div>

                    {memorial.donation_links?.qr_code_url && (
                      <div className="mt-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={memorial.donation_links.qr_code_url}
                          alt="Payment QR code"
                          className="w-32 h-32 border border-[#e5e5e5] p-2"
                        />
                      </div>
                    )}
                  </div>
                )}

                {hasCharity && (
                  <div>
                    <h3 className="font-sans text-sm font-medium mb-2">A cause they cared about</h3>
                    <p className="font-sans text-sm text-[#1a1a1a] font-medium">
                      {memorial.charity_info?.name}
                    </p>
                    {memorial.charity_info?.reason && (
                      <p className="text-sm text-[#555] mt-1 leading-relaxed">
                        {memorial.charity_info.reason}
                      </p>
                    )}
                    {memorial.charity_info?.url && (
                      <a
                        href={memorial.charity_info.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-3 font-sans text-sm border border-[#1a1a1a] px-4 py-2 hover:bg-[#1a1a1a] hover:text-white transition-colors"
                      >
                        Donate →
                      </a>
                    )}
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function StorySection({
  title,
  content,
  photo,
}: {
  title: string
  content: string
  photo?: MediaItem
}) {
  return (
    <div className="flex flex-col sm:flex-row gap-6 mb-10 last:mb-0">
      <div className="flex-1">
        <h3 className="font-sans text-xs text-[#888] uppercase tracking-wider mb-3">{title}</h3>
        <p className="text-sm leading-[1.85] text-[#222] whitespace-pre-line">{content}</p>
      </div>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.file_url}
          alt={title}
          className="w-full sm:w-44 h-44 object-cover flex-shrink-0 self-start"
        />
      )}
    </div>
  )
}

function WhoTheyWereSection({ data }: { data: NonNullable<Memorial["who_they_were"]> }) {
  const fields: { key: keyof typeof data; label: string }[] = [
    { key: "how_remembered", label: "How they wanted to be remembered" },
    { key: "favorite_memories", label: "Favorite memories" },
    { key: "important_relationships", label: "People who mattered most" },
    { key: "pets", label: "Pets they loved" },
    { key: "influences", label: "Who influenced them" },
    { key: "favorite_story", label: "A favorite story" },
  ]

  return (
    <div className="flex flex-col gap-8">
      {data.favorite_quote && (
        <blockquote className="border-l-2 border-[#1a1a1a] pl-5 py-1">
          <p className="text-lg font-normal italic leading-relaxed text-[#1a1a1a]">
            &ldquo;{data.favorite_quote}&rdquo;
          </p>
        </blockquote>
      )}
      {fields.map((f) => {
        const val = data[f.key]
        if (!val) return null
        return (
          <div key={f.key}>
            <h3 className="font-sans text-xs text-[#888] uppercase tracking-wider mb-2">{f.label}</h3>
            <p className="text-sm leading-[1.85] text-[#222] whitespace-pre-line">{val}</p>
          </div>
        )
      })}
    </div>
  )
}
