-- Tathya Check – Optional PostgreSQL / Supabase Schema
-- Run this in your Supabase SQL editor when connecting persistent cloud storage.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'basic', 'pro', 'premium')),
  monthly_checks_used integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create table if not exists public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  model_id text not null,
  model_name text not null,
  ai_answer text not null,
  reliability_score integer not null check (reliability_score between 0 and 100),
  verdict text not null,
  conclusion text not null,
  claims jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  data_mode text not null default 'sample' check (data_mode in ('live', 'sample', 'hybrid')),
  created_at timestamptz not null default now()
);

create index if not exists idx_verifications_user_created
  on public.verifications (user_id, created_at desc);

alter table public.verifications enable row level security;

create policy "Users can manage own verifications"
  on public.verifications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
