import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Bricolage_Grotesque } from 'next/font/google'
import '../globals.css'
import { Providers } from './Providers'
import cvJson from '@/mocks/cv.json'
import { getServerLocale } from '@/lib/i18n/locale'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
})

const geistSans = localFont({
  src: '../fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900'
})
const geistMono = localFont({
  src: '../fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900'
})

export const metadata: Metadata = {
  metadataBase: new URL('https://joshtin.tech'),
  title: {
    default: 'Justin Castro Perez | Software Engineer · Desarrollo Web, Producto & IA',
    template: '%s | Justin Castro Perez'
  },
  description:
    'Portafolio de Justin Castro Perez (Joshtin). Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.',
  alternates: {
    canonical: '/'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Justin Castro Perez | Software Engineer',
    description:
      'Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.',
    creator: '@joshtin2505',
    site: '@joshtin2505',
    images: ['/mockups/joshtinc.png']
  },
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    url: 'https://joshtin.tech',
    title: 'Justin Castro Perez | Software Engineer · Desarrollo Web, Producto & IA',
    description:
      'Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.',
    siteName: 'Joshtin.tech',
    images: [
      {
        url: '/mockups/joshtinc.png',
        width: 1920,
        height: 1080,
        alt: 'Joshtin.tech - Portafolio Profesional'
      }
    ],
    countryName: 'Colombia',
    emails: 'justincastro2505@gmail.com'
  },
  authors: [{ name: 'Justin Castro Perez', url: 'https://joshtin.tech' }],
  creator: 'Justin Castro Perez',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { basics } = cvJson
  const locale = await getServerLocale()
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="icon" href={basics.image} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
