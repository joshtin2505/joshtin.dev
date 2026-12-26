import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CurriculumToolbar from '@/components/curriculum/CurriculumToolbar'
import About from '@/components/curriculum/sections/About'
import Education from '@/components/curriculum/sections/Education'
import Experience from '@/components/curriculum/sections/Experience'
import Hero from '@/components/curriculum/sections/Hero'
import Projects from '@/components/curriculum/sections/Projects'
import Skills from '@/components/curriculum/sections/Skills'
import BasicLayout from '@/components/layouts/BasicLayout'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { getDictionary } from '@/lib/i18n/dictionary'
import { buildLocaleAlternates, isValidLocale, localizePath, SITE_URL } from '@/lib/i18n/locale'
import {
  getEducationData,
  getExperiencesData,
  getProjectsData,
  getSiteSettings,
  getSkillsData,
} from '@/lib/payload/queries'

export const revalidate = 300

interface CurriculumPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: CurriculumPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isValidLocale(locale)) return {}

  const dict = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const fullName = settings?.fullName || 'Justin Castro Perez'
  const alternates = buildLocaleAlternates('/curriculum', locale)
  const canonicalUrl = locale === 'en' ? `${SITE_URL}/en/curriculum` : `${SITE_URL}/curriculum`

  return {
    title: dict.curriculum.metadataTitle,
    description: dict.curriculum.metadataDescription,
    alternates,
    openGraph: {
      title: `${dict.curriculum.metadataTitle} | ${fullName}`,
      description: dict.curriculum.metadataDescription,
      url: canonicalUrl,
      siteName: 'Joshtin.tech',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      alternateLocale: locale === 'en' ? ['es_CO'] : ['en_US'],
      type: 'profile',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${dict.curriculum.metadataTitle} | ${fullName}`,
      description: dict.curriculum.metadataDescription,
      creator: '@joshtin2505',
      site: '@joshtin2505',
    },
  }
}

export default async function Curriculum({ params }: CurriculumPageProps) {
  const { locale } = await params
  if (!isValidLocale(locale)) {
    notFound()
  }

  const [siteSettings, experiences, education, projects, skillsGroups] = await Promise.all([
    getSiteSettings(locale),
    getExperiencesData(locale, 20),
    getEducationData(locale),
    getProjectsData(locale, 12, false),
    getSkillsData(),
  ])

  const dict = getDictionary(locale)
  const summary = siteSettings.cvSummary || siteSettings.shortBio

  return (
    <BasicLayout locale={locale} className="relative">
      <BreadcrumbJsonLd
        items={[
          { name: locale === 'en' ? 'Home' : 'Inicio', path: localizePath('/', locale) },
          { name: dict.curriculum.metadataTitle, path: localizePath('/curriculum', locale) },
        ]}
      />
      <div className="max-w-[820px] mx-auto px-3 sm:px-4 py-5 sm:py-7 print:p-0 print:max-w-none">
        <CurriculumToolbar
          email={siteSettings.email}
          cvFileUrl={siteSettings.cvFileUrl}
          locale={locale}
        />

        <article className="bg-white dark:bg-card border border-border/80 px-5 py-6 sm:px-8 sm:py-8 print:border-0 print:bg-white print:p-0 text-foreground print:text-black">
          <Hero siteSettings={siteSettings} locale={locale} />
          <About summary={summary} locale={locale} />
          <Experience experiences={experiences} locale={locale} />
          <Education education={education} locale={locale} />
          <Projects projects={projects} locale={locale} />
          <Skills skillsGroups={skillsGroups} locale={locale} />
        </article>
      </div>
    </BasicLayout>
  )
}
