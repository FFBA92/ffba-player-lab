-- =====================================================================
-- FFBA PLAYER LAB : base de données (Supabase)
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ».
-- La dernière ligne affiche ton premier code coach : garde-le.
-- =====================================================================

-- Les comptes : un rôle par personne, joueur ou coach.
create table if not exists public.profils (
  id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('joueur','coach')),
  fonction text,                      -- pour un coach : Coach Académie, Direction, Coach de club
  prenom text not null default '',
  created_at timestamptz not null default now()
);

-- Les codes d'invitation créés par les coachs. Un code sert une seule fois.
create table if not exists public.invitations (
  code text primary key,
  role text not null check (role in ('joueur','coach')),
  fonction text,
  prenom text not null default '',
  email text,                         -- facultatif : réserve le code à cette adresse
  cree_par uuid references auth.users on delete set null,
  utilise_par uuid references auth.users on delete set null,
  utilise_le timestamptz,
  created_at timestamptz not null default now()
);

-- Les données de chaque académicien (profil, matchs, semaine, exercices, Inner Game…).
create table if not exists public.joueurs (
  id uuid primary key references public.profils on delete cascade,
  data jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- Ce que les coachs partagent avec tous : exercices ajoutés, défi de Fred.
create table if not exists public.partage (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.partage (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- Les questions des joueurs et les réponses des coachs.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  joueur_id uuid not null references public.profils on delete cascade,
  auteur_id uuid not null references public.profils on delete cascade,
  texte text not null check (char_length(texte) between 1 and 2000),
  ecran text,                         -- l'écran d'où la question a été posée
  pour uuid references public.profils on delete set null, -- le coach choisi par le joueur (vide = tous)
  lu boolean not null default false,  -- lu par le destinataire
  created_at timestamptz not null default now()
);
create index if not exists messages_joueur on public.messages (joueur_id, created_at);

-- ---------- Outils ----------
create or replace function public.est_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profils where id = auth.uid() and role = 'coach')
$$;
create or replace function public.est_coach_id(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profils where id = u and role = 'coach')
$$;

create or replace function public.maj_version() returns trigger
language plpgsql as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists joueurs_version on public.joueurs;
create trigger joueurs_version before update on public.joueurs
  for each row execute function public.maj_version();

-- Vérifie un code avant la création du compte (renvoie seulement vrai ou faux).
create or replace function public.verifier_code(c text, mail text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.invitations
    where code = upper(trim(c)) and utilise_par is null and utilise_le is null
      and (email is null or lower(email) = lower(trim(mail)))
  )
$$;
grant execute on function public.verifier_code(text, text) to anon, authenticated;

-- À la création d'un compte : le code doit être valable, il donne le rôle, puis il est consommé.
create or replace function public.nouvel_utilisateur() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  inv public.invitations;
  c text := upper(trim(coalesce(new.raw_user_meta_data->>'code', '')));
begin
  select * into inv from public.invitations where code = c and utilise_par is null and utilise_le is null for update;
  if not found then
    raise exception 'Code d''invitation invalide ou déjà utilisé';
  end if;
  if inv.email is not null and lower(inv.email) <> lower(new.email) then
    raise exception 'Ce code est réservé à une autre adresse e-mail';
  end if;
  insert into public.profils (id, role, fonction, prenom)
  values (new.id, inv.role, inv.fonction,
          coalesce(nullif(trim(new.raw_user_meta_data->>'prenom'), ''), inv.prenom, ''));
  update public.invitations set utilise_par = new.id, utilise_le = now() where code = c;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.nouvel_utilisateur();

-- ---------- Qui voit quoi (sécurité ligne par ligne) ----------
alter table public.profils enable row level security;
alter table public.invitations enable row level security;
alter table public.joueurs enable row level security;
alter table public.partage enable row level security;
alter table public.messages enable row level security;

-- Profils : chacun voit le sien et ceux des coachs ; un coach voit tout le monde.
drop policy if exists profils_lire on public.profils;
create policy profils_lire on public.profils for select to authenticated
  using (id = auth.uid() or role = 'coach' or public.est_coach());

-- Invitations : réservées aux coachs.
drop policy if exists inv_lire on public.invitations;
create policy inv_lire on public.invitations for select to authenticated using (public.est_coach());
drop policy if exists inv_creer on public.invitations;
create policy inv_creer on public.invitations for insert to authenticated
  with check (public.est_coach() and cree_par = auth.uid() and utilise_par is null and utilise_le is null);
drop policy if exists inv_suppr on public.invitations;
create policy inv_suppr on public.invitations for delete to authenticated
  using (public.est_coach() and utilise_par is null and utilise_le is null);

-- Données joueur : le joueur voit et modifie les siennes ; les coachs voient et complètent celles de tous.
drop policy if exists j_lire on public.joueurs;
create policy j_lire on public.joueurs for select to authenticated
  using (id = auth.uid() or public.est_coach());
drop policy if exists j_creer on public.joueurs;
create policy j_creer on public.joueurs for insert to authenticated
  with check (id = auth.uid() and exists (select 1 from public.profils where id = auth.uid() and role = 'joueur'));
drop policy if exists j_modifier on public.joueurs;
create policy j_modifier on public.joueurs for update to authenticated
  using (id = auth.uid() or public.est_coach())
  with check (id = auth.uid() or public.est_coach());

-- Partage : tout le monde lit, seuls les coachs modifient.
drop policy if exists p_lire on public.partage;
create policy p_lire on public.partage for select to authenticated using (true);
drop policy if exists p_modifier on public.partage;
create policy p_modifier on public.partage for update to authenticated
  using (public.est_coach()) with check (public.est_coach());

-- Messages : le joueur voit sa conversation ; les coachs voient toutes les conversations.
drop policy if exists m_lire on public.messages;
create policy m_lire on public.messages for select to authenticated
  using (joueur_id = auth.uid() or public.est_coach());
drop policy if exists m_ecrire on public.messages;
create policy m_ecrire on public.messages for insert to authenticated
  with check (auteur_id = auth.uid()
              and (joueur_id = auth.uid() or public.est_coach())
              and (pour is null or public.est_coach_id(pour)));
drop policy if exists m_lu on public.messages;
create policy m_lu on public.messages for update to authenticated
  using (joueur_id = auth.uid() or public.est_coach());
-- Seule la case « lu » peut être modifiée, jamais le texte.
revoke update on public.messages from anon, authenticated;
grant update (lu) on public.messages to authenticated;

-- ---------- Temps réel : questions et données arrivent sans recharger ----------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.joueurs; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.partage; exception when duplicate_object then null; end;
  end if;
end $$;

-- ---------- Durcissement (recommandations de l'analyse de sécurité Supabase) ----------
alter function public.maj_version() set search_path = public;
revoke execute on function public.nouvel_utilisateur() from public, anon, authenticated;
revoke execute on function public.est_coach() from public, anon;
revoke execute on function public.est_coach_id(uuid) from public, anon;
grant execute on function public.est_coach_id(uuid) to authenticated;
grant execute on function public.est_coach() to authenticated;

-- ---------- Ton premier code coach ----------
insert into public.invitations (code, role, fonction, prenom)
values (upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'coach', 'Direction', '')
returning code as "TON PREMIER CODE COACH";
