import type { Metadata } from 'next'
import CurriculumToolbar from '@/components/curriculum/CurriculumToolbar'
import About from '@/components/curriculum/sections/About'
import Education from '@/components/curriculum/sections/Education'
import Experience from '@/components/curriculum/sections/Experience'
import Hero from '@/components/curriculum/sections/Hero'
import Projects from '@/components/curriculum/sections/Projects'
import Skills from '@/components/curriculum/sections/Skills'
import BasicLayout from '@/components/layouts/BasicLayout'
import { getDictionary } from '@/lib/i18n/dictionary'
import { getServerLocale } from '@/lib/i18n/locale'
import {
  getEducationData,
  getExperiencesData,
  getProjectsData,
  getSiteSettings,
  getSkillsData,
} from '@/lib/payload/queries'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const fullName = settings?.fullName || 'Justin Castro Perez'

  return {
    title: dict.curriculum.metadataTitle,
    description: dict.curriculum.metadataDescription,
    alternates: {
      canonical: '/curriculum',
    },
    openGraph: {
      title: `${dict.curriculum.metadataTitle} | ${fullName}`,
      description: dict.curriculum.metadataDescription,
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      type: 'profile',
    },
  }
}

export default async function Curriculum() {
  const locale = await getServerLocale()

  const [siteSettings, experiences, education, projects, skillsGroups] = await Promise.all([
    getSiteSettings(locale),
    getExperiencesData(locale, 20),
    getEducationData(locale),
    getProjectsData(locale, 12, false),
    getSkillsData(),
  ])

  const summary = siteSettings.cvSummary || siteSettings.shortBio

  return (
    <BasicLayout className="relative">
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
