'use client'

import React from 'react'
import Link from 'next/link'
import { m, useScroll, useSpring, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import type { ExperienceItem, Locale } from '@/lib/payload/queries'

interface DynamicExperienceBlockProps {
  block: {
    title?: string
    subtitle?: string
    limit?: number
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  experiences: ExperienceItem[]
  locale?: Locale
}

const MONTH_ABBR: Record<Locale, string[]> = {
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

function formatDateLabel(dateStr: string | undefined, locale: Locale): string {
  if (!dateStr) return ''
  const months = MONTH_ABBR[locale]
  const match = /^(\d{4})-(\d{1,2})/.exec(dateStr.trim())
  if (match) {
    const year = match[1]
    const monthIndex = parseInt(match[2], 10) - 1
    const monthName = months[monthIndex]
    return monthName ? `${monthName} ${year}` : `${match[2].padStart(2, '0')}/${year}`
  }

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  const monthName = months[parsed.getUTCMonth()]
  const year = parsed.getUTCFullYear()
  return `${monthName} ${year}`
}

function normalizeUrl(raw?: string): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed === '/') return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function stripRedundantTechSuffix(summary: string, hasTechStack: boolean): string {
  if (!hasTechStack) return summary.trim()
  return summary
    .replace(/\s*(?:[-•·|]\s*)?(?:\*\*)?(?:Tecnolog[ií]as|Technologies):(?:\*\*)?[\s\S]*$/i, '')
    .trim()
}

function renderSummaryWithBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <React.Fragment key={index}>{part}</React.Fragment>
  })
}

export function DynamicExperienceBlock({
  block,
  experiences,
  locale = 'es',
}: DynamicExperienceBlockProps) {
  const dict = getDictionary(locale)
  const displayTitle = block.title || dict.experience.defaultTitle
  const displaySubtitle = block.subtitle || dict.experience.defaultSubtitle
  const anchorId = block.blockSettings?.anchorId || 'experiencia'

  const firstCurrentIndex = React.useMemo(
    () => experiences.findIndex((item) => item.isCurrent),
    [experiences]
  )

  const containerRef = React.useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 55%'],
  })

  const scaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  })

  return (
    <section
      id={anchorId}
      data-block="03 :: CAREER_TIMELINE"
      className="max-w-5xl mx-auto px-4 py-16 scroll-mt-20 border-t border-border/50"
    >
      <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-display font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
            {displayTitle}
          </h2>
          <p className="mt-3 font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        {experiences.length > 0 && (
          <div className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
            {dict.experience.stagesCount(experiences.length)}
          </div>
        )}
      </div>

      <div ref={containerRef} className="relative pl-7 md:pl-10">
        {/* Static baseline rail */}
        <div
          className="absolute left-[7px] top-2 bottom-2 w-[2px] rounded-full bg-border/70"
          aria-hidden="true"
        />

        {/* Scroll-linked cobalt-to-amber progress beam */}
        <m.div
          style={{ scaleY: shouldReduceMotion ? 1 : scaleY }}
          className="absolute left-[7px] top-2 bottom-2 w-[2px] origin-top rounded-full bg-gradient-to-b from-primary via-blue-400 to-signal"
          aria-hidden="true"
        />

        <div className="space-y-8">
          {experiences.map((item, index) => {
            const startLabel = formatDateLabel(item.startDate, locale)
            const endLabel = item.isCurrent
              ? dict.experience.present
              : formatDateLabel(item.endDate, locale)
            const companyHref = normalizeUrl(item.companyUrl)
            const hasTechStack = Boolean(item.techStack && item.techStack.length > 0)
            const cleanedSummary = item.summary
              ? stripRedundantTechSuffix(item.summary, hasTechStack)
              : ''
            const isParallelCurrent = item.isCurrent && index !== firstCurrentIndex

            return (
              <m.article
                key={item.id}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: shouldReduceMotion ? 0.16 : 0.42,
                  delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 rounded-xl px-3 -mx-3 py-4 pb-8 border-b border-border/60 transition-colors duration-200 hover:bg-primary/[0.03] focus-within:bg-primary/[0.03] last:border-b-0 last:pb-2"
              >
                {/* Timeline node */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-4 md:-left-7 top-5 ml-[2px] size-3 rounded-full border-2 border-background transition-all duration-300',
                    item.isCurrent
                      ? isParallelCurrent
                        ? 'bg-signal ring-4 ring-amber-500/20 group-hover:scale-125 group-focus-within:scale-125'
                        : 'bg-primary ring-4 ring-primary/20 group-hover:scale-125 group-focus-within:scale-125'
                      : 'bg-muted-foreground/40 group-hover:scale-125 group-hover:bg-primary group-hover:ring-4 group-hover:ring-primary/15 group-focus-within:scale-125 group-focus-within:bg-primary group-focus-within:ring-4 group-focus-within:ring-primary/15'
                  )}
                />

                {/* Left editorial date column */}
                <div className="md:col-span-3 flex flex-wrap md:flex-col items-center md:items-start gap-2 pt-0.5">
                  <div className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
                    <span>{startLabel}</span>
                    {endLabel && (
                      <>
                        <span className="mx-1.5 opacity-60">—</span>
                        <span>{endLabel}</span>
                      </>
                    )}
                  </div>

                  {item.isCurrent && (
                    <Badge
                      variant="secondary"
                      className={cn(
                        'gap-1.5 border px-2 py-0.5 font-mono text-[11px] font-medium',
                        isParallelCurrent
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                          : 'border-primary/30 bg-primary/10 text-primary'
                      )}
                    >
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          isParallelCurrent ? 'bg-signal' : 'bg-primary'
                        )}
                        aria-hidden="true"
                      />
                      {isParallelCurrent ? dict.experience.parallelCurrent : dict.experience.current}
                    </Badge>
                  )}
                </div>

                {/* Right open editorial monograph column */}
                <div className="md:col-span-9 min-w-0">
                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-xl font-display font-bold tracking-[-0.025em] text-foreground">
                      {item.role}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      {companyHref ? (
                        <Link
                          href={companyHref}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                          aria-label={`${dict.experience.visitCompanyLabel} ${item.company}`}
                        >
                          <span>{item.company}</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="font-medium text-primary">{item.company}</span>
                      )}
                    </div>
                  </div>

                  {cleanedSummary && (
                    <p className="mt-3.5 font-sans text-sm leading-relaxed text-muted-foreground">
                      {renderSummaryWithBold(cleanedSummary)}
                    </p>
                  )}

                  {hasTechStack && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 font-mono text-xs text-foreground/85"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.achievements && item.achievements.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {item.achievements.map((achievement, aIndex) => (
                        <li
                          key={aIndex}
                          className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-foreground/90"
                        >
                          <Check
                            className={cn(
                              'mt-0.5 size-4 shrink-0',
                              isParallelCurrent
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-primary'
                            )}
                            aria-hidden="true"
                          />
                          <span>{achievement}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </m.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
