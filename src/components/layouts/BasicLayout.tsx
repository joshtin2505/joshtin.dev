import type { ReactNode } from 'react'
import NavBar from '../nav/NavBar'
import Footer from '../footer/Footer'
import { cn } from '@/lib/utils'
import KeyboardManager from '../commandPalette/KeyboardManager'
import { getServerLocale } from '@/lib/i18n/locale'
import { getSiteSettings, type Locale } from '@/lib/payload/queries'

async function BasicLayout({
  children,
  className,
  locale: localeProp,
}: {
  children?: ReactNode
  className?: string
  locale?: Locale
}) {
  const locale = localeProp ?? (await getServerLocale())
  const siteSettings = await getSiteSettings(locale)

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        {locale === 'en' ? 'Skip to main content' : 'Saltar al contenido principal'}
      </a>
      <div className="flex flex-col min-h-screen">
        <NavBar locale={locale} navLinks={siteSettings.navLinks} />
        <main id="main-content" tabIndex={-1} className={cn(className, 'flex-1 overflow-x-clip outline-none')}>
          {children}
        </main>
        <Footer
          locale={locale}
          footerLinks={siteSettings.footerLinks}
          socialLinks={siteSettings.socialLinks}
          email={siteSettings.email}
          fullName={siteSettings.fullName}
          footerNote={siteSettings.footerNote}
        />
      </div>
      <KeyboardManager
        locale={locale}
        email={siteSettings.email}
        socialLinks={siteSettings.socialLinks}
      />
    </>
  )
}

export default BasicLayout
