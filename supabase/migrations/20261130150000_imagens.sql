-- AngeleDei — tabela de imagens (arquivos no bucket 'imagens' do Storage)

create table public.imagens (
  id            bigint generated always as identity primary key,
  storage_path  text not null unique,            -- caminho dentro do bucket 'imagens', ex.: 'coros/guariento-principado.jpg'
  alt           text not null,                   -- texto alternativo (acessibilidade)
  titulo        text,                            -- nome da obra
  chave         text unique,                     -- posição fixa no site, ex.: 'hero-home'; null para imagens comuns
  largura       integer,
  altura        integer,
  credito       text,                            -- opcional por enquanto
  criado_em     timestamptz not null default now()
);

-- vínculos (substituem os campos *_url, ainda sem dados)
alter table public.santos     drop column retrato_url,
                              add column retrato_id bigint references public.imagens(id) on delete set null;
alter table public.historias  drop column capa_url,
                              add column capa_id bigint references public.imagens(id) on delete set null;
alter table public.catequeses add column capa_id bigint references public.imagens(id) on delete set null;
alter table public.coros      add column imagem_id bigint references public.imagens(id) on delete set null;

alter table public.imagens enable row level security;

create policy imagens_select on public.imagens for select using (true);
create policy imagens_editor on public.imagens
  for all to authenticated using (public.is_editor()) with check (public.is_editor());
