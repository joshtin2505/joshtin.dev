'use client'

import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

interface TextScrambleProps {
  text: string
  className?: string
  speed?: number
  triggerOnHover?: boolean
}

/**
 * Uniform, zero-CLS entrance for display headings (replaced jittery glyph scrambling
 * so the name never shifts width or jumps on initial paint).
 */
export function TextScramble({ text, className }: TextScrambleProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <m.span
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{
        duration: shouldReduceMotion ? 0.18 : 0.52,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn('inline-block align-baseline will-change-[transform,opacity]', className)}
    >
      {text}
    </m.span>
  )
}
