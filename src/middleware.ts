import { NextResponse, type NextRequest } from 'next/server'

const SKIP_PREFIXES = [
  '/admin',
  '/api',
  '/_next',
  '/media',
  '/mockups',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/icon',
  '/apple-icon',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    SKIP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ||
    /\.[a-zA-Z0-9]+$/.test(pathname) ||
    /(?:opengraph-image|twitter-image)(?:-[a-z0-9]+)?$/i.test(pathname)
  ) {
    return NextResponse.next()
  }

  // Canonicalize explicit `/es` prefix back to unprefixed Spanish URLs
  if (pathname === '/es' || pathname.startsWith('/es/')) {
    const stripped = pathname.slice(3) || '/'
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = stripped
    return NextResponse.redirect(redirectUrl, 308)
  }

  // English routes already carry the `[locale]` segment (including /en/opengraph-image)
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    return NextResponse.next()
  }

  // Default Spanish routes (and /opengraph-image, /twitter-image, /blog/.../opengraph-image)
  // stay clean in the address bar and rewrite internally to `/es/...`
  const rewriteUrl = request.nextUrl.clone()
  rewriteUrl.pathname = pathname === '/' ? '/es' : `/es${pathname}`
  return NextResponse.rewrite(rewriteUrl)
}

export const config = {
  matcher: [
    '/((?!admin|api|_next|media|mockups|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|icon|apple-icon|.*\\..*).*)',
  ],
}
