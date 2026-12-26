import { cookies } from 'next/headers'
import type { Locale } from '@/lib/payload/queries'
import { LOCALE_COOKIE_NAME } from './routing'

export {
  LOCALE_COOKIE_NAME,
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  SITE_URL,
  isValidLocale,
  normalizeLocale,
  stripLocalePrefix,
  localizePath,
  buildLocaleAlternates,
} from './routing'

/**
 * Backward-compatible helper for any Server Component that does not receive
 * `locale` from route params. Prefer passing `locale` explicitly from `[locale]` params.
 */
export async function getServerLocale(): Promise<Locale> {
  try {
    const store = await cookies()
    const raw = store.get(LOCALE_COOKIE_NAME)?.value
    return raw === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}
