-- Jalankan sekali di Supabase: SQL Editor > New query > Run.
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  code text not null,
  age int not null check (age between 1 and 120),
  sex text not null check (sex in ('P','L')),
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (owner, code),
  unique (id, owner)
);

create table public.screenings (
  id uuid primary key,
  patient_id uuid not null,
  owner uuid not null default auth.uid(),
  answers jsonb not null default '{}',
  cods int[] not null default '{}',
  lab jsonb not null default '{}',
  saliva_ml numeric check (saliva_ml >= 0),
  minutes int not null check (minutes in (5,15)),
  level text not null,
  title text not null,
  acr_score int not null check (acr_score between 0 and 9),
  photos jsonb not null default '{}',
  created_at timestamptz not null default now(),
  -- pemeriksa hanya bisa menambah skrining untuk pasiennya sendiri
  foreign key (patient_id, owner) references public.patients (id, owner) on delete cascade
);

alter table public.patients enable row level security;
alter table public.screenings enable row level security;

create policy "pasien milik sendiri" on public.patients for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
create policy "skrining milik sendiri" on public.screenings for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

grant select, insert, update, delete on public.patients, public.screenings to authenticated;

-- Foto disimpan privat, dalam folder per pemeriksa.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('oral-photos', 'oral-photos', false, 5242880, array['image/jpeg']);

create policy "foto milik sendiri" on storage.objects for all to authenticated
  using (bucket_id = 'oral-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'oral-photos' and (storage.foldername(name))[1] = auth.uid()::text);
