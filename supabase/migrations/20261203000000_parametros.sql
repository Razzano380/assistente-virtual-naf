-- Valores que mudam todo ano (IRPF, teto do MEI, salário mínimo, DAS), com fonte e data de conferência.
-- O chat lê só as linhas com verificado_em preenchido; o que não estiver aqui não é afirmado com número.

create table public.parametros (
  id uuid primary key default gen_random_uuid(),
  chave text not null,               -- ex.: 'irpf_limite_obrigatoriedade', 'mei_teto'
  ano int not null check (ano between 2020 and 2100),
  valor numeric(14,2),               -- valor numérico, quando houver
  descricao text not null,           -- frase curta que o chat mostra ao usuário
  fonte_url text not null,           -- página oficial de onde saiu o valor
  verificado_em date,                -- nulo = ainda não conferido; o chat ignora
  created_at timestamptz not null default now(),
  unique (chave, ano)
);

alter table public.parametros enable row level security;

-- Admin (com MFA) edita; a leitura pelo chat usa a service role da função.
create policy "admin gerencia parametros" on public.parametros
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "exige mfa parametros" on public.parametros
  as restrictive for all to authenticated
  using ((auth.jwt() ->> 'aal') = 'aal2')
  with check ((auth.jwt() ->> 'aal') = 'aal2');

-- Valores já presentes nos documentos da base, cadastrados SEM verificado_em: o chat só os usa depois
-- que o admin conferir no site oficial e preencher a data. Assim nada muda na resposta até a conferência.
insert into public.parametros (chave, ano, valor, descricao, fonte_url, verificado_em) values
  ('irpf_limite_obrigatoriedade', 2026, 35584.00,
   'Limite de rendimentos tributáveis (ano-calendário 2025) acima do qual a declaração do IRPF 2026 é obrigatória',
   'https://www.gov.br/receitafederal/pt-br', null),
  ('mei_teto', 2026, 81000.00,
   'Limite anual de faturamento do MEI (valor cheio; proporcional aos meses no ano de abertura)',
   'https://www.gov.br/receitafederal/pt-br', null);
-- Salário mínimo, DAS e teto de 2027: sem linha até serem conferidos no site oficial.
