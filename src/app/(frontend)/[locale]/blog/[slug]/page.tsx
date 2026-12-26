import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Calendar, Clock, Layers } from 'lucide-react'
import { RichText } from '@/components/blog/RichText'
import BasicLayout from '@/components/layouts/BasicLayout'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { Badge } from '@/components/ui/badge'
import { getDictionary } from '@/lib/i18n/dictionary'
import { buildLocaleAlternates, isValidLocale, localizePath, SITE_URL } from '@/lib/i18n/locale'
import { getPostBySlug } from '@/lib/payload/queries'

export const revalidate = 300

interface BlogPostPageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isValidLocale(locale)) return {}

  const dict = getDictionary(locale)
  const post = await getPostBySlug(slug, locale)

  if (!post) {
    return {
      title: dict.blog.notFoundTitle,
    }
  }

  const metaTitle = post.seo?.metaTitle || post.title
  const metaDescription = post.seo?.metaDescription || post.excerpt
  const explicitOgImage = post.seo?.ogImageUrl || post.coverImageUrl
  const alternates = post.seo?.canonicalUrl
    ? {
        canonical: post.seo.canonicalUrl,
        languages: buildLocaleAlternates(`/blog/${post.slug}`, locale).languages,
      }
    : buildLocaleAlternates(`/blog/${post.slug}`, locale)
  const canonicalUrl =
    post.seo?.canonicalUrl ||
    (locale === 'en' ? `${SITE_URL}/en/blog/${post.slug}` : `${SITE_URL}/blog/${post.slug}`)

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: post.tags.length > 0 ? post.tags : undefined,
    alternates,
    openGraph: {
      title: `${metaTitle} | Justin Castro Perez`,
      description: metaDescription,
      url: canonicalUrl,
      siteName: 'Joshtin.tech',
      type: 'article',
      locale: locale === 'en' ? 'en_US' : 'es_CO',
      alternateLocale: locale === 'en' ? ['es_CO'] : ['en_US'],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      authors: ['Justin Castro Perez'],
      tags: post.tags.length > 0 ? post.tags : undefined,
      ...(explicitOgImage
        ? { images: [{ url: explicitOgImage, width: 1200, height: 630, alt: metaTitle }] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${metaTitle} | Justin Castro Perez`,
      description: metaDescription,
      creator: '@joshtin2505',
      site: '@joshtin2505',
      ...(explicitOgImage ? { images: [explicitOgImage] } : {}),
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params
  if (!isValidLocale(locale)) {
    notFound()
  }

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

  const homeHref = localizePath('/', locale)
  const blogHref = localizePath('/blog', locale)
  const projectsHref = localizePath('/#proyectos', locale)
  const pageUrl =
    locale === 'en' ? `${SITE_URL}/en/blog/${post.slug}` : `${SITE_URL}/blog/${post.slug}`
  const rawOgImage =
    post.seo?.ogImageUrl ||
    post.coverImageUrl ||
    `${SITE_URL}/${locale}/blog/${post.slug}/opengraph-image`
  const absoluteImageUrl = rawOgImage.startsWith('http') ? rawOgImage : `${SITE_URL}${rawOgImage}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${pageUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    headline: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    inLanguage: locale === 'en' ? 'en' : 'es',
    keywords: post.tags.length > 0 ? post.tags.join(', ') : undefined,
    articleSection: categoryLabel || undefined,
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Justin Castro Perez',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Justin Castro Perez',
      url: SITE_URL,
    },
    image: [absoluteImageUrl],
  }

  return (
    <BasicLayout locale={locale}>
      <BreadcrumbJsonLd
        items={[
          { name: locale === 'en' ? 'Home' : 'Inicio', path: homeHref },
          { name: dict.nav.blog, path: blogHref },
          { name: post.title, path: pageUrl },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-3xl mx-auto px-4 py-16">
        <Link
          href={blogHref}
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
                  href={projectsHref}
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
