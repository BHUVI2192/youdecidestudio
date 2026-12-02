-- YouDecide Studio · Creator onboarding
-- All access happens through the `invite-api` Edge Function (service role, server side).
-- RLS is ON for every table and there are NO policies for anon/authenticated,
-- so the public anon key can read and write nothing directly.

create extension if not exists pgcrypto;

-- ───────────────────────────── invitations ─────────────────────────────
create table if not exists public.invitations (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  token_hash    text,                         -- sha256(hex) of the secret ?t= token
  require_token boolean not null default true,
  creator_name  text not null check (char_length(creator_name) between 1 and 60),
  creator_email text,
  source        text,                         -- 'instagram' | 'email' | ...
  note          text,
  status        text not null default 'invited'
                check (status in ('invited','started','completed','revoked')),
  expires_at    timestamptz not null default (now() + interval '45 days'),
  created_at    timestamptz not null default now(),
  first_opened_at timestamptz,
  completed_at  timestamptz
);

-- ───────────────────────────── profiles ─────────────────────────────
create table if not exists public.creator_profiles (
  id             uuid primary key default gen_random_uuid(),
  invitation_id  uuid not null unique references public.invitations(id) on delete cascade,
  status         text not null default 'draft' check (status in ('draft','submitted')),
  stage          int  not null default 2,
  draft          jsonb not null default '{}'::jsonb,   -- autosaved answers
  data           jsonb,                                -- frozen copy at submission
  reference      text unique,                          -- e.g. YD-2026-K7M2QX
  submitted_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- denormalised columns for the future Creator CRM / filtering
  full_name      text,
  email          text,
  instagram      text,
  primary_category text,
  ig_followers   bigint
);
create index if not exists creator_profiles_status_idx on public.creator_profiles(status);
create index if not exists creator_profiles_category_idx on public.creator_profiles(primary_category);

-- ───────────────────────────── files ─────────────────────────────
create table if not exists public.creator_files (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  kind          text not null check (kind in ('photo','analytics','mediakit')),
  path          text not null unique,
  mime          text not null,
  size_bytes    bigint,
  created_at    timestamptz not null default now()
);
create index if not exists creator_files_inv_idx on public.creator_files(invitation_id);

-- ───────────────────────────── outbox (CRM / n8n) ─────────────────────────────
-- Insert-only event log. Point a Supabase Database Webhook (INSERT on this table)
-- at an n8n webhook node, or poll rows where delivered_at is null.
create table if not exists public.outbox_events (
  id           bigint generated always as identity primary key,
  type         text not null,                 -- 'creator.started' | 'creator.submitted'
  payload      jsonb not null,
  created_at   timestamptz not null default now(),
  delivered_at timestamptz
);

-- ───────────────────────────── lock everything down ─────────────────────────────
alter table public.invitations      enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.creator_files    enable row level security;
alter table public.outbox_events    enable row level security;

revoke all on public.invitations, public.creator_profiles, public.creator_files, public.outbox_events from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- touch updated_at
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists trg_profiles_touch on public.creator_profiles;
create trigger trg_profiles_touch before update on public.creator_profiles
  for each row execute function public.touch_updated_at();

-- ───────────────────────────── admin helper ─────────────────────────────
-- Creates an invitation and returns the link parts. Callable ONLY with the service role
-- (e.g. from the SQL editor, scripts/generate-invites.mjs or an n8n workflow).
create or replace function public.admin_create_invitation(
  p_name text, p_email text default null, p_source text default 'instagram',
  p_note text default null, p_days int default 45, p_require_token boolean default true
) returns table (slug text, token text, path text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  base text; cand text; tok text; n int := 0;
begin
  base := lower(regexp_replace(regexp_replace(trim(p_name), '[^a-zA-Z0-9]+', '-', 'g'), '(^-|-$)', '', 'g'));
  if base = '' or base is null then base := 'creator'; end if;
  base := left(base, 40);
  cand := base;
  while exists (select 1 from invitations i where i.slug = cand) loop
    n := n + 1;
    cand := base || '-' || substr(encode(gen_random_bytes(3), 'hex'), 1, 4);
    exit when n > 20;
  end loop;
  tok := encode(gen_random_bytes(18), 'hex');
  insert into invitations (slug, token_hash, require_token, creator_name, creator_email, source, note, expires_at)
  values (cand, encode(digest(tok, 'sha256'), 'hex'), p_require_token, trim(p_name), p_email, p_source, p_note,
          now() + make_interval(days => p_days));
  return query select cand, tok, '/invite/' || cand || '?t=' || tok;
end $$;
revoke all on function public.admin_create_invitation(text,text,text,text,int,boolean) from public, anon, authenticated;
grant execute on function public.admin_create_invitation(text,text,text,text,int,boolean) to service_role;

-- ───────────────────────────── storage ─────────────────────────────
-- Private bucket. No storage.objects policies for anon/authenticated => no direct access.
-- Uploads use short-lived signed upload URLs issued by the Edge Function; reads use signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('creator-uploads', 'creator-uploads', false, 15728640,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
