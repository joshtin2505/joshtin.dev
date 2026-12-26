'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MailIcon, FileTextIcon, MapPinIcon } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { SOCIAL_ICONS } from '@/lib/SocialIcons'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Locale, ProfileData, LandingData, SiteSettingsData } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath } from '@/lib/i18n/routing'
import { Badge } from '@/components/ui/badge'
import { TextScramble, Magnetic } from '@/components/ui/motion'
import { AmbientParticles } from '@/components/ui/motion/AmbientParticles'
import { FloatingAccents } from '@/components/ui/motion/FloatingAccents'

interface DynamicHeroBlockProps {
  block?: {
    greeting?: string
    headline?: string
    subheadline?: string
    variant?: string
    showAvailabilityBadge?: boolean
    showContactCta?: boolean
    showCvCta?: boolean
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  locale?: Locale
  profile?: ProfileData
  landing?: LandingData
  siteSettings?: SiteSettingsData
}

function formatUnifiedRole(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''

  return trimmed
    .replace(/\s*\|\s*/g, ' · ')
    .replace(/\s*\[([^\]]+)\]\s*/g, (_match, inner: string) => {
      const cleaned = inner.trim().replace(/\s*-\s*/g, ' & ')
      return cleaned ? ` (${cleaned})` : ''
    })
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function formatCartagenaTime(locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    timeZone: 'America/Bogota',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())
}

