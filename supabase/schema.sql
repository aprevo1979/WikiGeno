-- WikiGeno: Datenbankschema für Supabase (PostgreSQL)
-- Im Supabase-Dashboard unter "SQL Editor" einmal vollständig ausführen.

-- ---------------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text not null default '',
  position    integer not null default 0
);

create table if not exists public.articles (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  summary     text not null default '',
  content     text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  status      text not null default 'draft' check (status in ('draft', 'published')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  fts tsvector generated always as (
    setweight(to_tsvector('german', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('german', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('german', coalesce(content, '')), 'C')
  ) stored
);

create index if not exists articles_fts_idx on public.articles using gin (fts);
create index if not exists articles_category_idx on public.articles (category_id);
create index if not exists articles_status_idx on public.articles (status);

-- Versionsgeschichte: jede Änderung an einem Artikel sichert den alten Stand.
create table if not exists public.article_revisions (
  id         uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles (id) on delete cascade,
  title      text not null,
  summary    text not null,
  content    text not null,
  edited_by  uuid,
  created_at timestamptz not null default now()
);

create index if not exists article_revisions_article_idx
  on public.article_revisions (article_id, created_at desc);

-- Wer hier eingetragen ist, darf Artikel bearbeiten.
create table if not exists public.editors (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Funktionen und Trigger
-- ---------------------------------------------------------------------------

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.editors where user_id = auth.uid());
$$;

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
    values (old.id, old.title, old.summary, old.content, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists articles_before_update on public.articles;
create trigger articles_before_update
  before update on public.articles
  for each row execute function public.articles_before_update();

-- ---------------------------------------------------------------------------
-- Zugriffsrechte (Row Level Security)
-- Jeder darf veröffentlichte Artikel lesen, nur die Redaktion darf schreiben.
-- ---------------------------------------------------------------------------

alter table public.categories        enable row level security;
alter table public.articles          enable row level security;
alter table public.article_revisions enable row level security;
alter table public.editors           enable row level security;

drop policy if exists "categories_read" on public.categories;
create policy "categories_read" on public.categories
  for select using (true);

drop policy if exists "categories_write" on public.categories;
create policy "categories_write" on public.categories
  for all to authenticated
  using (public.is_editor()) with check (public.is_editor());

drop policy if exists "articles_read" on public.articles;
create policy "articles_read" on public.articles
  for select using (status = 'published' or public.is_editor());

drop policy if exists "articles_write" on public.articles;
create policy "articles_write" on public.articles
  for all to authenticated
  using (public.is_editor()) with check (public.is_editor());

drop policy if exists "revisions_read" on public.article_revisions;
create policy "revisions_read" on public.article_revisions
  for select to authenticated using (public.is_editor());

drop policy if exists "editors_read_self" on public.editors;
create policy "editors_read_self" on public.editors
  for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Redaktionsmitglied freischalten (nach dem Anlegen des Benutzers unter
-- Authentication -> Users), E-Mail-Adresse anpassen:
--
--   insert into public.editors (user_id)
--   select id from auth.users where email = 'name@example.org';
-- ---------------------------------------------------------------------------
