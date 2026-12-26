import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Github } from '@/components/icon'
import { Reveal, SpotlightCard } from '@/components/ui/motion'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import type { Locale, ProjectItem } from '@/lib/payload/queries'
import { ProjectArchitecturePreview } from './ProjectArchitecturePreview'
import { ProjectQuickView } from './ProjectQuickView'

interface DynamicProjectsBlockProps {
  block?: {
    title?: string
    subtitle?: string
    limit?: number
    onlyFeatured?: boolean
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  projects: ProjectItem[]
  title?: string
  subtitle?: string
  locale?: Locale
}

function cleanSummary(text: string): string {
  return text.replace(/\?\?+$/, '').trim()
}

function getSecondarySpanClass(secondaryIndex: number, secondaryTotal: number): string {
  if (secondaryTotal === 1) return 'lg:col-span-12'

  const isLastOdd = secondaryTotal % 2 === 1 && secondaryIndex === secondaryTotal - 1
  if (isLastOdd) return 'lg:col-span-12'

  const rowIndex = Math.floor(secondaryIndex / 2)
  const isFirstInRow = secondaryIndex % 2 === 0

  if (rowIndex % 2 === 0) {
    return isFirstInRow ? 'lg:col-span-7' : 'lg:col-span-5'
  }
  return isFirstInRow ? 'lg:col-span-5' : 'lg:col-span-7'
}

export function DynamicProjectsBlock({
  block,
  projects,
  title,
  subtitle,
  locale = 'es',
}: DynamicProjectsBlockProps) {
  const dict = getDictionary(locale)
  const displayTitle = title || block?.title || dict.projects.defaultTitle
  const displaySubtitle = subtitle || block?.subtitle || dict.projects.defaultSubtitle
  const anchorId = block?.blockSettings?.anchorId || 'proyectos'
  const countLabel = dict.projects.selectedCount(projects.length)
  const screenshotAltPrefix =
    locale === 'en' ? 'Screenshot of project' : 'Captura del proyecto'

  return (
    <section
      id={anchorId}
      data-block="02 :: BENTO_PROJECTS"
      className="max-w-5xl mx-auto px-4 py-16 scroll-mt-20 border-t border-border/50"
    >
      <Reveal direction="up">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-display font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              {displayTitle}
            </h2>
            <p className="mt-3 font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
              {displaySubtitle}
            </p>
          </div>

          {projects.length > 0 && (
            <div className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
              {countLabel}
            </div>
          )}
        </div>
      </Reveal>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {projects.map((project, index) => {
            const summary = cleanSummary(project.summary || '')
            const isSpotlight = index === 0
            const isWideSecondary =
              !isSpotlight &&
              projects.length > 1 &&
              getSecondarySpanClass(index - 1, projects.length - 1) === 'lg:col-span-12'

            if (isSpotlight || isWideSecondary) {
              return (
                <Reveal
                  key={project.id}
                  direction="up"
                  delay={Math.min(index * 0.06, 0.24)}
                  className="lg:col-span-12"
                >
                  <SpotlightCard
                    spotlightColor="rgba(59, 130, 246, 0.11)"
                    className={cn(
                      'group rounded-xl border border-border/80 bg-card/90 backdrop-blur-sm',
                      'transition-colors duration-300 ease-out hover:border-primary/45'
                    )}
                  >
                    <article className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Visual / Architectural preview */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/40 lg:col-span-7 lg:aspect-auto lg:min-h-[340px]">
                        {project.imageUrl ? (
                          <>
                            <Image
                              src={project.imageUrl}
                              alt={`${screenshotAltPrefix} ${project.title}`}
                              fill
                              priority={isSpotlight}
                              sizes="(max-width: 1024px) 100vw, 58vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                          </>
                        ) : (
                          <ProjectArchitecturePreview project={project} size="lg" locale={locale} />
                        )}

                        {project.featured && project.imageUrl && (
                          <div className="absolute top-3.5 left-3.5 z-10">
                            <Badge
                              variant="secondary"
                              className="gap-1.5 border border-amber-500/30 bg-background/90 text-xs font-medium text-amber-800 shadow-sm backdrop-blur-md dark:bg-[#090D14]/85 dark:text-amber-300"
                            >
                              <span
                                className="size-1.5 rounded-full bg-signal"
                                aria-hidden="true"
                              />
                              {dict.projects.featuredBadge}
                            </Badge>
                          </div>
                        )}
                      </div>

                      {/* Editorial details */}
                      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-border/60">
                        <div className="space-y-4">
                          <div className="flex min-h-6 items-center justify-between gap-2">
                            <span className="font-mono text-xs text-primary tabular-nums">
                              {isSpotlight
                                ? dict.projects.spotlightLabel
                                : dict.projects.secondaryFeaturedLabel}
                            </span>
                            {project.featured && !project.imageUrl && (
                              <Badge
                                variant="secondary"
                                className="shrink-0 gap-1.5 border border-amber-500/30 bg-amber-500/10 text-xs font-medium text-amber-800 dark:text-amber-300"
                              >
                                <span
                                  className="size-1.5 rounded-full bg-signal"
                                  aria-hidden="true"
                                />
                                {dict.projects.featuredBadge}
                              </Badge>
                            )}
                          </div>

                          <div>
                            <h3 className="text-2xl font-display font-bold tracking-[-0.03em] text-foreground transition-colors duration-200 group-hover:text-primary sm:text-3xl">
                              {project.title}
                            </h3>
                            <p className="mt-3 font-sans text-sm sm:text-base leading-relaxed text-muted-foreground">
                              {summary}
                            </p>
                          </div>

                          {project.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {project.techStack.map((tech) => (
                                <span
                                  key={tech}
                                  className="inline-flex items-center rounded-md border border-border/75 bg-muted/60 px-2.5 py-0.5 font-mono text-xs text-foreground/85"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-auto pt-6">
                          <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-5">
                            <ProjectQuickView
                              project={project}
                              label={dict.projects.explore}
                              locale={locale}
                            />

                            {project.liveUrl && (
                              <Link
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className={cn(
                                  buttonVariants({ variant: 'default', size: 'sm' }),
                                  'gap-1.5 text-xs font-medium'
                                )}
                                aria-label={`${dict.projects.openDemoLabel} ${project.title}`}
                              >
                                <ExternalLink className="size-3.5" aria-hidden="true" />
                                <span>{dict.projects.demo}</span>
                              </Link>
                            )}

                            {project.githubUrl && (
                              <Link
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer noopener"
                                className={cn(
                                  buttonVariants({ variant: 'outline', size: 'sm' }),
                                  'gap-1.5 text-xs hover:border-primary/45 hover:bg-primary/5 hover:text-primary'
                                )}
                                aria-label={`${dict.projects.openCodeLabel} ${project.title}`}
                              >
                                <Github className="size-3.5" aria-hidden="true" />
                                <span>{dict.projects.code}</span>
                              </Link>
                            )}

                            {!project.liveUrl && !project.githubUrl && (
                              <span className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border/75 bg-muted/45 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                                <Lock className="size-3 shrink-0" aria-hidden="true" />
                                <span>{dict.projects.privateProject}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </Reveal>
              )
            }

            const colSpanClass = getSecondarySpanClass(index - 1, projects.length - 1)
            const isNarrow = colSpanClass === 'lg:col-span-5'

            return (
              <Reveal
                key={project.id}
                direction="up"
                delay={Math.min(index * 0.06, 0.24)}
                className={cn('h-full', colSpanClass)}
              >
                <SpotlightCard
                  spotlightColor="rgba(59, 130, 246, 0.11)"
                  className={cn(
                    'group h-full rounded-xl border border-border/80 bg-card/90 backdrop-blur-sm',
                    'transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/45',
                    '[&>div:last-child]:flex [&>div:last-child]:h-full [&>div:last-child]:flex-col'
                  )}
                >
                  <article className="flex h-full flex-col">
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border/60 bg-muted/40">
                      {project.imageUrl ? (
                        <>
                          <Image
                            src={project.imageUrl}
                            alt={`${screenshotAltPrefix} ${project.title}`}
                            fill
                            sizes={
                              isNarrow
                                ? '(max-width: 1024px) 100vw, 42vw'
                                : '(max-width: 1024px) 100vw, 58vw'
                            }
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        </>
                      ) : (
                        <ProjectArchitecturePreview
                          project={project}
                          size={isNarrow ? 'sm' : 'md'}
                          locale={locale}
                        />
                      )}

                      {project.featured && project.imageUrl && (
                        <div className="absolute top-3 right-3 z-10">
                          <Badge
                            variant="secondary"
                            className="gap-1.5 border border-amber-500/30 bg-background/90 text-xs font-medium text-amber-800 shadow-sm backdrop-blur-md dark:bg-[#090D14]/85 dark:text-amber-300"
                          >
                            <span
                              className="size-1.5 rounded-full bg-signal"
                              aria-hidden="true"
                            />
                            {dict.projects.featuredBadge}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-xl font-display font-bold tracking-[-0.03em] text-foreground transition-colors duration-200 group-hover:text-primary">
                            {project.title}
                          </h3>
                          {project.featured && !project.imageUrl && (
                            <Badge
                              variant="secondary"
                              className="shrink-0 mt-0.5 gap-1.5 border border-amber-500/30 bg-amber-500/10 text-[11px] font-medium text-amber-800 dark:text-amber-300"
                            >
                              <span
                                className="size-1.5 rounded-full bg-signal"
                                aria-hidden="true"
                              />
                              {dict.projects.featuredBadge}
                            </Badge>
                          )}
                        </div>
                        <p className="font-sans text-sm leading-relaxed text-muted-foreground line-clamp-3">
                          {summary}
                        </p>
                      </div>

                      <div className="mt-auto space-y-4 pt-5">
                        {project.techStack.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {project.techStack.slice(0, isNarrow ? 4 : 6).map((tech) => (
                              <span
                                key={tech}
                                className="inline-flex items-center rounded-md border border-border/75 bg-muted/60 px-2 py-0.5 font-mono text-xs text-foreground/85"
                              >
                                {tech}
                              </span>
                            ))}
                            {project.techStack.length > (isNarrow ? 4 : 6) && (
                              <span className="inline-flex items-center rounded-md border border-border/60 bg-muted/30 px-2 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                                +{project.techStack.length - (isNarrow ? 4 : 6)}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
                          <ProjectQuickView
                            project={project}
                            label={dict.projects.quickView}
                            locale={locale}
                          />

                          {project.liveUrl && (
                            <Link
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className={cn(
                                buttonVariants({ variant: 'default', size: 'sm' }),
                                'gap-1.5 text-xs font-medium'
                              )}
                              aria-label={`${dict.projects.openDemoLabel} ${project.title}`}
                            >
                              <ExternalLink className="size-3.5" aria-hidden="true" />
                              <span>{dict.projects.demo}</span>
                            </Link>
                          )}

                          {project.githubUrl && (
                            <Link
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className={cn(
                                buttonVariants({ variant: 'outline', size: 'sm' }),
                                'gap-1.5 text-xs hover:border-primary/45 hover:bg-primary/5 hover:text-primary'
                              )}
                              aria-label={`${dict.projects.openCodeLabel} ${project.title}`}
                            >
                              <Github className="size-3.5" aria-hidden="true" />
                              <span>{dict.projects.code}</span>
                            </Link>
                          )}

                          {!project.liveUrl && !project.githubUrl && (
                            <span className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-border/75 bg-muted/45 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                              <Lock className="size-3 shrink-0" aria-hidden="true" />
                              <span>{dict.projects.privateProject}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </SpotlightCard>
              </Reveal>
            )
          })}
        </div>
      ) : (
        <p className="font-sans text-sm text-muted-foreground">{dict.projects.empty}</p>
      )}
    </section>
  )
}
