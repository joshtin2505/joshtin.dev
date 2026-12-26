'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Languages } from 'lucide-react'
import type { Locale } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  initialLocale?: Locale
}

export function LanguageSwitcher({ initialLocale = 'es' }: LanguageSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [locale, setLocale] = useState<Locale>(initialLocale)

  useEffect(() => {
    setLocale(initialLocale)
  }, [initialLocale])

  const dict = getDictionary(locale)

  const toggleLanguage = () => {
    const nextLocale: Locale = locale === 'es' ? 'en' : 'es'
    setLocale(nextLocale)
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`
    document.documentElement.lang = nextLocale

    const currentPath = pathname || '/'
    const hash = typeof window !== 'undefined' ? window.location.hash : ''
    const search = typeof window !== 'undefined' ? window.location.search : ''
    const targetPath = `${localizePath(currentPath, nextLocale)}${search}${hash}`
    router.push(targetPath)
  }

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      data-active-locale={locale}
      className="inline-flex min-h-[32px] items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-mono font-medium text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`ES / EN — ${dict.nav.switchLanguageLabel}`}
      title={dict.nav.switchLanguageLabel}
    >
      <Languages className="size-3.5 text-primary shrink-0 hidden sm:inline" aria-hidden="true" />
      <span className={cn('font-semibold', locale === 'es' ? 'text-primary' : 'text-muted-foreground/75')}>
        ES
      </span>
      <span aria-hidden="true" className="text-border">
        /
      </span>
      <span className={cn('font-semibold', locale === 'en' ? 'text-primary' : 'text-muted-foreground/75')}>
        EN
      </span>
    </button>
  )
}
