import Section from '../Section'
import { getDictionary } from '@/lib/i18n/dictionary'
import type { Locale, SkillCategoryGroup } from '@/lib/payload/queries'

interface SkillsProps {
  skillsGroups: SkillCategoryGroup[]
  locale?: Locale
}

export default function Skills({ skillsGroups, locale = 'es' }: SkillsProps) {
  const nonEmptyGroups = skillsGroups.filter((group) => group.skills.length > 0)
  if (nonEmptyGroups.length === 0) return null

  const dict = getDictionary(locale)

  return (
    <Section id="cv-skills" title={dict.curriculum.skillsTitle}>
      <ul className="space-y-1 text-[12.5px] leading-snug text-foreground/90 print:space-y-0.5 print:text-[9px] print:leading-[1.22] print:text-black">
        {nonEmptyGroups.map((group) => {
          const categoryLabel = dict.stack.categories[group.category] || group.category
          const skillNames = group.skills.map((skill) => skill.name).join(', ')

          return (
            <li key={group.category} className="break-inside-avoid">
              <strong className="font-semibold text-foreground print:text-black">
                {categoryLabel}:
              </strong>{' '}
              {skillNames}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
