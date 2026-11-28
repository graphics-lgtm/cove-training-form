-- Cove Management Limited staff training records
-- Run this script in the Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.training_records (
  id uuid primary key default gen_random_uuid(),
  training_title text not null,
  training_date date not null,
  duration_hours numeric(6,2) not null check (duration_hours > 0),
  training_type text not null,
  delivery_method text not null,
  location text,
  trainer text not null,
  department text,
  objectives text not null,
  topics text not null,
  assessment_method text,
  outcome text,
  notes text,
  follow_up_required boolean not null default false,
  action_owner text,
  due_date date,
  action_required text,
  trainer_signature text not null,
  review_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.training_attendees (
  id uuid primary key default gen_random_uuid(),
  training_record_id uuid not null references public.training_records(id) on delete cascade,
  staff_name text not null,
  role text,
  attended boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists training_records_training_date_idx
  on public.training_records (training_date desc);

create index if not exists training_attendees_record_id_idx
  on public.training_attendees (training_record_id);

alter table public.training_records enable row level security;
alter table public.training_attendees enable row level security;

-- The browser form can submit records using the Supabase anon key.
-- Reading records remains restricted until authenticated staff access is added.
drop policy if exists "Allow public training record inserts" on public.training_records;
create policy "Allow public training record inserts"
  on public.training_records for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public attendee inserts" on public.training_attendees;
create policy "Allow public attendee inserts"
  on public.training_attendees for insert
  to anon, authenticated
  with check (true);
