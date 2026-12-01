-- categoria das orações
alter table public.oracoes add column if not exists categoria text
  check (categoria in ('anjo-da-guarda', 'arcanjos', 'coros'));

update public.oracoes set categoria = 'anjo-da-guarda' where slug in ('santo-anjo-do-senhor', 'angele-dei');
update public.oracoes set categoria = 'arcanjos'       where slug in ('sao-miguel-arcanjo', 'tres-arcanjos');
update public.oracoes set categoria = 'coros'          where slug = 'nove-coros-dos-anjos';

-- links das lições: âncora → página própria
update public.catequeses set corpo_md = replace(corpo_md, '/oracoes#', '/oracoes/');
update public.historias  set corpo_md = replace(corpo_md, '/oracoes#', '/oracoes/');
