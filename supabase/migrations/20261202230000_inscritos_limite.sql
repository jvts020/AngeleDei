-- Newsletter: proteção contra inscrições em massa.
-- A chave anon é pública, então qualquer um pode inserir direto pela API do
-- Supabase (sem passar pela Server Action). Os limites ficam no banco:
--   1. tamanho máximo dos campos;
--   2. criado_em sempre do servidor (o cliente não escolhe a data);
--   3. no máximo 20 inscrições novas a cada 10 minutos (no site inteiro).
-- O limite global não guarda IP (nada de dado pessoal extra) e folga muito
-- para o uso normal; um ataque só consegue gravar 20 linhas por janela.

alter table public.inscritos
  drop constraint if exists inscritos_email_tamanho,
  add constraint inscritos_email_tamanho check (char_length(email) <= 254),
  drop constraint if exists inscritos_origem_tamanho,
  add constraint inscritos_origem_tamanho
    check (origem is null or char_length(origem) <= 40);

create index if not exists inscritos_criado_em_idx
  on public.inscritos (criado_em);

-- security definer: anon não tem select em inscritos, mas a contagem precisa.
create or replace function public.inscritos_limitar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recentes integer;
begin
  new.criado_em := now();
  if new.consentimento_em is not null then
    new.consentimento_em := now();
  end if;

  -- Serializa inserções concorrentes para a contagem valer.
  perform pg_advisory_xact_lock(hashtext('inscritos_limitar'));

  select count(*) into recentes
    from public.inscritos
   where criado_em > now() - interval '10 minutes';

  if recentes >= 20 then
    raise exception 'Limite de inscrições atingido; tente mais tarde.'
      using errcode = '53400';
  end if;

  return new;
end;
$$;

revoke all on function public.inscritos_limitar() from public, anon, authenticated;

drop trigger if exists inscritos_limitar on public.inscritos;
create trigger inscritos_limitar
  before insert on public.inscritos
  for each row execute function public.inscritos_limitar();
