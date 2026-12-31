-- Comptes facultatifs de Bouncy Buddy. À coller dans Supabase > SQL Editor > Run. Peut être relancé sans danger.
-- Aucun accès sans connexion : tout est réservé au rôle « authenticated », et chacun ne voit que ses lignes.

-- Une ligne par partie du jour terminée. La clé primaire garantit une seule partie par jour, par langue et par joueur ;
-- partie-unique.sql, à lancer ensuite, garantit une seule partie par jour pour toutes les langues.
create table if not exists public.comptes_parties(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 lang text not null check(lang in('fr','en','es','pt','hi','ar')),
 day int not null check(day>=0),
 partie jsonb not null check(jsonb_typeof(partie)='object' and octet_length(partie::text)<40000),
 cree timestamptz not null default now(),
 primary key(user_id,lang,day));

-- Une ligne par sauvegarde (en général, un navigateur) : série, record, statistiques, aura par jour et avatar de cette sauvegarde.
create table if not exists public.comptes_progres(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 sauvegarde uuid not null,
 progres jsonb not null check(jsonb_typeof(progres)='object' and octet_length(progres::text)<300000),
 primary key(user_id,sauvegarde));

alter table public.comptes_parties enable row level security;
alter table public.comptes_progres enable row level security;

-- Au plus 40 sauvegardes par joueur, pour éviter les abus.
create or replace function public.comptes_limite() returns trigger language plpgsql set search_path='' as $$
begin
 if (select count(*) from public.comptes_progres where user_id=new.user_id)>=40 then raise exception 'trop de sauvegardes' using errcode='23514'; end if;
 return new;
end $$;
drop trigger if exists comptes_limite on public.comptes_progres;
create trigger comptes_limite before insert on public.comptes_progres for each row execute function public.comptes_limite();

-- Règles : seulement ses propres lignes. Une partie enregistrée ne peut plus être modifiée.
drop policy if exists "lire ses parties" on public.comptes_parties;
create policy "lire ses parties" on public.comptes_parties for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "ajouter ses parties" on public.comptes_parties;
create policy "ajouter ses parties" on public.comptes_parties for insert to authenticated
 with check((select auth.uid())=user_id and day<=(current_date-date '2026-12-28')+1);
drop policy if exists "lire son progres" on public.comptes_progres;
create policy "lire son progres" on public.comptes_progres for select to authenticated using((select auth.uid())=user_id);
drop policy if exists "ajouter son progres" on public.comptes_progres;
create policy "ajouter son progres" on public.comptes_progres for insert to authenticated with check((select auth.uid())=user_id);
drop policy if exists "modifier son progres" on public.comptes_progres;
create policy "modifier son progres" on public.comptes_progres for update to authenticated
 using((select auth.uid())=user_id) with check((select auth.uid())=user_id);

-- Accès API, au strict minimum. user_id ne peut pas être envoyé : la base le remplit elle-même.
revoke all on public.comptes_parties, public.comptes_progres from public, anon, authenticated;
grant select, insert(lang,day,partie) on public.comptes_parties to authenticated;
grant select, insert(sauvegarde,progres), update(progres) on public.comptes_progres to authenticated;

-- Suppression : efface seulement le compte de la personne connectée. Ses lignes partent avec (on delete cascade).
create or replace function public.supprimer_mon_compte() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'non connecte' using errcode='42501'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.supprimer_mon_compte(), public.comptes_limite() from public, anon, authenticated;
grant execute on function public.supprimer_mon_compte() to authenticated;
