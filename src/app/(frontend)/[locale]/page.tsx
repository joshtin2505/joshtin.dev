import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import BasicLayout from '@/components/layouts/BasicLayout'
import { RenderBlocks } from '@/components/Home/blocks/RenderBlocks'
import { RefreshRouteOnSave } from '@/components/payload/RefreshRouteOnSave'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildLocaleAlternates, isValidLocale, SITE_URL } from '@/lib/i18n/locale'
import {
  getSiteSettings,
  getPageBySlug,
  getProjectsData,
  getSkillsData,
  getExperiencesData,
  getPostsData,
  type LandingData,
} from '@/lib/payload/queries'

export const revalidate = 300

interface HomePageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isValidLocale(locale)) {
    return {}
  }

  const settings = await getSiteSettings(locale)
  const fallbackJobTitle =
    locale === 'en'
      ? 'Software Engineer · Web, Product & AI'
      : 'Software Engineer · Desarrollo Web, Producto & IA'
  const title =
    settings?.seo?.metaTitle ||
    `${settings?.fullName || 'Justin Castro Perez'} | ${settings?.jobTitle || fallbackJobTitle}`
  const fallbackDescription =
    locale === 'en'
      ? 'Portfolio of Justin Castro Perez (Joshtin). I take web ideas from zero to production, automate workflows, and optimize software with AI.'
      : 'Portafolio de Justin Castro Perez (Joshtin). Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.'
  const description = settings?.seo?.metaDescription || settings?.shortBio || fallbackDescription
  const keywords = settings?.seo?.keywords
    ? settings.seo.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    : locale === 'en'
      ? ['Justin Castro Perez', 'Joshtin', 'Software Engineer', 'Web Development', 'Automation', 'AI']
      : ['Justin Castro Perez', 'Joshtin', 'Software Engineer', 'Desarrollo Web', 'Automatización', 'IA']

  // Only override Open Graph / Twitter images when an explicit 1200x630 SEO image is configured in CMS.
  // Otherwise Next.js automatically serves `[locale]/opengraph-image.tsx` and `twitter-image.tsx`.
  const explicitOgImage = settings?.seo?.ogImageUrl
  const alternates = buildLocaleAlternates('/', locale)
  const canonicalUrl = locale === 'en' ? `${SITE_URL}/en` : SITE_URL

  return {
    title: { absolute: title },
    description,
    keywords,
    alternates,
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Joshtin.tech',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      alternateLocale: locale === 'en' ? ['es_CO'] : ['en_US'],
      type: 'website',
      ...(explicitOgImage
        ? {
            images: [
              {
                url: explicitOgImage,
                width: 1200,
                height: 630,
                alt: title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@joshtin2505',
      site: '@joshtin2505',
      ...(explicitOgImage ? { images: [explicitOgImage] } : {}),
    },
  }
}

export default async function Home({ params }: HomePageProps) {
  const { locale } = await params
  if (!isValidLocale(locale)) {
    notFound()
  }

  let isDraft = false
  try {
    isDraft = (await draftMode()).isEnabled
  } catch {
    isDraft = false
  }

  const [siteSettings, page, projects, skillsGroups, experiences, posts] = await Promise.all([
    getSiteSettings(locale),
    getPageBySlug('home', locale, isDraft),
    getProjectsData(locale, 12, true),
    getSkillsData(),
    getExperiencesData(locale, 10),
    getPostsData(locale, 3),
  ])

  return (
    <BasicLayout locale={locale}>
      <JsonLd landing={siteSettings as unknown as LandingData} locale={locale} />
      <RefreshRouteOnSave />
      {page && (
        <RenderBlocks
          layout={page.layout}
          siteSettings={siteSettings}
          projects={projects}
          experiences={experiences}
          skillsGroups={skillsGroups}
          posts={posts}
          locale={locale}
        />
      )}
    </BasicLayout>
  )
}
