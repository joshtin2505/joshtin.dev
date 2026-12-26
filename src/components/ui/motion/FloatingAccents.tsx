'use client'

import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

interface FloatingAccentsProps {
  children: React.ReactNode
  skills?: string[]
  roleLabel?: string
  className?: string
}

interface ChipConfig {
  label: string
  className: string
  dotClass: string
  duration: number
  delay: number
}

export function FloatingAccents({
  children,
  skills = [],
  roleLabel,
  className,
}: FloatingAccentsProps) {
  const shouldReduceMotion = useReducedMotion()

  const chips = React.useMemo<ChipConfig[]>(() => {
    const items: ChipConfig[] = []
    const uniqueSkills = Array.from(
      new Set(skills.map((s) => s.trim()).filter(Boolean))
    )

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

    if (roleLabel && roleLabel.trim()) {
      items.push({
        label: roleLabel.trim(),
        className: 'hidden sm:inline-flex top-[calc(100%+10px)] left-3',
        dotClass: 'bg-primary',
        duration: 7,
        delay: 1.5,
      })
    }

    return items
  }, [skills, roleLabel])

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
            shouldReduceMotion
              ? undefined
              : { duration: 64, ease: 'linear', repeat: Infinity }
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
          <circle
            cx="160"
            cy="12"
            r="2.8"
            className="fill-primary/70"
          />
        </m.svg>

        <m.svg
          viewBox="0 0 320 320"
          fill="none"
          className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] will-change-transform opacity-60 dark:opacity-50"
          animate={shouldReduceMotion ? undefined : { rotate: -360 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 88, ease: 'linear', repeat: Infinity }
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
          <circle
            cx="312"
            cy="160"
            r="2.2"
            className="fill-signal/75"
          />
        </m.svg>
      </div>

      {/* Main avatar card */}
      <div className="relative z-10">{children}</div>

      {/* Subtle translucent architectural micro-chips positioned outside portrait axis */}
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
    </div>
  )
}
