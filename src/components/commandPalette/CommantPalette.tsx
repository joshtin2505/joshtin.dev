'use client'

import { type SVGProps, type JSX, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import {
  BookOpenIcon,
  BriefcaseIcon,
  CopyIcon,
  FileTextIcon,
  FolderGit2Icon,
  Grid3X3Icon,
  HomeIcon,
  LanguagesIcon,
  LayersIcon,
  MailIcon,
  MoonIcon,
  PrinterIcon,
  SunIcon,
  UserIcon,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import cvJson from '@/mocks/cv.json'
import type { Locale } from '@/lib/payload/queries'
import { getDictionary } from '@/lib/i18n/dictionary'
import { localizePath, stripLocalePrefix } from '@/lib/i18n/routing'

interface SocialKeymap {
  title: string
  url: string
  section: string
  hotKey: string
  // eslint-disable-next-line no-unused-vars
  icon: (props: SVGProps<SVGSVGElement>) => JSX.Element
}

interface CommantPaletteProps {
  locale?: Locale
  socials?: SocialKeymap[]
  email?: string
}

function CommantPalette({ locale = 'es', socials, email }: CommantPaletteProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const dict = getDictionary(locale)

  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isBlueprint, setIsBlueprint] = useState(false)
  const lastFocusedRef = useRef<HTMLElement | null>(null)

  const contactEmail = email || cvJson.basics.email

  const navigationItems = useMemo(
    () => [
      {
        label: dict.commandPalette.items.home,
        href: localizePath('/#hero', locale),
        icon: HomeIcon,
        keywords: 'hero inicio home top',
      },
      {
        label: dict.commandPalette.items.about,
        href: localizePath('/#sobre-mi', locale),
        icon: UserIcon,
        keywords: 'about bio perfil sobre mi',
      },
      {
        label: dict.commandPalette.items.projects,
        href: localizePath('/#proyectos', locale),
        icon: FolderGit2Icon,
        keywords: 'projects work portfolio proyectos',
      },
      {
        label: dict.commandPalette.items.experience,
        href: localizePath('/#experiencia', locale),
        icon: BriefcaseIcon,
        keywords: 'experience jobs work experiencia',
      },
      {
        label: dict.commandPalette.items.stack,
        href: localizePath('/#stack', locale),
        icon: LayersIcon,
        keywords: 'skills tech stack herramientas tools',
      },
      {
        label: dict.commandPalette.items.contact,
        href: localizePath('/#contacto', locale),
        icon: MailIcon,
        keywords: 'contact email hire contacto',
      },
      {
        label: dict.commandPalette.items.blog,
        href: localizePath('/blog', locale),
        icon: BookOpenIcon,
        keywords: 'articles posts writing blog articulos notas',
      },
      {
        label: dict.commandPalette.items.cv,
        href: localizePath('/curriculum', locale),
        icon: FileTextIcon,
        keywords: 'cv resume hoja de vida curriculum',
      },
    ],
    [dict.commandPalette.items, locale]
  )

  useEffect(() => {
    setMounted(true)
    setIsBlueprint(document.documentElement.dataset.blueprint === 'true')
  }, [])

  const restoreFocus = useCallback(() => {
    const prev = lastFocusedRef.current
    if (prev && prev.isConnected) {
      requestAnimationFrame(() => {
        prev.focus()
      })
    }
    lastFocusedRef.current = null
  }, [])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        lastFocusedRef.current = document.activeElement as HTMLElement | null
        setIsBlueprint(document.documentElement.dataset.blueprint === 'true')
      }
      setOpen(nextOpen)
      if (!nextOpen) {
        restoreFocus()
      }
    },
    [restoreFocus]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((prev) => {
          const next = !prev
          if (next) {
            lastFocusedRef.current = document.activeElement as HTMLElement | null
            setIsBlueprint(document.documentElement.dataset.blueprint === 'true')
          } else {
            restoreFocus()
          }
          return next
        })
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [restoreFocus])

  const closeAndRun = useCallback((action: () => void) => {
    setOpen(false)
    action()
  }, [])

  const handleNavigate = useCallback(
    (href: string) => {
      closeAndRun(() => {
        const hashIdx = href.indexOf('#')
        const normalizedCurrent = stripLocalePrefix(pathname || '/')
        if (hashIdx >= 0 && normalizedCurrent === '/') {
          const rawId = href.slice(hashIdx + 1)
          const target =
            rawId === 'hero'
              ? document.getElementById('hero') || document.getElementById('inicio')
              : document.getElementById(rawId)
          const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth'

          if (target) {
            target.scrollIntoView({ behavior, block: 'start' })
            window.history.replaceState(null, '', `#${target.id}`)
            return
          }
          if (rawId === 'hero') {
            window.scrollTo({ top: 0, behavior })
            return
          }
        }
        router.push(href)
      })
    },
    [closeAndRun, pathname, router]
  )

  const handleCopyEmail = useCallback(() => {
    closeAndRun(async () => {
      try {
        await navigator.clipboard.writeText(contactEmail)
        toast.success(dict.contact.copiedAnnouncement, {
          description: contactEmail,
        })
      } catch {
        const textArea = document.createElement('textarea')
        textArea.value = contactEmail
        textArea.setAttribute('readonly', '')
        textArea.style.position = 'fixed'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.select()
        const copied = document.execCommand('copy')
        document.body.removeChild(textArea)

        if (copied) {
          toast.success(dict.contact.copiedAnnouncement, {
            description: contactEmail,
          })
        } else {
          toast.error(dict.contact.copyError)
        }
      }
    })
  }, [closeAndRun, contactEmail, dict.contact.copiedAnnouncement, dict.contact.copyError])

  const handleToggleBlueprint = useCallback(() => {
    closeAndRun(() => {
      const next = document.documentElement.dataset.blueprint !== 'true'
      document.documentElement.dataset.blueprint = next ? 'true' : 'false'
      setIsBlueprint(next)
      toast.info(
        next ? dict.commandPalette.blueprintOnToast : dict.commandPalette.blueprintOffToast,
        {
          description: next
            ? dict.commandPalette.blueprintDescOn
            : dict.commandPalette.blueprintDescOff,
        }
      )
    })
  }, [closeAndRun, dict.commandPalette])

  const handleToggleTheme = useCallback(() => {
    closeAndRun(() => {
      const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
      setTheme(nextTheme)
      toast.info(
        locale === 'en'
          ? nextTheme === 'dark'
            ? 'Dark theme enabled'
            : 'Light theme enabled'
          : nextTheme === 'dark'
            ? 'Tema oscuro activado'
            : 'Tema claro activado'
      )
    })
  }, [closeAndRun, locale, resolvedTheme, setTheme])

  const handleSwitchLanguage = useCallback(() => {
    closeAndRun(() => {
      const nextLocale: Locale = locale === 'es' ? 'en' : 'es'
      document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`
      document.documentElement.lang = nextLocale
      const currentPath = pathname || '/'
      const hash = typeof window !== 'undefined' ? window.location.hash : ''
      const search = typeof window !== 'undefined' ? window.location.search : ''
      router.push(`${localizePath(currentPath, nextLocale)}${search}${hash}`)
    })
  }, [closeAndRun, locale, pathname, router])

  const handleOpenExternal = useCallback(
    (url: string) => {
      closeAndRun(() => {
        window.open(url, '_blank', 'noopener,noreferrer')
      })
    },
    [closeAndRun]
  )

  const handlePrint = useCallback(() => {
    closeAndRun(() => {
      requestAnimationFrame(() => window.print())
    })
  }, [closeAndRun])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <CommandDialog open={open} onOpenChange={handleOpenChange}>
      <DialogTitle className="sr-only">{dict.commandPalette.title}</DialogTitle>
      <DialogDescription className="sr-only">
        {dict.commandPalette.description}
      </DialogDescription>

      <CommandInput
        placeholder={dict.commandPalette.placeholder}
        className="text-popover-foreground placeholder:text-muted-foreground"
      />

      <CommandList className="bg-popover text-popover-foreground border-t border-border">
        <CommandEmpty className="py-8 text-center text-sm text-muted-foreground">
          {dict.commandPalette.empty}
        </CommandEmpty>

        <CommandGroup heading={dict.commandPalette.navigationGroup}>
          {navigationItems.map(({ label, href, icon: Icon, keywords }) => (
            <CommandItem
              key={href}
              value={`${label} ${keywords}`}
              onSelect={() => handleNavigate(href)}
              className="cursor-pointer gap-2.5"
            >
              <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
              <span>{label}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={dict.commandPalette.actionsGroup}>
          <CommandItem
            value="copiar correo copy email contacto clipboard"
            onSelect={handleCopyEmail}
            className="cursor-pointer gap-2.5"
          >
            <CopyIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>{dict.commandPalette.copyEmail}</span>
            <CommandShortcut className="font-mono tracking-normal">{contactEmail}</CommandShortcut>
          </CommandItem>

          <CommandItem
            value="cambiar idioma switch language english spanish espanol locale i18n"
            onSelect={handleSwitchLanguage}
            className="cursor-pointer gap-2.5"
          >
            <LanguagesIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>{dict.commandPalette.switchLang}</span>
            <CommandShortcut className="font-mono tracking-normal">
              {locale === 'es' ? 'ES → EN' : 'EN → ES'}
            </CommandShortcut>
          </CommandItem>

          <CommandItem
            value="modo blueprint arquitectonico architectural grid bloques debug layout"
            onSelect={handleToggleBlueprint}
            className="cursor-pointer gap-2.5"
          >
            <Grid3X3Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>
              {isBlueprint
                ? dict.commandPalette.toggleBlueprintOff
                : dict.commandPalette.toggleBlueprintOn}
            </span>
            <CommandShortcut className="font-mono tracking-normal">
              {isBlueprint ? 'ON' : 'OFF'}
            </CommandShortcut>
          </CommandItem>

          <CommandItem
            value="cambiar tema switch theme claro oscuro dark light apariencia"
            onSelect={handleToggleTheme}
            className="cursor-pointer gap-2.5"
          >
            {isDark ? (
              <SunIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            ) : (
              <MoonIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            )}
            <span>
              {isDark ? dict.commandPalette.themeToLight : dict.commandPalette.themeToDark}
            </span>
          </CommandItem>

          {pathname?.includes('curriculum') && (
            <CommandItem
              value="imprimir curriculum print resume pdf cv"
              onSelect={handlePrint}
              className="cursor-pointer gap-2.5"
            >
              <PrinterIcon className="size-4 text-muted-foreground" aria-hidden="true" />
              <span>{dict.commandPalette.printCv}</span>
              <CommandShortcut className="font-mono tracking-normal">Ctrl + P</CommandShortcut>
            </CommandItem>
          )}
        </CommandGroup>

        {socials && socials.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading={dict.commandPalette.socialGroup}>
              {socials.map((social) => {
                const Icon = social.icon
                return (
                  <CommandItem
                    key={`${social.title}-${social.url}`}
                    value={`${social.title} social perfil profile link enlace`}
                    onSelect={() => handleOpenExternal(social.url)}
                    className="cursor-pointer gap-2.5"
                  >
                    <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    <span>{social.title}</span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  )
}

export default CommantPalette
