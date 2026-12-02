-- Orações: categorias 'nacoes' e 'igreja' e versão da mesma oração em outra
-- língua (par_slug). Reconstruída a partir do estado do banco (o SQL foi
-- executado no painel). As orações novas foram inseridas junto, com os
-- textos completos; aqui ficam só o schema, as categorias e os pares.

alter table public.oracoes drop constraint if exists oracoes_categoria_check;
alter table public.oracoes add constraint oracoes_categoria_check
  check (categoria in ('anjo-da-guarda', 'arcanjos', 'coros', 'nacoes', 'igreja'));

-- Slug da mesma oração em outra língua (ex.: angelus ↔ angelus-latim).
alter table public.oracoes add column if not exists par_slug text;

update public.oracoes set categoria = 'nacoes' where slug = 'santo-anjo-do-brasil';
update public.oracoes set categoria = 'igreja'
  where slug in ('angelus', 'angelus-latim', 'santo-santo-santo', 'sanctus');

update public.oracoes set par_slug = 'angele-dei'           where slug = 'santo-anjo-do-senhor';
update public.oracoes set par_slug = 'santo-anjo-do-senhor' where slug = 'angele-dei';
update public.oracoes set par_slug = 'angelus-latim'        where slug = 'angelus';
update public.oracoes set par_slug = 'angelus'              where slug = 'angelus-latim';
update public.oracoes set par_slug = 'sanctus'              where slug = 'santo-santo-santo';
update public.oracoes set par_slug = 'santo-santo-santo'    where slug = 'sanctus';
