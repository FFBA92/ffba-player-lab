-- La page fred.html : Fred répond oui, non, ou propose sa version, sans compte, avec un lien privé.
-- Un « oui » met le texte en ligne. Une version réécrite attend l'accord d'un coach : le lien seul
-- ne permet donc jamais de publier un texte nouveau.
-- Le code du lien n'est gardé que sous forme d'empreinte. Pour couper l'accès : delete from public.acces_fred;
create table if not exists public.acces_fred (
  empreinte text primary key,
  created_at timestamptz not null default now()
);
alter table public.acces_fred enable row level security;
revoke all on public.acces_fred from anon, authenticated;

create table if not exists public.avis_fred (
  mot_id bigint primary key references public.mots_fred on delete cascade,
  avis text not null check (avis in ('oui','non','version')),
  version text check (char_length(version) between 1 and 400),
  texte_vu text not null,
  updated_at timestamptz not null default now(),
  check ((avis = 'version') = (version is not null))
);
alter table public.avis_fred enable row level security;
revoke all on public.avis_fred from anon, authenticated;
grant select on public.avis_fred to authenticated;
drop policy if exists af_lire on public.avis_fred;
create policy af_lire on public.avis_fred for select to authenticated using (public.est_coach());

create or replace function public.code_fred_ok(code text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.acces_fred where empreinte = encode(sha256(convert_to(code, 'UTF8')), 'hex'))
$$;
revoke execute on function public.code_fred_ok(text) from public, anon, authenticated;

-- Les textes et les réponses déjà données. Une réponse à un ancien texte n'est pas reprise.
create or replace function public.fred_lire(code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.code_fred_ok(code) then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'theme', m.theme, 'titre', m.titre, 'texte', m.texte,
      'avis', case when a.version = m.texte then 'oui' when a.texte_vu = m.texte then a.avis end,
      'version', case when a.texte_vu = m.texte then a.version end) order by m.id), '[]'::jsonb)
    from public.mots_fred m left join public.avis_fred a on a.mot_id = m.id);
end $$;

-- Renvoie 'ok', 'change' (le texte a changé depuis l'affichage) ou 'refuse'.
create or replace function public.fred_repondre(code text, mot bigint, vu text, reponse text, propose text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.code_fred_ok(code) then return 'refuse'; end if;
  perform 1 from public.mots_fred where id = mot and texte = vu for update;
  if not found then return 'change'; end if;
  if reponse is null then
    delete from public.avis_fred where mot_id = mot;
  else
    insert into public.avis_fred (mot_id, avis, version, texte_vu) values (mot, reponse, nullif(trim(propose), ''), vu)
    on conflict (mot_id) do update set avis = excluded.avis, version = excluded.version, texte_vu = excluded.texte_vu, updated_at = now();
  end if;
  update public.mots_fred set valide = (reponse is not distinct from 'oui') where id = mot;
  return 'ok';
end $$;
revoke execute on function public.fred_lire(text) from public;
revoke execute on function public.fred_repondre(text, bigint, text, text, text) from public;
grant execute on function public.fred_lire(text) to anon, authenticated;
grant execute on function public.fred_repondre(text, bigint, text, text, text) to anon, authenticated;
