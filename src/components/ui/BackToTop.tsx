'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import type { Locale } from '@/lib/payload/queries'
import { cn } from '@/lib/utils'

interface BackToTopProps {
  locale?: Locale
}

export function BackToTop({ locale = 'es' }: BackToTopProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 360)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    })
  }

  const label = locale === 'en' ? 'Back to top' : 'Volver arriba'

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={label}
      title={label}
      className={cn(
        'fixed bottom-5 right-5 z-40 print:hidden inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-background/85 text-muted-foreground shadow-lg backdrop-blur-md transition-all duration-200',
        'hover:border-primary/50 hover:bg-card hover:text-primary hover:-translate-y-0.5',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0'
      )}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  )
}
