import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Reveal, SpotlightCard } from '@/components/ui/motion'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils'
import type { BlogPostItem, Locale } from '@/lib/payload/queries'

interface DynamicBlogFeedBlockProps {
  block: {
    title?: string
    subtitle?: string
    limit?: number
    blockSettings?: {
      anchorId?: string
    }
  }
  posts: BlogPostItem[]
  locale?: Locale
}

export function DynamicBlogFeedBlock({
  block,
  posts,
  locale = 'es',
}: DynamicBlogFeedBlockProps) {
  const dict = getDictionary(locale)
  const displayTitle = block.title || dict.blog.defaultTitle
  const displaySubtitle = block.subtitle || dict.blog.defaultSubtitle
  const anchorId = block.blockSettings?.anchorId || 'blog'
  const dateLocale = locale === 'en' ? 'en-US' : 'es-ES'

  return (
    <section
      id={anchorId}
      data-block="05 :: BLOG_FEED"
      className="max-w-5xl mx-auto px-4 py-16 scroll-mt-20 border-t border-border/50"
    >
      <Reveal direction="up">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-display font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
              {displayTitle}
            </h2>
            <p className="mt-3 font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
              {displaySubtitle}
            </p>
          </div>

          <Link
            href={localizePath('/blog', locale)}
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'sm' }),
              'group/all shrink-0 self-start sm:self-auto gap-1.5 text-xs font-mono hover:text-primary'
            )}
          >
            <span>{dict.blog.viewAll}</span>
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/all:translate-x-1 motion-reduce:transform-none" aria-hidden="true" />
          </Link>
        </div>
      </Reveal>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post, index) => {
            const categoryLabel = post.category
              ? dict.blog.categories[post.category] || post.category
              : null

            return (
              <Reveal
                key={post.id}
                direction="up"
                delay={Math.min(index * 0.06, 0.24)}
                className="h-full"
              >
                <SpotlightCard
                  spotlightColor="rgba(59, 130, 246, 0.11)"
                  className={cn(
                    'group h-full overflow-hidden rounded-xl border border-border/80 bg-card/90 backdrop-blur-sm',
                    'transition-colors duration-300 ease-out hover:border-primary/45',
                    '[&>div:last-child]:flex [&>div:last-child]:h-full [&>div:last-child]:flex-col'
                  )}
                >
                  <article className="flex h-full flex-col transition-transform duration-300 ease-out group-hover:-translate-y-0.5 motion-reduce:transform-none">
                    {post.coverImageUrl && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border/60 bg-muted/40">
                        <Image
                          src={post.coverImageUrl}
                          alt={
                            locale === 'en'
                              ? `Cover image for ${post.title}`
                              : `Imagen de portada de ${post.title}`
                          }
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-mono">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="size-3" aria-hidden="true" />
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : dict.blog.recent}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="size-3" aria-hidden="true" />
                        {post.readTime} {dict.blog.minRead}
                      </span>
                    </div>

                    {categoryLabel && (
                      <div className="mb-2.5">
                        <Badge
                          variant="secondary"
                          className="border border-amber-500/30 bg-amber-500/10 font-mono text-[11px] font-medium text-amber-800 dark:text-amber-300"
                        >
                          {categoryLabel}
                        </Badge>
                      </div>
                    )}

                    <h3 className="font-display text-lg font-bold text-foreground tracking-[-0.025em] line-clamp-2">
                      <Link
                        href={localizePath(`/blog/${post.slug}`, locale)}
                        className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <p className="mt-2.5 font-sans text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>

                    <div className="mt-auto space-y-4 pt-5">
                      {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.slice(0, 3).map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-[11px] py-0 px-2 font-mono"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="border-t border-border/60 pt-4">
                        <Link
                          href={localizePath(`/blog/${post.slug}`, locale)}
                          className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                        >
                          <span>{dict.blog.readArticle}</span>
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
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
        <Reveal direction="up" delay={0.08}>
          <div className="group/empty flex items-start gap-4 rounded-xl border border-border/80 bg-card/80 px-6 py-5 backdrop-blur-sm transition-colors duration-300 hover:border-primary/40 hover:bg-card">
            <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary transition-transform duration-300 group-hover/empty:-rotate-3 group-hover/empty:scale-105 motion-reduce:transform-none">
              <BookOpen className="size-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold tracking-[-0.02em] text-foreground">
                {dict.blog.comingSoonTitle}
              </h3>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                {dict.blog.comingSoonBody}
              </p>
            </div>
          </div>
        </Reveal>
      )}
    </section>
  )
}
