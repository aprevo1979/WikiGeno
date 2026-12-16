-- WikiGeno: Erweiterung für das Backend unter /content
-- Benutzer mit Rollen, Designsystem, KI-Importe.
-- Nach schema.sql einmal im Supabase SQL Editor ausführen.

-- ---------------------------------------------------------------------------
-- Benutzerprofile mit Rollen (ersetzt die Tabelle "editors")
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  display_name text not null default '',
  role         text not null default 'editor' check (role in ('admin', 'editor')),
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and active);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where user_id = auth.uid() and active and role = 'admin'
  );
$$;

drop table if exists public.editors;

alter table public.profiles enable row level security;

-- Jeder sieht sein eigenes Profil, der Administrator alle.
-- Anlegen, Ändern und Löschen von Benutzern läuft nur über den Server
-- (geheimer Schlüssel), nie direkt aus dem Browser.
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Artikel: Redaktion schreibt, nur der Administrator löscht
-- ---------------------------------------------------------------------------

alter table public.articles add column if not exists updated_by uuid;

drop policy if exists "articles_write" on public.articles;
drop policy if exists "articles_insert" on public.articles;
drop policy if exists "articles_update" on public.articles;
drop policy if exists "articles_delete" on public.articles;

create policy "articles_insert" on public.articles
  for insert to authenticated with check (public.is_editor());
create policy "articles_update" on public.articles
  for update to authenticated using (public.is_editor()) with check (public.is_editor());
create policy "articles_delete" on public.articles
  for delete to authenticated using (public.is_admin());

-- Kategorien verwaltet der Administrator.
drop policy if exists "categories_write" on public.categories;
create policy "categories_write" on public.categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.articles_before_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.title is distinct from old.title
     or new.summary is distinct from old.summary
     or new.content is distinct from old.content then
    insert into public.article_revisions (article_id, title, summary, content, edited_by)
    values (old.id, old.title, old.summary, old.content, coalesce(auth.uid(), new.updated_by));
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Designsystem: eine Zeile mit allen Einstellungen
-- ---------------------------------------------------------------------------

create table if not exists public.site_settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

alter table public.site_settings enable row level security;

drop policy if exists "settings_read" on public.site_settings;
create policy "settings_read" on public.site_settings
  for select using (true);

drop policy if exists "settings_write" on public.site_settings;
create policy "settings_write" on public.site_settings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- KI-Importe (PDF oder Text -> Artikelentwurf)
-- ---------------------------------------------------------------------------

create table if not exists public.imports (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('pdf', 'text')),
  mode        text not null check (mode in ('transcribe', 'article')),
  source_name text not null default '',
  status      text not null default 'running' check (status in ('running', 'done', 'error')),
  note        text not null default '',
  article_id  uuid references public.articles (id) on delete set null,
  created_by  uuid,
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists imports_created_idx on public.imports (created_at desc);

alter table public.imports enable row level security;

-- Die Redaktion sieht die Importe; geschrieben wird nur über den Server.
drop policy if exists "imports_read" on public.imports;
create policy "imports_read" on public.imports
  for select to authenticated using (public.is_editor());

-- ---------------------------------------------------------------------------
-- Eigene Schriftarten (WOFF2), vom Administrator hochgeladen
-- ---------------------------------------------------------------------------

create table if not exists public.fonts (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  data       text not null, -- Schriftdatei, Base64-kodiert
  created_at timestamptz not null default now()
);

alter table public.fonts enable row level security;

drop policy if exists "fonts_read" on public.fonts;
create policy "fonts_read" on public.fonts
  for select using (true);

drop policy if exists "fonts_write" on public.fonts;
create policy "fonts_write" on public.fonts
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Kategorie für übernommene Gesetzestexte und Textbausteine
insert into public.categories (slug, name, description, position)
values ('gesetze-und-texte', 'Gesetze und Texte',
        'Gesetzestexte, Mustertexte und Textbausteine im Wortlaut.', 60)
on conflict (slug) do nothing;
