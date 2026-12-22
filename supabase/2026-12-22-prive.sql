-- Ce que le joueur garde pour lui : préparation mentale, carnet, Inner Game
-- et tout ce qu'il décoche dans « ce que je partage ».
-- Seul le joueur peut lire et modifier sa ligne. Les coachs n'y ont pas accès, même en contournant l'application.
-- Rappel : les personnes qui administrent le projet Supabase peuvent techniquement lire toute la base.
create table if not exists public.prive (
  id uuid primary key references public.profils on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);
alter table public.prive enable row level security;
revoke all on public.prive from anon, authenticated;
grant select, insert, update, delete on public.prive to authenticated;

drop policy if exists prive_lire on public.prive;
create policy prive_lire on public.prive for select to authenticated using (id = auth.uid());
drop policy if exists prive_creer on public.prive;
create policy prive_creer on public.prive for insert to authenticated with check (id = auth.uid());
drop policy if exists prive_modifier on public.prive;
create policy prive_modifier on public.prive for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists prive_effacer on public.prive;
create policy prive_effacer on public.prive for delete to authenticated using (id = auth.uid());
-- La table n'est volontairement pas ajoutée au temps réel.
