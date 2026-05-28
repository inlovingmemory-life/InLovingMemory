// ─── Memorial ─────────────────────────────────────────────────────────────────

export type Visibility = "public" | "private"
export type Plan = "monthly" | "yearly" | "one_time"
export type PaymentStatus = "pending" | "active" | "cancelled" | "refunded"

export interface WhoTheyWere {
  how_remembered?: string
  favorite_memories?: string
  important_relationships?: string
  pets?: string
  influences?: string
  favorite_quote?: string
  favorite_story?: string
}

export interface MusicLink {
  url: string
  label?: string
}

export interface ExternalLink {
  url: string
  platform: string // instagram | facebook | youtube | interview | writing | archived | other
  label?: string
}

export interface DonationLinks {
  gofundme?: string
  venmo?: string
  cashapp?: string
  paypal?: string
  qr_code_url?: string
}

export interface CharityInfo {
  name?: string
  url?: string
  reason?: string
}

export interface Memorial {
  id: string
  slug: string
  visibility: Visibility
  contact_name: string
  contact_email: string
  contact_phone: string
  deceased_name: string
  main_photo_url?: string
  birth_date?: string
  death_date?: string
  place_of_origin?: string
  cause_of_death?: string
  religion?: string
  occupation?: string
  children?: string
  partner?: string
  story_childhood?: string
  story_adult?: string
  story_later?: string
  who_they_were?: WhoTheyWere
  music_links?: MusicLink[]
  external_links?: ExternalLink[]
  service_info?: string
  donation_links?: DonationLinks
  charity_info?: CharityInfo
  payment_status: PaymentStatus
  plan?: Plan
  is_hidden: boolean
  created_at: string
  updated_at: string
  // V2 hooks
  password_hash?: string | null
  family_account_id?: string | null
}

// ─── Media ────────────────────────────────────────────────────────────────────

export type MediaType = "image" | "video"
export type Section =
  | "main"
  | "gallery"
  | "childhood"
  | "adult"
  | "later"
  | "community"
  | "qr"
export type UploadedByType = "family" | "community"

export interface MediaItem {
  id: string
  memorial_id: string
  file_url: string
  file_type: MediaType
  caption?: string
  section: Section
  uploaded_by_type: UploadedByType
  created_at: string
}

// ─── Community ────────────────────────────────────────────────────────────────

export type PostType = "memory" | "photo" | "message" | "candle"
export type PostStatus = "active" | "removed"

export interface CommunityPost {
  id: string
  memorial_id: string
  type: PostType
  name?: string
  email?: string
  relation?: string
  content?: string
  media_urls?: string[]
  status: PostStatus
  created_at: string
}

// ─── Private Messages ─────────────────────────────────────────────────────────

export interface PrivateFamilyMessage {
  id: string
  memorial_id: string
  sender_name: string
  sender_email: string
  relation?: string
  message: string
  emailed_to_family: boolean
  created_at: string
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export type ReportStatus = "open" | "resolved"
export type ReportedContentType = "memory" | "photo" | "message" | "candle"

export interface Report {
  id: string
  memorial_id: string
  reported_content_type: ReportedContentType
  reported_content_id: string
  reason?: string
  reporter_email?: string
  status: ReportStatus
  created_at: string
}

// ─── Flowers ──────────────────────────────────────────────────────────────────

export type FlowerOrderStatus = "new" | "fulfilled"

export interface FlowerOrder {
  id: string
  memorial_id: string
  sender_name: string
  sender_email: string
  card_message?: string
  flower_type_preference?: string
  amount_paid: number
  stripe_payment_id?: string
  status: FlowerOrderStatus
  created_at: string
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export type PaymentPlan = Plan

export interface Payment {
  id: string
  memorial_id: string
  stripe_customer_id?: string
  stripe_checkout_session_id?: string
  stripe_subscription_id?: string
  plan: PaymentPlan
  amount: number
  status: string
  payment_count: number
  created_at: string
}

// ─── Form State ───────────────────────────────────────────────────────────────

export interface CreateFormData {
  // Section 1
  contact_name: string
  contact_email: string
  contact_phone: string
  // Section 2
  deceased_name: string
  main_photo: File | null
  additional_files: File[]
  external_video_links: string[]
  birth_date: string
  death_date: string
  place_of_origin: string
  cause_of_death: string
  religion: string
  occupation: string
  children: string
  partner: string
  // Section 3
  story_childhood: string
  story_childhood_photo: File | null
  story_adult: string
  story_adult_photo: File | null
  story_later: string
  story_later_photo: File | null
  // Section 4
  who_they_were: WhoTheyWere
  // Section 5
  music_links: MusicLink[]
  external_links: ExternalLink[]
  // Section 6
  service_info: string
  donation_links: DonationLinks
  charity_info: CharityInfo
  // Section 7
  visibility: Visibility
  // Section 8
  legal_confirmed: boolean
  // Section 9
  plan: Plan | null
}
