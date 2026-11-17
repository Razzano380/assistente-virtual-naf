import ReactMarkdown from 'react-markdown'
import { Scale } from 'lucide-react'
import { SourcesList } from './SourcesList'
import type { Mensagem } from './types'

// Como nos aplicativos de mensagem: a pergunta fica à direita (roxo) e a resposta à esquerda (cinza).
export function ChatMessage({ mensagem }: { mensagem: Mensagem }) {
  if (mensagem.role === 'user')
    return (
      <article
        aria-label="Sua pergunta"
        className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm border border-primary/50 bg-primary/20 px-4 py-2.5 text-sm leading-relaxed"
      >
        <p className="whitespace-pre-wrap break-words">{mensagem.content}</p>
      </article>
    )
  return (
    <article aria-label="Resposta do assistente" className="mr-auto flex max-w-[92%] items-start gap-2">
      <div
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow"
      >
        <Scale className="h-4 w-4" />
      </div>
      <div className="min-w-0 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-2.5 text-sm leading-relaxed shadow-sm">
        <div className="prose-chat break-words">
          {/* Links abrem em nova aba para não perder a conversa. */}
          <ReactMarkdown components={{ a: (p) => <a {...p} target="_blank" rel="noreferrer" className="text-primary underline" /> }}>
            {mensagem.content}
          </ReactMarkdown>
        </div>
        {mensagem.fontes && <SourcesList fontes={mensagem.fontes} />}
      </div>
    </article>
  )
}
