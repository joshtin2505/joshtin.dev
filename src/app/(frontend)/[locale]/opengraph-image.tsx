import { ImageResponse } from 'next/og'
import { isValidLocale } from '@/lib/i18n/locale'

export const alt = 'Justin Castro Perez — Joshtin.tech'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

interface OgImageProps {
  params: Promise<{ locale: string }>
}

export default async function OpenGraphImage({ params }: OgImageProps) {
  const { locale: rawLocale } = await params
  const isEn = isValidLocale(rawLocale) && rawLocale === 'en'

  const role = isEn
    ? 'Software Engineer · Web, Product & AI'
    : 'Software Engineer · Desarrollo Web, Producto & IA'
  const tagline = isEn
    ? 'Taking web ideas from zero to production, automating workflows, and optimizing software.'
    : 'Ideas web de cero a producción, automatización de procesos y optimización de software.'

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
            'linear-gradient(to right, rgba(59,130,246,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.08) 1px, transparent 1px), radial-gradient(circle at 85% 20%, rgba(59,130,246,0.22), transparent 45%), radial-gradient(circle at 12% 90%, rgba(245,158,11,0.16), transparent 40%)',
          backgroundSize: '48px 48px, 48px 48px, 100% 100%, 100% 100%',
          padding: '64px 72px',
          position: 'relative',
          color: '#F8FAFC',
        }}
      >
        {/* Top corner accent bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            display: 'flex',
            background: 'linear-gradient(90deg, #3B82F6 0%, #60A5FA 60%, #F59E0B 100%)',
          }}
        />

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: '#3B82F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 800,
                color: '#FFFFFF',
                fontFamily: 'monospace',
              }}
            >
              {'</>'}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: -0.5,
                color: '#F8FAFC',
              }}
            >
              JOSHTIN.TECH
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 18px',
              borderRadius: 9999,
              border: '1px solid rgba(148,163,184,0.28)',
              background: 'rgba(15,23,42,0.75)',
              fontSize: 18,
              color: '#CBD5E1',
              fontFamily: 'monospace',
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 9999,
                background: '#F59E0B',
              }}
            />
            {isEn ? 'EN / ES · PORTFOLIO' : 'ES / EN · PORTAFOLIO'}
          </div>
        </div>

        {/* Center hero copy */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 960 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 78,
              fontWeight: 800,
              letterSpacing: -2.5,
              lineHeight: 1.04,
              color: '#FFFFFF',
            }}
          >
            Justin Castro Perez
          </div>

          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '10px 22px',
              borderRadius: 9999,
              border: '1px solid rgba(59,130,246,0.45)',
              background: 'rgba(59,130,246,0.14)',
              fontSize: 26,
              fontWeight: 600,
              color: '#93C5FD',
              fontFamily: 'monospace',
            }}
          >
            {role}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 28,
              lineHeight: 1.38,
              color: '#CBD5E1',
              marginTop: 6,
            }}
          >
            {tagline}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(148,163,184,0.2)',
            paddingTop: 24,
            fontSize: 21,
            color: '#94A3B8',
            fontFamily: 'monospace',
          }}
        >
          <div style={{ display: 'flex' }}>Cartagena, CO · UTC-5</div>
          <div style={{ display: 'flex', color: '#E2E8F0' }}>joshtin.tech</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
