'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Copy, Download, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils'
import type { Locale } from '@/lib/payload/queries'

interface CurriculumToolbarProps {
  email?: string
  cvFileUrl?: string
  locale?: Locale
}

export default function CurriculumToolbar({
  email,
  cvFileUrl,
  locale = 'es',
}: CurriculumToolbarProps) {
  const dict = getDictionary(locale)
  const [copied, setCopied] = React.useState(false)
  const timeoutRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopyEmail = async () => {
    if (!email) return
    let success = false

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email)
        success = true
      } catch {
        success = false
      }
    }

    if (!success && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = email
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        success = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        success = false
      }
    }

    if (success) {
      setCopied(true)
      toast.success(dict.curriculum.emailCopied)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } else {
      toast.error(dict.contact.copyError)
    }
  }

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }

  return (
    <div className="mb-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <Link
        href={localizePath('/', locale)}
        className="inline-flex w-fit items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        <span>{dict.curriculum.backToPortfolio}</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        {email && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyEmail}
            className={cn(
              'gap-1.5 text-xs font-medium',
              copied
                ? 'border-primary/50 bg-primary/10 text-primary'
                : 'hover:border-primary/45 hover:text-primary'
            )}
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            <span>{copied ? dict.curriculum.emailCopied : dict.curriculum.copyEmail}</span>
          </Button>
        )}

        {cvFileUrl && (
          <Link
            href={cvFileUrl}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'gap-1.5 text-xs font-medium hover:border-primary/45 hover:text-primary'
            )}
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>{dict.curriculum.downloadPdf}</span>
          </Link>
        )}

        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={handlePrint}
          className="gap-1.5 text-xs font-medium"
        >
          <Printer className="size-3.5" aria-hidden="true" />
          <span>{dict.curriculum.printPdf}</span>
        </Button>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? `${dict.curriculum.emailCopied}: ${email}` : ''}
      </span>
    </div>
  )
}
