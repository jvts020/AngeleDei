-- AngeleDei — schema inicial
-- Executar uma única vez no SQL Editor do Supabase.

-- =========================================================
-- Perfis (equipe editorial)
-- =========================================================
create table public.perfis (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  nome       text,
  papel      text not null check (papel in ('admin', 'editor')),
  criado_em  timestamptz not null default now()
);

-- security definer: evita recursão de RLS ao consultar perfis dentro das policies
create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where user_id = (select auth.uid())
      and papel in ('admin', 'editor')
  );
$$;

create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

-- =========================================================
-- Conteúdo
-- =========================================================
create table public.santos (
  id           bigint generated always as identity primary key,
  nome         text not null,
  slug         text not null unique,
  resumo       text,
  nascimento   text,   -- texto: datas antigas costumam ser aproximadas
  morte        text,
  canonizacao  text,
  festa        text,
  retrato_url  text,
  criado_em    timestamptz not null default now()
);

create table public.historias (
  id             bigint generated always as identity primary key,
  santo_id       bigint references public.santos(id) on delete set null,
  slug           text not null unique,
  titulo         text not null,
  resumo         text,
  corpo_md       text not null default '',
  capa_url       text,
  fontes         text,
  tempo_leitura  smallint,
  status         text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  publicado_em   timestamptz,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);
create index historias_status_publicado_em_idx on public.historias (status, publicado_em desc);
create trigger historias_atualizado_em before update on public.historias
  for each row execute function public.set_atualizado_em();

create table public.catequeses (
  id              bigint generated always as identity primary key,
  ordem           smallint not null unique,
  slug            text not null unique,
  titulo          text not null,
  resumo          text,
  corpo_md        text not null default '',
  referencias_cic text,
  status          text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
create trigger catequeses_atualizado_em before update on public.catequeses
  for each row execute function public.set_atualizado_em();

create table public.coros (
  id           smallint primary key check (id between 1 and 9),
  hierarquia   smallint not null check (hierarquia between 1 and 3),
  nome         text not null unique,
  descricao_md text
);

create table public.oracoes (
  id        bigint generated always as identity primary key,
  slug      text not null unique,
  titulo    text not null,
  texto     text not null,
  origem    text,
  ordem     smallint,
  status    text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  criado_em timestamptz not null default now()
);

create table public.festas (
  id        bigint generated always as identity primary key,
  dia       smallint not null check (dia between 1 and 31),
  mes       smallint not null check (mes between 1 and 12),
  titulo    text not null,
  descricao text,
  unique (mes, dia, titulo)
);

create table public.tags (
  id   bigint generated always as identity primary key,
  nome text not null unique,
  slug text not null unique
);

create table public.historia_tags (
  historia_id bigint not null references public.historias(id) on delete cascade,
  tag_id      bigint not null references public.tags(id) on delete cascade,
  primary key (historia_id, tag_id)
);

create table public.inscritos (
  id         bigint generated always as identity primary key,
  email      text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  confirmado boolean not null default false,
  criado_em  timestamptz not null default now()
);
create unique index inscritos_email_lower_idx on public.inscritos (lower(email));

-- =========================================================
-- RLS
-- =========================================================
alter table public.perfis        enable row level security;
alter table public.santos        enable row level security;
alter table public.historias     enable row level security;
alter table public.catequeses    enable row level security;
alter table public.coros         enable row level security;
alter table public.oracoes       enable row level security;
alter table public.festas        enable row level security;
alter table public.tags          enable row level security;
alter table public.historia_tags enable row level security;
alter table public.inscritos     enable row level security;

-- perfis: cada um vê o próprio; só admin gerencia (via painel/SQL por enquanto)
create policy perfis_select_proprio on public.perfis
  for select to authenticated using (user_id = (select auth.uid()));

-- conteúdo com status: público lê publicado; equipe lê e escreve tudo
create policy historias_select on public.historias
  for select using (status = 'publicado' or public.is_editor());
create policy historias_editor on public.historias
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy catequeses_select on public.catequeses
  for select using (status = 'publicado' or public.is_editor());
create policy catequeses_editor on public.catequeses
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy oracoes_select on public.oracoes
  for select using (status = 'publicado' or public.is_editor());
create policy oracoes_editor on public.oracoes
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

-- conteúdo de referência: leitura pública
create policy santos_select on public.santos for select using (true);
create policy santos_editor on public.santos
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy coros_select on public.coros for select using (true);
create policy coros_editor on public.coros
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy festas_select on public.festas for select using (true);
create policy festas_editor on public.festas
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy tags_select on public.tags for select using (true);
create policy tags_editor on public.tags
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy historia_tags_select on public.historia_tags for select using (true);
create policy historia_tags_editor on public.historia_tags
  for all to authenticated using (public.is_editor()) with check (public.is_editor());

-- inscritos: qualquer um se inscreve; só a equipe lê
create policy inscritos_insert on public.inscritos
  for insert to anon, authenticated with check (confirmado = false);
create policy inscritos_editor on public.inscritos
  for select to authenticated using (public.is_editor());

-- =========================================================
-- Storage: bucket público de imagens, upload só pela equipe
-- =========================================================
insert into storage.buckets (id, name, public)
values ('imagens', 'imagens', true)
on conflict (id) do nothing;

create policy imagens_editor_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'imagens' and public.is_editor());
create policy imagens_editor_update on storage.objects
  for update to authenticated using (bucket_id = 'imagens' and public.is_editor());
create policy imagens_editor_delete on storage.objects
  for delete to authenticated using (bucket_id = 'imagens' and public.is_editor());

-- =========================================================
-- Dados fixos
-- =========================================================
insert into public.coros (id, hierarquia, nome) values
  (1, 1, 'Serafins'),
  (2, 1, 'Querubins'),
  (3, 1, 'Tronos'),
  (4, 2, 'Dominações'),
  (5, 2, 'Virtudes'),
  (6, 2, 'Potestades'),
  (7, 3, 'Principados'),
  (8, 3, 'Arcanjos'),
  (9, 3, 'Anjos');

insert into public.festas (dia, mes, titulo) values
  (29, 9,  'São Miguel, São Gabriel e São Rafael, Arcanjos'),
  (2,  10, 'Santos Anjos da Guarda');
