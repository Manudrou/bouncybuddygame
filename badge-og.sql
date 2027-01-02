-- Badge OG et tuque OG (chapeau 2-16), pour les 100 premiers joueurs avec un compte et un nom. À coller dans Supabase > SQL Editor > Run, après securite.sql.
-- Nécessaire aussi pour une nouvelle installation. S'il y a une erreur, rien n'est changé. N'efface aucune donnée.
-- Peut être relancé sans danger : les places déjà données ne changent pas, et aucune n'est redonnée. Les comptes existants reçoivent leur place au premier lancement seulement.
-- Attention : si securite.sql est relancé un jour, relance ce fichier tout de suite après. Entre les deux, le badge disparaît, et un OG qui ouvre le jeu perd sa tuque : il devra la remettre.
-- Ne jamais écrire de courriel ni d'identifiant de compte dans ce fichier.
begin;
-- Personne ne choisit de nom pendant l'installation (moins d'une seconde) : aucun joueur n'est oublié entre la liste de départ et le suivi des nouveaux noms.
lock table public.pseudos in share row exclusive mode;

-- 1. LES 100 PLACES --------------------------------------------------------------------------------------------------------------------------
-- Un OG par ligne. Changer de nom ou perdre son nom n'y touche pas. Si le compte est supprimé, sa ligne part avec lui.
create table if not exists public.og(
 user_id uuid primary key references auth.users(id) on delete cascade,
 numero int not null unique check(numero between 1 and 100),
 depuis timestamptz not null default now());
-- Nombre de places données depuis le début, en une seule ligne. Il ne descend jamais : la place d'un compte supprimé n'est pas redonnée.
create table if not exists public.og_places(
 seule boolean primary key default true check(seule),
 donnees int not null default 0 check(donnees between 0 and 100));
-- Aucune règle et aucun droit : personne ne peut lire ni modifier ces tables depuis le site.
alter table public.og enable row level security;
alter table public.og_places enable row level security;
revoke all on public.og, public.og_places from public, anon, authenticated;

-- Donne la prochaine place à ce compte, et rend son numéro. Rien s'il est développeur ou s'il ne reste plus de place. Un OG garde le numéro qu'il a.
-- La ligne de og_places sert de verrou : deux inscriptions au même moment passent l'une après l'autre. Ni 101 OG, ni deux fois le même numéro.
create or replace function public.og_donner(u uuid) returns int language plpgsql security definer set search_path='' set lock_timeout='2s' as $$
declare n int;
begin
 select numero into n from public.og where user_id=u;
 if found then return n; end if;
 if exists(select 1 from public.developpeurs where user_id=u) or not exists(select 1 from public.og_places where donnees<100) then return null; end if;
 select donnees+1 into n from public.og_places for update;
 if n is null or n>100 or exists(select 1 from public.og where user_id=u) then return (select numero from public.og where user_id=u); end if;
 insert into public.og(user_id,numero) values(u,n);
 update public.og_places set donnees=n;
 return n;
end $$;

-- Premier nom choisi : c'est le seul moment où un compte peut devenir OG. Un changement de nom est une modification, pas un ajout : il ne passe pas ici.
-- S'il y a un problème, le nom est enregistré quand même. Le problème est noté dans les journaux de Supabase, et la vérification à la fin de ce fichier compte les oubliés.
create or replace function public.og_nouveau() returns trigger language plpgsql security definer set search_path='' as $$
begin
 begin perform public.og_donner(new.user_id);
 exception when others then raise warning 'place OG pas donnee : %',sqlerrm; end;
 return null;
end $$;
create or replace trigger og_nouveau after insert on public.pseudos for each row execute function public.og_nouveau();

-- Premier lancement seulement : les comptes qui ont déjà un nom, du plus ancien au plus récent. Les développeurs ne prennent pas de place.
do $$ begin
 insert into public.og_places(seule) values(true) on conflict do nothing;
 if found then
  insert into public.og(user_id,numero) select user_id,n from (
   select p.user_id,row_number() over(order by c.created_at,c.id) n from public.pseudos p join auth.users c on c.id=p.user_id
   where not exists(select 1 from public.developpeurs d where d.user_id=p.user_id)) x where n<=100;
  update public.og_places set donnees=(select count(*) from public.og);
 end if;
end $$;

-- 2. TUQUE OG --------------------------------------------------------------------------------------------------------------------------------
-- Avatar tel qu'on a le droit de le montrer. La liasse (tenue 7) est réservée aux développeurs, la tuque OG (chapeau 16) aux OG et aux développeurs.
-- Le jeu n'écrit jamais « 06 » ou « 07 ». C'est une triche pour porter un élément sans y avoir droit : il redevient 0.
create or replace function public.avatar_permis(av text, dev boolean, og boolean) returns text language sql immutable set search_path=public,pg_temp as $$
 select case when dev or og then y else regexp_replace(y,'^([0-9]+-[0-9]+)-16-','\1-0-') end
 from (select case when dev then x else regexp_replace(x,'-7$','-0') end y from (select regexp_replace(av,'\m0[0-9]','0','g') x) a) b $$;
