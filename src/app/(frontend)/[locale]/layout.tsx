import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Bricolage_Grotesque } from 'next/font/google'
import { notFound } from 'next/navigation'
import '../../globals.css'
import { Providers } from '../Providers'
import { isValidLocale, SITE_URL, SUPPORTED_LOCALES } from '@/lib/i18n/locale'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
})

const geistSans = localFont({
  src: '../../fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
})

const geistMono = localFont({
  src: '../../fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
})

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Justin Castro Perez | Software Engineer · Desarrollo Web, Producto & IA',
    template: '%s | Justin Castro Perez',
  },
  description:
    'Portafolio de Justin Castro Perez (Joshtin). Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.',
  applicationName: 'Joshtin.tech',
  authors: [{ name: 'Justin Castro Perez', url: SITE_URL }],
  creator: 'Justin Castro Perez',
  publisher: 'Justin Castro Perez',
  openGraph: {
    type: 'website',
    siteName: 'Joshtin.tech',
    countryName: 'Colombia',
    emails: 'justincastro2505@gmail.com',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@joshtin2505',
    site: '@joshtin2505',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!isValidLocale(locale)) {
    notFound()
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
