'use client'

import React from 'react'
import Link from 'next/link'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import type { Locale, ProjectItem, SkillCategoryGroup } from '@/lib/payload/queries'

interface DynamicTechStackBlockProps {
  block?: {
    title?: string
    subtitle?: string
    blockSettings?: {
      spacing?: string
      backgroundVariant?: string
      anchorId?: string
    }
  }
  skillsGroups: SkillCategoryGroup[]
  projects?: ProjectItem[]
  title?: string
  subtitle?: string
  locale?: Locale
}

interface FlatSkill {
  id: string
  name: string
  category: string
  proficiency?: string
  tier: 'Core' | 'Avanzado' | 'Base'
  matchedProjects: ProjectItem[]
}

const ALL_CATEGORY_KEY = '__ALL__'

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/\.js$/i, 'js')
    .replace(/\bcss\b/g, '')
    .replace(/[^a-z0-9+#]+/g, '')
    .trim()
}

function matchSkillToProjects(skillName: string, projects: ProjectItem[]): ProjectItem[] {
  const skillRaw = skillName.toLowerCase().trim()
  const skillNorm = normalizeToken(skillName)

  if (!skillRaw) return []

  return projects.filter((project) => {
    const stack = project.techStack || []
    return stack.some((tech) => {
      const techRaw = tech.toLowerCase().trim()
      const techNorm = normalizeToken(tech)

      if (techRaw === skillRaw || (skillNorm && techNorm === skillNorm)) {
        return true
      }

      if (skillRaw === 'java' && techRaw.includes('javascript')) return false
      if (skillRaw === 'sql' && techRaw.includes('nosql')) return false

      if (skillNorm.length >= 4 && techNorm.includes(skillNorm)) return true
      if (techNorm.length >= 4 && skillNorm.includes(techNorm)) return true

      return false
    })
  })
}

function resolveTier(proficiency?: string): 'Core' | 'Avanzado' | 'Base' {
  const norm = (proficiency || '').toLowerCase().trim()
  if (
    norm.includes('master') ||
    norm.includes('expert') ||
    norm.includes('experto') ||
    norm.includes('advanced') ||
    norm.includes('avanzado') ||
    norm.includes('core') ||
    norm.includes('senior')
  ) {
    return 'Core'
  }
  if (norm.includes('beginner') || norm.includes('basic') || norm.includes('básico')) {
    return 'Base'
  }
  return 'Avanzado'
}

export function DynamicTechStackBlock({
  block,
  skillsGroups,
  projects = [],
  title,
  subtitle,
  locale = 'es',
}: DynamicTechStackBlockProps) {
  const dict = getDictionary(locale)
  const displayTitle = title || block?.title || dict.stack.defaultTitle
  const displaySubtitle = subtitle || block?.subtitle || dict.stack.defaultSubtitle
  const anchorId = block?.blockSettings?.anchorId || 'stack'

  const shouldReduceMotion = useReducedMotion()

  const categories = React.useMemo(
    () => [ALL_CATEGORY_KEY, ...skillsGroups.map((group) => group.category)],
    [skillsGroups]
  )

  const allSkills = React.useMemo<FlatSkill[]>(() => {
    const list: FlatSkill[] = []
    for (const group of skillsGroups) {
      for (const skill of group.skills) {
        list.push({
          id: `${group.category}::${skill.name}`,
          name: skill.name,
          category: group.category,
          proficiency: skill.proficiency,
          tier: resolveTier(skill.proficiency),
          matchedProjects: matchSkillToProjects(skill.name, projects),
        })
      }
    }
    return list
  }, [skillsGroups, projects])

  const [isExpanded, setIsExpanded] = React.useState(false)
  const [isPaused, setIsPaused] = React.useState(false)
  const [isMarqueeHovered, setIsMarqueeHovered] = React.useState(false)
  const [isMarqueeFocused, setIsMarqueeFocused] = React.useState(false)
  const [activeCategory, setActiveCategory] = React.useState<string>(ALL_CATEGORY_KEY)

  const visibleSkills = React.useMemo(() => {
    if (!isExpanded || activeCategory === ALL_CATEGORY_KEY) return allSkills
    return allSkills.filter((skill) => skill.category === activeCategory)
  }, [allSkills, activeCategory, isExpanded])

  const defaultSelectedId = React.useMemo(() => {
    const withMatch = visibleSkills.find((s) => s.matchedProjects.length > 0)
    return withMatch?.id || visibleSkills[0]?.id || ''
  }, [visibleSkills])

  const [selectedSkillId, setSelectedSkillId] = React.useState<string>('')

  const activeSkill = React.useMemo(() => {
    return (
      visibleSkills.find((s) => s.id === selectedSkillId) ||
      visibleSkills.find((s) => s.id === defaultSelectedId) ||
      null
    )
  }, [visibleSkills, selectedSkillId, defaultSelectedId])

  const lanes = React.useMemo(() => {
    if (allSkills.length === 0) return []
    if (allSkills.length <= 6) {
      return [{ id: 'lane-a', direction: 'left' as const, items: allSkills }]
    }
    const mid = Math.ceil(allSkills.length / 2)
    return [
      { id: 'lane-a', direction: 'left' as const, items: allSkills.slice(0, mid) },
      { id: 'lane-b', direction: 'right' as const, items: allSkills.slice(mid) },
    ]
  }, [allSkills])

  const effectivelyPaused = isPaused || isMarqueeHovered || isMarqueeFocused

  const getCategoryLabel = (categoryKey: string) => {
    if (categoryKey === ALL_CATEGORY_KEY) return dict.stack.all
    return dict.stack.categories[categoryKey] || categoryKey
  }

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex = currentIndex
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % categories.length
    else if (e.key === 'ArrowLeft')
      nextIndex = (currentIndex - 1 + categories.length) % categories.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = categories.length - 1
    else return

    e.preventDefault()
    const nextCategory = categories[nextIndex]
    setActiveCategory(nextCategory)
    const tabEl = document.getElementById(`stack-tab-${nextIndex}`)
    tabEl?.focus()
  }

  const renderMarqueePill = (skill: FlatSkill, isDuplicate: boolean) => {
    const isActive = activeSkill?.id === skill.id
    const hasMatches = skill.matchedProjects.length > 0

    return (
      <button
        key={`${isDuplicate ? 'dup' : 'src'}-${skill.id}`}
        type="button"
        tabIndex={isDuplicate ? -1 : 0}
        aria-pressed={isDuplicate ? undefined : isActive}
        onMouseEnter={() => setSelectedSkillId(skill.id)}
        onFocus={isDuplicate ? undefined : () => setSelectedSkillId(skill.id)}
        onClick={() => setSelectedSkillId(skill.id)}
        className={cn(
          'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive
            ? 'border-primary/60 bg-primary/10 text-foreground'
            : 'border-border/80 bg-card/90 text-foreground/90 hover:border-primary/45 hover:bg-card'
        )}
      >
        <span
          className={cn(
            'size-1.5 shrink-0 rounded-full',
            skill.tier === 'Core'
              ? 'bg-signal'
              : skill.tier === 'Avanzado'
                ? 'bg-primary'
                : 'bg-muted-foreground/50'
          )}
          aria-hidden="true"
        />
        <span className="font-sans">{skill.name}</span>
        {hasMatches && (
          <span className="rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0 font-mono text-[10px] font-medium text-primary tabular-nums">
            {skill.matchedProjects.length}
          </span>
        )}
      </button>
    )
  }

  return (
    <section
      id={anchorId}
      data-block="04 :: STACK_MATRIX"
      className="w-full border-t border-border/60 bg-[hsl(var(--surface-band))] py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-5xl mx-auto px-4">
      <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-display font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
            {displayTitle}
          </h2>
          <p className="mt-3 font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
            {displaySubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isExpanded && (
            <span className="mr-1 font-mono text-xs text-muted-foreground tabular-nums">
              {dict.stack.techCount(visibleSkills.length)}
            </span>
          )}

          {!isExpanded && !shouldReduceMotion && allSkills.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={isPaused}
              onClick={() => setIsPaused((prev) => !prev)}
              className="gap-1.5 text-xs font-mono hover:border-primary/45 hover:text-primary"
            >
              {isPaused ? (
                <Play className="size-3.5" aria-hidden="true" />
              ) : (
                <Pause className="size-3.5" aria-hidden="true" />
              )}
              <span>{isPaused ? dict.stack.resumeMarquee : dict.stack.pauseMarquee}</span>
            </Button>
          )}

          {allSkills.length > 0 && (
            <Button
              type="button"
              variant={isExpanded ? 'secondary' : 'outline'}
              size="sm"
              aria-expanded={isExpanded}
              aria-controls="stack-expanded-panel"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="gap-1.5 text-xs font-mono hover:border-primary/45 hover:text-primary"
            >
              <span>
                {isExpanded ? dict.stack.collapse : dict.stack.viewAll(allSkills.length)}
              </span>
              {isExpanded ? (
                <ChevronUp className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Default compact kinetic marquee view OR expanded collapsible pill grid */}
      {!isExpanded ? (
        <div
          className="relative space-y-2.5 py-1"
          onMouseEnter={() => setIsMarqueeHovered(true)}
          onMouseLeave={() => setIsMarqueeHovered(false)}
          onFocus={() => setIsMarqueeFocused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsMarqueeFocused(false)
            }
          }}
        >
          {shouldReduceMotion ? (
            <div className="space-y-2.5">
              {lanes.map((lane) => (
                <div
                  key={lane.id}
                  className="flex items-center gap-2.5 overflow-x-auto pb-1.5"
                >
                  {lane.items.map((skill) => renderMarqueePill(skill, false))}
                </div>
              ))}
            </div>
          ) : (
            <div className="relative overflow-hidden space-y-2.5 py-0.5">
              {/* Soft edge fade masks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-[hsl(var(--surface-band))] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-[hsl(var(--surface-band))] to-transparent"
              />

              {lanes.map((lane) => (
                <div key={lane.id} className="overflow-hidden">
                  <div
                    data-paused={effectivelyPaused ? 'true' : 'false'}
                    style={{
                      animationPlayState: effectivelyPaused ? 'paused' : 'running',
                    }}
                    className={cn(
                      'flex w-max',
                      lane.direction === 'left'
                        ? 'animate-marquee-left'
                        : 'animate-marquee-right'
                    )}
                  >
                    <div className="flex shrink-0 items-center gap-2.5 pr-2.5">
                      {lane.items.map((skill) => renderMarqueePill(skill, false))}
                    </div>
                    <div
                      className="flex shrink-0 items-center gap-2.5 pr-2.5"
                      aria-hidden="true"
                    >
                      {lane.items.map((skill) => renderMarqueePill(skill, true))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <m.div
          id="stack-expanded-panel"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="space-y-4"
        >
          {/* Category filter tabs */}
          <div
            role="tablist"
            aria-label={dict.stack.filterAriaLabel}
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border/75 bg-muted/40 p-1.5"
          >
            {categories.map((category, index) => {
              const isSelected = activeCategory === category
              const count =
                category === ALL_CATEGORY_KEY
                  ? allSkills.length
                  : allSkills.filter((s) => s.category === category).length

              return (
                <button
                  key={category}
                  id={`stack-tab-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="stack-matrix-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveCategory(category)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={cn(
                    'relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isSelected
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {isSelected && (
                    <m.span
                      layoutId="stack-filter-pill"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 30 }
                      }
                      className="absolute inset-0 rounded-lg border border-border/80 bg-background shadow-sm dark:bg-card"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{getCategoryLabel(category)}</span>
                  <span
                    className={cn(
                      'relative z-10 font-mono text-[11px] tabular-nums',
                      isSelected ? 'text-primary' : 'text-muted-foreground/80'
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Dense flex-wrap pills (zero orphan grid rows) */}
          <div
            id="stack-matrix-panel"
            role="tabpanel"
            aria-label={getCategoryLabel(activeCategory)}
            className="flex flex-wrap gap-2 rounded-xl border border-border/80 bg-card/65 p-4 sm:p-5"
          >
            {visibleSkills.map((skill) => {
              const isActive = activeSkill?.id === skill.id
              const hasMatches = skill.matchedProjects.length > 0

              return (
                <button
                  key={skill.id}
                  type="button"
                  onMouseEnter={() => setSelectedSkillId(skill.id)}
                  onFocus={() => setSelectedSkillId(skill.id)}
                  onClick={() => setSelectedSkillId(skill.id)}
                  aria-pressed={isActive}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-xs sm:text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'border-primary/60 bg-primary/10 text-foreground'
                      : 'border-border/80 bg-background/85 text-foreground/90 hover:border-primary/45 hover:bg-card'
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 shrink-0 rounded-full',
                      skill.tier === 'Core'
                        ? 'bg-signal'
                        : skill.tier === 'Avanzado'
                          ? 'bg-primary'
                          : 'bg-muted-foreground/50'
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-sans">{skill.name}</span>
                  {hasMatches && (
                    <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0 font-mono text-[10px] font-medium text-primary tabular-nums">
                      {skill.matchedProjects.length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </m.div>
      )}

      {/* Live Connection Panel */}
      <div
        aria-live="polite"
        className="mt-5 min-h-[104px] rounded-xl border border-border/80 bg-card/90 p-5 sm:p-6 backdrop-blur-sm transition-colors duration-200 hover:border-primary/35"
      >
        <AnimatePresence mode="wait" initial={false}>
        {activeSkill ? (
          <m.div
            key={activeSkill.id}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Layers className="size-4 text-primary" aria-hidden="true" />
                <span className="font-display text-base font-bold tracking-[-0.02em] text-foreground">
                  {activeSkill.name}
                </span>
                <span className="rounded-md border border-border/75 bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {getCategoryLabel(activeSkill.category)}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium',
                    activeSkill.tier === 'Core'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                      : 'border-primary/30 bg-primary/10 text-primary'
                  )}
                >
                  <Sparkles className="size-3" aria-hidden="true" />
                  {dict.stack.levelLabel} {dict.stack.tiers[activeSkill.tier]}
                </span>
              </div>

              {activeSkill.matchedProjects.length > 0 ? (
                <p className="font-sans text-sm text-muted-foreground">
                  {locale === 'en' ? 'Used in' : 'Utilizada en'}{' '}
                  <span className="font-medium text-foreground tabular-nums">
                    {activeSkill.matchedProjects.length}
                  </span>{' '}
                  {dict.stack.usedInProjects(activeSkill.matchedProjects.length)}
                </p>
              ) : (
                <p className="font-sans text-sm text-muted-foreground">
                  {dict.stack.noDirectProjectMatch}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeSkill.matchedProjects.length > 0 ? (
                activeSkill.matchedProjects.map((project) => (
                  <Link
                    key={project.id}
                    href="#proyectos"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 font-mono text-xs font-medium text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>{project.title}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ))
              ) : (
                <Link
                  href="#experiencia"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/50 px-3 py-1.5 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{dict.stack.seeExperience}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </m.div>
        ) : (
          <p className="font-sans text-sm text-muted-foreground">{dict.stack.selectPrompt}</p>
        )}
        </AnimatePresence>
      </div>
      </div>
    </section>
  )
}
