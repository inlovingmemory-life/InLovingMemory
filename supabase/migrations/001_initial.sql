-- ─── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─── Memorials ────────────────────────────────────────────────────────────────
create table if not exists memorials (
  id                  uuid primary key default gen_random_uuid(),
  slug                text unique not null,
  visibility          text not null default 'public' check (visibility in ('public', 'private')),

  -- Contact
  contact_name        text not null,
  contact_email       text not null,
  contact_phone       text not null,

  -- Deceased
  deceased_name       text not null,
  main_photo_url      text,
  birth_date          date,
  death_date          date,
  place_of_origin     text,
  cause_of_death      text,
  religion            text,
  occupation          text,
  children            text,
  partner             text,

  -- Life story
  story_childhood     text,
  story_adult         text,
  story_later         text,

  -- JSONB fields
  who_they_were       jsonb,
  music_links         jsonb default '[]',
  external_links      jsonb default '[]',
  donation_links      jsonb default '{}',
  charity_info        jsonb default '{}',

  -- Service
  service_info        text,

  -- Payment
  payment_status      text not null default 'pending' check (payment_status in ('pending', 'active', 'cancelled', 'refunded')),
  plan                text check (plan in ('monthly', 'yearly', 'one_time')),

  -- Visibility control
  is_hidden           boolean not null default false,

  -- V2 hooks (nullable, not used in V1)
  password_hash       text,
  family_account_id   uuid,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_memorials_slug         on memorials (slug);
create index if not exists idx_memorials_visibility   on memorials (visibility);
create index if not exists idx_memorials_payment_status on memorials (payment_status);
create index if not exists idx_memorials_deceased_name on memorials (lower(deceased_name));

-- ─── Media ────────────────────────────────────────────────────────────────────
create table if not exists media (
  id                  uuid primary key default gen_random_uuid(),
  memorial_id         uuid not null references memorials (id) on delete cascade,
  file_url            text not null,
  file_type           text not null check (file_type in ('image', 'video')),
  caption             text,
  section             text not null check (section in ('main', 'gallery', 'childhood', 'adult', 'later', 'community', 'qr')),
  uploaded_by_type    text not null check (uploaded_by_type in ('family', 'community')),
  created_at          timestamptz not null default now()
);

create index if not exists idx_media_memorial_id on media (memorial_id);
create index if not exists idx_media_section      on media (section);

-- ─── Community Posts ──────────────────────────────────────────────────────────
create table if not exists community_posts (
  id                  uuid primary key default gen_random_uuid(),
  memorial_id         uuid not null references memorials (id) on delete cascade,
  type                text not null check (type in ('memory', 'photo', 'message', 'candle')),
  name                text,
  email               text,
  relation            text,
  content             text,
  media_urls          jsonb default '[]',
  status              text not null default 'active' check (status in ('active', 'removed')),
  created_at          timestamptz not null default now()
);

create index if not exists idx_community_posts_memorial_id on community_posts (memorial_id);
create index if not exists idx_community_posts_type        on community_posts (type);
create index if not exists idx_community_posts_status      on community_posts (status);

-- ─── Private Family Messages ──────────────────────────────────────────────────
create table if not exists private_family_messages (
  id                  uuid primary key default gen_random_uuid(),
  memorial_id         uuid not null references memorials (id) on delete cascade,
  sender_name         text not null,
  sender_email        text not null,
  relation            text,
  message             text not null,
  emailed_to_family   boolean not null default false,
  created_at          timestamptz not null default now()
);

create index if not exists idx_private_messages_memorial_id on private_family_messages (memorial_id);

-- ─── Reports ──────────────────────────────────────────────────────────────────
create table if not exists reports (
  id                       uuid primary key default gen_random_uuid(),
  memorial_id              uuid not null references memorials (id) on delete cascade,
  reported_content_type    text not null check (reported_content_type in ('memory', 'photo', 'message', 'candle')),
  reported_content_id      uuid not null,
  reason                   text,
  reporter_email           text,
  status                   text not null default 'open' check (status in ('open', 'resolved')),
  created_at               timestamptz not null default now()
);

create index if not exists idx_reports_memorial_id on reports (memorial_id);
create index if not exists idx_reports_status      on reports (status);

-- ─── Flower Orders ────────────────────────────────────────────────────────────
create table if not exists flower_orders (
  id                       uuid primary key default gen_random_uuid(),
  memorial_id              uuid not null references memorials (id) on delete cascade,
  sender_name              text not null,
  sender_email             text not null,
  card_message             text,
  flower_type_preference   text,
  amount_paid              integer not null, -- in cents
  stripe_payment_id        text,
  status                   text not null default 'new' check (status in ('new', 'fulfilled')),
  created_at               timestamptz not null default now()
);

create index if not exists idx_flower_orders_memorial_id on flower_orders (memorial_id);
create index if not exists idx_flower_orders_status      on flower_orders (status);

-- ─── Payments ─────────────────────────────────────────────────────────────────
create table if not exists payments (
  id                          uuid primary key default gen_random_uuid(),
  memorial_id                 uuid not null references memorials (id) on delete cascade,
  stripe_customer_id          text,
  stripe_checkout_session_id  text,
  stripe_subscription_id      text,
  plan                        text not null check (plan in ('monthly', 'yearly', 'one_time')),
  amount                      integer not null, -- in cents
  status                      text not null default 'pending',
  payment_count               integer not null default 0, -- for auto-cancel after N payments
  created_at                  timestamptz not null default now()
);

create index if not exists idx_payments_memorial_id           on payments (memorial_id);
create index if not exists idx_payments_stripe_subscription_id on payments (stripe_subscription_id);

-- ─── Updated_at trigger ───────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger memorials_updated_at
  before update on memorials
  for each row execute function update_updated_at();
