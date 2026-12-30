import { getPayload, type Where } from 'payload'
import config from '@/payload.config'
import cvJson from '@/mocks/cv.json'

export type Locale = 'es' | 'en'

function resolveMediaUrl(doc: unknown): string | undefined {
  if (!doc || typeof doc !== 'object') return undefined
  const rec = doc as Record<string, unknown>
  if (typeof rec.url === 'string' && rec.url.trim()) {
    return rec.url.trim()
  }
  if (typeof rec.filename === 'string' && rec.filename.trim()) {
    return `/api/media/file/${encodeURIComponent(rec.filename.trim())}`
  }
  return undefined
}

export interface LandingData {
  greeting?: string
  fullName: string
  jobTitle: string
  shortBio: string
  availability: string
  location: string
  avatarUrl?: string
  heroSkills?: Array<{ id: string; name: string; iconKey?: string; category?: string }>
  heroFunCaptions?: string[]
  aboutTitle?: string
  fullBio?: unknown
  metrics?: Array<{ value: string; label: string }>
  sectionsConfig?: {
    projectsSection?: {
      enabled?: boolean
      title?: string
      subtitle?: string
      selectionMode?: 'featured' | 'manual'
      manualProjects?: ProjectItem[]
      limit?: number
    }
    skillsSection?: {
      enabled?: boolean
      title?: string
      subtitle?: string
      displayMode?: 'categories' | 'cloud'
    }
    contactSection?: {
      enabled?: boolean
      title?: string
      callToAction?: string
    }
  }
  email: string
  socialLinks: Array<{ network: string; url: string; username?: string }>
  cvFileUrl?: string
  seo?: {
    metaTitle?: string
    metaDescription?: string
    ogImageUrl?: string
  }
}

export interface NavLinkItem {
  label: string
  href: string
  enabled?: boolean
}

export interface SiteSettingsData {
  greeting?: string
  fullName: string
  jobTitle: string
  shortBio: string
  location: string
  availability: string
  avatarUrl?: string
  heroSkills?: Array<{ id: string; name: string; iconKey?: string; category?: string }>
  heroFunCaptions?: string[]
  aboutTitle?: string
  fullBio?: unknown
  cvSummary?: string
  metrics?: Array<{ value: string; label: string }>
  email: string
  socialLinks: Array<{ network: string; url: string; username?: string }>
  cvFileUrl?: string
  accentColor?: string
  motionIntensity?: 'subtle' | 'expressive' | 'reduced'
  navLinks?: NavLinkItem[]
  footerLinks?: NavLinkItem[]
  footerNote?: string
  seo?: {
    metaTitle?: string
    metaDescription?: string
    keywords?: string
    ogImageUrl?: string
  }
}

export interface EducationItem {
  id: string
  institution: string
  area: string
  studyType?: string
  startDate: string
  endDate?: string
  isCurrent: boolean
  summary?: string
  url?: string
  order?: number
}

export interface ProfileData {
  fullName: string
  jobTitle: string
  shortBio: string
  location: string
  email: string
  availability: string
  socialLinks: Array<{ network: string; url: string; username?: string }>
  avatarUrl?: string
}

export interface ProjectItem {
  id: string
  title: string
  slug: string
  summary: string
  featured: boolean
  order: number
  techStack: string[]
  liveUrl?: string
  githubUrl?: string
  imageUrl?: string
}

export interface ExperienceItem {
  id: string
  company: string
  role: string
  startDate: string
  endDate?: string
  isCurrent: boolean
  summary?: string
  achievements: string[]
  techStack: string[]
  companyUrl?: string
  order?: number
}

export interface SkillCategoryGroup {
  category: string
  skills: Array<{ name: string; proficiency?: string; iconKey?: string }>
}

export interface BlogPostItem {
  id: string
  title: string
  slug: string
  publishedAt?: string
  updatedAt?: string
  excerpt: string
  category?: string
  series?: string
  featured?: boolean
  tags: string[]
  readTime: number
  coverImageUrl?: string
  content?: unknown
  relatedProjects?: Array<{ id: string; title: string; slug: string }>
  seo?: {
    metaTitle?: string
    metaDescription?: string
    canonicalUrl?: string
    ogImageUrl?: string
  }
}

export interface PageBlock {
  blockType: string
  id?: string
  enabled?: boolean
  blockSettings?: {
    spacing?: 'compact' | 'normal' | 'spacious'
    backgroundVariant?: 'default' | 'grid' | 'dots' | 'glow'
    anchorId?: string
  }
  [key: string]: unknown
}

export interface PageData {
  id: string
  title: string
  slug: string
  layout: PageBlock[]
}

export type HomePageBlock = PageBlock

