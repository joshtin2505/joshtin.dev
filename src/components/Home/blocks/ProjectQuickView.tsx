'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, Lock, Maximize2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Github } from '@/components/icon'
import { getDictionary } from '@/lib/i18n/dictionary'
import { cn } from '@/lib/utils'
import type { Locale, ProjectItem } from '@/lib/payload/queries'
import { ProjectArchitecturePreview } from './ProjectArchitecturePreview'

interface ProjectQuickViewProps {
  project: ProjectItem
  triggerClassName?: string
  label?: string
  locale?: Locale
}

function cleanSummary(text: string): string {
  return text.replace(/\?\?+$/, '').trim()
}

export function ProjectQuickView({
  project,
  triggerClassName,
  label,
  locale = 'es',
}: ProjectQuickViewProps) {
  const dict = getDictionary(locale)
  const triggerLabel = label || dict.projects.explore
  const summary = cleanSummary(project.summary || '')
  const previewAlt =
    locale === 'en'
      ? `Preview of project ${project.title}`
      : `Vista previa del proyecto ${project.title}`
  const stackFallback =
    locale === 'en' ? 'Modern web architecture.' : 'Arquitectura web moderna.'

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'gap-1.5 text-xs font-medium hover:border-primary/45 hover:bg-primary/5 hover:text-primary focus-visible:ring-ring',
            triggerClassName
          )}
          aria-label={`${dict.projects.viewDetailsLabel} ${project.title}`}
        >
          <Maximize2 className="size-3.5" aria-hidden="true" />
          <span>{triggerLabel}</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl gap-0 overflow-x-hidden overflow-y-auto border-border bg-white p-0 text-foreground shadow-2xl dark:bg-[#0B111A] sm:rounded-xl">
        {/* Header clear of close button */}
        <DialogHeader className="space-y-2 border-b border-border/60 px-6 py-5 pr-12 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="font-display text-xl font-bold tracking-[-0.03em] text-foreground sm:text-2xl">
              {project.title}
            </DialogTitle>
            {project.featured && (
              <Badge
                variant="secondary"
                className="gap-1.5 border border-amber-500/30 bg-amber-500/10 text-xs font-medium text-amber-800 dark:text-amber-300"
              >
                <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
                {dict.projects.featuredBadge}
              </Badge>
            )}
          </div>
          <DialogDescription className="font-sans text-sm leading-relaxed text-muted-foreground">
            {summary}
          </DialogDescription>
        </DialogHeader>

        {/* Preview area */}
        <div
          className={cn(
            'relative aspect-[16/9] w-full overflow-hidden border-b border-border/60',
            project.imageUrl?.includes('evengain') ? 'bg-[#0C0D11]' : 'bg-muted/50'
          )}
        >
          {project.imageUrl ? (
            <Image
              src={project.imageUrl}
              alt={previewAlt}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className={
                project.imageUrl.includes('evengain')
                  ? 'object-contain object-center p-3'
                  : 'object-cover object-top'
              }
            />
          ) : (
            <ProjectArchitecturePreview project={project} size="lg" locale={locale} />
          )}
        </div>

        {/* Full stack chips */}
        <div className="px-6 py-5">
          <div className="mb-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {dict.projects.stackLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {project.techStack.length > 0 ? (
              project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center rounded-md border border-border/80 bg-muted/60 px-2.5 py-1 font-mono text-xs text-foreground"
                >
                  {tech}
                </span>
              ))
            ) : (
              <span className="font-sans text-xs text-muted-foreground">{stackFallback}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <DialogFooter className="flex-row flex-wrap items-center justify-end gap-2 border-t border-border/60 bg-muted/20 px-6 py-4 sm:space-x-0">
          {project.liveUrl || project.githubUrl ? (
            <>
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
                  <span>{dict.projects.sourceCode}</span>
                </Link>
              )}
              {project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'sm' }),
                    'gap-1.5 text-xs'
                  )}
                  aria-label={`${dict.projects.openDemoLabel} ${project.title}`}
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span>{dict.projects.demoLive}</span>
                </Link>
              )}
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/80 px-2.5 py-1 font-mono text-xs text-muted-foreground">
              <Lock className="size-3 shrink-0" aria-hidden="true" />
              <span>{dict.projects.privateProject}</span>
            </span>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
