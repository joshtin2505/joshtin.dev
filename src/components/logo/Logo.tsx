import Link from 'next/link'
import './Logo.css'
import { Code2Icon } from 'lucide-react'

function Logo() {
  return (
    <Link
      href="/"
      className="logo cursor-pointer flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md group"
      aria-label="Ir al inicio de Joshtin.tech"
    >
      <span
        aria-hidden="true"
        className="inline-flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105"
      >
        <Code2Icon className="size-4" />
      </span>
      <span className="titleLogo text-lg font-display font-bold tracking-[-0.03em] text-foreground">
        Joshtin<span className="text-primary">.</span>tech
      </span>
    </Link>
  )
}

export default Logo
