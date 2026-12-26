import Link from 'next/link'
import { MailIcon } from 'lucide-react'
import { SOCIAL_ICONS } from '@/lib/SocialIcons'
import cvJson from '@/mocks/cv.json'
import type { Locale, NavLinkItem } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath } from '@/lib/i18n/routing'

interface FooterProps {
  locale?: Locale
  footerLinks?: NavLinkItem[]
  socialLinks?: Array<{ network: string; url: string }>
  email?: string
  fullName?: string
  footerNote?: string
}

function Footer({
  locale = 'es',
  footerLinks,
  socialLinks,
  email,
  fullName,
  footerNote,
}: FooterProps) {
  const dict = getDictionary(locale)
  const { basics } = cvJson
  const currentYear = new Date().getFullYear()

  const resolvedFullName = fullName || basics.name
  const resolvedEmail = email || basics.email
  const resolvedSocials =
    socialLinks && socialLinks.length > 0 ? socialLinks : basics.profiles

  const enabledCmsLinks = (footerLinks || []).filter(
    (link) => link.enabled !== false && link.label && link.href
  )

  const links: Array<{ label: string; href: string }> =
    enabledCmsLinks.length > 0
      ? enabledCmsLinks.map((link) => ({
          label: link.label,
          href: localizePath(link.href, locale),
        }))
      : [
          { label: dict.nav.about, href: localizePath('/#sobre-mi', locale) },
          { label: dict.nav.projects, href: localizePath('/#proyectos', locale) },
          { label: dict.nav.experience, href: localizePath('/#experiencia', locale) },
          { label: dict.nav.stack, href: localizePath('/#stack', locale) },
          { label: dict.nav.blog, href: localizePath('/blog', locale) },
          { label: dict.nav.cv, href: localizePath('/curriculum', locale) },
        ]

  return (
    <footer className="print:hidden w-full border-t border-border bg-[hsl(var(--surface-band))]/60 py-8 text-muted-foreground">
      <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">{dict.footer.connect}</span>
          <ul className="flex items-center gap-2">
            {resolvedSocials.map(({ network, url }) => {
              const Icon = SOCIAL_ICONS[network]
              if (!Icon) return null
              return (
                <li key={`${network}-${url}`}>
                  <Link
                    className="size-9 inline-flex items-center justify-center rounded-md border border-border bg-card/60 hover:bg-primary/10 hover:border-primary/45 hover:text-primary transition text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    href={url}
                    rel="noreferrer noopener"
                    target="_blank"
                    aria-label={`${dict.footer.visitProfileLabel} ${network}`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
            <li>
              <Link
                className="size-9 inline-flex items-center justify-center rounded-md border border-border bg-card/60 hover:bg-primary/10 hover:border-primary/45 hover:text-primary transition text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={`mailto:${resolvedEmail}`}
                aria-label={dict.footer.sendEmailLabel}
              >
                <MailIcon className="size-4" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </div>

        <nav
          aria-label={dict.footer.navAriaLabel}
          className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 text-sm"
        >
          {links.map((link) => (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className="inline-flex min-w-[24px] min-h-[24px] items-center justify-center px-1 py-1 hover:text-primary transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6 pt-4 border-t border-border/70 text-center text-xs">
        <p>
          {footerNote
            ? footerNote
            : `© ${currentYear} ${resolvedFullName} (Joshtin.tech). ${dict.footer.rights}`}
        </p>
      </div>
    </footer>
  )
}

export default Footer
