-- Newsletter em modo "em breve": registro do consentimento e da origem.
-- As colunas já foram executadas no painel; a política de exclusão é nova
-- (sem ela, o admin não consegue excluir inscritos: o RLS só permitia ler).

alter table public.inscritos
  add column if not exists consentimento_em timestamptz,
  add column if not exists origem           text;

-- Equipe pode excluir inscritos (pedido de exclusão, limpeza).
drop policy if exists inscritos_delete on public.inscritos;
create policy inscritos_delete on public.inscritos
  for delete to authenticated using (public.is_editor());
