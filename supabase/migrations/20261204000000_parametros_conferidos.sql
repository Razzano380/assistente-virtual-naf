-- Primeira rodada de conferência dos valores de 2026/2027, feita em 04/12/2026 com fontes oficiais
-- (salário mínimo: Decreto 12.797/2025; DAS: nota da Receita Federal/PGMEI; teto 2027: LC 238/2026).

update public.parametros set verificado_em = '2026-12-04'
where chave in ('irpf_limite_obrigatoriedade', 'mei_teto') and ano = 2026;

insert into public.parametros (chave, ano, valor, descricao, fonte_url, verificado_em) values
  ('salario_minimo', 2026, 1621.00,
   'Salário mínimo nacional em 2026',
   'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm', '2026-12-04'),
  ('das_mei_servicos', 2026, 86.05,
   'DAS mensal do MEI que presta exclusivamente serviços (INSS 5% do salário mínimo de 2026 + ISS fixo de R$ 5,00)',
   'https://www8.receita.fazenda.gov.br/simplesnacional/Noticias/NoticiaCompleta.aspx?id=c3b2044c-ff97-432a-b33c-ecf2a3df6dc3', '2026-12-04'),
  ('mei_limite_mensal_proporcional', 2026, 6750.00,
   'Limite mensal usado para calcular o limite proporcional do MEI que abre no meio de 2026 (teto anual R$ 81.000,00 ÷ 12 meses)',
   'https://www.gov.br/receitafederal/pt-br', '2026-12-04'),
  ('mei_teto', 2027, 110000.00,
   'Limite anual de faturamento do MEI a partir de 2027, pela Lei Complementar nº 238/2026',
   'https://www.gov.br/memp/pt-br/teto-do-mei', '2026-12-04'),
  ('mei_limite_mensal_proporcional', 2027, 9166.67,
   'Limite mensal usado para calcular o limite proporcional do MEI que abre no meio de 2027 (teto anual R$ 110.000,00 ÷ 12 meses)',
   'https://www.gov.br/memp/pt-br/teto-do-mei', '2026-12-04')
on conflict (chave, ano) do update set
  valor = excluded.valor, descricao = excluded.descricao, fonte_url = excluded.fonte_url, verificado_em = excluded.verificado_em;
