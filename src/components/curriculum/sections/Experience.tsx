import Section from '../Section'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { ExperienceItem, Locale } from '@/lib/payload/queries'

interface ExperienceProps {
  experiences: ExperienceItem[]
  locale?: Locale
}

function formatMonthYear(dateStr?: string): string {
  if (!dateStr) return ''
  const match = /^(\d{4})-(\d{1,2})/.exec(dateStr.trim())
  if (match) {
    return `${match[2].padStart(2, '0')}/${match[1]}`
  }

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return `${String(parsed.getUTCMonth() + 1).padStart(2, '0')}/${parsed.getUTCFullYear()}`
}

function normalizeCompanyUrl(raw?: string | null): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed === '/') return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function cleanCvSummary(summary: string, hasTechStack: boolean): string {
  let cleaned = summary
  if (hasTechStack) {
    cleaned = cleaned.replace(
      /\s*(?:[-•·|]\s*)?(?:\*\*)?(?:Tecnolog[ií]as|Technologies):(?:\*\*)?[\s\S]*$/i,
      ''
    )
  }
  return cleaned.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
}

export default function Experience({ experiences, locale = 'es' }: ExperienceProps) {
  if (!experiences || experiences.length === 0) return null

  const dict = getDictionary(locale)
  const stackPrefix = locale === 'en' ? 'Technologies:' : 'Tecnologías:'

  return (
    <Section id="cv-experience" title={dict.curriculum.experienceTitle}>
      <div className="space-y-3.5 print:space-y-1.5">
        {experiences.map((item) => {
          const startFormatted = formatMonthYear(item.startDate)
          const endFormatted = item.isCurrent
            ? dict.curriculum.present
            : formatMonthYear(item.endDate)
          const normalizedUrl = normalizeCompanyUrl(item.companyUrl)
          const hasTechStack = Boolean(item.techStack && item.techStack.length > 0)
          const summaryClean = item.summary
            ? cleanCvSummary(item.summary, hasTechStack)
            : ''

          return (
            <article key={item.id} className="break-inside-avoid">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-4">
                <h3 className="font-sans text-[13.5px] font-bold text-foreground leading-snug print:text-[10px] print:text-black">
                  {item.role}
                </h3>

                <span className="text-xs tabular-nums text-muted-foreground whitespace-nowrap shrink-0 print:text-[9px] print:text-neutral-800">
                  <time dateTime={item.startDate}>{startFormatted}</time>
                  {endFormatted && (
                    <>
                      {' – '}
                      {!item.isCurrent && item.endDate ? (
                        <time dateTime={item.endDate}>{endFormatted}</time>
                      ) : (
                        <span>{endFormatted}</span>
                      )}
                    </>
                  )}
                </span>
              </div>

              <div className="text-xs font-medium text-foreground/80 print:text-[9.5px] print:text-neutral-900">
                {normalizedUrl ? (
                  <a
                    href={normalizedUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                  >
                    {item.company}
                  </a>
                ) : (
                  <span>{item.company}</span>
                )}
              </div>

              {summaryClean && (
                <p className="mt-1 text-[12.5px] leading-snug text-foreground/85 print:mt-0.5 print:text-[9px] print:leading-[1.22] print:text-neutral-900">
                  {summaryClean}
                </p>
              )}

              {item.achievements && item.achievements.length > 0 && (
                <ul className="mt-1 list-disc pl-5 space-y-0.5 text-[12.5px] leading-snug text-foreground/90 marker:text-foreground/70 print:mt-0.5 print:space-y-0 print:text-[9px] print:leading-[1.22] print:text-black print:marker:text-black">
                  {item.achievements.map((achievement, idx) => (
                    <li key={idx}>{achievement.replace(/\*\*/g, '').trim()}</li>
                  ))}
                </ul>
              )}

              {hasTechStack && (
                <p className="mt-0.5 text-[11.5px] text-muted-foreground print:mt-0 print:text-[8.8px] print:leading-[1.2] print:text-neutral-800">
                  <strong className="font-semibold text-foreground/85 print:text-black">
                    {stackPrefix}
                  </strong>{' '}
                  {item.techStack.join(', ')}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </Section>
  )
}
