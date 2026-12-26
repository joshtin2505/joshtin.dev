type LexicalTextNode = {
  detail: number
  format: number
  mode: 'normal'
  style: string
  text: string
  type: 'text'
  version: 1
}

type LexicalBlockNode =
  | {
      type: 'paragraph'
      format: ''
      indent: number
      version: 1
      direction: 'ltr'
      textFormat: number
      textStyle: string
      children: LexicalTextNode[]
    }
  | {
      type: 'heading'
      tag: 'h1' | 'h2' | 'h3' | 'h4'
      format: ''
      indent: number
      version: 1
      direction: 'ltr'
      children: LexicalTextNode[]
    }
  | {
      type: 'list'
      listType: 'bullet'
      start: number
      tag: 'ul'
      format: ''
      indent: number
      version: 1
      direction: 'ltr'
      children: Array<{
        type: 'listitem'
        value: number
        format: ''
        indent: number
        version: 1
        direction: 'ltr'
        children: LexicalTextNode[]
      }>
    }

export interface LexicalDocument {
  root: {
    type: 'root'
    format: ''
    indent: number
    version: 1
    direction: 'ltr'
    children: LexicalBlockNode[]
  }
}

function makeTextNode(text: string, format = 0): LexicalTextNode {
  return {
    detail: 0,
    format,
    mode: 'normal',
    style: '',
    text,
    type: 'text',
    version: 1,
  }
}

/**
 * Parses inline **bold** and *italic* markers into Lexical text nodes.
 */
function parseInlineMarkdown(line: string): LexicalTextNode[] {
  const nodes: LexicalTextNode[] = []
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(makeTextNode(line.slice(lastIndex, match.index)))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(makeTextNode(token.slice(2, -2), 1))
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(makeTextNode(token.slice(1, -1), 2))
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < line.length) {
    nodes.push(makeTextNode(line.slice(lastIndex)))
  }

  return nodes.length > 0 ? nodes : [makeTextNode(line)]
}

/**
 * Converts plain text or basic Markdown (headings, bullet lists, bold/italic, paragraphs)
 * into a valid Payload Lexical editor JSON AST.
 */
export function markdownOrTextToLexical(input: string): LexicalDocument {
  const lines = input.replace(/\r\n/g, '\n').split('\n')
  const children: LexicalBlockNode[] = []
  let bulletBuffer: string[] = []

  const flushBullets = () => {
    if (bulletBuffer.length === 0) return
    children.push({
      type: 'list',
      listType: 'bullet',
      start: 1,
      tag: 'ul',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: bulletBuffer.map((item, idx) => ({
        type: 'listitem',
        value: idx + 1,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: parseInlineMarkdown(item),
      })),
    })
    bulletBuffer = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushBullets()
      continue
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      flushBullets()
      const level = headingMatch[1].length as 1 | 2 | 3 | 4
      children.push({
        type: 'heading',
        tag: `h${level}`,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: parseInlineMarkdown(headingMatch[2]),
      })
      continue
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/)
    if (bulletMatch) {
      bulletBuffer.push(bulletMatch[1])
      continue
    }

    flushBullets()
    children.push({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      textStyle: '',
      children: parseInlineMarkdown(line),
    })
  }

  flushBullets()

  if (children.length === 0) {
    children.push({
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textFormat: 0,
      textStyle: '',
      children: [makeTextNode('')],
    })
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  }
}
