import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Calendar, Clock, Layers } from 'lucide-react'
import { RichText } from '@/components/blog/RichText'
import BasicLayout from '@/components/layouts/BasicLayout'
import { Badge } from '@/components/ui/badge'
import { getDictionary } from '@/lib/i18n/dictionary'
import { getServerLocale } from '@/lib/i18n/locale'
import { getPostBySlug } from '@/lib/payload/queries'

interface BlogPostPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const post = await getPostBySlug(slug, locale)

  if (!post) {
    return {
      title: dict.blog.notFoundTitle,
    }
  }

  const metaTitle = post.seo?.metaTitle || `${post.title} | Justin Castro Perez`
  const metaDescription = post.seo?.metaDescription || post.excerpt
  const ogImage = post.seo?.ogImageUrl || post.coverImageUrl
  const canonicalUrl = post.seo?.canonicalUrl || `/blog/${post.slug}`

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      type: 'article',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      publishedTime: post.publishedAt,
      authors: ['Justin Castro Perez'],
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const post = await getPostBySlug(slug, locale)

  if (!post) {
    notFound()
  }

  const dateLocale = locale === 'en' ? 'en-US' : 'es-ES'
  const categoryLabel = post.category
    ? dict.blog.categories[post.category] || post.category
    : null
  const coverAlt =
    locale === 'en'
      ? `Cover image for ${post.title}`
      : `Imagen de portada de ${post.title}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    datePublished: post.publishedAt,
    inLanguage: locale === 'en' ? 'en' : 'es',
    author: {
      '@type': 'Person',
      name: 'Justin Castro Perez',
      url: 'https://joshtin.tech',
    },
    image: post.seo?.ogImageUrl || post.coverImageUrl || undefined,
  }

  return (
    <BasicLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-3xl mx-auto px-4 py-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-mono mb-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{dict.blog.backBlog}</span>
        </Link>

        <header className="mb-10 space-y-4">
          {(categoryLabel || post.series) && (
            <div className="flex flex-wrap items-center gap-2">
              {categoryLabel && (
                <Badge
                  variant="secondary"
                  className="border border-primary/25 bg-primary/10 font-mono text-[11px] font-medium text-primary"
                >
                  {categoryLabel}
                </Badge>
              )}
              {post.series && (
                <Badge
                  variant="outline"
                  className="gap-1.5 font-mono text-[11px] text-muted-foreground"
                >
                  <Layers className="size-3" aria-hidden="true" />
                  <span>{post.series}</span>
                </Badge>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground font-mono">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="size-3.5" aria-hidden="true" />
              {post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString(dateLocale, {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : dict.blog.recent}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="size-3.5" aria-hidden="true" />
              {post.readTime} {dict.blog.minRead}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-tight">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed pt-2">
            {post.excerpt}
          </p>

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs font-mono py-0.5 px-2.5">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </header>

        {post.coverImageUrl && (
          <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-12 ring-1 ring-border/80">
            <Image
              src={post.coverImageUrl}
              alt={coverAlt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="border-t border-border/80 pt-10">
          <RichText content={post.content} />
        </div>

        {post.relatedProjects && post.relatedProjects.length > 0 && (
          <aside className="mt-14 border-t border-border/80 pt-8">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {dict.blog.relatedProjects}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {post.relatedProjects.map((project) => (
                <Link
                  key={project.id}
                  href="/#proyectos"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-card/85 px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{project.title}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </aside>
        )}
      </article>
    </BasicLayout>
  )
}
