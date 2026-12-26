'use client'

import cvJson from '@/mocks/cv.json'
import CommantPalette from './CommantPalette'
import { SOCIAL_ICONS } from '@/lib/SocialIcons'
import type { Locale } from '@/lib/payload/queries'

interface KeyboardManagerProps {
  locale?: Locale
  email?: string
  socialLinks?: Array<{ network: string; url: string }>
}

function KeyboardManager({ locale = 'es', email, socialLinks }: KeyboardManagerProps) {
  const { basics } = cvJson
  const resolvedEmail = email || basics.email
  const resolvedProfiles =
    socialLinks && socialLinks.length > 0 ? socialLinks : basics.profiles

  const socialkeymaps = resolvedProfiles
    .map((profile) => {
      const { network, url } = profile
      const icon = SOCIAL_ICONS[network]
      if (!icon) return null
      const firstLetter = network[0].toUpperCase()
      return {
        title: locale === 'en' ? `Visit my ${network}` : `Visita mi ${network}`,
        url,
        section: 'Social',
        hotKey: `Ctrl+${firstLetter}`,
        icon,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return <CommantPalette locale={locale} socials={socialkeymaps} email={resolvedEmail} />
}

export default KeyboardManager
