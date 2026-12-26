import React from 'react'
import { cn } from '@/lib/utils'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { Locale, ProjectItem } from '@/lib/payload/queries'

interface ProjectArchitecturePreviewProps {
  project: ProjectItem
  size?: 'sm' | 'md' | 'lg'
  className?: string
  locale?: Locale
}

interface ArchLayer {
  id: 'UI' | 'API' | 'DATA' | 'STACK'
  label: string
  items: string[]
}

const UI_KEYWORDS = [
  'react',
  'next',
  'vue',
  'svelte',
  'astro',
  'angular',
  'tailwind',
  'css',
  'html',
  'ui',
  'framer',
  'motion',
  'radix',
  'shadcn',
]

const API_KEYWORDS = [
  'node',
  'express',
  'nest',
  'graphql',
  'rest',
  'api',
  'cli',
  'trpc',
  'fastify',
  'dotnet',
  '.net',
  'java',
  'python',
  'go',
]

const DATA_KEYWORDS = [
  'supabase',
  'postgres',
  'mysql',
  'sql',
  'mongo',
  'redis',
  'prisma',
  'drizzle',
  'firebase',
  'payload',
  'typesense',
  'database',
]

function classifyTech(tech: string): 'UI' | 'API' | 'DATA' | 'STACK' {
  const normalized = tech.toLowerCase()
  if (UI_KEYWORDS.some((kw) => normalized.includes(kw))) return 'UI'
  if (DATA_KEYWORDS.some((kw) => normalized.includes(kw))) return 'DATA'
  if (API_KEYWORDS.some((kw) => normalized.includes(kw))) return 'API'
  return 'STACK'
}

function buildLayers(techStack: string[]): ArchLayer[] {
  const buckets: Record<'UI' | 'API' | 'DATA' | 'STACK', string[]> = {
    UI: [],
    API: [],
    DATA: [],
    STACK: [],
  }

  for (const tech of techStack) {
    const clean = tech.trim()
    if (!clean) continue
    buckets[classifyTech(clean)].push(clean)
  }

  const ordered: ArchLayer[] = [
    { id: 'UI', label: 'UI', items: buckets.UI },
    { id: 'API', label: 'API', items: buckets.API },
    { id: 'DATA', label: 'DATA', items: buckets.DATA },
    { id: 'STACK', label: 'STACK', items: buckets.STACK },
  ]

  const populated = ordered.filter((layer) => layer.items.length > 0)

  if (populated.length === 0) {
    return [
      { id: 'UI', label: 'UI', items: ['App'] },
      { id: 'API', label: 'API', items: ['Core'] },
      { id: 'DATA', label: 'DATA', items: ['Store'] },
    ]
  }

  return populated.slice(0, 4)
}

