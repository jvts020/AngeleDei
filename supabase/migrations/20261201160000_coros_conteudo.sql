-- AngeleDei — conteúdo estruturado dos nove coros (página /coros).
-- Já executado no Supabase. Arquivo reconstruído a partir do schema em uso
-- (colunas texto); "if not exists" o torna seguro se for rodado de novo.

alter table public.coros
  add column if not exists significado text,  -- etimologia/significado do nome
  add column if not exists missao      text,  -- missão do coro (texto corrido)
  add column if not exists referencias text,  -- citações bíblicas separadas por ";"
  add column if not exists frase       text;  -- o coro "em uma frase"
