'use client'

import React from 'react'
import { m, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Award, CheckCircle, Compass, MapPin } from 'lucide-react'
import { RichText } from '@/components/blog/RichText'
import type { Locale, SiteSettingsData } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import { SpotlightCard, CountUp, Reveal } from '@/components/ui/motion'

interface DynamicAboutBlockProps {
  block?: {
    title?: string
    eyebrow?: string
    showMetrics?: boolean
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  locale?: Locale
  title?: string
  fullBio?: unknown
  metrics?: Array<{ value: string; label: string }>
  siteSettings?: SiteSettingsData
}

function parseMetric(valueStr: string) {
  const match = valueStr.match(/^([^\d]*)(\d+)(.*)$/)
  if (match) {
    return {
      prefix: match[1] || '',
      to: parseInt(match[2], 10),
      suffix: match[3] || '',
    }
  }
  return null
}

function normalizeMetricLabel(label: string, locale: Locale): string {
  if (locale === 'es') {
    return label.replace(/\b([Mm])as de /g, (_match, mChar: string) =>
      mChar === 'M' ? 'Más de ' : 'más de '
    )
  }
  return label
}

export function DynamicAboutBlock({
  block,
  locale = 'es',
  title,
  fullBio,
  metrics,
  siteSettings,
}: DynamicAboutBlockProps) {
  const dict = getDictionary(locale)
  const shouldReduceMotion = useReducedMotion()
  const sectionRef = React.useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const columnOffsetY = useTransform(scrollYProgress, [0, 1], [12, -12])
  const displayTitle = title || block?.title || siteSettings?.aboutTitle || dict.about.defaultTitle
  const displayBio = fullBio !== undefined ? fullBio : siteSettings?.fullBio
  const displayMetrics = metrics && metrics.length > 0 ? metrics : siteSettings?.metrics || []

  const snapshotFocus = siteSettings?.jobTitle?.replace(/\s*\|\s*/g, ' · ').trim() || ''
  const snapshotLocation = siteSettings?.location?.trim() || ''
  const snapshotAvailability = siteSettings?.availability || ''
  const snapshotSkills = (siteSettings?.heroSkills || []).slice(0, 4)

  const availabilityMeta = React.useMemo(() => {
    if (!snapshotAvailability) return null
    if (snapshotAvailability === 'open_to_work') {
      return {
        label: dict.hero.availabilityOpen,
        dotClass: 'bg-signal',
      }
    }
    if (snapshotAvailability === 'freelance_only') {
      return {
        label: dict.hero.availabilityFreelance,
        dotClass: 'bg-signal',
      }
    }
    return {
      label: dict.hero.availabilityEmployed,
      dotClass: 'bg-primary',
    }
  }, [snapshotAvailability, dict.hero])

  const hasSnapshot = Boolean(
    snapshotFocus || snapshotLocation || availabilityMeta || snapshotSkills.length > 0
  )

  // Only render if there is biography or metrics content
  if (!displayBio && displayMetrics.length === 0) {
    return null
  }

  const anchorId = block?.blockSettings?.anchorId || 'sobre-mi'

  return (
    <section
      ref={sectionRef}
      id={anchorId}
      data-block="01 :: BIO_METRICS"
      className="w-full scroll-mt-20 border-t border-border/60 bg-[hsl(var(--surface-band))] py-16 sm:py-20"
    >
      <div className="max-w-5xl mx-auto px-4">
      <Reveal direction="up">
        <div className="mb-8 flex flex-col gap-2">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
            {displayTitle}
          </h2>
          <p className="max-w-2xl font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
            {dict.about.defaultSubtitle}
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* RichText biography with editorial spacing */}
        <Reveal direction="up" delay={0.1} className="lg:col-span-7">
          <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed font-sans text-base [&_p]:font-sans [&_p]:text-base [&_h3]:font-display [&_h3]:text-foreground">
            {displayBio ? (
              <RichText content={displayBio} className="space-y-4" />
            ) : (
              <p className="font-sans text-base text-muted-foreground leading-relaxed">
                {dict.about.fallbackBio}
              </p>
            )}
          </div>
        </Reveal>

        {/* Right column: Key metrics + balanced engineering snapshot using real siteSettings */}
        {(displayMetrics.length > 0 || hasSnapshot) && (
          <m.div
            style={shouldReduceMotion ? undefined : { y: columnOffsetY }}
            className="lg:col-span-5"
          >
          <Reveal direction="up" delay={0.14} className="flex flex-col gap-4">
            {displayMetrics.length > 0 && (
              <>
                <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                  <Award
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>{dict.about.metricsHeading}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  {displayMetrics.map((metric, idx) => {
                    const parsed = parseMetric(metric.value)
                    const label = normalizeMetricLabel(metric.label, locale)

                    return (
                      <SpotlightCard
                        key={`metric-${idx}`}
                        spotlightColor="rgba(29, 78, 216, 0.14)"
                        className="p-4 border border-primary/15 bg-white/80 backdrop-blur-sm shadow-[0_12px_30px_-20px_rgba(20,72,199,0.22)] transition-colors duration-300 hover:border-primary/45 dark:border-border dark:bg-card/85 dark:shadow-none"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary border border-primary/25 font-mono text-xl font-bold tabular-nums shrink-0">
                            <span className="sr-only">{metric.value}</span>
                            <span aria-hidden="true">
                              {parsed ? (
                                <CountUp
                                  to={parsed.to}
                                  prefix={parsed.prefix}
                                  suffix={parsed.suffix}
                                  duration={1.4}
                                />
                              ) : (
                                metric.value
                              )}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-xs sm:text-sm font-medium text-foreground leading-snug">
                              {label}
                            </p>
                          </div>
                          <CheckCircle
                            className="size-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </SpotlightCard>
                    )
                  })}
                </div>
              </>
            )}

            {hasSnapshot && (
              <SpotlightCard
                spotlightColor="rgba(245, 158, 11, 0.09)"
                className="group/snap p-5 border border-border bg-card transition-colors duration-300 hover:border-primary/40"
              >
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.08em] text-muted-foreground mb-4 pb-3 border-b border-border/70">
                  <Compass
                    className="size-3.5 text-signal transition-transform duration-500 ease-out group-hover/snap:rotate-45 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                  <span>{dict.about.snapshotHeading}</span>
                </div>

                <dl className="space-y-3.5 text-sm">
                  {snapshotFocus && (
                    <div className="space-y-1">
                      <dt className="text-[11px] font-mono uppercase tracking-[0.06em] text-muted-foreground">
                        {dict.about.snapshotFocusLabel}
                      </dt>
                      <dd className="font-sans font-medium text-foreground leading-snug">
                        {snapshotFocus}
                      </dd>
                    </div>
                  )}

                  {snapshotLocation && (
                    <div className="space-y-1">
                      <dt className="text-[11px] font-mono uppercase tracking-[0.06em] text-muted-foreground">
                        {dict.about.snapshotLocationLabel}
                      </dt>
                      <dd className="inline-flex items-center gap-1.5 font-sans font-medium text-foreground">
                        <MapPin
                          className="size-3.5 text-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span>{snapshotLocation}</span>
                      </dd>
                    </div>
                  )}

                  {availabilityMeta && (
                    <div className="space-y-1">
                      <dt className="text-[11px] font-mono uppercase tracking-[0.06em] text-muted-foreground">
                        {dict.about.snapshotStatusLabel}
                      </dt>
                      <dd className="inline-flex items-center gap-2 font-sans font-medium text-foreground leading-snug">
                        <span
                          className={cn('size-2 rounded-full shrink-0', availabilityMeta.dotClass)}
                          aria-hidden="true"
                        />
                        <span>{availabilityMeta.label}</span>
                      </dd>
                    </div>
                  )}

                  {snapshotSkills.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <dt className="text-[11px] font-mono uppercase tracking-[0.06em] text-muted-foreground">
                        {dict.about.snapshotStackLabel}
                      </dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {snapshotSkills.map((skill) => (
                          <span
                            key={skill.id || skill.name}
                            className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-mono font-medium text-foreground"
                          >
                            {skill.name}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </SpotlightCard>
            )}
          </Reveal>
          </m.div>
        )}
      </div>
      </div>
    </section>
  )
}