function extractDomain(project: ProjectItem): string {
  if (project.liveUrl) {
    try {
      const parsed = new URL(project.liveUrl)
      return parsed.hostname.replace(/^www\./, '')
    } catch {
      const stripped = project.liveUrl.replace(/^https?:\/\//, '').split('/')[0]
      if (stripped) return stripped
    }
  }
  const safeSlug = (project.slug || 'app')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${safeSlug || 'app'}.joshtin.tech`
}

function getMonogram(title: string): string {
  const words = title
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['de', 'del', 'la', 'el', 'y', 'the', 'of'].includes(w.toLowerCase()))
  if (words.length === 0) return 'PR'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return words
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}

function getStatus(project: ProjectItem): { label: string; dotClass: string; badgeClass: string } {
  if (project.liveUrl) {
    return {
      label: 'LIVE',
      dotClass: 'bg-primary',
      badgeClass: 'border-primary/35 bg-primary/10 text-primary',
    }
  }
  if (project.githubUrl) {
    return {
      label: 'REPO',
      dotClass: 'bg-blue-500 dark:bg-blue-400',
      badgeClass:
        'border-blue-500/30 bg-blue-500/10 text-blue-800 dark:text-blue-300',
    }
  }
  return {
    label: 'BUILD',
    dotClass: 'bg-signal',
    badgeClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  }
}

export function ProjectArchitecturePreview({
  project,
  size = 'md',
  className,
  locale = 'es',
}: ProjectArchitecturePreviewProps) {
  const dict = getDictionary(locale)
  const domain = extractDomain(project)
  const monogram = getMonogram(project.title)
  const status = getStatus(project)
  const layers = buildLayers(project.techStack || [])
  const compact = size === 'sm'
  const moreLabel = locale === 'en' ? 'more' : 'más'

  return (
    <div
      className={cn(
        'relative flex h-full w-full flex-col overflow-hidden select-none',
        'bg-[#F7F8F5] text-slate-900 dark:bg-[#0B111A] dark:text-slate-100',
        'border-b border-border/60 lg:border-b-0',
        className
      )}
      aria-hidden="true"
    >
      {/* Top architectural browser/terminal chrome */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-b border-slate-200/90 bg-white/85 px-3 py-2 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="size-2 rounded-full bg-slate-300 transition-colors duration-300 group-hover:bg-rose-400/80 group-focus-within:bg-rose-400/80 dark:bg-slate-600" />
          <span className="size-2 rounded-full bg-slate-300 transition-colors duration-300 group-hover:bg-amber-400/80 group-focus-within:bg-amber-400/80 dark:bg-slate-600" />
          <span className="size-2 rounded-full bg-slate-300 transition-colors duration-300 group-hover:bg-primary group-focus-within:bg-primary dark:bg-slate-600" />
        </div>

        <span className="truncate rounded border border-slate-200/90 bg-slate-100/80 px-2 py-0.5 font-mono text-[10px] tracking-tight text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
          {domain}
        </span>

        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider',
            status.badgeClass
          )}
        >
          <span className={cn('size-1.5 rounded-full', status.dotClass)} />
          {status.label}
        </span>
      </div>

      {/* Main blueprint canvas */}
      <div
        className={cn(
          'relative flex flex-1 flex-col justify-between overflow-hidden',
          compact ? 'p-3.5' : size === 'lg' ? 'p-6 sm:p-8' : 'p-4 sm:p-5'
        )}
      >
        {/* Subtle technical grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.3]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(100,116,139,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.16) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Ambient theme-tuned glow */}
        <div className="pointer-events-none absolute -top-12 right-0 size-44 rounded-full bg-blue-600/10 blur-3xl transition-opacity duration-500 group-hover:opacity-100 dark:bg-blue-400/12" />
        <div className="pointer-events-none absolute -bottom-14 -left-8 size-44 rounded-full bg-amber-500/8 blur-3xl transition-opacity duration-500 group-hover:opacity-100 dark:bg-amber-500/10" />

        {/* Clean geometric SVG node & connector overlay */}
        <svg
          viewBox="0 0 400 220"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-75 transition-transform duration-700 ease-out group-hover:scale-[1.03] group-focus-within:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        >
          <path
            d="M 52 58 H 180 L 210 88 H 348"
            className="stroke-blue-600/25 dark:stroke-blue-400/25"
            strokeWidth="1.2"
          />
          <path
            d="M 52 58 H 180 L 210 88 H 348"
            className="animate-signal-flow stroke-primary/80 dark:stroke-primary/90"
            strokeWidth="1.5"
            strokeDasharray="10 54"
            strokeLinecap="round"
          />
          <path
            d="M 76 168 H 196 L 228 134 H 342"
            className="stroke-amber-600/30 dark:stroke-amber-400/28"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M 76 168 H 196 L 228 134 H 342"
            className="animate-signal-flow-reverse stroke-signal/85"
            strokeWidth="1.5"
            strokeDasharray="8 56"
            strokeLinecap="round"
          />
          <line
            x1="200"
            y1="0"
            x2="200"
            y2="220"
            className="stroke-slate-400/18 dark:stroke-white/[0.07]"
            strokeWidth="1"
          />
          <circle
            cx="180"
            cy="58"
            r="3"
            className="fill-blue-600/50 dark:fill-blue-400/60"
          />
          <circle
            cx="210"
            cy="88"
            r="3"
            className="fill-blue-600/70 dark:fill-blue-400/80"
          />
          <circle
            cx="228"
            cy="134"
            r="3"
            className="fill-amber-600/65 dark:fill-amber-400/75"
          />
          <rect
            x="338"
            y="82"
            width="12"
            height="12"
            rx="2"
            className="stroke-blue-600/35 dark:stroke-blue-400/35"
            strokeWidth="1"
          />
          <rect
            x="66"
            y="162"
            width="10"
            height="10"
            rx="2"
            className="stroke-amber-600/40 dark:stroke-amber-400/38"
            strokeWidth="1"
          />
        </svg>

        {/* Monogram & project identity */}
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex shrink-0 items-center justify-center rounded-lg border font-mono font-semibold tracking-tight transition-all duration-300',
                'border-primary/30 bg-white/95 text-primary shadow-sm dark:border-primary/35 dark:bg-primary/10 dark:text-primary',
                'group-hover:-translate-y-0.5 group-hover:border-primary/60 group-focus-within:-translate-y-0.5 motion-reduce:transform-none',
                compact ? 'size-9 text-xs' : size === 'lg' ? 'size-12 text-base' : 'size-10 text-sm'
              )}
            >
              {monogram}
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-600 dark:text-slate-400">
                {dict.projects.architectureLabel}
              </div>
              <div
                className={cn(
                  'truncate font-display font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100',
                  size === 'lg' ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                )}
              >
                {project.title}
              </div>
            </div>
          </div>
        </div>

        {/* Layered micro-architecture nodes */}
        <div
          className={cn(
            'relative z-10 mt-4 grid gap-2',
            layers.length === 1
              ? 'grid-cols-1'
              : layers.length === 2
                ? 'grid-cols-2'
                : layers.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-4'
          )}
        >
          {layers.map((layer, index) => {
            const isAmberLayer = layer.id === 'DATA' || layer.id === 'STACK'
            return (
              <div
                key={layer.id}
                className={cn(
                  'rounded-lg border p-2.5 transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none',
                  'border-slate-200/90 bg-white/90 backdrop-blur-xs dark:border-white/10 dark:bg-white/[0.04]',
                  isAmberLayer
                    ? 'group-hover:-translate-y-0.5 group-hover:border-amber-500/40 dark:group-hover:border-amber-400/40'
                    : 'group-hover:-translate-y-0.5 group-hover:border-primary/40 dark:group-hover:border-primary/40'
                )}
                style={{ transitionDelay: `${index * 40}ms` }}
              >
                <div className="mb-1.5 flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      'font-mono text-[10px] font-semibold tracking-wider',
                      isAmberLayer
                        ? 'text-amber-800 dark:text-amber-300'
                        : 'text-primary'
                    )}
                  >
                    {layer.label}
                  </span>
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      isAmberLayer ? 'bg-signal' : 'bg-blue-600/75 dark:bg-blue-400/85'
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  {layer.items.slice(0, compact ? 1 : 2).map((item) => (
                    <span
                      key={item}
                      className="truncate font-mono text-[11px] leading-tight text-slate-700 dark:text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                  {layer.items.length > (compact ? 1 : 2) && (
                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400 tabular-nums">
                      +{layer.items.length - (compact ? 1 : 2)} {moreLabel}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
