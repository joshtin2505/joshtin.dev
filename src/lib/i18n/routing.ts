import type { Metadata } from 'next'
import type { Locale } from '@/lib/payload/queries'

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE'
export const SUPPORTED_LOCALES: readonly Locale[] = ['es', 'en'] as const
export const DEFAULT_LOCALE: Locale = 'es'
export const SITE_URL = 'https://joshtin.tech'

export function isValidLocale(value: string): value is Locale {
  return value === 'es' || value === 'en'
}

export function normalizeLocale(value?: string): Locale {
  return value === 'en' ? 'en' : 'es'
}

/**
 * Strips any leading `/es` or `/en` segment from a pathname so we can
 * cleanly generate canonical URLs, hreflang alternates, and localized links.
 */
export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`
  if (clean === '/es' || clean === '/en') return '/'
  if (clean.startsWith('/es/')) return clean.slice(3) || '/'
  if (clean.startsWith('/en/')) return clean.slice(3) || '/'
  return clean
}

/**
 * Produces a locale-aware public href:
 * - Default locale `es` stays unprefixed (`/`, `/blog`, `/#proyectos`).
 * - `en` is prefixed with `/en` (`/en`, `/en/blog`, `/en#proyectos`).
 * - External URLs (`http`, `https`, `mailto`, `tel`) and pure `#anchors` are untouched.
 */
export function localizePath(href: string, locale: Locale): string {
  if (!href) return locale === 'en' ? '/en' : '/'
  if (
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#')
  ) {
    return href
  }

  const hashIndex = href.indexOf('#')
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : ''
  const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href

  const queryIndex = withoutHash.indexOf('?')
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const rawPath = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash

  const stripped = stripLocalePrefix(rawPath || '/')

  if (locale === 'en') {
    const localized = stripped === '/' ? '/en' : `/en${stripped}`
    return `${localized}${query}${hash}`
  }

  return `${stripped}${query}${hash}`
}

/**
 * Builds self-referencing canonical URL and reciprocal hreflang alternates
 * (`es`, `en`, `x-default`) for Next.js `Metadata.alternates`.
 */
export function buildLocaleAlternates(
  pathname: string,
  locale: Locale,
  availableLocales: readonly Locale[] = SUPPORTED_LOCALES
): NonNullable<Metadata['alternates']> {
  const normalized = stripLocalePrefix(pathname)
  const esUrl = normalized === '/' ? SITE_URL : `${SITE_URL}${normalized}`
  const enUrl = normalized === '/' ? `${SITE_URL}/en` : `${SITE_URL}/en${normalized}`

  const languages: Record<string, string> = {}
  if (availableLocales.includes('es')) {
    languages.es = esUrl
  }
  if (availableLocales.includes('en')) {
    languages.en = enUrl
  }
  languages['x-default'] = esUrl

  return {
    canonical: locale === 'en' ? enUrl : esUrl,
    languages,
  }
}
