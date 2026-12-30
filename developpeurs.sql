-- Mode développeur de Bouncy Buddy, réservé à certains comptes. À coller dans Supabase > SQL Editor > Run, après comptes.sql. Peut être relancé sans danger.
-- Pour ajouter un développeur : Table Editor > developpeurs > Insert, puis choisir son compte dans user_id. Il doit s'être connecté au jeu au moins une fois.
-- Pour le retirer : effacer sa ligne. Ne jamais écrire de courriel ni d'identifiant dans ce fichier.

create table if not exists public.developpeurs(
 user_id uuid primary key references auth.users(id) on delete cascade);

-- Aucune règle et aucun droit : personne ne peut lire ni modifier cette table depuis le site.
alter table public.developpeurs enable row level security;
revoke all on public.developpeurs from public, anon, authenticated;

-- Dit seulement si le compte connecté est développeur. Le compte vient de la connexion, jamais du navigateur.
create or replace function public.est_dev() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.developpeurs where user_id=(select auth.uid()))
$$;
revoke all on function public.est_dev() from public, anon, authenticated;
grant execute on function public.est_dev() to authenticated;