-- L'ancienne forme reste pour les autres fichiers. Elle ne sait pas qui est OG : sans preuve, pas de tuque.
create or replace function public.avatar_permis(av text, dev boolean) returns text language sql immutable set search_path=public,pg_temp as $$
 select avatar_permis(av,dev,false) $$;

-- La liasse (5-7) et la tuque OG (2-16) ne s'achètent jamais, même si quelqu'un leur met un prix par erreur.
create or replace function public.acheter(p jsonb) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare j joueurs; c int; ok boolean:=false;
begin
 select * into j from joueurs where user_id=auth.uid() for update;
 select x.prix into c from prix x where x.item=p->>'item';
 if j.user_id is null or c is null or p->>'item' in('5-7','2-16') then return jsonb_build_object('ok',false); end if;
 if p->>'item'=any(j.achats) then ok:=true;
 elsif j.pieces>=c then update joueurs set pieces=pieces-c,achats=array_append(achats,p->>'item') where user_id=j.user_id returning * into j; ok:=true; end if;
 return jsonb_build_object('ok',ok,'pieces',j.pieces,'achats',to_jsonb(j.achats));
end $$;

-- 3. CLASSEMENTS -----------------------------------------------------------------------------------------------------------------------------
-- Ce qui est envoyé au jeu : top 99 en [nom,avatar,score,place,jetons,dev,og], nombre de joueurs et ma ligne en [score,place,jetons,dev,og].
-- dev et og : seulement vrai ou faux, jamais le numéro. og est à la fin, pour que les pages déjà ouvertes continuent de marcher. Un développeur a seulement dev.
create or replace function public.tableau(v text, d int, u uuid) returns jsonb language sql stable set search_path=public,pg_temp as $$
 with r as materialized (select x.user_id,x.score,x.place,x.jetons,p.nom,j.av,f.user_id is not null dev,o.user_id is not null and f.user_id is null og from classes(v,d) x join pseudos p using(user_id) join joueurs j using(user_id) left join developpeurs f using(user_id) left join og o using(user_id))
 select jsonb_build_object('n',(select count(*) from r),
  'top',(select coalesce(jsonb_agg(jsonb_build_array(t.nom,avatar_permis(t.av,t.dev,t.og),t.score,t.place,t.jetons,t.dev,t.og) order by t.place,lower(t.nom)),'[]') from (select * from r order by place,lower(nom) limit 99) t),
  'moi',(select jsonb_build_array(score,place,jetons,dev,og) from r where user_id=u))
 -- Une journée est « provisoire », « payee » ou « sans » jetons (avant l'installation). fin : heure de la paie, en millisecondes.
 ||case when v='jour' then jsonb_build_object('d',d,'fin',(extract(epoch from ferme(d))*1000)::bigint,
  'etat',case when d<=(select min(jour) from journees) then 'sans' when exists(select 1 from journees where jour=d) then 'payee' else 'provisoire' end) else '{}' end $$;

-- Lit les classements, avec ou sans compte. j : le jour du joueur, d'après son appareil, à un jour près de la date UTC.
-- Joueur connecté : entrer=true l'inscrit ; av met son avatar à jour ; vu : dernier jour dont il a vu le gain.
-- L'aura totale vient seulement des parties enregistrées (comptes_parties). Les scores envoyés par le navigateur (q) sont ignorés.
-- Le joueur vient de la connexion (auth.uid()), jamais du navigateur. Rend aussi dev : vrai si ce joueur est développeur,
-- et og : son numéro de 1 à 100, ou rien. Un développeur n'a pas de numéro : il a déjà le badge DEV.
create or replace function public.classement(p jsonb) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare u uuid:=auth.uid(); a text:=p->>'av'; j joueurs; e record; auj int:=(now() at time zone 'utc')::date-date '2026-12-28'; ici int:=auj; er text; nn text; t jsonb; dv boolean:=exists(select 1 from developpeurs where user_id=auth.uid());
 num int:=(select numero from og where user_id=auth.uid()); tuque boolean;
begin
 if dv then num:=null; end if;
 tuque:=num is not null;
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
  if p->>'vu' ~ '^[0-9]{1,5}$' then update joueurs set vu=greatest(vu,least((p->>'vu')::int,(select max(jour) from journees))) where user_id=u returning * into j; end if;
  -- Aura totale : la première partie de chaque jour compte une fois, même si elle arrive en retard
  for e in select distinct on(day) day,coalesce(score,0) s,cree from comptes_parties where user_id=u and day between auj-30 and auj+1 order by day,cree loop
   if not j.scores ? e.day::text then
    update joueurs set scores=(select jsonb_object_agg(k,v) from jsonb_each(scores||jsonb_build_object(e.day,e.s)) x(k,v) where k::int>=auj-31),
     -- Jours d'avant ce classement : déjà dans le total, sauf si la partie est arrivée après
     total=total+case when e.day>base or e.cree>inscrit then e.s else 0 end,
     dernier=greatest(dernier,e.day),jours=jours+1,maj=clock_timestamp() where user_id=u returning * into j;
   end if;
  end loop;
  if a ~ '^[0-9]{1,2}(-[0-9]{1,2}){5}$' then
   -- Sont retirés de l'avatar : un élément payant non acheté, un élément pas encore débloqué par l'aura (comptée juste avant), la liasse si le joueur n'est pas développeur, et la tuque OG s'il n'est ni OG ni développeur
   a:=avatar_merite(avatar_permis(a,dv,tuque),j.total);
   select string_agg(case when exists(select 1 from prix x where x.item=(o-1)||'-'||v) and not coalesce(((o-1)||'-'||v)=any(j.achats),false) then '0' else v end,'-' order by o) into a from unnest(string_to_array(a,'-')) with ordinality t(v,o);
   if a<>j.av then update joueurs set av=a where user_id=u returning * into j; end if;
  end if;
 end if;
 t:=tableau('tout',0,u);
 return jsonb_build_object('er',er,'dev',dv,'og',num,'n',t->'n','top',t->'top',
  'moi',case when j.user_id is not null then jsonb_build_object('nom',nn,'total',j.total,'rang',(select count(*)+1 from joueurs x join pseudos using(user_id) where not x.masque and x.user_id<>u and x.total>j.total),
   'av',avatar_permis(j.av,dv,tuque),'pieces',j.pieces,'achats',to_jsonb(j.achats),'gain',to_jsonb(j.gain),
   'gains',(select coalesce(jsonb_agg(jsonb_build_array(g.jour,g.place,g.jetons) order by g.jour),'[]') from gains g where g.user_id=u and g.jour>j.vu)) end,
  'jour',tableau('jour',ici,u),'hier',tableau('jour',ici-1,u),'semaine',tableau('semaine',ici,u));
end $$;

-- Accès : le jeu peut appeler classement et acheter, comme avant, et rien de plus
revoke all on function public.classement(jsonb), public.acheter(jsonb), public.tableau(text,int,uuid), public.avatar_permis(text,boolean), public.avatar_permis(text,boolean,boolean), public.og_donner(uuid), public.og_nouveau() from public, anon, authenticated;
grant execute on function public.classement(jsonb) to anon, authenticated;
grant execute on function public.acheter(jsonb) to authenticated;
commit;

-- Vérification, en lecture seule. Elle s'affiche toute seule après Run, et peut être relancée seule. og + places_restantes + comptes_supprimes = 100.
-- oublies doit être 0, et les quatre dernières colonnes doivent dire true.
select (select count(*) from public.og) as og, (select 100-donnees from public.og_places) as places_restantes,
 (select donnees from public.og_places)-(select count(*) from public.og) as comptes_supprimes,
 (select count(*) from public.pseudos p where (select donnees<100 from public.og_places) and not exists(select 1 from public.og where user_id=p.user_id) and not exists(select 1 from public.developpeurs where user_id=p.user_id)) as oublies,
 (select bool_and(relrowsecurity) from pg_class where oid in('public.og'::regclass,'public.og_places'::regclass))
  and not exists(select 1 from unnest(array['anon','authenticated']) r, unnest(array['public.og','public.og_places']) t where has_table_privilege(r,t,'select,insert,update,delete,truncate'))
  and not exists(select 1 from unnest(array['anon','authenticated']) r, unnest(array['public.og_donner(uuid)','public.avatar_permis(text,boolean,boolean)','public.tableau(text,int,uuid)']) f where has_function_privilege(r,f,'execute')) as droits_fermes,
 exists(select 1 from pg_trigger where tgname='og_nouveau' and tgrelid='public.pseudos'::regclass and tgenabled='O') as nouveaux_suivis,
 public.avatar_permis('0-1-16-0-0-0',false)='0-1-0-0-0-0' and pg_get_functiondef('public.acheter(jsonb)'::regprocedure) like '%2-16%' as tuque_reservee,
 pg_get_functiondef('public.classement(jsonb)'::regprocedure) like '%tuque%' as classement_a_jour;

-- Si oublies n'est pas 0, pour donner sa place à un joueur, avec son nom au classement (enlève les tirets et lance cette ligne seule) :
-- select og_donner(user_id) as numero from pseudos where nom='NomDuJoueur';
