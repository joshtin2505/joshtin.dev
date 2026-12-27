import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { CodeBlockView } from './CodeBlockView'

interface TextNode {
  type: 'text'
  text: string
  format?: number
}

interface UploadValue {
  url?: string | null
  filename?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
}

interface ElementNode {
  type: string
  tag?: string
  children?: Array<ElementNode | TextNode>
  format?: string | number
  url?: string
  newTab?: boolean
  listType?: 'bullet' | 'number'
  value?: number | string | UploadValue
  language?: string
  fields?: {
    url?: string
    newTab?: boolean
    caption?: string
    blockType?: string
    code?: string
    language?: string
    filename?: string
    [key: string]: unknown
  }
  [key: string]: unknown
}

interface RichTextProps {
  content: unknown
  className?: string
}

// Lexical text format bitmasks
const IS_BOLD = 1
const IS_ITALIC = 2
const IS_STRIKETHROUGH = 4
const IS_UNDERLINE = 8
const IS_CODE = 16

function extractPlainText(nodes?: Array<ElementNode | TextNode>): string {
  if (!nodes) return ''
  return nodes
    .map((n) => {
      if (n.type === 'text') return (n as TextNode).text
      if (n.type === 'linebreak') return '\n'
      return extractPlainText((n as ElementNode).children)
    })
    .join('')
}

function resolveUploadSrc(val: UploadValue | undefined): string | null {
  if (!val) return null
  if (typeof val.url === 'string' && val.url.trim()) return val.url.trim()
  if (typeof val.filename === 'string' && val.filename.trim()) {
    return `/api/media/file/${encodeURIComponent(val.filename.trim())}`
  }
  return null
}

function renderCodeBlock(rawCode: string, explicitLang: string | null, key: number) {
  const rawLines = rawCode.replace(/\r\n/g, '\n').split('\n')
  let filename: string | null = null
  let bodyLines = rawLines

  if (rawLines.length > 1) {
    const first = rawLines[0].trim()
    if (first.startsWith('// ') && first.length <= 72) {
      filename = first.slice(3).trim()
      bodyLines = rawLines.slice(1)
    }
  }

  const bodyText = bodyLines.join('\n').replace(/^\n+/, '')
  return (
    <CodeBlockView
      key={key}
      code={bodyText}
      language={explicitLang || 'tsx'}
      filename={filename}
    />
  )
}

