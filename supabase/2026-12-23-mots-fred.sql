-- Le mot de Fred : un mot par jour dans l'espace joueur.
-- Les joueurs ne peuvent lire que les mots validés, même en contournant l'application.
-- Les textes proposés ne sont pas dans ce fichier : le dépôt est public.
create table if not exists public.mots_fred (
  id bigint generated always as identity primary key,
  theme text not null check (theme in ('mindset','attaque','defense','collectif','plaisir','ambition')),
  titre text not null check (char_length(titre) between 1 and 60),
  texte text not null check (char_length(texte) between 1 and 400),
  valide boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.mots_fred enable row level security;
revoke all on public.mots_fred from anon, authenticated;
grant select, insert, update on public.mots_fred to authenticated;

drop policy if exists mf_lire on public.mots_fred;
create policy mf_lire on public.mots_fred for select to authenticated using (valide or public.est_coach());
drop policy if exists mf_creer on public.mots_fred;
create policy mf_creer on public.mots_fred for insert to authenticated with check (public.est_coach() and not valide);
drop policy if exists mf_modifier on public.mots_fred;
create policy mf_modifier on public.mots_fred for update to authenticated
  using (public.est_coach()) with check (public.est_coach());

-- Un texte modifié n'est plus validé : l'accord de Fred portait sur l'ancien.
create or replace function public.mot_modifie() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.titre <> old.titre or new.texte <> old.texte then new.valide := false; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists mots_fred_modifie on public.mots_fred;
create trigger mots_fred_modifie before update on public.mots_fred
  for each row execute function public.mot_modifie();
