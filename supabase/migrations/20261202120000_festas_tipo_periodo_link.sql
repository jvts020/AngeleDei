-- Calendário "O ano com os anjos": tipo da data, períodos e link interno.
-- Reconstruída a partir do estado do banco (o SQL foi executado no painel).

alter table public.festas
  add column if not exists tipo    text not null default 'festa',
  add column if not exists dia_fim smallint,
  add column if not exists mes_fim smallint,
  add column if not exists link    text;

alter table public.festas drop constraint if exists festas_tipo_check;
alter table public.festas add constraint festas_tipo_check
  check (tipo in ('festa', 'santo', 'devocao'));

-- Término é opcional, mas dia e mês vêm juntos e são válidos.
alter table public.festas drop constraint if exists festas_fim_check;
alter table public.festas add constraint festas_fim_check
  check (
    (dia_fim is null and mes_fim is null)
    or (dia_fim between 1 and 31 and mes_fim between 1 and 12)
  );

-- Link interno do site (ex.: /historias/slug).
alter table public.festas drop constraint if exists festas_link_check;
alter table public.festas add constraint festas_link_check
  check (link is null or link ~ '^/[a-z0-9/_#-]*$');

-- Datas do calendário.
insert into public.festas (dia, mes, titulo, descricao, tipo, dia_fim, mes_fim, link) values
  (20, 2,  'São Francisco e Santa Jacinta Marto', 'Os pastorinhos de Fátima, preparados pelo Anjo da Paz em 1916.', 'santo', null, null, '/historias/o-anjo-da-paz'),
  (9,  3,  'Santa Francisca Romana', 'Esposa, mãe e viúva, viu por anos o anjo que a acompanhava.', 'santo', null, null, '/historias/uma-luz-ao-seu-lado'),
  (21, 3,  'Memória das Aparições do Anjo em Fátima', 'Data em que o Santuário de Fátima recorda as três aparições do Anjo em 1916.', 'devocao', null, null, '/historias/o-anjo-da-paz'),
  (25, 3,  'Anunciação do Senhor', 'São Gabriel anuncia a Maria a Encarnação do Filho de Deus (Lc 1,26-38).', 'festa', null, null, '/catequese/os-tres-arcanjos'),
  (11, 4,  'Santa Gema Galgani', 'A jovem de Lucca que via o seu anjo da guarda e lhe confiava cartas.', 'santo', null, null, '/historias/o-anjo-que-ela-via'),
  (10, 6,  'Anjo da Guarda de Portugal', 'Celebrado em Portugal; o Anjo da Paz se apresentou aos pastorinhos como Anjo de Portugal.', 'festa', null, null, '/historias/o-anjo-da-paz'),
  (15, 8,  'Quaresma de São Miguel', 'Quarenta dias de oração e penitência, da Assunção até a véspera da festa dos Arcanjos, como fazia São Francisco de Assis.', 'devocao', 28, 9, '/oracoes/sao-miguel-arcanjo'),
  (23, 9,  'São Pio de Pietrelcina', 'O frade que pedia aos filhos espirituais que lhe mandassem o anjo da guarda.', 'santo', null, null, '/historias/o-anjo-que-levava-recados'),
  (29, 9,  'São Miguel, São Gabriel e São Rafael, Arcanjos', 'A Igreja celebra juntos os três arcanjos nomeados na Escritura.', 'festa', null, null, '/catequese/os-tres-arcanjos'),
  (2,  10, 'Santos Anjos da Guarda', 'Memória dos anjos que Deus confiou a cada pessoa como protetores e pastores.', 'festa', null, null, '/catequese/o-anjo-da-guarda')
on conflict (mes, dia, titulo) do update set
  descricao = excluded.descricao,
  tipo      = excluded.tipo,
  dia_fim   = excluded.dia_fim,
  mes_fim   = excluded.mes_fim,
  link      = excluded.link;