export function DynamicHeroBlock({
  block = {},
  locale = 'es',
  profile,
  landing,
  siteSettings,
}: DynamicHeroBlockProps) {
  const dict = getDictionary(locale)
  const shouldReduceMotion = useReducedMotion()
  const settings = siteSettings || (landing as unknown as SiteSettingsData)
  const fullName = settings?.fullName || profile?.fullName || 'Justin Castro Perez'
  const jobTitle = settings?.jobTitle || profile?.jobTitle || 'Software Developer & Frontend Engineer'
  const shortBio = settings?.shortBio || profile?.shortBio || ''
  const email = settings?.email || profile?.email || 'justin.castro.p@gmail.com'
  const socialLinks = settings?.socialLinks || profile?.socialLinks || []

  // Safely resolve avatarUrl (prefer static /media/ or external https:// over /api/media/file/)
  let resolvedAvatarUrl =
    settings?.avatarUrl ||
    profile?.avatarUrl ||
    '/media/Avatar.jpg'
  if (resolvedAvatarUrl.startsWith('/api/media/file/')) {
    const filename = resolvedAvatarUrl.slice('/api/media/file/'.length).split('?')[0]
    if (filename) resolvedAvatarUrl = `/media/${filename}`
  }
  const rawMedia = settings as unknown as { avatar?: { filename?: string; url?: string } }
  const rawAvatar = rawMedia?.avatar
  if (rawAvatar && typeof rawAvatar === 'object') {
    if (rawAvatar.url && /^https?:\/\//i.test(rawAvatar.url)) {
      resolvedAvatarUrl = rawAvatar.url
    } else if (rawAvatar.filename) {
      resolvedAvatarUrl = `/media/${rawAvatar.filename}`
    } else if (rawAvatar.url) {
      resolvedAvatarUrl = rawAvatar.url
    }
  }

  const availability = settings?.availability || 'open_to_work'
  const heroSkills = settings?.heroSkills || []

  const availabilityText =
    availability === 'open_to_work'
      ? dict.hero.availabilityOpen
      : availability === 'freelance_only'
        ? dict.hero.availabilityFreelance
        : dict.hero.availabilityEmployed

  const unifiedRole = React.useMemo(() => formatUnifiedRole(jobTitle), [jobTitle])

  // Local clock initialized only inside useEffect to avoid hydration mismatches
  const [localTime, setLocalTime] = React.useState<string | null>(null)
  React.useEffect(() => {
    setLocalTime(formatCartagenaTime(locale))
    const timer = setInterval(() => {
      setLocalTime(formatCartagenaTime(locale))
    }, 30_000)
    return () => clearInterval(timer)
  }, [locale])

  // Fine-pointer detection for GPU spotlight and 3D tilt
  const sectionRef = React.useRef<HTMLElement>(null)
  const spotlightRef = React.useRef<HTMLDivElement>(null)
  const spotlightRafRef = React.useRef<number | null>(null)
  const pointerPosRef = React.useRef({ x: 0, y: 0 })

  const avatarCardRef = React.useRef<HTMLDivElement>(null)
  const tiltRafRef = React.useRef<number | null>(null)
  const tiltTargetRef = React.useRef({ rx: 0, ry: 0 })

  const canHoverFineRef = React.useRef(false)
  React.useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => {
      canHoverFineRef.current = mq.matches
    }
    update()
    mq.addEventListener('change', update)
    return () => {
      mq.removeEventListener('change', update)
      if (spotlightRafRef.current !== null) cancelAnimationFrame(spotlightRafRef.current)
      if (tiltRafRef.current !== null) cancelAnimationFrame(tiltRafRef.current)
    }
  }, [])

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !canHoverFineRef.current || !sectionRef.current || !spotlightRef.current) {
      return
    }
    const rect = sectionRef.current.getBoundingClientRect()
    pointerPosRef.current.x = e.clientX - rect.left
    pointerPosRef.current.y = e.clientY - rect.top

    if (spotlightRafRef.current !== null) return
    spotlightRafRef.current = requestAnimationFrame(() => {
      spotlightRafRef.current = null
      if (!spotlightRef.current) return
      const { x, y } = pointerPosRef.current
      spotlightRef.current.style.transform = `translate3d(${x - 210}px, ${y - 210}px, 0)`
      spotlightRef.current.style.opacity = '1'
    })
  }

  const handleSectionMouseLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0'
    }
  }

  const scheduleTiltFrame = () => {
    if (tiltRafRef.current !== null) return
    tiltRafRef.current = requestAnimationFrame(() => {
      tiltRafRef.current = null
      if (!avatarCardRef.current) return
      const { rx, ry } = tiltTargetRef.current
      avatarCardRef.current.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
    })
  }

  const handleAvatarMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !canHoverFineRef.current || !avatarCardRef.current) return
    const rect = avatarCardRef.current.getBoundingClientRect()
    const normX = (e.clientX - rect.left) / rect.width - 0.5
    const normY = (e.clientY - rect.top) / rect.height - 0.5
    tiltTargetRef.current.rx = normY * -12
    tiltTargetRef.current.ry = normX * 12
    scheduleTiltFrame()
  }

  const handleAvatarMouseLeave = () => {
    tiltTargetRef.current.rx = 0
    tiltTargetRef.current.ry = 0
    scheduleTiltFrame()
  }

  const anchorId = block.blockSettings?.anchorId || 'inicio'

  return (
    <section
      ref={sectionRef}
      id={anchorId}
      data-block="00 :: HERO_ENGINE"
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={handleSectionMouseLeave}
      className="bg-architectural-grid w-full relative overflow-hidden border-b border-border/70 py-14 sm:py-20 md:py-24"
    >
      {/* Subtle architectural constellation canvas */}
      <AmbientParticles className="z-0" />

      {/* Atmospheric translucent cobalt & amber ambient washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 z-0 size-[380px] rounded-full bg-primary/[0.15] blur-[95px] dark:bg-primary/[0.18]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-[-60px] z-0 size-[360px] rounded-full bg-signal/[0.12] blur-[95px] dark:bg-signal/[0.13]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-100px] left-1/3 z-0 size-[340px] rounded-full bg-primary/[0.08] blur-[100px] dark:bg-primary/[0.1]"
      />

      {/* Subtle GPU cursor spotlight (zero React re-renders) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-[1] size-[420px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform hidden md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(29, 78, 216, 0.16) 0%, rgba(217, 119, 6, 0.08) 44%, transparent 72%)',
        }}
      />

      <div className="max-w-5xl mx-auto px-4 relative z-10">
        <div className="flex flex-col-reverse md:flex-row items-center md:items-start justify-between gap-10 md:gap-12">
          <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-2xl min-w-0">
            {/* Primary heading opens the Hero directly with single-run accessible TextScramble */}
            <h1 className="text-4xl sm:text-5xl lg:text-[4rem] font-bold tracking-[-0.035em] leading-[1.03] text-foreground font-display text-balance">
              <TextScramble text={fullName} />
            </h1>

            {/* Single unified role wrapped in a crisp subtle pill */}
            {unifiedRole && (
              <p className="mt-3.5 inline-flex max-w-full items-center rounded-md border border-border bg-muted/75 px-3 py-1 font-mono text-xs sm:text-sm font-medium text-foreground/90 text-balance">
                {unifiedRole}
              </p>
            )}

            {/* Short bio */}
            <p className="text-muted-foreground text-sm sm:text-base mt-3.5 leading-relaxed font-sans max-w-xl">
              {block?.subheadline || shortBio}
            </p>

            {/* Primary technologies with subtle magnetic pull */}
            {heroSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5 justify-center md:justify-start">
                {heroSkills.map((s) => (
                  <Magnetic key={s.id} strength={0.12}>
                    <Badge
                      variant="outline"
                      className="text-xs font-mono py-1 px-2.5 bg-card/85 text-foreground border-border hover:border-primary/50 hover:text-primary transition-colors duration-200 cursor-default"
                    >
                      {s.name}
                    </Badge>
                  </Magnetic>
                ))}
              </div>
            )}

            {/* CTAs and social links */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-7">
              {block?.showContactCta !== false && (
                <Magnetic strength={0.2}>
                  <Link
                    href={`mailto:${email}`}
                    className={cn(
                      buttonVariants({ size: 'default' }),
                      'min-h-10 gap-2 font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-transform duration-200 active:scale-[0.98]'
                    )}
                    aria-label={`${dict.hero.contactCta} — ${dict.hero.sendEmailLabel} ${fullName}`}
                  >
                    <MailIcon className="size-4" aria-hidden="true" />
                    <span>{dict.hero.contactCta}</span>
                  </Link>
                </Magnetic>
              )}

              {block?.showCvCta !== false && (
                <Magnetic strength={0.2}>
                  <Link
                    href={localizePath('/curriculum', locale)}
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'default' }),
                      'min-h-10 gap-2 font-medium hover:border-primary/50 hover:text-primary transition-colors duration-200 active:scale-[0.98]'
                    )}
                    aria-label={`${dict.hero.cvCta} — ${dict.hero.viewCvLabel}`}
                  >
                    <FileTextIcon className="size-4" aria-hidden="true" />
                    <span>{dict.hero.cvCta}</span>
                  </Link>
                </Magnetic>
              )}

              <div className="flex items-center gap-1 ml-1">
                {socialLinks.map(({ network, url }) => {
                  const Icon = SOCIAL_ICONS[network]
                  if (!Icon) return null
                  return (
                    <Magnetic key={`${network}-${url}`} strength={0.25}>
                      <Link
                        href={url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center justify-center size-10 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`${dict.hero.visitProfileLabel} ${network} (${fullName})`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </Link>
                    </Magnetic>
                  )
                })}
              </div>
            </div>

            {/* Quiet availability status placed directly beneath CTAs */}
            {block.showAvailabilityBadge !== false && (
              <p className="mt-4 inline-flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm font-sans text-muted-foreground">
                <span
                  className="size-2 rounded-full bg-signal shrink-0"
                  aria-hidden="true"
                />
                <span>{availabilityText}</span>
              </p>
            )}
          </div>

          {/* Editorial Avatar Card wrapped with subtle orbital floating accents + randomized CMS caption */}
          <FloatingAccents
            skills={heroSkills.map((s) => s.name)}
            captions={settings?.heroFunCaptions}
            locale={locale}
            className="w-56 sm:w-60 md:w-64 sm:mb-4 md:mb-0"
          >
            <div
              className="w-full"
              onMouseMove={handleAvatarMouseMove}
              onMouseLeave={handleAvatarMouseLeave}
            >
              <div
                ref={avatarCardRef}
                className="relative rounded-xl border border-primary/20 bg-white/75 p-2 backdrop-blur-md shadow-[0_20px_50px_-24px_rgba(20,72,199,0.28)] transition-transform duration-200 ease-out will-change-transform group dark:border-border dark:bg-card/80 dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)]"
              >
                {/* Architectural corner registration ticks */}
                <span aria-hidden="true" className="pointer-events-none absolute -top-2 -left-2 size-2.5 border-t border-l border-primary/80" />
                <span aria-hidden="true" className="pointer-events-none absolute -top-2 -right-2 size-2.5 border-t border-r border-primary/80" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -left-2 size-2.5 border-b border-l border-signal/80" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -right-2 size-2.5 border-b border-r border-signal/80" />

                <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-muted">
                  <Image
                    src={resolvedAvatarUrl}
                    alt={`${dict.hero.avatarAltPrefix} ${fullName}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 224px, (max-width: 768px) 240px, 256px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-2 px-1.5 py-1 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-muted-foreground border-t border-border/70 pt-2">
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <MapPinIcon
                      className="size-3 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">Cartagena, CO · UTC-5</span>
                  </span>
                  <time
                    suppressHydrationWarning
                    className="tabular-nums text-foreground font-medium shrink-0"
                    aria-label={
                      locale === 'en'
                        ? 'Local time in Cartagena, Colombia'
                        : 'Hora local en Cartagena, Colombia'
                    }
                  >
                    {localTime ?? '--:--'}
                  </time>
                </div>
              </div>
            </div>
          </FloatingAccents>
        </div>
      </div>
    </section>
  )
}
