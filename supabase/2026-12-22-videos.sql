-- Analyse vidéo d'une action : le joueur dépose une vidéo privée, un coach de l'Académie analyse et valide.
-- À appliquer une seule fois. Rien n'est modifié dans les tables existantes.

-- Coach de l'Académie ou Direction (un coach de club ne voit pas les vidéos).
create or replace function public.est_coach_academie() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profils
    where id = auth.uid() and role = 'coach' and fonction is distinct from 'Coach de club')
$$;
revoke execute on function public.est_coach_academie() from public, anon;
grant execute on function public.est_coach_academie() to authenticated;

-- L'accord écrit des parents, noté par un coach. Sans lui, aucune vidéo ne peut être envoyée.
create table if not exists public.accords_video (
  joueur_id uuid primary key references public.profils on delete cascade,
  coach_id uuid references public.profils on delete set null,
  recu_le timestamptz not null default now()
);

-- Une ligne par action. Le fichier est dans l'espace privé « videos », rangé dans le dossier du joueur.
create table if not exists public.videos (
  id bigint generated always as identity primary key,
  joueur_id uuid not null references public.profils on delete cascade,
  chemin text not null unique check (chemin ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(mp4|mov|webm)$' and split_part(chemin, '/', 1) = joueur_id::text),
  debut numeric(6,1) not null default 0 check (debut between 0 and 600),   -- moment de l'action, en secondes
  question text not null check (char_length(btrim(question)) between 3 and 200),
  created_at timestamptz not null default now(),
  coach_id uuid references public.profils on delete set null,
  grille jsonb,                       -- {"placement":"bien|travail|nv","decision":…,"geste":…}
  etape text,                         -- la prochaine étape, une seule
  mot text,                           -- un mot du coach, facultatif
  dessins jsonb,                      -- arrêts sur image et dessins du coach
  repondu_le timestamptz,
  lu boolean not null default false   -- réponse lue par le joueur
);
create index if not exists videos_joueur on public.videos (joueur_id, created_at);

alter table public.accords_video enable row level security;
alter table public.videos enable row level security;
revoke all on public.accords_video, public.videos from anon, authenticated;
grant select, insert, delete on public.accords_video to authenticated;
grant select, delete on public.videos to authenticated;
grant insert (joueur_id, chemin, debut, question) on public.videos to authenticated;

-- ---------- Les fichiers : espace privé, 50 Mo par vidéo ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', false, 52428800, array['video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Combien de fichiers un joueur garde dans son dossier (10 au plus).
create or replace function public.nb_fichiers_video(jid uuid) returns bigint
language sql stable security definer set search_path = public as $$
  select count(*) from storage.objects
    where bucket_id = 'videos' and (storage.foldername(name))[1] = jid::text
      and (jid = auth.uid() or public.est_coach_academie())
$$;
revoke execute on function public.nb_fichiers_video(uuid) from public, anon;
grant execute on function public.nb_fichiers_video(uuid) to authenticated;

drop policy if exists videos_deposer on storage.objects;
create policy videos_deposer on storage.objects for insert to authenticated
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.accords_video a where a.joueur_id = auth.uid())
    and public.nb_fichiers_video(auth.uid()) < 10);
drop policy if exists videos_voir on storage.objects;
create policy videos_voir on storage.objects for select to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.est_coach_academie()));
drop policy if exists videos_effacer on storage.objects;
create policy videos_effacer on storage.objects for delete to authenticated
  using (bucket_id = 'videos' and ((storage.foldername(name))[1] = auth.uid()::text or public.est_coach_academie()));

drop policy if exists av_lire on public.accords_video;
create policy av_lire on public.accords_video for select to authenticated
  using (joueur_id = auth.uid() or public.est_coach_academie());
drop policy if exists av_creer on public.accords_video;
create policy av_creer on public.accords_video for insert to authenticated
  with check (public.est_coach_academie() and coach_id = auth.uid()
    and exists (select 1 from public.profils p where p.id = joueur_id and p.role = 'joueur'));
drop policy if exists av_suppr on public.accords_video;
create policy av_suppr on public.accords_video for delete to authenticated
  using (public.est_coach_academie() and public.nb_fichiers_video(joueur_id) = 0);  -- les fichiers d'abord

drop policy if exists v_lire on public.videos;
create policy v_lire on public.videos for select to authenticated
  using (joueur_id = auth.uid() or public.est_coach_academie());
drop policy if exists v_creer on public.videos;
create policy v_creer on public.videos for insert to authenticated
  with check (joueur_id = auth.uid()
    and exists (select 1 from public.accords_video a where a.joueur_id = auth.uid()));
drop policy if exists v_suppr on public.videos;
create policy v_suppr on public.videos for delete to authenticated
  using (joueur_id = auth.uid() or public.est_coach_academie());

-- Retirer l'accord efface les analyses du joueur dans l'application.
create or replace function public.accord_retire() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.videos where joueur_id = old.joueur_id;
  return old;
end $$;
revoke execute on function public.accord_retire() from public, anon, authenticated;
drop trigger if exists accords_video_retire on public.accords_video;
create trigger accords_video_retire after delete on public.accords_video
  for each row execute function public.accord_retire();

-- Seul un coach de l'Académie peut écrire l'analyse, et elle est signée de son nom.
create or replace function public.repondre_video(vid bigint, g jsonb, prochaine text, un_mot text default null, traits jsonb default '[]')
returns public.videos language plpgsql security definer set search_path = public as $$
declare v public.videos;
begin
  if not public.est_coach_academie() then raise exception 'Réservé aux coachs de l''Académie'; end if;
  if char_length(btrim(coalesce(prochaine, ''))) not between 3 and 200 then raise exception 'Prochaine étape manquante ou trop longue'; end if;
  if char_length(coalesce(un_mot, '')) > 600 then raise exception 'Mot trop long'; end if;
  if (select count(*) from unnest(array['placement','decision','geste']) k where g->>k in ('bien','travail','nv')) <> 3 then
    raise exception 'Grille incomplète'; end if;
  if jsonb_typeof(coalesce(traits, '[]')) <> 'array' or length(coalesce(traits, '[]')::text) > 200000 then raise exception 'Dessins trop nombreux'; end if;
  update public.videos set dessins = coalesce(traits, '[]'), coach_id = auth.uid(), repondu_le = now(), lu = false,
    grille = jsonb_build_object('placement', g->>'placement', 'decision', g->>'decision', 'geste', g->>'geste'),
    etape = btrim(prochaine), mot = nullif(btrim(coalesce(un_mot, '')), '')
    where id = vid returning * into v;
  if not found then raise exception 'Vidéo introuvable'; end if;
  return v;
end $$;
revoke execute on function public.repondre_video(bigint, jsonb, text, text, jsonb) from public, anon;
grant execute on function public.repondre_video(bigint, jsonb, text, text, jsonb) to authenticated;

create or replace function public.lire_video(vid bigint) returns void
language sql security definer set search_path = public as $$
  update public.videos set lu = true where id = vid and joueur_id = auth.uid() and repondu_le is not null
$$;
revoke execute on function public.lire_video(bigint) from public, anon;
grant execute on function public.lire_video(bigint) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.videos; exception when duplicate_object then null; end;
  end if;
end $$;