// Fallback data builders from cv.json
export function getFallbackLanding(): LandingData {
  const b = cvJson.basics
  return {
    greeting: 'Hola, soy',
    fullName: b.name,
    jobTitle: b.label,
    shortBio: b.summary,
    availability: 'open_to_work',
    location: `${b.location.city}, ${b.location.region}`,
    avatarUrl: b.image,
    heroSkills: [
      { id: 'skill-react', name: 'React', category: 'frontend' },
      { id: 'skill-nextjs', name: 'Next.js', category: 'frontend' },
      { id: 'skill-typescript', name: 'TypeScript', category: 'frontend' },
      { id: 'skill-tailwind', name: 'Tailwind CSS', category: 'frontend' },
    ],
    aboutTitle: 'Sobre Mí',
    metrics: [
      { value: '+3', label: 'Años de experiencia en desarrollo web' },
      { value: '15+', label: 'Proyectos y aplicaciones web construidas' },
      { value: '100%', label: 'Compromiso con accesibilidad y buenas prácticas' },
    ],
    sectionsConfig: {
      projectsSection: {
        enabled: true,
        title: 'Proyectos Destacados',
        subtitle: 'Selección de aplicaciones web, herramientas y productos desarrollados con foco en rendimiento, escalabilidad y experiencia de usuario.',
        selectionMode: 'featured',
        limit: 6,
      },
      skillsSection: {
        enabled: true,
        title: 'Stack Tecnológico & Herramientas',
        subtitle: 'Tecnologías y herramientas que utilizo activamente en producción para diseñar, construir y desplegar software.',
        displayMode: 'categories',
      },
      contactSection: {
        enabled: true,
        title: '¿Tienes un proyecto en mente?',
        callToAction: 'Estoy disponible para nuevas oportunidades laborales, consultorías y proyectos desafiantes.',
      },
    },
    email: b.email,
    socialLinks: (b.profiles || []).map((p) => ({
      network: p.network,
      url: p.url,
      username: p.username,
    })),
  }
}

function getFallbackProfile(): ProfileData {
  const b = cvJson.basics
  return {
    fullName: b.name,
    jobTitle: b.label,
    shortBio: b.summary,
    location: `${b.location.city}, ${b.location.region}`,
    email: b.email,
    availability: 'open_to_work',
    socialLinks: (b.profiles || []).map((p) => ({
      network: p.network,
      url: p.url,
      username: p.username,
    })),
    avatarUrl: b.image,
  }
}

