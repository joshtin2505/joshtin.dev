import { cookies } from 'next/headers'
import type { Locale } from '@/lib/payload/queries'

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE'

/**
 * Resolves active locale (`es` | `en`) from the `NEXT_LOCALE` cookie in Server Components.
 * Falls back to Spanish (`es`).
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
