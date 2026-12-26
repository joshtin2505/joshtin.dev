import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/i18n/routing'
import { getLatestPosts } from '@/lib/payload/queries'

export const revalidate = 3600

function buildLanguages(esUrl: string, enUrl: string, hasEs: boolean, hasEn: boolean) {
  const languages: Record<string, string> = {}
  if (hasEs) languages.es = esUrl
  if (hasEn) languages.en = enUrl
  languages['x-default'] = esUrl
  return languages
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [esPosts, enPosts] = await Promise.all([
    getLatestPosts('es', 100),
    getLatestPosts('en', 100),
  ])

  const esMap = new Map(esPosts.map((p) => [p.slug, p]))
  const enMap = new Map(enPosts.map((p) => [p.slug, p]))
  const allSlugs = Array.from(new Set([...esMap.keys(), ...enMap.keys()]))

  // Use the latest real published/updated timestamp for top-level index pages when available
  const latestPostDate = [...esPosts, ...enPosts]
    .map((p) => p.updatedAt || p.publishedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .pop()
  const siteLastMod = latestPostDate ? new Date(latestPostDate) : undefined

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates: {
        languages: buildLanguages(SITE_URL, `${SITE_URL}/en`, true, true),
      },
    },
    {
      url: `${SITE_URL}/en`,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates: {
        languages: buildLanguages(SITE_URL, `${SITE_URL}/en`, true, true),
      },
    },
    {
      url: `${SITE_URL}/curriculum`,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: buildLanguages(`${SITE_URL}/curriculum`, `${SITE_URL}/en/curriculum`, true, true),
      },
    },
    {
      url: `${SITE_URL}/en/curriculum`,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: buildLanguages(`${SITE_URL}/curriculum`, `${SITE_URL}/en/curriculum`, true, true),
      },
    },
    {
      url: `${SITE_URL}/blog`,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: buildLanguages(`${SITE_URL}/blog`, `${SITE_URL}/en/blog`, true, true),
      },
    },
    {
      url: `${SITE_URL}/en/blog`,
      ...(siteLastMod ? { lastModified: siteLastMod } : {}),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: buildLanguages(`${SITE_URL}/blog`, `${SITE_URL}/en/blog`, true, true),
      },
    },
  ]

  const blogRoutes: MetadataRoute.Sitemap = []
  for (const slug of allSlugs) {
    const esPost = esMap.get(slug)
    const enPost = enMap.get(slug)
    const hasEs = Boolean(esPost && esPost.title)
    const hasEn = Boolean(enPost && enPost.title)
    const esUrl = `${SITE_URL}/blog/${slug}`
    const enUrl = `${SITE_URL}/en/blog/${slug}`
    const languages = buildLanguages(esUrl, enUrl, hasEs, hasEn)

    if (hasEs && esPost) {
      const mod = esPost.updatedAt || esPost.publishedAt
      blogRoutes.push({
        url: esUrl,
        ...(mod ? { lastModified: new Date(mod) } : {}),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: { languages },
      })
    }

    if (hasEn && enPost) {
      const mod = enPost.updatedAt || enPost.publishedAt
      blogRoutes.push({
        url: enUrl,
        ...(mod ? { lastModified: new Date(mod) } : {}),
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: { languages },
      })
    }
  }

  return [...staticRoutes, ...blogRoutes]
}
