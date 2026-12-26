'use client'

import * as React from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { Locale } from '@/lib/payload/queries'

interface FloatingAccentsProps {
  children: React.ReactNode
  skills?: string[]
  captions?: string[]
  locale?: Locale
  className?: string
}

interface ChipConfig {
  label: string
  className: string
  dotClass: string
  duration: number
  delay: number
}

const DEFAULT_CAPTIONS: Record<Locale, string[]> = {
  es: [
    'En mi máquina sí compila.',
    'Café → código → producción.',
    'Ctrl+K es mi atajo favorito.',
    'Automatizo lo repetitivo.',
  ],
  en: [
    'Works on my machine.',
    'Coffee → code → production.',
    'Ctrl+K is my favorite shortcut.',
    'Automating the boring parts.',
  ],
}

export function FloatingAccents({
  children,
  skills = [],
  captions,
  locale = 'es',
  className,
}: FloatingAccentsProps) {
  const shouldReduceMotion = useReducedMotion()

  const pool = React.useMemo(() => {
    const cleaned = (captions || []).map((c) => c.trim()).filter(Boolean)
    return cleaned.length > 0 ? cleaned : DEFAULT_CAPTIONS[locale]
  }, [captions, locale])

  // Hydration-safe: deterministic on SSR, randomized after mount
  const [captionIndex, setCaptionIndex] = React.useState(0)

  React.useEffect(() => {
    if (pool.length <= 1) {
      setCaptionIndex(0)
      return
    }
    setCaptionIndex(Math.floor(Math.random() * pool.length))
  }, [pool])

  const activeCaption = pool[captionIndex] || pool[0] || ''

  const handleCycleCaption = () => {
    if (pool.length <= 1) return
    setCaptionIndex((prev) => {
      let next = prev
      while (next === prev) {
        next = Math.floor(Math.random() * pool.length)
      }
      return next
    })
  }

  const chips = React.useMemo<ChipConfig[]>(() => {
    const items: ChipConfig[] = []
    const uniqueSkills = Array.from(new Set(skills.map((s) => s.trim()).filter(Boolean)))

    if (uniqueSkills[0]) {
      items.push({
        label: uniqueSkills[0],
        className: 'hidden sm:inline-flex -top-4 -left-3 md:-left-5',
        dotClass: 'bg-primary',
        duration: 5.8,
        delay: 0,
      })
    }

    if (uniqueSkills[1]) {
      items.push({
        label: uniqueSkills[1],
        className: 'hidden sm:inline-flex top-3 -right-3 xl:-right-8',
        dotClass: 'bg-signal',
        duration: 6.6,
        delay: 0.9,
      })
    }

    return items
  }, [skills])

  const cycleAriaLabel =
    locale === 'en'
      ? `${activeCaption} — Show another random note`
      : `${activeCaption} — Ver otra frase aleatoria`

  return (
    <div className={cn('relative shrink-0', className)}>
      {/* Fine geometric orbital rings behind portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 sm:-inset-6 z-0 hidden sm:flex items-center justify-center"
      >
        <m.svg
          viewBox="0 0 320 320"
          fill="none"
          className="h-full w-full will-change-transform opacity-75 dark:opacity-65"
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={
            shouldReduceMotion ? undefined : { duration: 64, ease: 'linear', repeat: Infinity }
          }
        >
          <circle
            cx="160"
            cy="160"
            r="148"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeDasharray="4 10"
            className="text-primary/30"
          />
          <circle cx="160" cy="12" r="2.8" className="fill-primary/70" />
        </m.svg>

        <m.svg
          viewBox="0 0 320 320"
          fill="none"
          className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] will-change-transform opacity-60 dark:opacity-50"
          animate={shouldReduceMotion ? undefined : { rotate: -360 }}
          transition={
            shouldReduceMotion ? undefined : { duration: 88, ease: 'linear', repeat: Infinity }
          }
        >
          <circle
            cx="160"
            cy="160"
            r="152"
            stroke="currentColor"
            strokeWidth="0.6"
            className="text-border"
          />
          <circle cx="312" cy="160" r="2.2" className="fill-signal/75" />
        </m.svg>
      </div>

      {/* Main avatar card */}
      <div className="relative z-10">{children}</div>

      {/* Subtle translucent skill micro-chips positioned outside portrait axis */}
      {chips.map((chip, idx) => (
        <m.span
          key={`${chip.label}-${idx}`}
          aria-hidden="true"
          animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: chip.duration,
                  delay: chip.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          className={cn(
            'pointer-events-none select-none absolute z-20 items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-2.5 py-1 text-[11px] font-mono font-medium text-foreground shadow-sm backdrop-blur-md will-change-transform whitespace-nowrap',
            chip.className
          )}
        >
          <span className={cn('size-1.5 rounded-full shrink-0', chip.dotClass)} />
          <span>{chip.label}</span>
        </m.span>
      ))}

      {/* Randomized CMS caption underneath the portrait */}
      {activeCaption && (
        <div className="mt-3 flex justify-center sm:justify-start sm:pl-1">
          <m.button
            type="button"
            onClick={handleCycleCaption}
            title={locale === 'en' ? 'Click for another note' : 'Clic para ver otra frase'}
            aria-label={cycleAriaLabel}
            animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 6.4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="group relative z-20 inline-flex min-h-7 max-w-full items-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-3 py-1 text-[11px] font-mono font-medium text-muted-foreground shadow-sm backdrop-blur-md transition-colors duration-200 hover:border-primary/45 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <span
              className="size-1.5 rounded-full bg-signal shrink-0 transition-transform duration-200 group-hover:scale-125"
              aria-hidden="true"
            />
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={`${locale}-${captionIndex}`}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: shouldReduceMotion ? 0.1 : 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="text-center leading-snug max-w-[256px]"
              >
                {activeCaption}
              </m.span>
            </AnimatePresence>
          </m.button>
        </div>
      )}
    </div>
  )
}
