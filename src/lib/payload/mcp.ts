import { mcpPlugin } from '@payloadcms/plugin-mcp'
import type { PayloadRequest } from 'payload'
import { z } from 'zod'
import { markdownOrTextToLexical } from './lexical-helpers'
import { revalidatePortfolioRoutes } from './revalidate'

const isAuthenticatedAdminUser = ({ req }: { req: PayloadRequest }) =>
  Boolean(req.user && req.user.collection === 'users')

const ownApiKeyOnly = ({ req }: { req: PayloadRequest }) => {
  if (!req.user || req.user.collection !== 'users') return false
  return {
    user: {
      equals: req.user.id,
    },
  }
}

const CMS_GUIDE_MARKDOWN = `# joshtin.tech Payload CMS — Guía MCP

## Colecciones disponibles
- \`projects\`: Proyectos del portafolio (\`title\`, \`slug\`, \`summary\`, \`description\` Lexical, \`techStack\` relación a \`skills\`, \`liveUrl\`, \`githubUrl\`, \`featured\`, \`order\`, \`_status\`).
- \`pages\`: Páginas compuestas por bloques (\`slug: "home"\` es la página principal). Tipos de bloque: \`hero\`, \`about\`, \`projects\`, \`experience\`, \`techStack\`, \`blogFeed\`, \`contact\`.
- \`experiences\`: Experiencia laboral (\`company\` loc, \`role\` loc, \`startDate\`, \`endDate\`, \`isCurrent\`, \`summary\` loc, \`achievements\` loc, \`techStack\` relación, \`companyUrl\`, \`order\`).
- \`education\`: Formación académica y certificaciones (\`institution\` loc, \`area\` loc, \`studyType\` loc, \`startDate\`, \`endDate\`, \`isCurrent\`, \`summary\` loc, \`url\`, \`order\`).
- \`skills\`: Tecnologías (\`name\`, \`category\`: \`frontend | backend | cloud-devops | tools | mobile\`, \`proficiency\`: \`core | advanced | familiar\`, \`featured\`, \`order\`).
- \`posts\`: Artículos completos del blog técnico (\`title\` loc, \`slug\`, \`excerpt\` loc, \`content\` Lexical loc, \`coverImage\`, \`category\`, \`series\` loc, \`tags\` loc, \`relatedProjects\`, \`featured\`, \`readTime\` auto-calculado, \`publishedAt\`, \`author\`, \`canonicalUrl\`, \`metaTitle\` loc, \`metaDescription\` loc, \`ogImage\`, \`_status\`).
- \`media\`: Archivos e imágenes (\`find\`, \`create\`, \`update\`; \`delete\` deshabilitado por seguridad en MCP).

## Globals disponibles
- \`site-settings\`: Identidad, Hero, biografía (\`fullBio\`), resumen CV (\`cvSummary\`), métricas, redes, navegación (\`navLinks\`, \`footerLinks\`, \`footerNote\`), apariencia (\`accentColor\`, \`motionIntensity\`) y pestaña **SEO & Metadatos** (\`metaTitle\`, \`metaDescription\`, \`keywords\`, \`ogImage\`).

## Idiomas (Localization)
- Locales soportados: \`es\` (predeterminado) y \`en\`.

## Custom Tools recomendadas
1. \`upsertPortfolioProject\`: Crea o actualiza un proyecto por \`slug\`, resuelve \`techStackNames\` a IDs de \`skills\`, convierte Markdown a Lexical JSON, publica y revalida rutas.
2. \`upsertBlogPost\`: Crea o actualiza un artículo del blog por \`slug\`, convierte \`contentMarkdown\` a Lexical JSON, asigna categoría/tags/SEO, publica o deja en borrador y revalida rutas.
3. \`updateHeroAndIdentity\`: Actualiza el Hero, disponibilidad, métricas y bio extendida en \`site-settings\`.
4. \`updatePageBlockCopy\`: Actualiza \`title\`, \`subtitle\`, \`eyebrow\`, \`greeting\`, \`subheadline\` o \`enabled\` de un bloque puntual en \`pages\` sin reenviar todo el layout.
5. \`updateSeoMetadata\`: Actualiza \`metaTitle\`, \`metaDescription\` y \`keywords\` en \`site-settings\`.
`

