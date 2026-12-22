-- Le joueur peut adresser sa question à un coach précis (null = à tous ses coachs).
alter table public.messages add column if not exists pour uuid references public.profils on delete set null;

-- Un message ne peut être adressé qu'à un coach.
create or replace function public.est_coach_id(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profils where id = u and role = 'coach')
$$;
revoke execute on function public.est_coach_id(uuid) from public, anon;
grant execute on function public.est_coach_id(uuid) to authenticated;

drop policy if exists m_ecrire on public.messages;
create policy m_ecrire on public.messages for insert to authenticated
  with check (auteur_id = auth.uid()
              and (joueur_id = auth.uid() or public.est_coach())
              and (pour is null or public.est_coach_id(pour)));
