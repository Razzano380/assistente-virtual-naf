-- Descrições mais precisas (04/12/2026), conferidas no Perguntão MEI 6.4 (perguntaS_mei.pdf, p. 21-22):
-- * no ano de abertura, excesso acima de 20% retroage ao INÍCIO DA ATIVIDADE, não a 1º de janeiro;
-- * DAS com o valor do INSS escrito (R$ 81,05), para a resposta mostrar a conta;
-- * 2027: conta como teto × meses ÷ 12, para não acumular o arredondamento de R$ 9.166,67.
-- Troca também uma fonte que não tinha sido conferida pela página da Receita Federal.

update public.parametros set descricao =
  'DAS mensal do MEI que presta exclusivamente serviços em 2026: R$ 81,05 de INSS (5% do salário mínimo de R$ 1.621,00) + R$ 5,00 de ISS = R$ 86,05'
where chave = 'das_mei_servicos' and ano = 2026;

update public.parametros set descricao =
  'Limite proporcional do MEI aberto em 2027: R$ 110.000,00 × meses de atividade ÷ 12 (cerca de R$ 9.166,67 por mês; ex.: 6 meses = R$ 55.000,00). Faça a conta como teto × meses ÷ 12'
where chave = 'mei_limite_mensal_proporcional' and ano = 2027;

update public.parametros set
  descricao = 'Desenquadramento do MEI por excesso de faturamento (comunicar até o último dia útil do mês seguinte ao do excesso). Ano comum: excesso de até 20% do limite → efeitos a partir de 1º de janeiro do ano-calendário seguinte; excesso acima de 20% → efeitos retroativos a 1º de janeiro do ano-calendário do excesso. Ano de abertura (limite proporcional aos meses): excesso de até 20% → efeitos a partir de 1º de janeiro do ano-calendário seguinte; excesso acima de 20% → efeitos retroativos ao início da atividade (data de abertura), e não a 1º de janeiro. Excesso exatamente igual a 20% não ultrapassa 20%',
  fonte_url = 'https://www.gov.br/receitafederal/pt-br'
where chave = 'mei_regra_desenquadramento_excesso' and ano = 2026;
