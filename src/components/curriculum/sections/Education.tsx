import Section from '../Section'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { EducationItem, Locale } from '@/lib/payload/queries'

interface EducationProps {
  education: EducationItem[]
  locale?: Locale
}

function extractYear(dateStr?: string): string {
  if (!dateStr) return ''
  const match = /^(\d{4})/.exec(dateStr.trim())
  if (match) return match[1]
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return String(parsed.getUTCFullYear())
}

export default function Education({ education, locale = 'es' }: EducationProps) {
  if (!education || education.length === 0) return null

  const dict = getDictionary(locale)

  return (
    <Section id="cv-education" title={dict.curriculum.educationTitle}>
      <div className="space-y-2.5 print:space-y-1">
        {education.map((item) => {
          const startYear = extractYear(item.startDate)
          const endYear =
            item.isCurrent || !item.endDate
              ? dict.curriculum.present
              : extractYear(item.endDate)
          const dateRange = [startYear, endYear].filter(Boolean).join(' – ')
          const degreeLine = [item.studyType, item.area].filter(Boolean).join(' — ')

          return (
            <article key={item.id} className="break-inside-avoid">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4">
                <h3 className="font-sans text-[13.5px] font-bold text-foreground leading-snug print:text-[10px] print:text-black">
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      {item.institution}
                    </a>
                  ) : (
                    item.institution
                  )}
                </h3>

                {dateRange && (
                  <span className="text-xs tabular-nums text-muted-foreground whitespace-nowrap shrink-0 print:text-[9px] print:text-neutral-800">
                    {dateRange}
                  </span>
                )}
              </div>

              {degreeLine && (
                <p className="text-[12.5px] text-foreground/85 print:text-[9px] print:leading-[1.22] print:text-neutral-900">
                  {degreeLine}
                </p>
              )}

              {item.summary && (
                <p className="mt-0.5 text-xs text-muted-foreground leading-snug print:text-[9.5px] print:text-neutral-800">
                  {item.summary}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </Section>
  )
}
