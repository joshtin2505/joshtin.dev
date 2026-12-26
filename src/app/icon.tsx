import { ImageResponse } from 'next/og'

export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#090D14',
          borderRadius: 7,
          border: '1.5px solid #3B82F6',
          color: '#60A5FA',
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: -1,
          fontFamily: 'monospace',
        }}
      >
        {'</>'}
      </div>
    ),
    { ...size }
  )
}
