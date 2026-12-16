-- WikiGeno: KI-Aufträge (Claude recherchiert und legt Entwürfe an).
-- Nach 002_backend.sql einmal im Supabase SQL Editor ausführen.
-- Ändert keine vorhandenen Daten.

alter table public.imports drop constraint if exists imports_kind_check;
alter table public.imports add constraint imports_kind_check
  check (kind in ('pdf', 'text', 'task'));

alter table public.imports drop constraint if exists imports_mode_check;
alter table public.imports add constraint imports_mode_check
  check (mode in ('transcribe', 'article', 'task'));

-- Wortlaut des Auftrags und Claudes Bericht dazu
alter table public.imports add column if not exists instruction text not null default '';
alter table public.imports add column if not exists report text not null default '';

-- Ein Auftrag kann mehrere Entwürfe anlegen.
alter table public.articles add column if not exists import_id uuid
  references public.imports (id) on delete set null;

create index if not exists articles_import_idx on public.articles (import_id);
