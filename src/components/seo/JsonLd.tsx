import type { LandingData, Locale } from '@/lib/payload/queries'
import { SITE_URL } from '@/lib/i18n/routing'
import cvJson from '@/mocks/cv.json'

interface JsonLdProps {
  landing?: LandingData
  locale?: Locale
}

function toAbsoluteUrl(value?: string): string | undefined {
  if (!value) return undefined
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  return `${SITE_URL}${value.startsWith('/') ? value : `/${value}`}`
}

export function JsonLd({ landing, locale = 'es' }: JsonLdProps = {}) {
  const { basics, skills } = cvJson

  const isEn = locale === 'en'
  const pageUrl = isEn ? `${SITE_URL}/en` : SITE_URL
  const name = landing?.fullName || basics.name
  const jobTitle =
    landing?.jobTitle ||
    (isEn
      ? 'Software Engineer · Web, Product & AI'
      : 'Software Engineer · Desarrollo Web, Producto & IA')
  const image = toAbsoluteUrl(landing?.avatarUrl || basics.image) || `${SITE_URL}/media/Avatar.jpg`
  const description =
    landing?.shortBio ||
    (isEn
      ? 'I take web ideas from zero to production, automate workflows, and optimize software with AI.'
      : 'Llevo ideas web de cero a producción, automatizo procesos y optimizo software con apoyo de IA.')
  const profiles = landing?.socialLinks?.map((p) => p.url) || basics.profiles.map((p) => p.url)

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name,
        alternateName: 'Joshtin',
        jobTitle,
        url: SITE_URL,
        image,
        sameAs: profiles,
        description,
        address: {
          '@type': 'PostalAddress',
          addressLocality: basics.location.city,
          addressCountry: basics.location.region,
        },
        knowsAbout: skills.map((s) => s.name),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Joshtin.tech',
        inLanguage: ['es', 'en'],
        description: isEn
          ? 'Portfolio and technical notes of Justin Castro Perez (Joshtin).'
          : 'Portafolio y notas técnicas de Justin Castro Perez (Joshtin).',
        publisher: {
          '@id': `${SITE_URL}/#person`,
        },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        inLanguage: isEn ? 'en' : 'es',
        name: `${name} | ${jobTitle}`,
        description,
        about: {
          '@id': `${SITE_URL}/#person`,
        },
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