function getFallbackProjects(limit?: number, onlyFeatured?: boolean): ProjectItem[] {
  let list = (cvJson.projects || []).map((p, idx: number) => ({
    id: `project-${idx}`,
    title: p.name,
    slug: (p.name || `project-${idx}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    summary: p.description,
    featured: idx < 4,
    order: idx,
    techStack: p.tecnolgies || [],
    liveUrl: p.url || undefined,
    githubUrl: p.repoUrl || undefined,
    imageUrl: p.img && p.img.length > 0 ? p.img[0] : undefined,
  }))

  if (onlyFeatured) {
    list = list.filter((p) => p.featured)
  }
  if (limit) {
    list = list.slice(0, limit)
  }
  return list
}

function getFallbackExperiences(limit?: number): ExperienceItem[] {
  let list = (cvJson.work || []).map((w, idx: number) => ({
    id: `exp-${idx}`,
    company: w.name,
    role: w.position,
    startDate: w.startDate,
    endDate: w.endDate || undefined,
    isCurrent: !w.endDate,
    summary: w.summary,
    achievements: w.highlights || [],
    techStack: [],
    companyUrl: w.url !== '/' ? w.url : undefined,
  }))

  if (limit) {
    list = list.slice(0, limit)
  }
  return list
}

function getFallbackSkills(): SkillCategoryGroup[] {
  const categories: Record<string, Array<{ name: string; proficiency?: string }>> = {
    Frontend: [],
    Backend: [],
    Herramientas: [],
  }

  for (const s of cvJson.skills || []) {
    const isFrontend = s.keywords?.some((k: string) => k.toLowerCase().includes('frontend'))
    const isBackend = s.keywords?.some((k: string) => k.toLowerCase().includes('backend') || k.toLowerCase().includes('base'))
    if (isFrontend) {
      categories.Frontend.push({ name: s.name, proficiency: s.level })
    } else if (isBackend) {
      categories.Backend.push({ name: s.name, proficiency: s.level })
    } else {
      categories.Herramientas.push({ name: s.name, proficiency: s.level })
    }
  }

  return Object.entries(categories).map(([category, skills]) => ({
    category,
    skills,
  }))
}

function getFallbackLayout(): HomePageBlock[] {
  return [
    { blockType: 'hero', enabled: true, greeting: 'Hola, soy', showAvailabilityBadge: true, showContactCta: true, showCvCta: true },
    { blockType: 'projects', enabled: true, title: 'Proyectos Destacados', limit: 6, onlyFeatured: true },
    { blockType: 'experience', enabled: true, title: 'Experiencia Laboral', limit: 5 },
    { blockType: 'techStack', enabled: true, title: 'Stack Tecnológico' },
    { blockType: 'blogFeed', enabled: true, title: 'Artículos y Experiencias', limit: 3 },
    { blockType: 'contact', enabled: true, title: '¿Hablamos?' },
  ]
}

// Resilient API queries
export async function getLandingData(locale: Locale = 'es'): Promise<LandingData> {
  if (!process.env.DATABASE_URI) return getFallbackLanding()

  try {
    const payload = await getPayload({ config })
    const landing = await payload.findGlobal({
      slug: 'landing',
      locale,
      depth: 2,
    })

    if (!landing) return getFallbackLanding()

    const d = landing as Record<string, unknown>
    const fallback = getFallbackLanding()

    let avatarUrl: string | undefined = fallback.avatarUrl
    const avatarDoc = (d.avatar || d.cvFile) as Record<string, unknown> | null
    if (avatarDoc && typeof avatarDoc === 'object') {
      const mime = String(avatarDoc.mimeType || '')
      const isImg = mime.startsWith('image/') || (!mime && avatarDoc.filename)
      if (isImg) {
        if (avatarDoc.filename) {
          avatarUrl = `/media/${avatarDoc.filename}`
        } else if (avatarDoc.url) {
          avatarUrl = String(avatarDoc.url)
        }
      }
    }

    let cvFileUrl: string | undefined
    if (d.cvFile && typeof d.cvFile === 'object') {
      const cvDoc = d.cvFile as Record<string, unknown>
      const mime = String(cvDoc.mimeType || '')
      const candidateUrl =
        typeof cvDoc.url === 'string'
          ? cvDoc.url
          : typeof cvDoc.filename === 'string'
            ? `/media/${cvDoc.filename}`
            : undefined
      const isPdf =
        mime === 'application/pdf' ||
        (typeof cvDoc.filename === 'string' && /\.pdf$/i.test(cvDoc.filename)) ||
        (typeof candidateUrl === 'string' && /\.pdf(\?|$)/i.test(candidateUrl))
      if (isPdf && candidateUrl) {
        cvFileUrl = candidateUrl
      }
    }

    const heroSkills: Array<{ id: string; name: string; iconKey?: string; category?: string }> = []
    if (Array.isArray(d.heroSkills)) {
      for (const s of d.heroSkills) {
        if (typeof s === 'object' && s !== null) {
          const item = s as { id?: string | number; name?: string; iconKey?: string; category?: string }
          heroSkills.push({
            id: String(item.id || ''),
            name: String(item.name || ''),
            iconKey: item.iconKey ? String(item.iconKey) : undefined,
            category: item.category ? String(item.category) : undefined,
          })
        }
      }
    }

    const metrics: Array<{ value: string; label: string }> = []
    if (Array.isArray(d.metrics)) {
      for (const m of d.metrics) {
        if (typeof m === 'object' && m !== null) {
          const item = m as { value?: string; label?: string }
          metrics.push({
            value: String(item.value || ''),
            label: String(item.label || ''),
          })
        }
      }
    }

    const socialLinks: Array<{ network: string; url: string; username?: string }> = []
    if (Array.isArray(d.socialLinks)) {
      for (const sl of d.socialLinks) {
        if (typeof sl === 'object' && sl !== null) {
          const item = sl as { network?: string; url?: string; username?: string | null }
          socialLinks.push({
            network: String(item.network || ''),
            url: String(item.url || ''),
            username: item.username ? String(item.username) : undefined,
          })
        }
      }
    }

    const rawSections = (d.sectionsConfig || {}) as Record<string, Record<string, unknown>>
    const rawProjectsSec = rawSections.projectsSection || {}
    const rawSkillsSec = rawSections.skillsSection || {}
    const rawContactSec = rawSections.contactSection || {}

    return {
      greeting: d.greeting ? String(d.greeting) : fallback.greeting,
      fullName: d.fullName ? String(d.fullName) : fallback.fullName,
      jobTitle: d.jobTitle ? String(d.jobTitle) : fallback.jobTitle,
      shortBio: d.shortBio ? String(d.shortBio) : fallback.shortBio,
      availability: d.availability ? String(d.availability) : fallback.availability,
      location: d.location ? String(d.location) : fallback.location,
      avatarUrl,
      heroSkills: heroSkills.length > 0 ? heroSkills : fallback.heroSkills,
      aboutTitle: d.aboutTitle ? String(d.aboutTitle) : fallback.aboutTitle,
      fullBio: d.fullBio,
      metrics: metrics.length > 0 ? metrics : fallback.metrics,
      sectionsConfig: {
        projectsSection: {
          enabled: rawProjectsSec.enabled !== undefined ? Boolean(rawProjectsSec.enabled) : true,
          title: rawProjectsSec.title ? String(rawProjectsSec.title) : fallback.sectionsConfig?.projectsSection?.title,
          subtitle: rawProjectsSec.subtitle ? String(rawProjectsSec.subtitle) : fallback.sectionsConfig?.projectsSection?.subtitle,
          selectionMode: (rawProjectsSec.selectionMode as 'featured' | 'manual') || 'featured',
          limit: rawProjectsSec.limit ? Number(rawProjectsSec.limit) : 6,
        },
        skillsSection: {
          enabled: rawSkillsSec.enabled !== undefined ? Boolean(rawSkillsSec.enabled) : true,
          title: rawSkillsSec.title ? String(rawSkillsSec.title) : fallback.sectionsConfig?.skillsSection?.title,
          subtitle: rawSkillsSec.subtitle ? String(rawSkillsSec.subtitle) : fallback.sectionsConfig?.skillsSection?.subtitle,
          displayMode: (rawSkillsSec.displayMode as 'categories' | 'cloud') || 'categories',
        },
        contactSection: {
          enabled: rawContactSec.enabled !== undefined ? Boolean(rawContactSec.enabled) : true,
          title: rawContactSec.title ? String(rawContactSec.title) : fallback.sectionsConfig?.contactSection?.title,
          callToAction: rawContactSec.callToAction ? String(rawContactSec.callToAction) : fallback.sectionsConfig?.contactSection?.callToAction,
        },
      },
      email: d.email ? String(d.email) : fallback.email,
      socialLinks: socialLinks.length > 0 ? socialLinks : fallback.socialLinks,
      cvFileUrl,
      seo: {
        metaTitle: d.metaTitle ? String(d.metaTitle) : undefined,
        metaDescription: d.metaDescription ? String(d.metaDescription) : undefined,
        ogImageUrl: d.ogImage && typeof d.ogImage === 'object' && 'url' in d.ogImage ? (d.ogImage as { url?: string }).url : undefined,
      },
    }
  } catch {
    return getFallbackLanding()
  }
}

function getFallbackSiteSettings(): SiteSettingsData {
  const b = cvJson.basics
  return {
    greeting: 'Hola, soy',
    fullName: b.name,
    jobTitle: b.label,
    shortBio: b.summary,
    location: `${b.location.city}, ${b.location.region}`,
    availability: 'open_to_work',
    avatarUrl: b.image,
    heroSkills: [],
    aboutTitle: 'Sobre Mí',
    fullBio: null,
    metrics: [
      { value: '+3', label: 'Años de Experiencia' },
      { value: '15+', label: 'Proyectos Desarrollados' },
      { value: '100%', label: 'Compromiso y Rendimiento' },
    ],
    email: b.email,
    socialLinks: (b.profiles || []).map((p) => ({
      network: p.network,
      url: p.url,
      username: p.username,
    })),
    cvFileUrl: undefined,
    accentColor: '#10B981',
    motionIntensity: 'subtle',
  }
}

export async function getSiteSettings(locale: Locale = 'es'): Promise<SiteSettingsData> {
  const fallback = getFallbackSiteSettings()
  if (!process.env.DATABASE_URI) return fallback

  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      locale,
      depth: 2,
    })

    if (!settings) {
      const landing = await getLandingData(locale).catch(() => null)
      if (landing) {
        return {
          ...fallback,
          greeting: landing.greeting || fallback.greeting,
          fullName: landing.fullName || fallback.fullName,
          jobTitle: landing.jobTitle || fallback.jobTitle,
          shortBio: landing.shortBio || fallback.shortBio,
          location: landing.location || fallback.location,
          availability: landing.availability || fallback.availability,
          avatarUrl: landing.avatarUrl || fallback.avatarUrl,
          heroSkills: landing.heroSkills || fallback.heroSkills,
          aboutTitle: landing.aboutTitle || fallback.aboutTitle,
          fullBio: landing.fullBio || fallback.fullBio,
          metrics: landing.metrics || fallback.metrics,
          email: landing.email || fallback.email,
          socialLinks: landing.socialLinks || fallback.socialLinks,
          cvFileUrl: landing.cvFileUrl || fallback.cvFileUrl,
        }
      }
      return fallback
    }

    const d = settings as Record<string, unknown>
    const avatarUrl: string | undefined = resolveMediaUrl(d.avatar) || fallback.avatarUrl

    let cvFileUrl: string | undefined
    const cvDoc = d.cvFile as Record<string, unknown> | null
    if (cvDoc && typeof cvDoc === 'object') {
      const mime = String(cvDoc.mimeType || '')
      const candidateUrl =
        'url' in cvDoc && typeof cvDoc.url === 'string'
          ? cvDoc.url
          : 'filename' in cvDoc && typeof cvDoc.filename === 'string'
            ? `/media/${cvDoc.filename}`
            : undefined
      const isPdf =
        mime === 'application/pdf' ||
        ('filename' in cvDoc && typeof cvDoc.filename === 'string' && /\.pdf$/i.test(cvDoc.filename)) ||
        (typeof candidateUrl === 'string' && /\.pdf(\?|$)/i.test(candidateUrl))
      if (isPdf && candidateUrl) {
        cvFileUrl = candidateUrl
      }
    }

    const heroSkills: Array<{ id: string; name: string; iconKey?: string; category?: string }> = []
    if (Array.isArray(d.heroSkills)) {
      for (const s of d.heroSkills) {
        if (typeof s === 'object' && s !== null && 'name' in s) {
          heroSkills.push({
            id: String((s as { id?: string }).id || ''),
            name: String((s as { name: string }).name),
            iconKey: (s as { iconKey?: string }).iconKey,
            category: (s as { category?: string }).category,
          })
        }
      }
    }

    const metrics: Array<{ value: string; label: string }> = []
    if (Array.isArray(d.metrics)) {
      for (const m of d.metrics) {
        if (typeof m === 'object' && m !== null && 'value' in m && 'label' in m) {
          metrics.push({
            value: String((m as { value: string }).value),
            label: String((m as { label: string }).label),
          })
        }
      }
    }

    const rawSocials = Array.isArray(d.socialLinks) ? d.socialLinks : []
    const socialLinks = rawSocials
      .filter((s): s is { network: string; url: string; username?: string } => typeof s === 'object' && s !== null && 'network' in s && 'url' in s)
      .map((s) => ({
        network: String(s.network),
        url: String(s.url),
        username: s.username ? String(s.username) : undefined,
      }))

    const ogImageUrl = resolveMediaUrl(d.ogImage)

    const rawFunCaptions = Array.isArray(d.heroFunCaptions) ? d.heroFunCaptions : []
    const heroFunCaptions = rawFunCaptions
      .map((item) => {
        if (typeof item === 'string') return item.trim()
        if (item && typeof item === 'object' && 'text' in item) {
          return String((item as { text?: unknown }).text || '').trim()
        }
        return ''
      })
      .filter(Boolean)

    const rawNavLinks = Array.isArray(d.navLinks) ? d.navLinks : []
    const navLinks: NavLinkItem[] = rawNavLinks
      .filter((n): n is { label?: unknown; href?: unknown; enabled?: unknown } => typeof n === 'object' && n !== null && 'label' in n && 'href' in n)
      .map((n) => ({
        label: String(n.label || '').trim(),
        href: String(n.href || '').trim(),
        enabled: n.enabled !== false,
      }))
      .filter((n) => n.label && n.href && n.enabled !== false)

    const rawFooterLinks = Array.isArray(d.footerLinks) ? d.footerLinks : []
    const footerLinks: NavLinkItem[] = rawFooterLinks
      .filter((n): n is { label?: unknown; href?: unknown } => typeof n === 'object' && n !== null && 'label' in n && 'href' in n)
      .map((n) => ({
        label: String(n.label || '').trim(),
        href: String(n.href || '').trim(),
      }))
      .filter((n) => n.label && n.href)

    return {
      greeting: d.greeting ? String(d.greeting) : fallback.greeting,
      fullName: d.fullName ? String(d.fullName) : fallback.fullName,
      jobTitle: d.jobTitle ? String(d.jobTitle) : fallback.jobTitle,
      shortBio: d.shortBio ? String(d.shortBio) : fallback.shortBio,
      location: d.location ? String(d.location) : fallback.location,
      availability: d.availability ? String(d.availability) : fallback.availability,
      avatarUrl: avatarUrl || fallback.avatarUrl,
      heroSkills: heroSkills.length > 0 ? heroSkills : fallback.heroSkills,
      heroFunCaptions: heroFunCaptions.length > 0 ? heroFunCaptions : undefined,
      aboutTitle: d.aboutTitle ? String(d.aboutTitle) : fallback.aboutTitle,
      fullBio: d.fullBio || fallback.fullBio,
      cvSummary: d.cvSummary ? String(d.cvSummary) : undefined,
      metrics: metrics.length > 0 ? metrics : fallback.metrics,
      email: d.email ? String(d.email) : fallback.email,
      socialLinks: socialLinks.length > 0 ? socialLinks : fallback.socialLinks,
      cvFileUrl,
      accentColor: d.accentColor ? String(d.accentColor) : fallback.accentColor,
      motionIntensity: (d.motionIntensity as 'subtle' | 'expressive' | 'reduced') || fallback.motionIntensity,
      navLinks: navLinks.length > 0 ? navLinks : undefined,
      footerLinks: footerLinks.length > 0 ? footerLinks : undefined,
      footerNote: d.footerNote ? String(d.footerNote) : undefined,
      seo: {
        metaTitle: d.metaTitle ? String(d.metaTitle) : undefined,
        metaDescription: d.metaDescription ? String(d.metaDescription) : undefined,
        keywords: d.keywords ? String(d.keywords) : undefined,
        ogImageUrl,
      },
    }
  } catch {
    return fallback
  }
}

export async function getProfileData(locale: Locale = 'es'): Promise<ProfileData> {
  if (!process.env.DATABASE_URI) return getFallbackProfile()

  try {
    const payload = await getPayload({ config })
    const profile = await payload.findGlobal({
      slug: 'profile',
      locale,
    })

    if (!profile) return getFallbackProfile()

    const avatarUrl =
      profile.avatar && typeof profile.avatar === 'object' && 'url' in profile.avatar
        ? (profile.avatar as { url?: string }).url
        : cvJson.basics.image

    return {
      fullName: profile.fullName || cvJson.basics.name,
      jobTitle: profile.jobTitle || cvJson.basics.label,
      shortBio: profile.shortBio || cvJson.basics.summary,
      location: profile.location || 'Colombia',
      email: profile.email || cvJson.basics.email,
      availability: profile.availability || 'open_to_work',
      socialLinks: (
        (profile.socialLinks || []) as Array<{
          network: string
          url: string
          username?: string | null
        }>
      ).map((s) => ({
        network: s.network,
        url: s.url,
        username: s.username || undefined,
      })),
      avatarUrl,
    }
  } catch {
    return getFallbackProfile()
  }
}

export async function getHomePageLayout(locale: Locale = 'es'): Promise<HomePageBlock[]> {
  if (!process.env.DATABASE_URI) return getFallbackLayout()

  try {
    const payload = await getPayload({ config })
    const home = await payload.findGlobal({
      slug: 'home-page',
      locale,
    })

    if (home?.layout && Array.isArray(home.layout) && home.layout.length > 0) {
      return home.layout as HomePageBlock[]
    }
    return getFallbackLayout()
  } catch {
    return getFallbackLayout()
  }
}

export async function getPageBySlug(
  slug: string,
  locale: Locale = 'es',
  draft = false
): Promise<PageData | null> {
  const isHome = slug === 'home' || slug === 'inicio'

  if (!process.env.DATABASE_URI) {
    if (isHome) {
      return {
        id: 'fallback-home',
        title: 'Inicio',
        slug: 'home',
        layout: [
          { blockType: 'hero', enabled: true, greeting: 'Hola, soy', variant: 'split', showAvailabilityBadge: true, showContactCta: true, showCvCta: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'hero' } },
          { blockType: 'about', enabled: true, eyebrow: '01 // PERFIL', title: 'Sobre Mí & Trayectoria', showMetrics: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'sobre-mi' } },
          { blockType: 'projects', enabled: true, eyebrow: '02 // PROYECTOS SELECCIONADOS', title: 'Proyectos Destacados', limit: 6, onlyFeatured: true, blockSettings: { spacing: 'normal', backgroundVariant: 'grid', anchorId: 'proyectos' } },
          { blockType: 'experience', enabled: true, eyebrow: '03 // TRAYECTORIA PROFESIONAL', title: 'Experiencia Laboral', limit: 5, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'experiencia' } },
          { blockType: 'techStack', enabled: true, eyebrow: '04 // ARSENAL TECNOLÓGICO', title: 'Stack & Herramientas', blockSettings: { spacing: 'normal', backgroundVariant: 'dots', anchorId: 'stack' } },
          { blockType: 'contact', enabled: true, eyebrow: '05 // CONTACTO & LEADS', title: '¿Tienes un proyecto en mente?', showDirectEmail: true, blockSettings: { spacing: 'spacious', backgroundVariant: 'glow', anchorId: 'contacto' } },
        ],
      }
    }
    return null
  }

  try {
    const payload = await getPayload({ config })
    const whereCondition: Where = {
      slug: { equals: slug },
    }
    if (!draft) {
      whereCondition._status = { equals: 'published' }
    }

    const res = await payload.find({
      collection: 'pages',
      where: whereCondition,
      locale,
      draft,
      limit: 1,
      depth: 2,
    })

    if (res.docs && res.docs.length > 0) {
      const doc = res.docs[0] as unknown as {
        id: string | number
        title: string
        slug: string
        layout: PageBlock[]
      }
      const layout = Array.isArray(doc.layout) ? [...doc.layout] : []
      // Ensure blogFeed is present on home if the page hasn't configured one yet
      if (isHome && !layout.some((b) => b.blockType === 'blogFeed')) {
        const blogBlock: PageBlock = {
          blockType: 'blogFeed',
          enabled: true,
          title: locale === 'en' ? 'Articles & Technical Notes' : 'Artículos y Notas Técnicas',
          limit: 3,
        }
        const contactIdx = layout.findIndex((b) => b.blockType === 'contact')
        if (contactIdx >= 0) {
          layout.splice(contactIdx, 0, blogBlock)
        } else {
          layout.push(blogBlock)
        }
      }
      return {
        id: String(doc.id),
        title: doc.title,
        slug: doc.slug,
        layout,
      }
    }

    if (isHome) {
      return {
        id: 'fallback-home',
        title: 'Inicio',
        slug: 'home',
        layout: [
          { blockType: 'hero', enabled: true, greeting: 'Hola, soy', variant: 'split', showAvailabilityBadge: true, showContactCta: true, showCvCta: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'hero' } },
          { blockType: 'about', enabled: true, eyebrow: '01 // PERFIL', title: 'Sobre Mí & Trayectoria', showMetrics: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'sobre-mi' } },
          { blockType: 'projects', enabled: true, eyebrow: '02 // PROYECTOS SELECCIONADOS', title: 'Proyectos Destacados', limit: 6, onlyFeatured: true, blockSettings: { spacing: 'normal', backgroundVariant: 'grid', anchorId: 'proyectos' } },
          { blockType: 'experience', enabled: true, eyebrow: '03 // TRAYECTORIA PROFESIONAL', title: 'Experiencia Laboral', limit: 5, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'experiencia' } },
          { blockType: 'techStack', enabled: true, eyebrow: '04 // ARSENAL TECNOLÓGICO', title: 'Stack & Herramientas', blockSettings: { spacing: 'normal', backgroundVariant: 'dots', anchorId: 'stack' } },
          { blockType: 'contact', enabled: true, eyebrow: '05 // CONTACTO & LEADS', title: '¿Tienes un proyecto en mente?', showDirectEmail: true, blockSettings: { spacing: 'spacious', backgroundVariant: 'glow', anchorId: 'contacto' } },
        ],
      }
    }

    return null
  } catch {
    return isHome
      ? {
          id: 'fallback-home',
          title: 'Inicio',
          slug: 'home',
          layout: [
            { blockType: 'hero', enabled: true, greeting: 'Hola, soy', variant: 'split', showAvailabilityBadge: true, showContactCta: true, showCvCta: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'hero' } },
            { blockType: 'about', enabled: true, eyebrow: '01 // PERFIL', title: 'Sobre Mí & Trayectoria', showMetrics: true, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'sobre-mi' } },
            { blockType: 'projects', enabled: true, eyebrow: '02 // PROYECTOS SELECCIONADOS', title: 'Proyectos Destacados', limit: 6, onlyFeatured: true, blockSettings: { spacing: 'normal', backgroundVariant: 'grid', anchorId: 'proyectos' } },
            { blockType: 'experience', enabled: true, eyebrow: '03 // TRAYECTORIA PROFESIONAL', title: 'Experiencia Laboral', limit: 5, blockSettings: { spacing: 'normal', backgroundVariant: 'default', anchorId: 'experiencia' } },
            { blockType: 'techStack', enabled: true, eyebrow: '04 // ARSENAL TECNOLÓGICO', title: 'Stack & Herramientas', blockSettings: { spacing: 'normal', backgroundVariant: 'dots', anchorId: 'stack' } },
            { blockType: 'contact', enabled: true, eyebrow: '05 // CONTACTO & LEADS', title: '¿Tienes un proyecto en mente?', showDirectEmail: true, blockSettings: { spacing: 'spacious', backgroundVariant: 'glow', anchorId: 'contacto' } },
          ],
        }
      : null
  }
}

export async function getProjectsData(locale: Locale = 'es', limit = 6, onlyFeatured = false): Promise<ProjectItem[]> {
  if (!process.env.DATABASE_URI) return getFallbackProjects(limit, onlyFeatured)

  try {
    const payload = await getPayload({ config })
    const where: Where = {
      _status: { equals: 'published' },
    }
    if (onlyFeatured) {
      where.featured = { equals: true }
    }

    const res = await payload.find({
      collection: 'projects',
      where,
      limit,
      sort: 'order',
      locale,
      depth: 2,
    })

    if (!res.docs || res.docs.length === 0) {
      return getFallbackProjects(limit, onlyFeatured)
    }

    const mapped = res.docs.map((doc) => {
      const d = doc as Record<string, unknown>
      const techStack: string[] = []
      if (Array.isArray(d.techStack)) {
        for (const s of d.techStack) {
          if (typeof s === 'object' && s !== null && 'name' in s) {
            techStack.push(String((s as { name: string }).name))
          } else {
            techStack.push(String(s))
          }
        }
      }

      let imageUrl = resolveMediaUrl(d.coverImage)
      if (!imageUrl) {
        const key = `${String(d.slug || '')} ${String(d.title || '')}`.toLowerCase()
        if (key.includes('bafflelab')) {
          imageUrl = '/mockups/bafflelab.jpg'
        } else if (key.includes('econolab')) {
          imageUrl = '/mockups/econolab.png'
        } else if (key.includes('la-casita-de-papel') || key.includes('casita de papel')) {
          imageUrl = '/mockups/la-casita-de-papel.png'
        } else if (key.includes('evengain')) {
          imageUrl = '/mockups/evengain.png'
        } else if (key.includes('creator-bundle-files') || key.includes('bc-files')) {
          imageUrl = '/mockups/creator-bundle-files.png'
        } else if (key.includes('urbanestia')) {
          imageUrl = '/mockups/urbanestia.png'
        } else if (key.includes('joshtin')) {
          imageUrl = '/mockups/joshtinc.png'
        }
      }

      return {
        id: String(d.id),
        title: String(d.title || ''),
        slug: String(d.slug || ''),
        summary: String(d.summary || ''),
        featured: Boolean(d.featured),
        order: Number(d.order || 0),
        techStack,
        liveUrl: d.liveUrl ? String(d.liveUrl) : undefined,
        githubUrl: d.githubUrl ? String(d.githubUrl) : undefined,
        imageUrl,
      }
    })

    const hasBaffleLab = mapped.some((p) => `${p.slug} ${p.title}`.toLowerCase().includes('bafflelab'))
    if (!hasBaffleLab) {
      const baffleLabEntry: ProjectItem = {
        id: 'bafflelab-3d',
        title: 'BaffleLab 3D',
        slug: 'bafflelab-3d',
        summary:
          locale === 'en'
            ? 'Interactive 3D editor for learning and designing 2-way DIY studio monitors, featuring sealed and bass-reflex acoustic simulation, collision checks, IndexedDB persistence, and cut-ready SVG/DXF/CSV blueprints.'
            : 'Editor 3D interactivo para aprender y diseñar monitores de estudio DIY de dos vías, con simulación acústica sellada y bass-reflex, detección de colisiones, persistencia en IndexedDB y planos exportables SVG/DXF/PDF/CSV.',
        featured: true,
        order: 0,
        techStack: ['React', 'TypeScript', 'Three.js', 'Vite', 'Tailwind CSS', 'Zustand'],
        liveUrl: 'https://bafflelab.joshtin.tech',
        githubUrl: 'https://github.com/joshtin2505/bafflelab-3d',
        imageUrl: '/mockups/bafflelab.jpg',
      }
      return [baffleLabEntry, ...mapped].slice(0, limit)
    }

    return mapped
  } catch {
    return getFallbackProjects(limit, onlyFeatured)
  }
}

export async function getExperiencesData(locale: Locale = 'es', limit = 5): Promise<ExperienceItem[]> {
  if (!process.env.DATABASE_URI) return getFallbackExperiences(limit)

  try {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'experiences',
      limit,
      sort: 'order',
      locale,
      depth: 1,
    })

    if (!res.docs || res.docs.length === 0) {
      return getFallbackExperiences(limit)
    }

    const mapped = res.docs.map((doc) => {
      const d = doc as Record<string, unknown>
      const achievements: string[] = []
      if (Array.isArray(d.achievements)) {
        for (const a of d.achievements) {
          if (typeof a === 'object' && a !== null && 'item' in a) {
            achievements.push(String((a as { item: string }).item))
          }
        }
      }

      const techStack: string[] = []
      if (Array.isArray(d.techStack)) {
        for (const s of d.techStack) {
          if (typeof s === 'object' && s !== null && 'name' in s) {
            techStack.push(String((s as { name: string }).name))
          }
        }
      }

      return {
        id: String(d.id),
        company: String(d.company || ''),
        role: String(d.role || ''),
        startDate: String(d.startDate || ''),
        endDate: d.endDate ? String(d.endDate) : undefined,
        isCurrent: Boolean(d.isCurrent),
        summary: d.summary ? String(d.summary) : undefined,
        achievements,
        techStack,
        companyUrl: d.companyUrl ? String(d.companyUrl) : undefined,
        order: Number(d.order ?? 0),
      }
    })

    const parseDateScore = (dateStr?: string) => {
      if (!dateStr) return 0
      const match = dateStr.match(/(\d{4})(?:[-/](\d{1,2}))?/)
      if (!match) {
        const parsed = Date.parse(dateStr)
        return Number.isNaN(parsed) ? 0 : parsed
      }
      const year = Number(match[1])
      const month = match[2] ? Number(match[2]) : 1
      return year * 100 + month
    }

    return mapped.sort((a, b) => {
      if ((a.order ?? 0) !== (b.order ?? 0)) {
        return (a.order ?? 0) - (b.order ?? 0)
      }
      const startDiff = parseDateScore(b.startDate) - parseDateScore(a.startDate)
      if (startDiff !== 0) return startDiff
      if (a.isCurrent !== b.isCurrent) {
        return a.isCurrent ? -1 : 1
      }
      return parseDateScore(b.endDate) - parseDateScore(a.endDate)
    })
  } catch {
    return getFallbackExperiences(limit)
  }
}

export async function getSkillsData(): Promise<SkillCategoryGroup[]> {
  if (!process.env.DATABASE_URI) return getFallbackSkills()

  try {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'skills',
      limit: 100,
      sort: 'order',
    })

    if (!res.docs || res.docs.length === 0) {
      return getFallbackSkills()
    }

    const categoryMap: Record<string, Array<{ name: string; proficiency?: string; iconKey?: string }>> = {
      Frontend: [],
      Backend: [],
      'Cloud & DevOps': [],
      Herramientas: [],
    }

    for (const s of res.docs) {
      const cat =
        s.category === 'frontend'
          ? 'Frontend'
          : s.category === 'backend'
          ? 'Backend'
          : s.category === 'cloud-devops'
          ? 'Cloud & DevOps'
          : 'Herramientas'

      if (!categoryMap[cat]) categoryMap[cat] = []
      categoryMap[cat].push({
        name: s.name,
        proficiency: s.proficiency || undefined,
        iconKey: s.iconKey || undefined,
      })
    }

    return Object.entries(categoryMap)
      .filter(([, list]) => list.length > 0)
      .map(([category, skills]) => ({ category, skills }))
  } catch {
    return getFallbackSkills()
  }
}

function getFallbackEducation(): EducationItem[] {
  return (cvJson.education || []).map((e, idx) => ({
    id: `edu-${idx}`,
    institution: e.institution,
    area: e.area,
    studyType: (e as { studyType?: string }).studyType || undefined,
    startDate: e.startDate,
    endDate: e.endDate || undefined,
    isCurrent: !e.endDate,
    url: (e as { url?: string }).url || undefined,
    order: idx,
  }))
}

export async function getEducationData(locale: Locale = 'es'): Promise<EducationItem[]> {
  if (!process.env.DATABASE_URI) return getFallbackEducation()

  try {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'education',
      limit: 20,
      sort: 'order',
      locale,
    })

    if (!res.docs || res.docs.length === 0) {
      return getFallbackEducation()
    }

    return res.docs
      .map((doc) => {
        const d = doc as Record<string, unknown>
        return {
          id: String(d.id),
          institution: String(d.institution || ''),
          area: String(d.area || ''),
          studyType: d.studyType ? String(d.studyType) : undefined,
          startDate: String(d.startDate || ''),
          endDate: d.endDate ? String(d.endDate) : undefined,
          isCurrent: Boolean(d.isCurrent),
          summary: d.summary ? String(d.summary) : undefined,
          url: d.url ? String(d.url) : undefined,
          order: Number(d.order ?? 0),
        }
      })
      .sort((a, b) => {
        if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0)
        return String(b.startDate).localeCompare(String(a.startDate))
      })
  } catch {
    return getFallbackEducation()
  }
}

function mapPostDoc(doc: Record<string, unknown>, includeContent = false): BlogPostItem {
  const tags: string[] = []
  if (Array.isArray(doc.tags)) {
    for (const t of doc.tags) {
      if (typeof t === 'object' && t !== null && 'tag' in t) {
        const rawTag = (t as { tag?: unknown }).tag
        if (typeof rawTag === 'string' && rawTag.trim()) {
          tags.push(rawTag.trim())
        }
      }
    }
  }

  const coverImageUrl = resolveMediaUrl(doc.coverImage)
  const ogImageUrl = resolveMediaUrl(doc.ogImage)

  const relatedProjects: Array<{ id: string; title: string; slug: string }> = []
  if (Array.isArray(doc.relatedProjects)) {
    for (const rp of doc.relatedProjects) {
      if (typeof rp === 'object' && rp !== null && 'title' in rp) {
        relatedProjects.push({
          id: String((rp as { id?: string | number }).id || ''),
          title: String((rp as { title: string }).title),
          slug: String((rp as { slug?: string }).slug || ''),
        })
      }
    }
  }

  return {
    id: String(doc.id),
    title: String(doc.title || ''),
    slug: String(doc.slug || ''),
    publishedAt: doc.publishedAt ? String(doc.publishedAt) : undefined,
    updatedAt: doc.updatedAt ? String(doc.updatedAt) : undefined,
    excerpt: String(doc.excerpt || ''),
    category: doc.category ? String(doc.category) : undefined,
    series: doc.series ? String(doc.series) : undefined,
    featured: Boolean(doc.featured),
    tags,
    readTime: Number(doc.readTime || 3),
    coverImageUrl,
    content: includeContent ? doc.content : undefined,
    relatedProjects: relatedProjects.length > 0 ? relatedProjects : undefined,
    seo: {
      metaTitle: doc.metaTitle ? String(doc.metaTitle) : undefined,
      metaDescription: doc.metaDescription ? String(doc.metaDescription) : undefined,
      canonicalUrl: doc.canonicalUrl ? String(doc.canonicalUrl) : undefined,
      ogImageUrl,
    },
  }
}

export async function getLatestPosts(locale: Locale = 'es', limit = 3): Promise<BlogPostItem[]> {
  if (!process.env.DATABASE_URI) return []

  try {
    const payload = await getPayload({ config })
    const nowIso = new Date().toISOString()
    const res = await payload.find({
      collection: 'posts',
      where: {
        and: [
          { _status: { equals: 'published' } },
          {
            or: [
              { publishedAt: { less_than_equal: nowIso } },
              { publishedAt: { exists: false } },
            ],
          },
        ],
      },
      limit,
      sort: '-publishedAt',
      locale,
      depth: 1,
    })

    return (res.docs || []).map((doc) => mapPostDoc(doc as Record<string, unknown>, false))
  } catch {
    return []
  }
}

export const getPostsData = getLatestPosts

export async function getPostBySlug(slug: string, locale: Locale = 'es'): Promise<BlogPostItem | null> {
  if (!process.env.DATABASE_URI) return null

  try {
    const payload = await getPayload({ config })
    const nowIso = new Date().toISOString()
    const res = await payload.find({
      collection: 'posts',
      where: {
        and: [
          { slug: { equals: slug } },
          { _status: { equals: 'published' } },
          {
            or: [
              { publishedAt: { less_than_equal: nowIso } },
              { publishedAt: { exists: false } },
            ],
          },
        ],
      },
      limit: 1,
      locale,
      depth: 2,
    })

    if (!res.docs || res.docs.length === 0) return null
    return mapPostDoc(res.docs[0] as Record<string, unknown>, true)
  } catch {
    return null
  }
}
