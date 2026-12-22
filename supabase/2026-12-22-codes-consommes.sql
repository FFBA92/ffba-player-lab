-- Un code utilisé reste consommé, même si le compte qui l'a utilisé est supprimé.
create or replace function public.verifier_code(c text, mail text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.invitations
    where code = upper(trim(c)) and utilise_par is null and utilise_le is null
      and (email is null or lower(email) = lower(trim(mail)))
  )
$$;

create or replace function public.nouvel_utilisateur() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  inv public.invitations;
  c text := upper(trim(coalesce(new.raw_user_meta_data->>'code', '')));
begin
  select * into inv from public.invitations
    where code = c and utilise_par is null and utilise_le is null for update;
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

drop policy if exists inv_creer on public.invitations;
create policy inv_creer on public.invitations for insert to authenticated
  with check (public.est_coach() and cree_par = auth.uid() and utilise_par is null and utilise_le is null);
drop policy if exists inv_suppr on public.invitations;
create policy inv_suppr on public.invitations for delete to authenticated
  using (public.est_coach() and utilise_par is null and utilise_le is null);

-- Les droits d'exécution restent ceux d'origine (create or replace les conserve).
