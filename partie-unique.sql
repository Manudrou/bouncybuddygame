-- Une seule partie par jour et par compte, dans toutes les langues. À coller dans Supabase > SQL Editor > Run, après comptes.sql.
-- Peut être relancé sans danger. N'efface et ne modifie aucune ligne : les anciens doublons restent, et le jeu ne lit que le premier.

-- La première partie reçue gagne. La suivante est ignorée sans erreur, et le jeu la retire alors de l'aura, des stats et du record.
-- Le verrou fait passer un par un deux appareils qui envoient au même moment. Il est propre à ce compte et à ce jour.
create or replace function public.une_partie_par_jour() returns trigger language plpgsql set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(new.user_id::text||'/'||new.day,0));
 if exists(select 1 from public.comptes_parties where user_id=new.user_id and day=new.day) then return null; end if;
 return new;
end $$;
drop trigger if exists une_partie_par_jour on public.comptes_parties;
create trigger une_partie_par_jour before insert on public.comptes_parties for each row execute function public.une_partie_par_jour();

-- Aucun nouvel accès : la fonction garde les droits du joueur, qui ne voit que ses lignes, et personne ne peut l'appeler directement.
revoke all on function public.une_partie_par_jour() from public, anon, authenticated;

-- Pour voir les anciens doublons, en lecture seule (enlève les tirets et lance cette requête seule) :
-- select left(user_id::text,6) as compte, day as jour, count(*) as parties,
--  string_agg(lang||' : '||coalesce(partie->>'score','?'), '  puis  ' order by cree) as scores_dans_l_ordre
-- from public.comptes_parties group by user_id, day having count(*)>1 order by day desc;
-- Pour revenir en arrière : drop trigger une_partie_par_jour on public.comptes_parties;
