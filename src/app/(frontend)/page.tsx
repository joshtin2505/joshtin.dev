import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import BasicLayout from '@/components/layouts/BasicLayout'
import { RenderBlocks } from '@/components/Home/blocks/RenderBlocks'
import { RefreshRouteOnSave } from '@/components/payload/RefreshRouteOnSave'
import { JsonLd } from '@/components/seo/JsonLd'
import { getServerLocale } from '@/lib/i18n/locale'
import {
  getSiteSettings,
  getPageBySlug,
  getProjectsData,
  getSkillsData,
  getExperiencesData,
  getPostsData,
  type LandingData,
} from '@/lib/payload/queries'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const settings = await getSiteSettings(locale)
  const title =
    settings?.seo?.metaTitle ||
    `${settings?.fullName || 'Justin Castro Perez'} | ${settings?.jobTitle || 'Software Developer & Frontend Engineer'}`
  const fallbackDescription =
    locale === 'en'
      ? 'Portfolio of Justin Castro Perez (Joshtin). Software developer focused on building scalable, accessible web applications with Next.js, TypeScript, and Tailwind CSS.'
      : 'Portafolio profesional de Justin Castro Perez (Joshtin). Desarrollador de software enfocado en crear soluciones web escalables con Next.js, TypeScript y Tailwind CSS.'
  const description = settings?.seo?.metaDescription || settings?.shortBio || fallbackDescription
  const keywords = settings?.seo?.keywords
    ? settings.seo.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined
  const ogImage = settings?.seo?.ogImageUrl || settings?.avatarUrl || '/mockups/joshtinc.png'

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description,
      url: 'https://joshtin.tech',
      siteName: 'Joshtin.tech',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@joshtin2505',
      images: [ogImage],
    },
  }
}

export default async function Home() {
  const locale = await getServerLocale()
  const { isEnabled: isDraft } = await draftMode()

  const [siteSettings, page, projects, skillsGroups, experiences, posts] = await Promise.all([
    getSiteSettings(locale),
    getPageBySlug('home', locale, isDraft),
    getProjectsData(locale, 12, true),
    getSkillsData(),
    getExperiencesData(locale, 10),
    getPostsData(locale, 3),
  ])

  return (
    <BasicLayout>
      <JsonLd landing={siteSettings as unknown as LandingData} />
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