function serializeNode(node: ElementNode | TextNode, index: number): React.ReactNode {
  if (node.type === 'text') {
    const textNode = node as TextNode
    let textElement: React.ReactNode = textNode.text

    if (textNode.format) {
      if (textNode.format & IS_BOLD) {
        textElement = <strong key="b">{textElement}</strong>
      }
      if (textNode.format & IS_ITALIC) {
        textElement = <em key="i">{textElement}</em>
      }
      if (textNode.format & IS_UNDERLINE) {
        textElement = <u key="u">{textElement}</u>
      }
      if (textNode.format & IS_STRIKETHROUGH) {
        textElement = <s key="s">{textElement}</s>
      }
      if (textNode.format & IS_CODE) {
        textElement = (
          <code key="c" className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs text-primary">
            {textElement}
          </code>
        )
      }
    }
    return <React.Fragment key={index}>{textElement}</React.Fragment>
  }

  const elem = node as ElementNode
  if (elem.type === 'linebreak') {
    return <br key={index} />
  }

  const children = elem.children?.map((child, i) => serializeNode(child, i))

  switch (elem.type) {
    case 'paragraph': {
      const hasLineBreak = elem.children?.some((c) => c.type === 'linebreak')
      const isCodeBlockParagraph =
        Boolean(hasLineBreak) &&
        Boolean(elem.children?.length) &&
        elem.children!.every(
          (c) => c.type === 'linebreak' || (c.type === 'text' && Boolean((c as TextNode).format && (c as TextNode).format! & IS_CODE))
        )

      if (isCodeBlockParagraph) {
        return renderCodeBlock(extractPlainText(elem.children), null, index)
      }

      return (
        <p key={index} className="text-base text-muted-foreground leading-relaxed mb-4">
          {children}
        </p>
      )
    }
    case 'heading': {
      const tag = elem.tag || 'h2'
      if (tag === 'h1' || tag === 'h2') {
        return (
          <h2 key={index} className="text-2xl font-bold tracking-tight text-foreground mt-8 mb-4">
            {children}
          </h2>
        )
      }
      if (tag === 'h3') {
        return (
          <h3 key={index} className="text-xl font-semibold tracking-tight text-foreground mt-6 mb-3">
            {children}
          </h3>
        )
      }
      return (
        <h4 key={index} className="text-lg font-medium tracking-tight text-foreground mt-4 mb-2">
          {children}
        </h4>
      )
    }
    case 'list': {
      if (elem.listType === 'number') {
        return (
          <ol key={index} className="list-decimal list-inside space-y-2 mb-4 pl-4 text-muted-foreground">
            {children}
          </ol>
        )
      }
      return (
        <ul key={index} className="list-disc list-inside space-y-2 mb-4 pl-4 text-muted-foreground">
          {children}
        </ul>
      )
    }
    case 'listitem':
      return (
        <li key={index} className="leading-relaxed">
          {children}
        </li>
      )
    case 'quote':
      return (
        <blockquote
          key={index}
          className="border-l-4 border-primary pl-4 my-6 italic text-foreground/90 bg-muted/20 py-2 pr-4 rounded-r"
        >
          {children}
        </blockquote>
      )
    case 'block': {
      const fields = elem.fields
      if (fields?.blockType === 'code' && typeof fields.code === 'string') {
        return (
          <CodeBlockView
            key={index}
            code={fields.code}
            language={typeof fields.language === 'string' ? fields.language : 'tsx'}
            filename={typeof fields.filename === 'string' ? fields.filename : null}
          />
        )
      }
      return null
    }
    case 'code': {
      const codeText = extractPlainText(elem.children)
      const lang = typeof elem.language === 'string' && elem.language.trim() ? elem.language.trim() : null
      return renderCodeBlock(codeText, lang, index)
    }
    case 'upload': {
      const uploadVal =
        elem.value && typeof elem.value === 'object' ? (elem.value as UploadValue) : undefined
      const src = resolveUploadSrc(uploadVal)
      if (!src) return null
      const alt = uploadVal?.alt?.trim() || 'Ilustración del artículo'
      const caption =
        typeof elem.fields?.caption === 'string' && elem.fields.caption.trim()
          ? elem.fields.caption.trim()
          : null
      const width = uploadVal?.width && uploadVal.width > 0 ? uploadVal.width : 1280
      const height = uploadVal?.height && uploadVal.height > 0 ? uploadVal.height : 720
      return (
        <figure key={index} className="my-8">
          <div className="relative w-full overflow-hidden rounded-xl ring-1 ring-border/80 bg-card">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="(max-width: 768px) 100vw, 768px"
              className="w-full h-auto object-cover"
            />
          </div>
          {caption && (
            <figcaption className="mt-2.5 text-center text-xs font-mono text-muted-foreground">
              {caption}
            </figcaption>
          )}
        </figure>
      )
    }
    case 'horizontalrule':
      return <hr key={index} className="my-8 border-border/80" />
    case 'link': {
      const href = elem.url || elem.fields?.url || '#'
      const openInNewTab = Boolean(elem.newTab ?? elem.fields?.newTab)
      return (
        <Link
          key={index}
          href={href}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noreferrer noopener' : undefined}
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {children}
        </Link>
      )
    }
    default:
      return <div key={index}>{children}</div>
  }
}

export function RichText({ content, className = '' }: RichTextProps) {
  if (!content || typeof content !== 'object' || !('root' in content)) {
    return null
  }

  const root = (content as { root?: { children?: Array<ElementNode | TextNode> } }).root
  if (!root?.children) return null

  return (
    <div className={`prose dark:prose-invert max-w-none ${className}`}>
      {root.children.map((child, i) => serializeNode(child, i))}
    </div>
  )
}
