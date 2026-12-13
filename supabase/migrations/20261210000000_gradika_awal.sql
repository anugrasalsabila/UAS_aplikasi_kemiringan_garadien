-- =====================================================================================
-- GRADIKA — skema Supabase (pengumpulan data online)
-- Cara pakai: Supabase Dashboard → SQL Editor → New query → tempel SELURUH isi berkas ini → Run.
-- Aman dijalankan ulang (memakai "if not exists" / "create or replace").
-- Panduan lengkap: deployment.md §7.
--
-- Model keamanan:
--  * HP siswa TIDAK login. Aplikasi hanya membawa "publishable/anon key" (memang boleh publik)
--    dan TIDAK punya hak baca/tulis tabel apa pun. Siswa hanya bisa memanggil dua fungsi:
--      - gradika_check_class(kode)  → apakah kode kelas ada
--      - gradika_upload(...)        → menambah data (tidak bisa membaca, mengubah, atau menghapus)
--  * Guru/peneliti login dengan email + kata sandi (akun dibuat di Dashboard → Authentication).
--    Mereka hanya bisa MEMBACA data kelas yang tercatat di class_access untuk akunnya.
--  * Identitas siswa (nama, kelas, absen) hanya ada di tabel submissions (untuk guru; keputusan
--    pemilik proyek, 10 Des 2026). Tabel events hanya memakai kode peserta (anonim).
-- =====================================================================================

-- ------------------------------------------------------------------ Tabel

create table if not exists public.classes (
  code        text primary key check (code ~ '^[A-Z0-9-]{4,20}$'),
  name        text not null check (char_length(name) between 1 and 60),
  created_at  timestamptz not null default now()
);
comment on table public.classes is 'Kelas/kelompok penelitian. Kode kelas diisi di aplikasi siswa.';

create table if not exists public.class_access (
  class_code  text not null references public.classes(code) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  primary key (class_code, user_id)
);
comment on table public.class_access is 'Akun guru/peneliti yang boleh membaca data suatu kelas.';

create table if not exists public.submissions (
  id             bigint generated always as identity primary key,
  class_code     text not null references public.classes(code) on delete cascade,
  research_code  text not null check (research_code ~ '^[A-Z0-9-]{2,12}$'),
  kind           text not null check (kind in ('pretest', 'posttest', 'survey')),
  -- Isi berkas apa adanya (format gradika-tes-v2 / gradika-angket-v1), termasuk data diri siswa.
  payload        jsonb not null,
  submitted_at   timestamptz not null,
  received_at    timestamptz not null default now(),
  unique (class_code, research_code, kind, submitted_at)
);
comment on table public.submissions is 'Jawaban Tes Awal/Akhir & angket. Berisi nama siswa — hanya untuk guru kelasnya.';

create table if not exists public.events (
  client_event_id  uuid primary key,
  class_code       text not null references public.classes(code) on delete cascade,
  research_code    text not null check (research_code ~ '^[A-Z0-9-]{2,12}$'),
  type             text not null check (char_length(type) between 1 and 40),
  client_ts        timestamptz not null,
  payload          jsonb not null default '{}'::jsonb,
  received_at      timestamptz not null default now()
);
comment on table public.events is 'Catatan belajar (api.md §6). Anonim: hanya kode peserta.';

create index if not exists submissions_class_idx on public.submissions (class_code, kind);
create index if not exists events_class_idx on public.events (class_code, research_code, client_ts);

-- ------------------------------------------------------------------ Row Level Security

alter table public.classes      enable row level security;
alter table public.class_access enable row level security;
alter table public.submissions  enable row level security;
alter table public.events       enable row level security;

-- Tidak ada akses tabel langsung untuk pengguna tanpa login (HP siswa).
revoke all on public.classes, public.class_access, public.submissions, public.events from anon;
-- Guru (login) hanya boleh membaca; semua perubahan lewat fungsi di bawah.
revoke all on public.classes, public.class_access, public.submissions, public.events from authenticated;
grant select on public.classes, public.class_access, public.submissions, public.events to authenticated;

create or replace function public.gradika_has_access(p_class_code text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.class_access a
    where a.class_code = p_class_code and a.user_id = auth.uid()
  );
$$;

drop policy if exists "guru membaca akses sendiri" on public.class_access;
create policy "guru membaca akses sendiri" on public.class_access
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "guru membaca kelasnya" on public.classes;
create policy "guru membaca kelasnya" on public.classes
  for select to authenticated using (public.gradika_has_access(code));

drop policy if exists "guru membaca jawaban kelasnya" on public.submissions;
create policy "guru membaca jawaban kelasnya" on public.submissions
  for select to authenticated using (public.gradika_has_access(class_code));

drop policy if exists "guru membaca catatan kelasnya" on public.events;
create policy "guru membaca catatan kelasnya" on public.events
  for select to authenticated using (public.gradika_has_access(class_code));

