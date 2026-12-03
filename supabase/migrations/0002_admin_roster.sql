-- Admin review status, featured flag, and AI cartoon avatar path on creator_profiles
alter table public.creator_profiles
  add column if not exists review_status text not null default 'pending'
    check (review_status in ('pending', 'approved', 'rejected')),
  add column if not exists featured boolean not null default false,
  add column if not exists cartoon_path text;

create index if not exists idx_profiles_roster
  on public.creator_profiles (status, review_status, featured desc, ig_followers desc);

