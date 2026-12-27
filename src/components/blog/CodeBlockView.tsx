'use client'

import React, { useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface CodeBlockViewProps {
  code: string
  language?: string | null
  filename?: string | null
}

const LANGUAGE_LABELS: Record<string, string> = {
  tsx: 'TSX',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  bash: 'Bash',
  css: 'CSS',
  json: 'JSON',
  markdown: 'Markdown',
  text: 'Texto',
}

const TOKEN_REGEX =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|var|function|return|interface|type|extends|if|else|async|await|default|true|false|null|undefined|typeof|new)\b|<\/?[A-Za-z][A-Za-z0-9.-]*|\b\d+(?:\.\d+)?\b)/gm

function highlightLine(line: string, enableHighlight: boolean): React.ReactNode {
  if (!enableHighlight || !line) return line || '\u00A0'

  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  TOKEN_REGEX.lastIndex = 0

  while ((match = TOKEN_REGEX.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }

    const token = match[0]
    let className = 'text-[#E2E8F0]'

    if (token.startsWith('//') || token.startsWith('/*')) {
      className = 'text-[#7C8EA6] italic'
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      className = 'text-[#FBBF24]'
    } else if (token.startsWith('<')) {
      className = 'text-[#38BDF8]'
    } else if (/^\d/.test(token)) {
      className = 'text-[#F59E0B]'
    } else {
      className = 'text-[#60A5FA]'
    }

    parts.push(
      <span key={`${match.index}-${token}`} className={className}>
        {token}
      </span>
    )
    lastIndex = match.index + token.length
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }

  return parts.length > 0 ? parts : '\u00A0'
}

export function CodeBlockView({ code, language, filename }: CodeBlockViewProps) {
  const [copied, setCopied] = useState(false)

  const normalizedCode = code.replace(/\r\n/g, '\n').replace(/\n+$/, '')
  const lines = normalizedCode.split('\n')
  const langKey = (language || '').toLowerCase().trim()
  const langLabel = LANGUAGE_LABELS[langKey] || (language ? language.toUpperCase() : null)
  const shouldHighlight = ['tsx', 'typescript', 'javascript', 'json', 'css'].includes(langKey)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(normalizedCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-[#253042] bg-[#0D1420] shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-[#253042]/90 bg-[#101723] px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#334155]" />
            <span className="size-2.5 rounded-full bg-[#334155]" />
            <span className="size-2.5 rounded-full bg-[#334155]" />
          </div>
          {filename && (
            <span className="truncate font-mono text-xs text-[#CBD5E1]">{filename}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {langLabel && (
            <span className="rounded bg-[#1E293B] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9FB0C7]">
              {langLabel}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Código copiado' : 'Copiar código'}
            className="inline-flex items-center gap-1 rounded-md border border-[#253042] bg-[#0D1420] px-2 py-1 font-mono text-[11px] text-[#9FB0C7] transition-colors hover:border-[#60A5FA]/50 hover:text-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            {copied ? (
              <>
                <Check className="size-3 text-[#60A5FA]" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="size-3" aria-hidden="true" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto p-4 sm:p-5 text-xs sm:text-[13px] leading-6 font-mono text-[#E2E8F0]">
        <code className="grid">
          {lines.map((line, i) => (
            <span key={i} className="table-row">
              <span
                aria-hidden="true"
                className="table-cell select-none pr-4 text-right text-[11px] text-[#475569]"
              >
                {i + 1}
              </span>
              <span className="table-cell whitespace-pre">
                {highlightLine(line, shouldHighlight)}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
