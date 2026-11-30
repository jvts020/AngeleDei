-- AngeleDei — mover a chave de posição fixa (ex.: 'hero-home') para outra imagem.
-- Executar no SQL Editor do Supabase.
--
-- Uma função = uma transação: zera a chave na imagem que a tinha e grava na
-- nova. security invoker: roda com as permissões de quem chama, então a RLS
-- de public.imagens (escrita só para editores) continua valendo.

create or replace function public.mover_chave_imagem(p_imagem_id bigint, p_chave text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_chave is null or btrim(p_chave) = '' then
    raise exception 'chave vazia';
  end if;

  update public.imagens
     set chave = null
   where chave = p_chave
     and id <> p_imagem_id;

  update public.imagens
     set chave = p_chave
   where id = p_imagem_id;

  if not found then
    raise exception 'imagem % não encontrada ou sem permissão', p_imagem_id;
  end if;
end;
$$;

revoke all on function public.mover_chave_imagem(bigint, text) from public, anon;
grant execute on function public.mover_chave_imagem(bigint, text) to authenticated;
