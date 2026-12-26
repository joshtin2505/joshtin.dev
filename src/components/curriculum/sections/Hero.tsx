import Link from 'next/link'
import type { Locale, SiteSettingsData } from '@/lib/payload/queries'

interface HeroProps {
  siteSettings: SiteSettingsData
  locale?: Locale
}

function displayUrl(raw: string): string {
  return raw.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

export default function Hero({ siteSettings, locale = 'es' }: HeroProps) {
  const { fullName, jobTitle, email, location, socialLinks } = siteSettings

  // Pure ATS single-column text header: no photo, no pills, no phone number (privacy rule)
  const cleanLinks = (socialLinks || []).filter(
    (s) => s.url && /^https?:\/\//i.test(s.url)
  )

  return (
    <header id="hero" className="mb-4 pb-3 border-b border-foreground/85 print:mb-2 print:pb-1.5 print:border-black">
      <h1 className="font-sans text-2xl sm:text-[26px] font-bold tracking-tight text-foreground leading-tight print:text-[18px] print:text-black">
        {fullName}
      </h1>

      {jobTitle && (
        <p className="mt-0.5 text-sm font-medium text-foreground/85 print:text-[10px] print:text-neutral-900">
          {jobTitle}
        </p>
      )}

      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 sm:gap-x-2 text-xs text-muted-foreground leading-snug print:mt-0.5 print:gap-x-1.5 print:gap-y-0 print:text-[9px] print:text-neutral-800">
        {location && (
          <span className="inline-flex min-h-[24px] items-center whitespace-nowrap print:min-h-0">
            {location}
          </span>
        )}
        {email && (
          <span className="inline-flex items-center gap-x-2 print:gap-x-1.5 whitespace-nowrap">
            {location && (
              <span aria-hidden="true" className="hidden sm:inline print:inline">
                |
              </span>
            )}
            <Link
              href={`mailto:${email}`}
              className="inline-flex min-h-[24px] items-center hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm print:min-h-0 print:text-black"
            >
              {email}
            </Link>
          </span>
        )}
        <span className="inline-flex items-center gap-x-2 print:gap-x-1.5 whitespace-nowrap">
          <span aria-hidden="true" className="hidden sm:inline print:inline">
            |
          </span>
          <Link
            href="https://joshtin.tech"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-[24px] items-center hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm print:min-h-0 print:text-black"
          >
            joshtin.tech
          </Link>
        </span>
        {cleanLinks.map(({ network, url }) => (
          <span key={network} className="inline-flex items-center gap-x-2 print:gap-x-1.5 whitespace-nowrap">
            <span aria-hidden="true" className="hidden sm:inline print:inline">
              |
            </span>
            <Link
              href={url}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${displayUrl(url)} (${network}${locale === 'en' ? ', opens in new tab' : ', abre en nueva pestaña'})`}
              className="inline-flex min-h-[24px] items-center hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm print:min-h-0 print:text-black"
            >
              {displayUrl(url)}
            </Link>
          </span>
        ))}
      </p>
    </header>
  )
}