-- ------------------------------------------------------------------ Fungsi untuk HP siswa

create or replace function public.gradika_check_class(p_class_code text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.classes where code = upper(trim(p_class_code)));
$$;

-- Unggah jawaban & catatan belajar satu siswa. Idempoten: kiriman ulang diabaikan.
-- p_submissions: [{ "kind": "pretest", "submittedAt": "...", "payload": {...} }]
-- p_events:      [{ "clientEventId": "uuid", "type": "...", "clientTs": "...", "payload": {...} }]
create or replace function public.gradika_upload(
  p_class_code    text,
  p_research_code text,
  p_submissions   jsonb default '[]'::jsonb,
  p_events        jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_class text := upper(trim(coalesce(p_class_code, '')));
  v_code  text := upper(trim(coalesce(p_research_code, '')));
  n_sub   int  := 0;
  n_ev    int  := 0;
begin
  if not exists (select 1 from public.classes where code = v_class) then
    raise exception 'CLASS_NOT_FOUND' using errcode = 'P0001';
  end if;
  if v_code !~ '^[A-Z0-9-]{2,12}$' then
    raise exception 'BAD_RESEARCH_CODE' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_submissions) <> 'array' or jsonb_typeof(p_events) <> 'array' then
    raise exception 'BAD_INPUT' using errcode = 'P0001';
  end if;
  if jsonb_array_length(p_submissions) > 5 or jsonb_array_length(p_events) > 300 then
    raise exception 'TOO_MANY' using errcode = 'P0001';
  end if;
  if octet_length(p_submissions::text) + octet_length(p_events::text) > 1000000 then
    raise exception 'TOO_LARGE' using errcode = 'P0001';
  end if;

  insert into public.submissions (class_code, research_code, kind, payload, submitted_at)
  select v_class, v_code, s->>'kind', s->'payload', (s->>'submittedAt')::timestamptz
  from jsonb_array_elements(p_submissions) as s
  where s->>'kind' in ('pretest', 'posttest', 'survey')
    and jsonb_typeof(s->'payload') = 'object'
  on conflict do nothing;
  get diagnostics n_sub = row_count;

  insert into public.events (client_event_id, class_code, research_code, type, client_ts, payload)
  select (e->>'clientEventId')::uuid, v_class, v_code, e->>'type', (e->>'clientTs')::timestamptz,
         coalesce(e->'payload', '{}'::jsonb)
  from jsonb_array_elements(p_events) as e
  where char_length(coalesce(e->>'type', '')) between 1 and 40
  on conflict (client_event_id) do nothing;
  get diagnostics n_ev = row_count;

  return jsonb_build_object('submissions', n_sub, 'events', n_ev);
end;
$$;

-- ------------------------------------------------------------------ Fungsi untuk guru (login)

-- Membuat kelas baru dan memberi akses ke akun yang membuatnya.
create or replace function public.gradika_create_class(p_code text, p_name text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
begin
  -- Akun anonim (bila fitur itu pernah dinyalakan) tidak boleh membuat kelas.
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'NOT_LOGGED_IN' using errcode = 'P0001';
  end if;
  if v_code !~ '^[A-Z0-9-]{4,20}$' then
    raise exception 'BAD_CLASS_CODE' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.classes where code = v_code) then
    raise exception 'CLASS_EXISTS' using errcode = 'P0001';
  end if;
  insert into public.classes (code, name) values (v_code, trim(p_name));
  insert into public.class_access (class_code, user_id) values (v_code, auth.uid());
  return v_code;
end;
$$;

-- Menghapus SEMUA jawaban & catatan belajar suatu kelas (privacy.md §3). Kelasnya tetap ada.
create or replace function public.gradika_delete_class_data(p_code text)
returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  n_sub int;
  n_ev  int;
begin
  if not public.gradika_has_access(v_code) then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  delete from public.submissions where class_code = v_code;
  get diagnostics n_sub = row_count;
  delete from public.events where class_code = v_code;
  get diagnostics n_ev = row_count;
  return jsonb_build_object('submissions', n_sub, 'events', n_ev);
end;
$$;

-- ------------------------------------------------------------------ Hak menjalankan fungsi

revoke all on function public.gradika_has_access(text) from public, anon;
revoke all on function public.gradika_check_class(text) from public;
revoke all on function public.gradika_upload(text, text, jsonb, jsonb) from public;
revoke all on function public.gradika_create_class(text, text) from public, anon;
revoke all on function public.gradika_delete_class_data(text) from public, anon;

grant execute on function public.gradika_has_access(text) to authenticated;
grant execute on function public.gradika_check_class(text) to anon, authenticated;
grant execute on function public.gradika_upload(text, text, jsonb, jsonb) to anon, authenticated;
grant execute on function public.gradika_create_class(text, text) to authenticated;
grant execute on function public.gradika_delete_class_data(text) to authenticated;