function assertAuthenticated(req: PayloadRequest) {
  if (!req.user) {
    throw new Error('Unauthorized: a valid MCP API Key bound to a CMS user is required.')
  }
  return req.user
}

function normalizeSkillKey(name: string) {
  return name.trim().toLowerCase()
}

export const portfolioMcpPlugin = mcpPlugin({
  userCollection: 'users',
  collections: {
    projects: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Portfolio projects (title, slug, summary, Lexical description case study, techStack relation to skills, liveUrl, githubUrl, featured flag, order, drafts/_status). Localized in es/en.',
    },
    pages: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Layout builder pages (slug "home" is the main landing page) containing blocks: hero, about, projects, experience, techStack, blogFeed, contact. Localized in es/en.',
    },
    experiences: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Work experience timeline items (localized company, role, summary, achievements; shared startDate, endDate, isCurrent, techStack relation, companyUrl, order).',
    },
    education: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Academic education and certifications shown in /curriculum (localized institution, area, studyType, summary; shared startDate, endDate, isCurrent, url, order).',
    },
    skills: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Technologies and skills taxonomy (name, category: frontend|backend|cloud-devops|tools|mobile, proficiency: core|advanced|familiar, featured, order).',
    },
    posts: {
      enabled: { find: true, create: true, update: true, delete: true },
      description:
        'Technical blog articles (title, slug, publishedAt, excerpt, Lexical content, tags, readTime, drafts/_status). Localized in es/en.',
    },
    media: {
      enabled: { find: true, create: true, update: true, delete: false },
      description:
        'Uploaded media assets (images, mockups, PDFs). Deletion is disabled for safety.',
    },
  },
  globals: {
    'site-settings': {
      enabled: { find: true, update: true },
      description:
        'Global portfolio identity, hero copy, short/full bio, metrics, social links, motion settings, and SEO metadata (metaTitle, metaDescription, keywords, ogImage). Localized in es/en.',
    },
  },
  overrideApiKeyCollection: (collection) => {
    collection.admin = {
      ...collection.admin,
      group: 'Sistema & Configuración',
    }
    collection.access = {
      ...collection.access,
      read: ownApiKeyOnly,
      create: isAuthenticatedAdminUser,
      update: ownApiKeyOnly,
      delete: ownApiKeyOnly,
    }
    return collection
  },
  mcp: {
    serverOptions: {
      serverInfo: {
        name: 'joshtin-portfolio-mcp',
        version: '1.0.0',
      },
      instructions:
        'MCP server for managing Justin Castro Perez (joshtin.tech) portfolio content in Payload CMS. Prefer upsertPortfolioProject, upsertBlogPost, updateHeroAndIdentity, updatePageBlockCopy, and updateSeoMetadata for ergonomic edits with automatic Lexical conversion and Next.js cache revalidation.',
    },
    handlerOptions: {
      basePath: '/api',
      disableSse: true,
      maxDuration: 60,
    },
    resources: [
      {
        name: 'portfolioCmsGuide',
        title: 'joshtin.tech CMS Guide',
        description:
          'Schema reference, available page blocks, locales, and recommended MCP tools for editing joshtin.tech.',
        uri: 'portfolio://cms-guide',
        mimeType: 'text/markdown',
        handler: (uri: URL) => ({
          contents: [
            {
              uri: uri.href,
              text: CMS_GUIDE_MARKDOWN,
            },
          ],
        }),
      },
    ],
    tools: [
      {
        name: 'upsertPortfolioProject',
        description:
          'Create or update a portfolio project by slug. Automatically resolves techStackNames to existing Skills IDs (creating missing skills when enabled), converts caseStudyMarkdown to Payload Lexical JSON, publishes by default, and revalidates Next.js routes.',
        parameters: {
          slug: z.string().min(1).describe('Unique URL slug (e.g. "pulse-api").'),
          title: z.string().min(1).describe('Project display title.'),
          summary: z.string().min(1).describe('Concise pitch summary shown on cards and SEO.'),
          caseStudyMarkdown: z
            .string()
            .optional()
            .describe('Optional detailed case study in Markdown (headings, bullets, bold, paragraphs).'),
          techStackNames: z
            .array(z.string())
            .optional()
            .describe('List of technology names (e.g. ["Next.js", "TypeScript", "PostgreSQL"]).'),
          createMissingSkills: z
            .boolean()
            .optional()
            .describe('Automatically create skills that do not exist yet (default: true).'),
          liveUrl: z.string().optional().describe('Optional live production URL.'),
          githubUrl: z.string().optional().describe('Optional GitHub repository URL.'),
          featured: z.boolean().optional().describe('Feature on the home Bento Grid.'),
          order: z.number().optional().describe('Display order (lower appears first).'),
          locale: z.enum(['es', 'en']).optional().describe('Locale to write (default: "es").'),
          publish: z.boolean().optional().describe('Publish immediately (default: true).'),
        },
        handler: async (args, req) => {
          const user = assertAuthenticated(req)
          const slug = String(args.slug).trim()
          const locale = (args.locale === 'en' ? 'en' : 'es') as 'es' | 'en'
          const shouldCreateSkills = args.createMissingSkills !== false
          const shouldPublish = args.publish !== false

          const techStackIds: Array<string | number> = []
          const createdSkills: string[] = []
          const missingSkills: string[] = []

          if (Array.isArray(args.techStackNames) && args.techStackNames.length > 0) {
            const existingSkillsRes = await req.payload.find({
              collection: 'skills',
              limit: 200,
              req,
              user,
              overrideAccess: false,
            })
            const byName = new Map<string, string | number>()
            for (const s of existingSkillsRes.docs) {
              if (s.name) byName.set(normalizeSkillKey(String(s.name)), s.id)
            }

            for (const rawName of args.techStackNames) {
              const name = String(rawName).trim()
              if (!name) continue
              const key = normalizeSkillKey(name)
              const matchedId = byName.get(key)
              if (matchedId !== undefined) {
                if (!techStackIds.includes(matchedId)) techStackIds.push(matchedId)
              } else if (shouldCreateSkills) {
                const created = await req.payload.create({
                  collection: 'skills',
                  data: {
                    name,
                    category: 'tools',
                    proficiency: 'advanced',
                    featured: false,
                  },
                  req,
                  user,
                  overrideAccess: false,
                  context: { disableRevalidate: true },
                })
                byName.set(key, created.id)
                techStackIds.push(created.id)
                createdSkills.push(name)
              } else {
                missingSkills.push(name)
              }
            }
          }

          const existing = await req.payload.find({
            collection: 'projects',
            where: { slug: { equals: slug } },
            limit: 1,
            locale,
            req,
            user,
            overrideAccess: false,
          })

          const data: Record<string, unknown> = {
            slug,
            title: String(args.title).trim(),
            summary: String(args.summary).trim(),
            _status: shouldPublish ? 'published' : 'draft',
          }

          if (typeof args.caseStudyMarkdown === 'string') {
            data.description = markdownOrTextToLexical(args.caseStudyMarkdown)
          }
          if (Array.isArray(args.techStackNames)) {
            data.techStack = techStackIds
          }
          if (typeof args.liveUrl === 'string') data.liveUrl = args.liveUrl.trim() || null
          if (typeof args.githubUrl === 'string') data.githubUrl = args.githubUrl.trim() || null
          if (typeof args.featured === 'boolean') data.featured = args.featured
          if (typeof args.order === 'number') data.order = args.order

          const doc =
            existing.docs.length > 0
              ? await req.payload.update({
                  collection: 'projects',
                  id: existing.docs[0].id,
                  locale,
                  data: data as never,
                  req,
                  user,
                  overrideAccess: false,
                })
              : await req.payload.create({
                  collection: 'projects',
                  locale,
                  data: data as never,
                  req,
                  user,
                  overrideAccess: false,
                })

          revalidatePortfolioRoutes()

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    action: existing.docs.length > 0 ? 'updated' : 'created',
                    id: doc.id,
                    slug: doc.slug,
                    title: doc.title,
                    locale,
                    status: shouldPublish ? 'published' : 'draft',
                    createdSkills,
                    missingSkills,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        },
      },
      {
        name: 'upsertBlogPost',
        description:
          'Create or update a technical blog post by slug in es/en. Converts contentMarkdown to valid Payload Lexical JSON, assigns category, tags, series, SEO metadata, publishes or saves as draft, and revalidates Next.js routes.',
        parameters: {
          slug: z.string().min(1).describe('URL slug (ASCII normalized automatically).'),
          title: z.string().min(1).describe('Article title.'),
          excerpt: z.string().min(1).describe('Short summary shown on cards and home feed.'),
          contentMarkdown: z
            .string()
            .min(1)
            .describe('Full article body in Markdown (headings, bullets, bold/italic, paragraphs).'),
          category: z
            .enum(['frontend', 'backend', 'ai-agents', 'devops', 'career'])
            .optional()
            .describe('Primary blog category (default: "frontend").'),
          series: z.string().optional().describe('Optional series name.'),
          tags: z.array(z.string()).optional().describe('List of localized tags.'),
          featured: z.boolean().optional().describe('Highlight this article.'),
          readTime: z
            .number()
            .optional()
            .describe('Optional manual read time in minutes (omit to auto-calculate).'),
          metaTitle: z.string().optional().describe('Optional SEO title.'),
          metaDescription: z.string().optional().describe('Optional SEO description.'),
          publishedAt: z
            .string()
            .optional()
            .describe(
              'Optional ISO date string. Pass a future ISO timestamp (with publish: true) to schedule automatic publication — the post stays hidden until publishedAt is reached.'
            ),
          locale: z.enum(['es', 'en']).optional().describe('Locale to write (default: "es").'),
          publish: z.boolean().optional().describe('Publish immediately (default: true).'),
        },
        handler: async (args, req) => {
          const user = assertAuthenticated(req)
          const rawSlug = String(args.slug)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
          const locale = (args.locale === 'en' ? 'en' : 'es') as 'es' | 'en'
          const shouldPublish = args.publish !== false

          const existing = await req.payload.find({
            collection: 'posts',
            where: { slug: { equals: rawSlug } },
            limit: 1,
            locale,
            req,
            user,
            overrideAccess: false,
          })

          const data: Record<string, unknown> = {
            slug: rawSlug,
            title: String(args.title).trim(),
            excerpt: String(args.excerpt).trim(),
            content: markdownOrTextToLexical(String(args.contentMarkdown)),
            _status: shouldPublish ? 'published' : 'draft',
            publishedAt:
              typeof args.publishedAt === 'string' && args.publishedAt.trim()
                ? args.publishedAt.trim()
                : shouldPublish
                  ? new Date().toISOString()
                  : undefined,
          }

          if (typeof args.category === 'string') data.category = args.category
          if (typeof args.series === 'string') data.series = args.series.trim()
          if (Array.isArray(args.tags)) {
            data.tags = args.tags
              .map((t) => String(t).trim())
              .filter(Boolean)
              .map((tag) => ({ tag }))
          }
          if (typeof args.featured === 'boolean') data.featured = args.featured
          if (typeof args.readTime === 'number' && args.readTime > 0) data.readTime = args.readTime
          if (typeof args.metaTitle === 'string') data.metaTitle = args.metaTitle.trim()
          if (typeof args.metaDescription === 'string') data.metaDescription = args.metaDescription.trim()

          const doc =
            existing.docs.length > 0
              ? await req.payload.update({
                  collection: 'posts',
                  id: existing.docs[0].id,
                  locale,
                  data: data as never,
                  req,
                  user,
                  overrideAccess: false,
                })
              : await req.payload.create({
                  collection: 'posts',
                  locale,
                  data: data as never,
                  req,
                  user,
                  overrideAccess: false,
                })

          revalidatePortfolioRoutes()

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    action: existing.docs.length > 0 ? 'updated' : 'created',
                    id: doc.id,
                    slug: doc.slug,
                    title: doc.title,
                    locale,
                    status: shouldPublish ? 'published' : 'draft',
                  },
                  null,
                  2
                ),
              },
            ],
          }
        },
      },
      {
        name: 'updateHeroAndIdentity',
        description:
          'Update Hero and profile identity fields in site-settings (greeting, fullName, jobTitle, shortBio, availability, location, aboutTitle, fullBioMarkdown, metrics). Automatically converts Markdown bio to Lexical JSON and revalidates portfolio routes.',
        parameters: {
          greeting: z.string().optional().describe('Hero greeting label.'),
          fullName: z.string().optional().describe('Full name shown in the main H1.'),
          jobTitle: z.string().optional().describe('Professional title / role.'),
          shortBio: z.string().optional().describe('Short Hero pitch paragraph.'),
          availability: z
            .enum(['open_to_work', 'freelance_only', 'not_looking'])
            .optional()
            .describe('Work availability badge state.'),
          location: z.string().optional().describe('City/country display string.'),
          aboutTitle: z.string().optional().describe('Heading for the About section.'),
          fullBioMarkdown: z
            .string()
            .optional()
            .describe('Extended bio in Markdown converted to Lexical JSON.'),
          metrics: z
            .array(
              z.object({
                value: z.string().min(1),
                label: z.string().min(1),
              })
            )
            .optional()
            .describe('Key metrics list displayed in the About section.'),
          locale: z.enum(['es', 'en']).optional().describe('Locale to update (default: "es").'),
        },
        handler: async (args, req) => {
          const user = assertAuthenticated(req)
          const locale = (args.locale === 'en' ? 'en' : 'es') as 'es' | 'en'
          const data: Record<string, unknown> = {}

          if (typeof args.greeting === 'string') data.greeting = args.greeting.trim()
          if (typeof args.fullName === 'string') data.fullName = args.fullName.trim()
          if (typeof args.jobTitle === 'string') data.jobTitle = args.jobTitle.trim()
          if (typeof args.shortBio === 'string') data.shortBio = args.shortBio.trim()
          if (typeof args.availability === 'string') data.availability = args.availability
          if (typeof args.location === 'string') data.location = args.location.trim()
          if (typeof args.aboutTitle === 'string') data.aboutTitle = args.aboutTitle.trim()
          if (typeof args.fullBioMarkdown === 'string') {
            data.fullBio = markdownOrTextToLexical(args.fullBioMarkdown)
          }
          if (Array.isArray(args.metrics)) {
            data.metrics = args.metrics.map((m) => ({
              value: String(m.value).trim(),
              label: String(m.label).trim(),
            }))
          }

          if (Object.keys(data).length === 0) {
            throw new Error('Provide at least one field to update in site-settings.')
          }

          const updated = await req.payload.updateGlobal({
            slug: 'site-settings',
            locale,
            data: data as never,
            req,
            user,
            overrideAccess: false,
          })

          revalidatePortfolioRoutes()

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    updatedFields: Object.keys(data),
                    locale,
                    fullName: updated.fullName,
                    jobTitle: updated.jobTitle,
                    availability: updated.availability,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        },
      },
      {
        name: 'updatePageBlockCopy',
        description:
          'Update copy fields (title, subtitle, eyebrow, greeting, subheadline, enabled) on a single block inside a page layout (default pageSlug: "home") without replacing the rest of the layout.',
        parameters: {
          pageSlug: z.string().optional().describe('Page slug to edit (default: "home").'),
          blockType: z
            .enum(['hero', 'about', 'projects', 'experience', 'techStack', 'blogFeed', 'contact'])
            .describe('Target block type.'),
          blockId: z
            .string()
            .optional()
            .describe('Optional specific block id when multiple blocks share blockType.'),
          title: z.string().optional().describe('Block heading text.'),
          subtitle: z.string().optional().describe('Block subtitle / description.'),
          eyebrow: z.string().optional().describe('Optional eyebrow text.'),
          greeting: z.string().optional().describe('Hero greeting override.'),
          subheadline: z.string().optional().describe('Hero subheadline override.'),
          enabled: z.boolean().optional().describe('Show or hide this block.'),
          locale: z.enum(['es', 'en']).optional().describe('Locale to update (default: "es").'),
        },
        handler: async (args, req) => {
          const user = assertAuthenticated(req)
          const pageSlug = typeof args.pageSlug === 'string' && args.pageSlug.trim() ? args.pageSlug.trim() : 'home'
          const locale = (args.locale === 'en' ? 'en' : 'es') as 'es' | 'en'
          const targetBlockType = String(args.blockType)
          const targetBlockId = typeof args.blockId === 'string' ? args.blockId : undefined

          const res = await req.payload.find({
            collection: 'pages',
            where: { slug: { equals: pageSlug } },
            limit: 1,
            locale,
            depth: 0,
            req,
            user,
            overrideAccess: false,
          })

          if (!res.docs.length) {
            throw new Error(`Page with slug "${pageSlug}" was not found.`)
          }

          const page = res.docs[0]
          const layout = Array.isArray(page.layout) ? [...page.layout] : []
          const matchIndex = layout.findIndex((b) => {
            const blockObj = b as Record<string, unknown>
            if (targetBlockId && String(blockObj.id || '') !== targetBlockId) return false
            return blockObj.blockType === targetBlockType
          })

          if (matchIndex === -1) {
            throw new Error(
              `Block "${targetBlockType}"${targetBlockId ? ` (id: ${targetBlockId})` : ''} not found in page "${pageSlug}".`
            )
          }

          const current = { ...(layout[matchIndex] as Record<string, unknown>) }
          const applied: Record<string, unknown> = {}

          for (const field of ['title', 'subtitle', 'eyebrow', 'greeting', 'subheadline'] as const) {
            if (typeof args[field] === 'string') {
              current[field] = String(args[field]).trim()
              applied[field] = current[field]
            }
          }
          if (typeof args.enabled === 'boolean') {
            current.enabled = args.enabled
            applied.enabled = args.enabled
          }

          if (Object.keys(applied).length === 0) {
            throw new Error('Provide at least one copy field or enabled flag to update.')
          }

          layout[matchIndex] = current as (typeof layout)[number]

          await req.payload.update({
            collection: 'pages',
            id: page.id,
            locale,
            data: {
              layout,
              _status: 'published',
            } as never,
            req,
            user,
            overrideAccess: false,
          })

          revalidatePortfolioRoutes()

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    pageSlug,
                    blockType: targetBlockType,
                    blockId: current.id || null,
                    locale,
                    updated: applied,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        },
      },
      {
        name: 'updateSeoMetadata',
        description:
          'Update site-wide SEO metadata (metaTitle, metaDescription, keywords) in site-settings and revalidate Next.js metadata.',
        parameters: {
          metaTitle: z.string().optional().describe('SEO <title> and Open Graph title.'),
          metaDescription: z
            .string()
            .optional()
            .describe('Meta description (ideally 140-160 characters).'),
          keywords: z
            .string()
            .optional()
            .describe('Comma-separated SEO keywords.'),
          locale: z.enum(['es', 'en']).optional().describe('Locale to update (default: "es").'),
        },
        handler: async (args, req) => {
          const user = assertAuthenticated(req)
          const locale = (args.locale === 'en' ? 'en' : 'es') as 'es' | 'en'
          const data: Record<string, unknown> = {}

          if (typeof args.metaTitle === 'string') data.metaTitle = args.metaTitle.trim()
          if (typeof args.metaDescription === 'string') data.metaDescription = args.metaDescription.trim()
          if (typeof args.keywords === 'string') data.keywords = args.keywords.trim()

          if (Object.keys(data).length === 0) {
            throw new Error('Provide at least one SEO field to update.')
          }

          await req.payload.updateGlobal({
            slug: 'site-settings',
            locale,
            data: data as never,
            req,
            user,
            overrideAccess: false,
          })

          revalidatePortfolioRoutes()

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ locale, updatedSeo: data }, null, 2),
              },
            ],
          }
        },
      },
    ],
  },
})
