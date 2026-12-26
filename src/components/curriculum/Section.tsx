import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionProps {
  title?: string
  children: ReactNode
  id?: string
  className?: string
}

function Section({ title, children, id = '', className }: SectionProps) {
  return (
    <section
      id={id || undefined}
      className={cn(
        'w-full mb-4 last:mb-0 print:mb-2 print:last:mb-0',
        className
      )}
    >
      {title && (
        <h2 className="font-sans text-[13px] font-bold uppercase tracking-[0.06em] text-foreground border-b border-foreground/75 pb-0.5 mb-2 print:text-[10px] print:text-black print:border-black print:mb-1">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

export default Section
