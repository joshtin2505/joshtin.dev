import { ImageResponse } from 'next/og'
import { isValidLocale } from '@/lib/i18n/locale'
import { getPostBySlug } from '@/lib/payload/queries'

export const alt = 'Artículo en Joshtin.tech'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

interface PostOgImageProps {
  params: Promise<{ locale: string; slug: string }>
}

export default async function BlogPostOpenGraphImage({ params }: PostOgImageProps) {
  const { locale: rawLocale, slug } = await params
  const locale = isValidLocale(rawLocale) ? rawLocale : 'es'
  const isEn = locale === 'en'
  const post = await getPostBySlug(slug, locale)

  const title = post?.title || (isEn ? 'Technical Note' : 'Nota Técnica')
  const category = post?.category
    ? post.category.toUpperCase()
    : isEn
      ? 'ENGINEERING'
      : 'INGENIERÍA'
  const readTime = post?.readTime
    ? isEn
      ? `${post.readTime} MIN READ`
      : `${post.readTime} MIN DE LECTURA`
    : ''

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#090D14',
          backgroundImage:
            'linear-gradient(to right, rgba(59,130,246,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.07) 1px, transparent 1px), radial-gradient(circle at 88% 18%, rgba(245,158,11,0.18), transparent 42%), radial-gradient(circle at 12% 85%, rgba(59,130,246,0.2), transparent 45%)',
          backgroundSize: '48px 48px, 48px 48px, 100% 100%, 100% 100%',
          padding: '64px 72px',
          position: 'relative',
          color: '#F8FAFC',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            display: 'flex',
            background: 'linear-gradient(90deg, #F59E0B 0%, #3B82F6 100%)',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              display: 'flex',
              padding: '8px 18px',
              borderRadius: 9999,
              border: '1px solid rgba(245,158,11,0.45)',
              background: 'rgba(245,158,11,0.14)',
              fontSize: 18,
              fontWeight: 700,
              color: '#FCD34D',
              fontFamily: 'monospace',
            }}
          >
            {category}
          </div>
          {readTime ? (
            <div
              style={{
                display: 'flex',
                fontSize: 18,
                color: '#94A3B8',
                fontFamily: 'monospace',
              }}
            >
              {readTime}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: title.length > 58 ? 50 : 60,
            fontWeight: 800,
            letterSpacing: -1.8,
            lineHeight: 1.12,
            color: '#FFFFFF',
            maxWidth: 1020,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(148,163,184,0.22)',
            paddingTop: 24,
            fontSize: 22,
            color: '#CBD5E1',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                fontWeight: 800,
                color: '#FFFFFF',
                fontFamily: 'monospace',
              }}
            >
              {'</>'}
            </div>
            <span style={{ fontWeight: 600 }}>Justin Castro Perez</span>
          </div>
          <div style={{ display: 'flex', color: '#93C5FD', fontFamily: 'monospace' }}>
            joshtin.tech/blog
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
