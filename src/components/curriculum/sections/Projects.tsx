import Link from 'next/link'
import Section from '../Section'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { Locale, ProjectItem } from '@/lib/payload/queries'

interface ProjectsProps {
  projects: ProjectItem[]
  locale?: Locale
}

function cleanSummary(text: string): string {
  return text.replace(/\s*\?\?+\s*$/, '').trim()
}

function displayUrl(raw: string): string {
  return raw.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}

export default function Projects({ projects, locale = 'es' }: ProjectsProps) {
  if (!projects || projects.length === 0) return null

  const dict = getDictionary(locale)
  const stackPrefix = 'Stack:'

  return (
    <Section id="cv-projects" title={dict.curriculum.projectsTitle}>
      {/* Strictly single-column linear list for maximum ATS compatibility */}
      <div className="space-y-2.5 print:space-y-1">
        {projects.map((project) => {
          const summary = cleanSummary(project.summary || '')

          return (
            <article key={project.id} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="font-sans text-[13.5px] font-bold text-foreground leading-snug print:text-[10px] print:text-black">
                  {project.title}
                </h3>

                {(project.liveUrl || project.githubUrl) && (
                  <p className="text-xs text-muted-foreground print:text-[9.5px] print:text-neutral-800">
                    {project.liveUrl && (
                      <Link
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm print:text-black"
                      >
                        {displayUrl(project.liveUrl)}
                      </Link>
                    )}
                    {project.liveUrl && project.githubUrl && (
                      <span aria-hidden="true"> | </span>
                    )}
                    {project.githubUrl && (
                      <Link
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm print:text-black"
                      >
                        {displayUrl(project.githubUrl)}
                      </Link>
                    )}
                  </p>
                )}
              </div>

              {summary && (
                <p className="text-[12.5px] leading-snug text-foreground/85 print:text-[9px] print:leading-[1.22] print:text-neutral-900">
                  {summary}
                </p>
              )}

              {project.techStack && project.techStack.length > 0 && (
                <p className="mt-0.5 text-[11.5px] text-muted-foreground print:mt-0 print:text-[8.8px] print:leading-[1.2] print:text-neutral-800">
                  <strong className="font-semibold text-foreground/85 print:text-black">
                    {stackPrefix}
                  </strong>{' '}
                  {project.techStack.join(', ')}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </Section>
  )
}
