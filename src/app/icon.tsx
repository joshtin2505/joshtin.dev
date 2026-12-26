import fs from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'

export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  const avatarPath = path.join(process.cwd(), 'public', 'media', 'Avatar.jpg')
  const avatarData = fs.readFileSync(avatarPath).toString('base64')
  const avatarSrc = `data:image/jpeg;base64,${avatarData}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 9999,
          overflow: 'hidden',
          background: '#090D14',
          border: '1.5px solid #3B82F6',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarSrc}
          alt="Justin Castro Perez"
          width={32}
          height={32}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
