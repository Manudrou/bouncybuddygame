-- Noms d'utilisateur de Bouncy Buddy. À coller dans Supabase > SQL Editor > Run, après comptes.sql. Peut être relancé sans danger.
-- Un seul nom par compte, utilisé aussi par le classement (suivi.sql). Toutes les règles sont ici : le navigateur ne fait que les rappeler.
-- Pour retirer un nom déplacé : Table Editor > pseudos > effacer la ligne. Le joueur devra choisir un autre nom.

create table if not exists public.pseudos(
 user_id uuid primary key references auth.users(id) on delete cascade,
 nom text not null check(nom ~ '^[A-Za-z0-9_]{3,15}$'),
 change timestamptz not null default now());
-- Max et max sont le même nom. Si deux joueurs le prennent en même temps, cet index n'en laisse passer qu'un.
create unique index if not exists pseudos_unique on public.pseudos(lower(nom));
alter table public.pseudos enable row level security;

-- Vrai si le nom respecte le format et n'est ni une insulte ni un nom réservé.
-- Comprend les chiffres mis pour des lettres (sh1t), les _ au milieu (p_u_t_e) et les lettres répétées (fuuck).
create or replace function public.pseudo_ok(n text) returns boolean language plpgsql immutable set search_path='' as $$
declare
 -- Mots innocents qui contiennent une insulte : on les enlève avant de chercher
 sains constant text:='computer|computa|reput|disput|deput|amput|imput|output|input|therapist|ashkenaz|scunthorpe|shiitake|shitake|salopette|badminton|snigger';
 -- Refusés n'importe où dans le nom
 partout constant text:='nigger|nigga|fuck|shit|bitch|cunt|whore|slut|rapist|faggot|porn|hitler|nazi|kkk|asshole|motherf|pute|puta|salop|encul|connard|connass|batard|niqueta|niketa|nikta|tapette|pedoph|violeur|bougnoul|youpin|bamboula|merde|filsdepute|mierda|maricon|pendej|cabron|caralh|buceta|arrombad|chutiy|madarch|behench|bhench|bhosd|sharmut|sharmout|charmout|kosom|qahba|kahba|admin|maxaura|bouncybuddy';
 -- Refusés seulement comme mot à part : ils existent dans des mots normaux (Brandi, Vergara, technique)
 mots constant text:='randi|gaand|verga|porra|viado|foder|nique|niquer|negre|heil|dick|cock|penis|bite|couille|couilles|chatte|fag|fdp|ntm|pd|cul|ass';
 -- Refusés seulement comme nom entier, même suivis de chiffres
 entiers constant text:='con|sex|sexe|mod|modo|moderator|moderateur|moderation|support|staff|system|systeme|root|owner|official|officiel|help|aide|contact|security|securite|google|supabase|bouncy|buddy|null|undefined|anonymous|anonyme|everyone';
 lettres text:=translate(lower(n),'0134578','oieastb'); v text; w text;
begin
 if n is null or n !~ '^[A-Za-z0-9_]{3,15}$' or n !~ '[A-Za-z]' then return false; end if;
 foreach v in array array[replace(lettres,'_',''),regexp_replace(lower(n),'[0-9_]','','g')] loop
  if v ~ ('^('||regexp_replace(entiers||'|'||mots,'([a-z])','\1+','g')||')$') then return false; end if;
  if v ~ 'filsdepute' or regexp_replace(v,sains,'-','g') ~ regexp_replace(partout,'([a-z])','\1+','g') then return false; end if;
 end loop;
 -- Mots séparés par _, un chiffre ou une majuscule
 w:=regexp_replace(n,'([a-z0-9])([A-Z])','\1_\2','g');
 foreach v in array array[translate(lower(w),'0134578','oieastb'),regexp_replace(lower(w),'[0-9]+','_','g')] loop
  if '_'||v||'_' ~ ('_('||regexp_replace(mots,'([a-z])','\1+','g')||')_') then return false; end if;
 end loop;
 return true;
end $$;

-- « libre », « pris » ou « refuse », pour l'afficher pendant que le joueur tape. Ne réserve rien.
create or replace function public.pseudo_verifie(n text) returns text language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'non connecte' using errcode='42501'; end if;
 if not public.pseudo_ok(n) then return 'refuse'; end if;
 if exists(select 1 from public.pseudos where lower(nom)=lower(n) and user_id<>auth.uid()) then return 'pris'; end if;
 return 'libre';
end $$;

-- Choisit ou change son propre nom, au plus une fois tous les 30 jours. Le compte vient de la connexion, jamais du navigateur.
-- Rend {etat: ok | pris | refuse | attente, nom, change} avec le nom actuel du joueur.
create or replace function public.pseudo_choisir(n text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); m public.pseudos; e text:='ok';
begin
 if u is null then raise exception 'non connecte' using errcode='42501'; end if;
 select * into m from public.pseudos where user_id=u for update;
 if m.nom is distinct from n then
  if m.change>now()-interval '30 days' then e:='attente';
  elsif not public.pseudo_ok(n) then e:='refuse';
  else
   begin
    insert into public.pseudos as p(user_id,nom) values(u,n)
     on conflict(user_id) do update set nom=excluded.nom,change=now() where p.change<=now()-interval '30 days';
    -- Le même joueur a choisi au même moment sur un autre appareil
    if not found then e:='attente'; end if;
   exception when unique_violation then e:='pris'; end;
   select * into m from public.pseudos where user_id=u;
  end if;
 end if;
 return jsonb_build_object('etat',e,'nom',m.nom,'change',m.change);
end $$;

-- Accès API, au strict minimum : lire son propre nom, et passer par les deux fonctions. Aucune écriture directe.
drop policy if exists "lire son nom" on public.pseudos;
create policy "lire son nom" on public.pseudos for select to authenticated using((select auth.uid())=user_id);
revoke all on public.pseudos from public, anon, authenticated;
grant select on public.pseudos to authenticated;
revoke all on function public.pseudo_ok(text), public.pseudo_verifie(text), public.pseudo_choisir(text) from public, anon, authenticated;
grant execute on function public.pseudo_verifie(text), public.pseudo_choisir(text) to authenticated;
