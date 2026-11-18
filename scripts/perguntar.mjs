// Manda uma pergunta ao chat publicado e mostra a resposta inteira.
// Uso: npm run perguntar -- "Quando sai o lote residual da restituição?"
import { readFileSync } from 'node:fs'
import { gerarEmbeddings } from '../src/lib/embeddings.ts'

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)
const pergunta = process.argv.slice(2).join(' ')
if (!pergunta) throw new Error('Passe a pergunta: npm run perguntar -- "..."')
const [embedding] = await gerarEmbeddings([pergunta], 'query')
const chave = env.VITE_SUPABASE_PUBLISHABLE_KEY // pública por definição
const res = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/chat`, {
  method: 'POST',
  headers: { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ pergunta, embedding }),
})
const r = await res.json()
console.log(r.resposta ?? r.error)
for (const f of r.fontes ?? []) console.log(`  fonte: ${f.nome} p${f.pagina}`)
