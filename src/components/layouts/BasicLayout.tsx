import type { ReactNode } from 'react'
import NavBar from '../nav/NavBar'
import Footer from '../footer/Footer'
import { cn } from '@/lib/utils'
import KeyboardManager from '../commandPalette/KeyboardManager'
import { BackToTop } from '../ui/BackToTop'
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
      <BackToTop locale={locale} />
      <KeyboardManager
        locale={locale}
        email={siteSettings.email}
        socialLinks={siteSettings.socialLinks}
      />
    </>
  )
}

export default BasicLayout
