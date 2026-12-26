'use client'

import * as React from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

const GLYPHS_UPPER = 'ABCDEFGHJKLMNPQRSTUVXYZ'
const GLYPHS_LOWER = 'abcdefghjkmnpqrstuvwxyz'
const GLYPHS_DIGIT = '0123456789'
const GLYPHS_FALLBACK = '0123456789ABCDEF'

function getRandomGlyph(char: string): string {
  if (char >= 'A' && char <= 'Z') {
    return GLYPHS_UPPER[Math.floor(Math.random() * GLYPHS_UPPER.length)]
  }
  if (char >= 'a' && char <= 'z') {
    return GLYPHS_LOWER[Math.floor(Math.random() * GLYPHS_LOWER.length)]
  }
  if (char >= '0' && char <= '9') {
    return GLYPHS_DIGIT[Math.floor(Math.random() * GLYPHS_DIGIT.length)]
  }
  return GLYPHS_FALLBACK[Math.floor(Math.random() * GLYPHS_FALLBACK.length)]
}

interface TextScrambleProps {
  text: string
  className?: string
  speed?: number
  triggerOnHover?: boolean
}

export function TextScramble({
  text,
  className,
  speed = 28,
  triggerOnHover = false,
}: TextScrambleProps) {
  const [displayText, setDisplayText] = React.useState(text)
  const [isAnimating, setIsAnimating] = React.useState(false)

  const containerRef = React.useRef<HTMLSpanElement>(null)
  const hasCompletedRef = React.useRef(false)
  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const prevTextRef = React.useRef(text)

  const inView = useInView(containerRef, { once: true, margin: '-20px' })
  const shouldReduceMotion = useReducedMotion()

  const clearTimer = React.useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const startScramble = React.useCallback(
    (force = false) => {
      if (shouldReduceMotion) return
      if (!force && hasCompletedRef.current) return

      clearTimer()

      const length = text.length
      if (length === 0) {
        hasCompletedRef.current = true
        return
      }

      // Target ~560ms total duration regardless of text length
      const totalIterations = Math.max(12, Math.round(560 / Math.max(16, speed)))
      const revealRate = length / totalIterations
      let iteration = 0

      const computeFrame = (step: number) =>
        text
          .split('')
          .map((char, index) => {
            if (char === ' ' || char === '\u00A0') return char
            if (index < step * revealRate) return char
            return getRandomGlyph(char)
          })
          .join('')

      setIsAnimating(true)
      setDisplayText(computeFrame(0))

      intervalRef.current = setInterval(() => {
        iteration += 1

        if (iteration >= totalIterations) {
          clearTimer()
          hasCompletedRef.current = true
          setDisplayText(text)
          setIsAnimating(false)
          return
        }

        setDisplayText(computeFrame(iteration))
      }, speed)
    },
    [text, speed, shouldReduceMotion, clearTimer]
  )

  React.useEffect(() => {
    if (prevTextRef.current !== text) {
      prevTextRef.current = text
      hasCompletedRef.current = false
      setDisplayText(text)
    }
  }, [text])

  React.useEffect(() => {
    if (shouldReduceMotion) {
      clearTimer()
      setIsAnimating(false)
      setDisplayText(text)
      return
    }

    if (!inView || hasCompletedRef.current) return

    startScramble(false)

    return () => {
      clearTimer()
      setIsAnimating(false)
    }
  }, [inView, shouldReduceMotion, text, startScramble, clearTimer])

  React.useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [clearTimer])

  const showOverlay = isAnimating && !shouldReduceMotion

  if (shouldReduceMotion) {
    return (
      <span ref={containerRef} className={cn('inline-block align-baseline', className)}>
        {text}
      </span>
    )
  }

  return (
    <span
      ref={containerRef}
      onMouseEnter={triggerOnHover ? () => startScramble(true) : undefined}
      className={cn('inline-grid align-baseline', className)}
    >
      <span
        className={cn(
          'col-start-1 row-start-1 transition-opacity duration-75',
          showOverlay ? 'opacity-0' : 'opacity-100'
        )}
      >
        {text}
      </span>
      {showOverlay && (
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 w-0 min-w-full overflow-hidden pointer-events-none select-none"
        >
          {displayText}
        </span>
      )}
    </span>
  )
}
