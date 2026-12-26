import { ImageResponse } from 'next/og'

export const size = {
  width: 180,
  height: 180,
}
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0B111C 0%, #090D14 100%)',
          borderRadius: 36,
          border: '4px solid #3B82F6',
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#F8FAFC',
            fontSize: 78,
            fontWeight: 800,
            letterSpacing: -4,
            fontFamily: 'monospace',
          }}
        >
          {'</>'}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            right: 28,
            width: 18,
            height: 18,
            borderRadius: 9999,
            background: '#F59E0B',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
