import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock } from 'lucide-react'
import BasicLayout from '@/components/layouts/BasicLayout'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { getDictionary } from '@/lib/i18n/dictionary'
import { buildLocaleAlternates, isValidLocale, localizePath, SITE_URL } from '@/lib/i18n/locale'
import { getLatestPosts } from '@/lib/payload/queries'

export const revalidate = 300

interface BlogIndexPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: BlogIndexPageProps): Promise<Metadata> {
  const { locale } = await params
  if (!isValidLocale(locale)) return {}

  const dict = getDictionary(locale)
  const alternates = buildLocaleAlternates('/blog', locale)
  const canonicalUrl = locale === 'en' ? `${SITE_URL}/en/blog` : `${SITE_URL}/blog`

  return {
    title: dict.blog.pageTitle,
    description: dict.blog.pageSubtitle,
    alternates,
    openGraph: {
      title: `${dict.blog.pageTitle} | Justin Castro Perez`,
      description: dict.blog.pageSubtitle,
      url: canonicalUrl,
      siteName: 'Joshtin.tech',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      alternateLocale: locale === 'en' ? ['es_CO'] : ['en_US'],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${dict.blog.pageTitle} | Justin Castro Perez`,
      description: dict.blog.pageSubtitle,
      creator: '@joshtin2505',
      site: '@joshtin2505',
    },
  }
}

export default async function BlogIndexPage({ params }: BlogIndexPageProps) {
  const { locale } = await params
  if (!isValidLocale(locale)) {
    notFound()
  }

  const dict = getDictionary(locale)
  const posts = await getLatestPosts(locale, 20)
  const dateLocale = locale === 'en' ? 'en-US' : 'es-ES'
  const eyebrowLabel = locale === 'en' ? 'Publications' : 'Publicaciones'
  const homeHref = localizePath('/', locale)
  const blogHref = localizePath('/blog', locale)

  return (
    <BasicLayout locale={locale}>
      <BreadcrumbJsonLd
        items={[
          { name: locale === 'en' ? 'Home' : 'Inicio', path: homeHref },
          { name: dict.nav.blog, path: blogHref },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 py-16">
        <Link
          href={homeHref}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-mono mb-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{dict.blog.backHome}</span>
        </Link>

        <div className="flex items-center gap-2 mb-2 text-primary font-mono text-xs uppercase tracking-wider">
          <BookOpen className="size-4" aria-hidden="true" />
          <span>{eyebrowLabel}</span>
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl mb-4">
          {dict.blog.pageTitle}
        </h1>
        <p className="text-muted-foreground text-base max-w-2xl mb-12 leading-relaxed">
          {dict.blog.pageSubtitle}
        </p>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => {
              const categoryLabel = post.category
                ? dict.blog.categories[post.category] || post.category
                : null
              const postHref = localizePath(`/blog/${post.slug}`, locale)

              return (
                <Card
                  key={post.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card/85 backdrop-blur-sm transition-all hover:border-primary/45 hover:shadow-lg"
                >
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
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    </div>
                  )}

                  <CardContent className="flex-1 p-6 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground font-mono">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="size-3.5" aria-hidden="true" />
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : dict.blog.recent}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {post.readTime} {dict.blog.minRead}
                      </span>
                    </div>

                    {categoryLabel && (
                      <div>
                        <Badge
                          variant="secondary"
                          className="border border-primary/25 bg-primary/10 font-mono text-[11px] font-medium text-primary"
                        >
                          {categoryLabel}
                        </Badge>
                      </div>
                    )}

                    <h2 className="font-display text-xl font-semibold text-foreground tracking-tight line-clamp-2">
                      <Link
                        href={postHref}
                        className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {post.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-xs font-mono py-0 px-2"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="p-6 pt-0 border-t border-border/40 mt-4">
                    <Link
                      href={postHref}
                      className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1.5 pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                    >
                      <span>{dict.blog.readFullArticle}</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="p-8 sm:p-12 rounded-xl border border-border/80 bg-surface-band my-8">
            <div className="max-w-xl mx-auto text-center space-y-4">
              <div className="inline-flex size-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                <BookOpen className="size-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl text-foreground font-bold tracking-tight">
                {dict.blog.comingSoonTitle}
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {dict.blog.comingSoonBody}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {dict.blog.upcomingTopics.map((topic) => (
                  <span
                    key={topic}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-3 py-1 font-mono text-xs text-foreground/85 dark:bg-card/80"
                  >
                    <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </BasicLayout>
  )
}
