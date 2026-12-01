-- AngeleDei — fontes das lições de catequese (mesmo formato das histórias:
-- uma fonte por linha; URLs viram links na página).
-- Executar no SQL Editor do Supabase.

alter table public.catequeses add column if not exists fontes text;
