'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Copy, MapPin, Send } from 'lucide-react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { AmbientParticles } from '@/components/ui/motion/AmbientParticles'
import { SOCIAL_ICONS } from '@/lib/SocialIcons'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import type { Locale, ProfileData, SiteSettingsData } from '@/lib/payload/queries'

interface DynamicContactBlockProps {
  block?: {
    title?: string
    subtitle?: string
    eyebrow?: string
    showDirectEmail?: boolean
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  profile?: ProfileData
  siteSettings?: SiteSettingsData
  title?: string
  callToAction?: string
  email?: string
  location?: string
  locale?: Locale
}

export function DynamicContactBlock({
  block,
  profile,
  siteSettings,
  title,
  callToAction,
  email,
  location,
  locale = 'es',
}: DynamicContactBlockProps) {
  const dict = getDictionary(locale)
  const shouldReduceMotion = useReducedMotion()

  const displayTitle = title || block?.title || dict.contact.defaultTitle
  const displaySubtitle = callToAction || block?.subtitle || dict.contact.defaultSubtitle
  const displayEmail =
    email || siteSettings?.email || profile?.email || 'justin.castro.p@gmail.com'
  const rawLocation = location || siteSettings?.location || profile?.location || ''
  const displayLocation = rawLocation
    ? rawLocation.includes('UTC')
      ? rawLocation
      : `${rawLocation} · UTC-5`
    : 'Cartagena, CO · UTC-5'
  const socialLinks = siteSettings?.socialLinks || profile?.socialLinks || []
  const anchorId = block?.blockSettings?.anchorId || 'contacto'

  const availability = siteSettings?.availability || profile?.availability
  const availabilityLabel =
    availability === 'open_to_work'
      ? dict.hero.availabilityOpen
      : availability === 'freelance_only'
        ? dict.hero.availabilityFreelance
        : availability === 'employed'
          ? dict.hero.availabilityEmployed
          : dict.contact.openToOpportunities

  const [copied, setCopied] = React.useState(false)
  const timeoutRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopyEmail = async () => {
    let success = false

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(displayEmail)
        success = true
      } catch {
        success = false
      }
    }

    if (!success && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = displayEmail
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        success = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        success = false
      }
    }

    if (success) {
      setCopied(true)
      toast.success(dict.contact.copiedAnnouncement)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } else {
      toast.error(dict.contact.copyError)
    }
  }

  return (
    <section
      id={anchorId}
      data-block="06 :: DIRECT_CONTACT"
      className="max-w-5xl mx-auto px-4 py-16 scroll-mt-20 border-t border-border/50"
    >
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0C1219] text-slate-100 p-7 sm:p-10 lg:p-12 transition-colors duration-300 hover:border-slate-700 dark:border-slate-700/80 dark:bg-[#101827] dark:hover:border-slate-600">
        {/* Echo Hero's live constellation quietly inside the closing dark card */}
        <AmbientParticles className="z-0 opacity-55" />

        {/* Subtle technical cobalt & amber washes */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-blue-500/12 blur-[90px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-amber-500/8 blur-[90px]"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left column: primary editorial CTA */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              {displayTitle}
            </h2>

            <p className="mt-4 font-sans text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              {displaySubtitle}
            </p>

            {/* Selectable direct email chip */}
            <div className="mt-6 inline-flex w-fit max-w-full items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 font-mono text-xs sm:text-sm text-slate-100 select-all">
              <span
                className="size-2 shrink-0 rounded-full bg-blue-400"
                aria-hidden="true"
              />
              <span className="truncate">{displayEmail}</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`mailto:${displayEmail}`}
                className={cn(
                  buttonVariants({ size: 'default' }),
                  'group/send gap-2 bg-white text-[#0C1219] hover:bg-slate-100 font-medium transition-all duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1219] dark:focus-visible:ring-offset-[#101827]'
                )}
                aria-label={`${dict.contact.emailCta} — ${dict.contact.sendDirectLabel} ${displayEmail}`}
              >
                <Send className="size-4 transition-transform duration-200 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5 motion-reduce:transform-none" aria-hidden="true" />
                <span>{dict.contact.emailCta}</span>
              </Link>

              <Button
                type="button"
                variant="outline"
                onClick={handleCopyEmail}
                className={cn(
                  'gap-2 font-medium transition-colors duration-200 border focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1219] dark:focus-visible:ring-offset-[#101827]',
                  copied
                    ? 'border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/20 hover:text-amber-100'
                    : 'border-white/20 bg-white/5 text-white hover:border-white/30 hover:bg-white/10 hover:text-white'
                )}
                aria-label={
                  copied
                    ? dict.contact.copiedAnnouncement
                    : `${dict.contact.copyEmailAria} ${displayEmail}`
                }
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <m.span
                      key="check"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex"
                    >
                      <Check className="size-4" aria-hidden="true" />
                    </m.span>
                  ) : (
                    <m.span
                      key="copy"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                      transition={{ duration: 0.14 }}
                      className="inline-flex"
                    >
                      <Copy className="size-4" aria-hidden="true" />
                    </m.span>
                  )}
                </AnimatePresence>
                <span>{copied ? dict.contact.emailCopied : dict.contact.copyEmail}</span>
              </Button>
            </div>
          </div>

          {/* Right column: availability, location, social channels & shortcut */}
          <aside className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm">
            <div className="space-y-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-300">
                {dict.contact.channelsHeading}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="space-y-1">
                  <div className="font-mono text-xs text-slate-300">
                    {dict.contact.statusLabel}
                  </div>
                  <div className="inline-flex items-start gap-2 font-sans text-xs sm:text-sm font-medium text-white leading-snug">
                    <span
                      className={cn(
                        'mt-1.5 size-2 shrink-0 rounded-full bg-amber-400',
                        !shouldReduceMotion && 'animate-pulse'
                      )}
                      aria-hidden="true"
                    />
                    <span>{availabilityLabel}</span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-xs text-slate-300 shrink-0">
                    {dict.contact.locationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-right font-mono text-xs text-slate-100">
                    <MapPin
                      className="size-3.5 shrink-0 text-blue-400"
                      aria-hidden="true"
                    />
                    <span>{displayLocation}</span>
                  </span>
                </div>
              </div>

              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                  {socialLinks.map(({ network, url }) => {
                    const Icon = SOCIAL_ICONS[network]
                    return (
                      <Link
                        key={network}
                        href={url}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`${dict.hero.visitProfileLabel} ${network}`}
                        className="group/soc inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs font-medium text-slate-100 transition-colors hover:border-blue-400/60 hover:bg-blue-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1219] dark:focus-visible:ring-offset-[#101827]"
                      >
                        {Icon && <Icon className="size-3.5" aria-hidden="true" />}
                        <span>{network}</span>
                        <ArrowUpRight className="size-3 opacity-80 transition-transform duration-200 group-hover/soc:translate-x-0.5 group-hover/soc:-translate-y-0.5 motion-reduce:transform-none" aria-hidden="true" />
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-slate-300">
              <span className="font-sans">{dict.contact.shortcutHint}</span>
              <kbd className="rounded border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] font-medium text-white">
                Ctrl + K
              </kbd>
            </div>
          </aside>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copied ? `${dict.contact.copiedAnnouncement}: ${displayEmail}` : ''}
        </span>
      </div>
    </section>
  )
}
