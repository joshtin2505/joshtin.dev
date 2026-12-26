'use client'

import * as React from 'react'
import { useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

interface AmbientParticlesProps {
  className?: string
  /** Pointer interaction radius in CSS pixels */
  linkRadius?: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  colorIndex: 0 | 1 | 2
  alpha: number
}

interface ThemePalette {
  dots: readonly [string, string, string]
  lineRgb: string
  pointerLineRgb: string
  maxDotAlpha: number
  pairLineAlpha: number
  pointerLineAlpha: number
}

const DARK_PALETTE: ThemePalette = {
  dots: ['96, 165, 250', '251, 191, 36', '203, 213, 225'],
  lineRgb: '96, 165, 250',
  pointerLineRgb: '251, 191, 36',
  maxDotAlpha: 0.68,
  pairLineAlpha: 0.24,
  pointerLineAlpha: 0.42,
}

const LIGHT_PALETTE: ThemePalette = {
  dots: ['20, 72, 199', '217, 119, 6', '51, 65, 85'],
  lineRgb: '20, 72, 199',
  pointerLineRgb: '217, 119, 6',
  maxDotAlpha: 0.56,
  pairLineAlpha: 0.19,
  pointerLineAlpha: 0.34,
}

const DEFAULT_LINK_RADIUS = 105

function getParticleCount(width: number): number {
  return width < 768 ? 16 : 30
}

function seedParticles(count: number, width: number, height: number): Particle[] {
  const list: Particle[] = []
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const speed = 0.08 + Math.random() * 0.16
    const mod = i % 5
    const colorIndex: 0 | 1 | 2 = mod < 2 ? 0 : mod < 3 ? 1 : 2
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.2 + Math.random() * 1.15,
      colorIndex,
      alpha: 0.45 + Math.random() * 0.55,
    })
  }
  return list
}

export function AmbientParticles({
  className,
  linkRadius = DEFAULT_LINK_RADIUS,
}: AmbientParticlesProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const shouldReduceMotion = useReducedMotion()

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const container = canvas.parentElement ?? canvas

    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let isDark = document.documentElement.classList.contains('dark')
    let isVisible = true
    let isTabActive = !document.hidden
    let rafId: number | null = null
    let pointerActive = false
    const pointer = { x: -9999, y: -9999 }

    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    let canTrackPointer = finePointerMq.matches

    const getPalette = (): ThemePalette => (isDark ? DARK_PALETTE : LIGHT_PALETTE)

    const drawFrame = (advance: boolean) => {
      if (width <= 0 || height <= 0) return
      const palette = getPalette()
      const maxDistSq = linkRadius * linkRadius

      ctx.clearRect(0, 0, width, height)

      if (advance) {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i]
          p.x += p.vx
          p.y += p.vy

          if (p.x < -8) p.x = width + 8
          else if (p.x > width + 8) p.x = -8

          if (p.y < -8) p.y = height + 8
          else if (p.y > height + 8) p.y = -8
        }
      }

      // Architectural connections between nearby nodes
      ctx.lineWidth = 0.85
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i]
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq)
            const opacity = (1 - dist / linkRadius) * palette.pairLineAlpha
            ctx.strokeStyle = `rgba(${palette.lineRgb}, ${opacity.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Micro-connections toward pointer within linkRadius
      if (!shouldReduceMotion && canTrackPointer && pointerActive) {
        ctx.lineWidth = 1.05
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i]
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq)
            const opacity = (1 - dist / linkRadius) * palette.pointerLineAlpha
            ctx.strokeStyle = `rgba(${palette.pointerLineRgb}, ${opacity.toFixed(3)})`
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }
      }

      // Draw crisp constellation nodes
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        const rgb = palette.dots[p.colorIndex]
        let boostedAlpha = p.alpha * palette.maxDotAlpha

        if (!shouldReduceMotion && canTrackPointer && pointerActive) {
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < maxDistSq) {
            const proximity = 1 - Math.sqrt(distSq) / linkRadius
            boostedAlpha = Math.min(isDark ? 0.88 : 0.76, boostedAlpha + proximity * 0.3)
          }
        }

        // Soft translucent halo for cobalt & amber accent nodes
        if (p.colorIndex === 0 || p.colorIndex === 1) {
          ctx.fillStyle = `rgba(${rgb}, ${(boostedAlpha * 0.2).toFixed(3)})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.radius * 3.1, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.fillStyle = `rgba(${rgb}, ${boostedAlpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const tick = () => {
      if (!isVisible || !isTabActive || shouldReduceMotion) {
        rafId = null
        return
      }
      drawFrame(true)
      rafId = requestAnimationFrame(tick)
    }

    const startLoopIfAllowed = () => {
      if (shouldReduceMotion) {
        drawFrame(false)
        return
      }
      if (isVisible && isTabActive && rafId === null) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const nextWidth = Math.max(0, Math.round(rect.width))
      const nextHeight = Math.max(0, Math.round(rect.height))
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2)

      if (nextWidth === width && nextHeight === height && nextDpr === dpr) return

      const prevWidth = width
      const prevHeight = height
      width = nextWidth
      height = nextHeight
      dpr = nextDpr

      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (width > 0 && height > 0) {
        const targetCount = getParticleCount(width)
        if (
          particles.length === 0 ||
          particles.length !== targetCount ||
          prevWidth <= 0 ||
          prevHeight <= 0
        ) {
          particles = seedParticles(targetCount, width, height)
        } else {
          const scaleX = width / prevWidth
          const scaleY = height / prevHeight
          for (const p of particles) {
            p.x *= scaleX
            p.y *= scaleY
          }
        }
      }

      drawFrame(false)
    }

    resize()

    const resizeObserver = new ResizeObserver(() => {
      resize()
    })
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible && isTabActive) {
          startLoopIfAllowed()
        } else {
          stopLoop()
        }
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(canvas)

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark')
      if (nextDark !== isDark) {
        isDark = nextDark
        drawFrame(false)
      }
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    const onVisibilityChange = () => {
      isTabActive = !document.hidden
      if (isVisible && isTabActive) {
        startLoopIfAllowed()
      } else {
        stopLoop()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const onFinePointerChange = (e: MediaQueryListEvent) => {
      canTrackPointer = e.matches
      if (!canTrackPointer) pointerActive = false
    }
    finePointerMq.addEventListener('change', onFinePointerChange)

    const onPointerMove = (e: PointerEvent) => {
      if (!canTrackPointer || shouldReduceMotion) return
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointerActive =
        pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height
    }

    const onPointerLeave = () => {
      pointerActive = false
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerleave', onPointerLeave, { passive: true })

    if (shouldReduceMotion) {
      drawFrame(false)
    } else {
      startLoopIfAllowed()
    }

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      themeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      finePointerMq.removeEventListener('change', onFinePointerChange)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [linkRadius, shouldReduceMotion])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  )
}
