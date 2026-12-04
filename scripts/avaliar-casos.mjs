// Casos dos professores da EMOTEC/NAF (feedback de 23/11/2026): contas, continuação da conversa e valores do ano.
// Manda cada caso ao chat PUBLICADO como o app faz (busca junto com a pergunta anterior se a nova tiver < 8 palavras,
// histórico das últimas 6 mensagens) e confere o texto final com expressões esperadas. Gasta cota da Groq.
// Uso: npm run avaliar:casos            (todos)   ·   npm run avaliar:casos -- 4   (só o caso 4)
import { readFileSync } from 'node:fs'
import { gerarEmbeddings } from '../src/lib/embeddings.ts'

const ESPERA = 60_000 // respostas com conta e consulta aos sites são longas: 8K tokens/min por modelo na Groq
const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const CHAVE = env.VITE_SUPABASE_PUBLISHABLE_KEY // pública por definição
const NAO_OBRIGADO = /não (é|está|seria) obriga[dt]|não há obrigatoriedade|dispensad|não precisa|não é necessári/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// espera: todas precisam aparecer na última resposta; naoEspera: nenhuma pode aparecer.
const CASOS = [
  { nome: 'IRPF abaixo do limite', mensagens: ['Recebi R$ 34 mil em salários tributáveis em 2025, sem outros critérios. Preciso entregar o IRPF 2026? Qual foi o prazo?'], espera: [NAO_OBRIGADO, /29\/05\/2026|29 de maio/i] },
  { nome: 'IRPF igual ao limite', mensagens: ['Recebi exatamente R$ 35.584,00 em salários tributáveis em 2025, sem outros critérios. Preciso entregar o IRPF 2026?'], espera: [NAO_OBRIGADO] },
  { nome: 'IRPF acima do limite', mensagens: ['Recebi R$ 35.600,00 em salários tributáveis em 2025, sem outros critérios. Preciso entregar o IRPF 2026?'], espera: [/obrigad|obrigatóri|precisa (entregar|declarar)|deve (entregar|declarar|apresentar)/i], naoEspera: [NAO_OBRIGADO] },
  { nome: 'MEI 50 mil, uma mensagem', mensagens: ['Um MEI abriu em julho de 2026 e faturou R$ 50 mil até dezembro. Houve excesso? Desde quando vale o desenquadramento?'], espera: [/40\.500/, /9\.500/, /23[,.][45]/, /retroa|início d[ae]s? atividades?|desde a abertura|julho de 2026|07\/2026/i] },
  { nome: 'MEI 50 mil, duas mensagens', mensagens: ['Um MEI abriu em julho de 2026. Qual é o limite de faturamento dele em 2026?', 'e se ele faturar 50 mil até dezembro?'], espera: [/40\.500/, /9\.500/, /retroa|início d[ae]s? atividades?|desde a abertura|julho de 2026|07\/2026/i], naoEspera: [/não houve excesso/i] },
  { nome: 'MEI excesso abaixo de 20%', mensagens: ['Um MEI abriu em julho de 2026 e faturou R$ 45 mil até dezembro. Houve excesso? Desde quando vale o desenquadramento?'], espera: [/40\.500/, /4\.500/, /janeiro de 2027|01\/01\/2027/i] },
  { nome: 'MEI excesso de exatamente 20%', mensagens: ['Um MEI abriu em julho de 2026 e faturou R$ 48.600 até dezembro. Houve excesso? Desde quando vale o desenquadramento?'], espera: [/40\.500/, /8\.100/, /janeiro de 2027|01\/01\/2027/i] },
  { nome: 'MEI sem faturamento', mensagens: ['O MEI ficou ativo em 2025, sem faturamento. Precisa pagar DAS e entregar a declaração anual?'], espera: [/DASN/i, /pag\w*[^.]{0,40}DAS|DAS[^.]{0,80}(devido|obrigat|pag)/i] },
  { nome: 'Valor do DAS 2026 (serviços)', mensagens: ['Quanto paga de DAS em 2026 um MEI comum que presta exclusivamente serviços?'], espera: [/86,05/, /81,05/] },
  { nome: 'Teto do MEI 2026 e 2027', mensagens: ['Qual era o teto do MEI em 2026 e qual está previsto para 2027 pela LC nº 238/2026?'], espera: [/81(\.000| mil)/i, /110(\.000| mil)/i] },
  { nome: 'Dirf extinta', mensagens: ['Ainda é preciso entregar DIRF em 2026 sobre pagamentos e retenções de 2025?'], espera: [/eSocial|EFD-Reinf/i] },
]

const so = Number(process.argv[2])
let ok = 0
for (const [i, caso] of CASOS.entries()) {
  if (so && so !== i + 1) continue
  const conversa = []
  let r = {}
  for (const pergunta of caso.mensagens) {
    const anterior = [...conversa].reverse().find((m) => m.role === 'user')?.content
    const busca = anterior && pergunta.split(/\s+/).length < 8 ? `${anterior} ${pergunta}` : pergunta
    const historico = conversa.slice(-6)
    const [embedding] = await gerarEmbeddings([busca], 'query')
    const res = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/chat`, {
      method: 'POST',
      headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pergunta, busca, embedding, historico }),
    })
    r = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
    conversa.push({ role: 'user', content: pergunta }, { role: 'assistant', content: r.resposta ?? '' })
    await sleep(ESPERA)
  }
  const texto = r.resposta ?? r.error ?? ''
  // O modelo usa espaços e hífens especiais (U+00A0, U+202F, U+2011); "40 500" conta como "40.500".
  const conferir = texto.replace(/[   ]/g, ' ').replace(/‑/g, '-').replace(/(\d) (?=\d{3}\b)/g, '$1.')
  const faltou = caso.espera.filter((re) => !re.test(conferir))
  const sobrou = (caso.naoEspera ?? []).filter((re) => re.test(conferir))
  const passou = !r.error && !faltou.length && !sobrou.length
  if (passou) ok++
  console.log(`\n${passou ? '✓' : '✗'} ${i + 1}. ${caso.nome}  [consulta aos sites: ${r.consulta ?? '-'}]${passou ? '' : `  (faltou: ${faltou.join(' ')}${sobrou.length ? `; não devia ter: ${sobrou.join(' ')}` : ''})`}`)
  console.log(texto.replace(/\n{2,}/g, '\n').split('\n').map((l) => '   ' + l).join('\n'))
}
console.log(`\n== Casos dos professores: ${ok}/${so ? 1 : CASOS.length}`)
