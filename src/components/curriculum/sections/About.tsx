import Section from '../Section'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { Locale } from '@/lib/payload/queries'

interface AboutProps {
  summary?: string
  locale?: Locale
}

export default function About({ summary, locale = 'es' }: AboutProps) {
  if (!summary || !summary.trim()) return null

  const dict = getDictionary(locale)

  return (
    <Section id="cv-about" title={dict.curriculum.aboutTitle}>
      <p className="text-[13px] leading-snug text-foreground/90 print:text-[9.5px] print:leading-[1.25] print:text-black">
        {summary.trim()}
      </p>
    </Section>
  )
}
