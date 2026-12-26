'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { m, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { AlignJustifyIcon, SearchIcon } from 'lucide-react'
import Logo from '../logo/Logo'
import { ModeToggle } from '../Theme/ModeToggle'
import { LanguageSwitcher } from './LanguageSwitcher'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { cn } from '@/lib/utils'
import type { Locale, NavLinkItem } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath, stripLocalePrefix } from '@/lib/i18n/routing'

interface NavItem {
  id: string
  label: string
  href: string
  isSection: boolean
}

interface NavBarProps {
  locale?: Locale
  navLinks?: NavLinkItem[]
}

const OBSERVED_SECTION_IDS = [
  'inicio',
  'hero',
  'sobre-mi',
  'proyectos',
  'experiencia',
  'stack',
  'contacto',
] as const

function deriveNavId(href: string, label: string): { id: string; isSection: boolean } {
  if (href.startsWith('/#')) {
    return { id: href.slice(2), isSection: true }
  }
  if (href.startsWith('#')) {
    return { id: href.slice(1), isSection: true }
  }
  const clean = href.replace(/^\//, '').split(/[/?#]/)[0]
  return {
    id: clean || label.toLowerCase().replace(/\s+/g, '-'),
    isSection: false,
  }
}

function NavBar({ locale = 'es', navLinks }: NavBarProps) {
  const pathname = usePathname()
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const readingScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })
  const [isMac, setIsMac] = useState(false)
  const [activeId, setActiveId] = useState<string>('')

  const dict = getDictionary(locale)

  const navItems = useMemo<NavItem[]>(() => {
    const enabledCmsLinks = (navLinks || []).filter(
      (item) => item.enabled !== false && item.label && item.href
    )

    if (enabledCmsLinks.length > 0) {
      return enabledCmsLinks.map((item) => {
        const { id, isSection } = deriveNavId(item.href, item.label)
        return {
          id,
          label: item.label,
          href: localizePath(item.href, locale),
          isSection,
        }
      })
    }

    return [
      { id: 'sobre-mi', label: dict.nav.about, href: localizePath('/#sobre-mi', locale), isSection: true },
      { id: 'proyectos', label: dict.nav.projects, href: localizePath('/#proyectos', locale), isSection: true },
      { id: 'experiencia', label: dict.nav.experience, href: localizePath('/#experiencia', locale), isSection: true },
      { id: 'stack', label: dict.nav.stack, href: localizePath('/#stack', locale), isSection: true },
      { id: 'blog', label: dict.nav.blog, href: localizePath('/blog', locale), isSection: false },
      { id: 'curriculum', label: dict.nav.cv, href: localizePath('/curriculum', locale), isSection: false },
    ]
  }, [navLinks, dict.nav, locale])

  const normalizedPathname = stripLocalePrefix(pathname || '/')

  useEffect(() => {
    setIsMac(/Mac/i.test(window.navigator.userAgent))
  }, [])

  useEffect(() => {
    if (normalizedPathname !== '/') {
      if (normalizedPathname.startsWith('/blog')) {
        setActiveId('blog')
      } else if (normalizedPathname.startsWith('/curriculum')) {
        setActiveId('curriculum')
      } else {
        setActiveId('')
      }
      return
    }

    const elements = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    )

    if (elements.length === 0) return

    const visibleRatios = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio)
          } else {
            visibleRatios.delete(id)
          }
        }

        if (visibleRatios.size === 0) return

        // Pick visible section closest to the upper reading band
        let bestId = ''
        let bestDistance = Number.POSITIVE_INFINITY

        visibleRatios.forEach((_ratio, id) => {
          const el = document.getElementById(id)
          if (!el) return
          const rect = el.getBoundingClientRect()
          const distance = Math.abs(rect.top - 120)
          if (distance < bestDistance) {
            bestDistance = distance
            bestId = id
          }
        })

        if (bestId === 'inicio' || bestId === 'hero' || bestId === 'contacto') {
          setActiveId('')
        } else if (bestId) {
          setActiveId(bestId)
        }
      },
      {
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [normalizedPathname])

  const openCommandPalette = useCallback(() => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
      key: 'k',
    })
    document.dispatchEvent(event)
  }, [])

  return (
    <header className="top-0 w-full print:hidden sticky backdrop-blur-md backdrop-saturate-180 z-30 bg-background/85 border-b border-border/80">
      <nav
        aria-label={dict.nav.primaryNavLabel}
        className="max-w-5xl mx-auto flex items-center px-2.5 sm:px-4 justify-between h-[68px] gap-1.5 sm:gap-2"
      >
        <div className="shrink-0">
          <Logo locale={locale} />
        </div>

        <ul className="hidden md:flex items-center gap-0.5 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeId === item.id
            return (
              <li key={`${item.id}-${item.href}`} className="relative">
                <Link
                  href={item.href}
                  aria-current={isActive ? (item.isSection ? 'location' : 'page') : undefined}
                  onClick={() => {
                    if (item.isSection && normalizedPathname === '/') {
                      setActiveId(item.id)
                    }
                  }}
                  className={cn(
                    'relative inline-flex items-center px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isActive && (
                    <m.span
                      layoutId="nav-active-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-md bg-primary/10 border border-primary/25"
                    />
                  )}
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Desktop command palette trigger */}
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={`${dict.nav.searchPlaceholder} ${isMac ? 'Cmd + K' : 'Ctrl + K'} — ${dict.nav.openCommandPalette}`}
            className="hidden lg:inline-flex items-center w-40 justify-between bg-muted/70 hover:bg-muted transition-colors duration-200 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground border border-border hover:border-primary/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="inline-flex items-center gap-1.5">
              <SearchIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{dict.nav.searchPlaceholder}</span>
            </span>
            <kbd className="bg-background text-foreground border border-border shadow-2xs rounded px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tabular-nums">
              {isMac ? 'Cmd + K' : 'Ctrl + K'}
            </kbd>
          </button>

          <LanguageSwitcher initialLocale={locale} />
          <ModeToggle />

          {/* Tablet & mobile compact command palette trigger */}
          <button
            type="button"
            onClick={openCommandPalette}
            aria-label={dict.nav.openCommandPalette}
            className="inline-flex lg:hidden items-center justify-center size-8 sm:size-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent hover:border-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SearchIcon className="size-4" aria-hidden="true" />
          </button>

          {/* Mobile navigation menu */}
          <div className="flex items-center md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger
                id="mobile-nav-menu-trigger"
                className="inline-flex items-center justify-center size-8 sm:size-9 rounded-md text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={dict.nav.openMenu}
              >
                <AlignJustifyIcon className="size-5" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {navItems.map((item) => {
                  const isActive = activeId === item.id
                  return (
                    <DropdownMenuItem key={`${item.id}-${item.href}`} asChild>
                      <Link
                        href={item.href}
                        aria-current={isActive ? (item.isSection ? 'location' : 'page') : undefined}
                        className={cn(
                          'w-full cursor-pointer',
                          isActive && 'text-primary font-medium bg-primary/10'
                        )}
                      >
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>
      {/* Subtle 2px scroll-linked reading progress indicator */}
      {!shouldReduceMotion && (
        <m.div
          aria-hidden="true"
          style={{ scaleX: readingScaleX }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-primary via-blue-400 to-signal"
        />
      )}
    </header>
  )
}

export default NavBar
