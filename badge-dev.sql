-- Badge DEV et liasse de billets, réservés aux comptes de developpeurs. À coller dans Supabase > SQL Editor > Run, si suivi.sql a été lancé avant le badge.
-- Il faut d'abord developpeurs.sql et les trois classements (suivi.sql ou classements.sql). Pour une nouvelle installation, suivi.sql suffit : il contient déjà tout ceci.
-- Peut être relancé sans danger. N'efface et ne change aucune donnée : seulement quatre fonctions. S'il y a une erreur, rien n'est changé.
-- Pour donner ou retirer le badge : Table Editor > developpeurs. Ne jamais écrire de courriel ni d'identifiant dans ce fichier.
begin;
-- Avatar tel qu'on a le droit de le montrer. La liasse de billets (tenue 7) est réservée aux comptes de developpeurs : pour les autres, elle est retirée.
-- Le jeu n'écrit jamais « 06 » ou « 07 ». C'est une triche pour porter un élément sans y avoir droit : il redevient 0.
create or replace function avatar_permis(av text, dev boolean) returns text language sql immutable set search_path=public as $$
 select case when dev then x else regexp_replace(x,'-7$','-0') end from (select regexp_replace(av,'\m0[0-9]','0','g') x) y $$;

-- Ce qui est envoyé au jeu : top 99 en [nom,avatar,score,place,jetons,dev], nombre de joueurs et ma ligne en [score,place,jetons,dev].
-- dev : vrai si le compte est dans developpeurs, sinon faux. Lu à chaque fois : un compte retiré perd tout de suite le badge et la liasse.
create or replace function tableau(v text, d int, u uuid) returns jsonb language sql stable set search_path=public as $$
 with r as materialized (select x.user_id,x.score,x.place,x.jetons,p.nom,j.av,f.user_id is not null dev from classes(v,d) x join pseudos p using(user_id) join joueurs j using(user_id) left join developpeurs f using(user_id))
 select jsonb_build_object('n',(select count(*) from r),
  'top',(select coalesce(jsonb_agg(jsonb_build_array(t.nom,avatar_permis(t.av,t.dev),t.score,t.place,t.jetons,t.dev) order by t.place,lower(t.nom)),'[]') from (select * from r order by place,lower(nom) limit 99) t),
  'moi',(select jsonb_build_array(score,place,jetons,dev) from r where user_id=u))
 -- Une journée est « provisoire », « payee » ou « sans » jetons (avant l'installation). fin : heure de la paie, en millisecondes.
 ||case when v='jour' then jsonb_build_object('d',d,'fin',(extract(epoch from ferme(d))*1000)::bigint,
  'etat',case when d<=(select min(jour) from journees) then 'sans' when exists(select 1 from journees where jour=d) then 'payee' else 'provisoire' end) else '{}' end $$;

-- Lit les classements, avec ou sans compte. j : le jour du joueur, d'après son appareil, à un jour près de la date UTC.
-- Joueur connecté : entrer=true l'inscrit ; av et q=[[jour,score],...] mettent son avatar et son aura totale à jour, un seul score par jour ;
-- vu : dernier jour dont il a vu le gain. Le joueur vient de la connexion (auth.uid()), jamais du navigateur. Rend aussi dev : vrai si ce joueur est développeur.
create or replace function classement(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); a text:=p->>'av'; j joueurs; e record; auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; ici int:=auj; er text; nn text; t jsonb; dv boolean:=exists(select 1 from developpeurs where user_id=auth.uid());
begin
 perform payer();
 if p->>'j' ~ '^[0-9]{1,5}$' then ici:=greatest(auj-1,least(auj+1,(p->>'j')::int)); end if;
 if u is not null then
  select nom into nn from pseudos where user_id=u;
  if p->>'entrer'='true' then
   if nn is null then er:='nom'; else insert into joueurs(user_id) values(u) on conflict do nothing; end if;
  end if;
  select * into j from joueurs where user_id=u for update;
 end if;
 if j.user_id is not null then
  if a ~ '^[0-9]{1,2}(-[0-9]{1,2}){5}$' then
   -- Un élément payant non acheté est retiré de l'avatar, comme la liasse si le joueur n'est pas développeur
   a:=avatar_permis(a,dv);
   select string_agg(case when exists(select 1 from prix x where x.item=(o-1)||'-'||v) and not coalesce(((o-1)||'-'||v)=any(j.achats),false) then '0' else v end,'-' order by o) into a from unnest(string_to_array(a,'-')) with ordinality t(v,o);
   if a<>j.av then update joueurs set av=a where user_id=u returning * into j; end if;
  end if;
  if p->>'vu' ~ '^[0-9]{1,5}$' then update joueurs set vu=greatest(vu,least((p->>'vu')::int,(select max(jour) from journees))) where user_id=u returning * into j; end if;
  -- Aura totale : chaque jour compte une fois, même s'il arrive en retard. Le score enregistré avec la partie passe avant celui du navigateur.
  for e in with c as (select distinct on(day) day,coalesce(score,0) s,cree from comptes_parties where user_id=u and day between auj-30 and auj+1 order by day,cree),
    q as (select (value->>0)::int as day,(value->>1)::int as s from jsonb_array_elements(case when jsonb_typeof(p->'q')='array' then p->'q' else '[]' end) limit 40)
   select day,s,cree from c union all select day,s,null from q where day between auj-30 and auj+1 and s between 0 and 250000 and day not in(select day from c) order by 1 loop
   if not j.scores ? e.day::text then
    update joueurs set scores=(select jsonb_object_agg(k,v) from jsonb_each(scores||jsonb_build_object(e.day,e.s)) x(k,v) where k::int>=auj-31),
     -- Jours d'avant ce classement : déjà dans le total, sauf si la partie est arrivée après
     total=total+case when e.day>base or coalesce(e.cree>inscrit,false) then e.s else 0 end,
     dernier=greatest(dernier,e.day),jours=jours+1,maj=clock_timestamp() where user_id=u returning * into j;
   end if;
  end loop;
 end if;
 t:=tableau('tout',0,u);
 return jsonb_build_object('er',er,'dev',dv,'n',t->'n','top',t->'top',
  'moi',case when j.user_id is not null then jsonb_build_object('nom',nn,'total',j.total,'rang',(select count(*)+1 from joueurs x join pseudos using(user_id) where not x.masque and x.user_id<>u and x.total>j.total),
   'av',avatar_permis(j.av,dv),'pieces',j.pieces,'achats',to_jsonb(j.achats),'gain',to_jsonb(j.gain),
   'gains',(select coalesce(jsonb_agg(jsonb_build_array(g.jour,g.place,g.jetons) order by g.jour),'[]') from gains g where g.user_id=u and g.jour>j.vu)) end,
  'jour',tableau('jour',ici,u),'hier',tableau('jour',ici-1,u),'semaine',tableau('semaine',ici,u));
end $$;

-- La liasse (5-7) ne s'achète jamais, même si quelqu'un lui met un prix par erreur.
create or replace function acheter(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare j joueurs; c int; ok boolean:=false;
begin
 select * into j from joueurs where user_id=auth.uid() for update;
 select x.prix into c from prix x where x.item=p->>'item';
 if j.user_id is null or c is null or p->>'item'='5-7' then return jsonb_build_object('ok',false); end if;
 if p->>'item'=any(j.achats) then ok:=true;
 elsif j.pieces>=c then update joueurs set pieces=pieces-c,achats=array_append(achats,p->>'item') where user_id=j.user_id returning * into j; ok:=true; end if;
 return jsonb_build_object('ok',ok,'pieces',j.pieces,'achats',to_jsonb(j.achats));
end $$;

-- Mêmes droits qu'avant : le jeu peut appeler classement et acheter, et rien de plus
revoke all on function classement(jsonb), acheter(jsonb), tableau(text,int,uuid), avatar_permis(text,boolean) from public, anon, authenticated;
grant execute on function classement(jsonb) to anon, authenticated;
grant execute on function acheter(jsonb) to authenticated;
commit;

-- Pour vérifier, en lecture seule (enlève les tirets et lance cette requête seule). Les trois premières colonnes doivent dire true, et la quatrième le nombre de développeurs :
-- select avatar_permis('0-1-0-0-0-7',false)='0-1-0-0-0-0' as liasse_reservee, pg_get_functiondef('acheter(jsonb)'::regprocedure) like '%5-7%' as achat_refuse,
--  not has_function_privilege('anon','tableau(text,int,uuid)','execute') as acces_ferme, (select count(*) from developpeurs) as developpeurs;
