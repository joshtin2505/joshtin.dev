import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Justin Castro Perez — Joshtin.tech',
    short_name: 'Joshtin.tech',
    description:
      'Portafolio de Justin Castro Perez (Joshtin). Desarrollo web de cero a producción, automatización de procesos y optimización de software con apoyo de IA.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090D14',
    theme_color: '#090D14',
    lang: 'es',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  }
}
