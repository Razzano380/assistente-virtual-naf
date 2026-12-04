-- Regras que a busca às vezes não traz junto (variam entre trechos "irmãos" da base) e um prazo que
-- a escolha não pedia para atualizar. Cadastradas como parametros para chegar sempre ao modelo,
-- independente de qual trecho a busca escolheu nessa chamada.

insert into public.parametros (chave, ano, valor, descricao, fonte_url, verificado_em) values
  ('irpf_prazo_entrega', 2026, null,
   'Prazo de entrega da Declaração de Ajuste Anual do IRPF 2026 (ano-calendário 2025): de 23 de março a 29 de maio de 2026',
   'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/marco/receita-comeca-a-receber-declaracoes-do-irpf-no-dia-23-de-marco-prazo-de-entrega-se-encerra-em-29-de-maio', '2026-12-04'),
  ('mei_regra_desenquadramento_excesso', 2026, null,
   'Regra do desenquadramento do MEI por excesso de faturamento: se o excesso não ultrapassar 20% do limite (proporcional, no ano de abertura), o desenquadramento vale a partir de 1º de janeiro do ano-calendário SEGUINTE ao da ocorrência; se ultrapassar 20%, vale RETROATIVAMENTE a 1º de janeiro do ano-calendário da ocorrência (ou ao início da atividade, se for o ano de abertura do MEI)',
   'https://www.gov.br/empresas-e-negocios/pt-br/empreendedor', '2026-12-04')
on conflict (chave, ano) do update set
  valor = excluded.valor, descricao = excluded.descricao, fonte_url = excluded.fonte_url, verificado_em = excluded.verificado_em;
