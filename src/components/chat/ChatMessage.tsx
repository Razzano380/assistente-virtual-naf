import ReactMarkdown from 'react-markdown'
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
      {/* Mascote da FMU como foto do assistente: recorta a cabeça (topo da imagem). */}
      <img
        src={`${import.meta.env.BASE_URL}lobo.webp`}
        alt=""
        className="h-10 w-10 shrink-0 rounded-full bg-white object-cover object-[50%_8%] shadow-glow"
      />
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
