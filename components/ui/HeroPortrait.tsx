'use client'

import { useRef } from 'react'

interface HeroPortraitProps {
  src: string
  alt: string
}

// Circular portrait framed by animated SVG strokes, with a light pointer-driven tilt.
export default function HeroPortrait({ src, alt }: HeroPortraitProps) {
  const ref = useRef<HTMLDivElement>(null)

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`)
    el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`)
  }

  function onLeave() {
    const el = ref.current
    if (!el) return
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
  }

  return (
    <div className="hero-portrait" ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="hero-portrait-glow" aria-hidden="true" />
      <div className="hero-portrait-tilt">
        <svg className="hero-portrait-rings" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <linearGradient id="heroRingGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4EBD8" />
              <stop offset="55%" stopColor="#D4C4A8" />
              <stop offset="100%" stopColor="#9DBE9E" />
            </linearGradient>
          </defs>
          {/* Outer ring draws itself once on load */}
          <circle className="ring ring-draw" cx="100" cy="100" r="97" pathLength="100" />
          {/* Orbiting accent arcs */}
          <g className="ring-orbit">
            <circle className="ring ring-arc" cx="100" cy="100" r="91" pathLength="100" />
          </g>
          <g className="ring-orbit reverse">
            <circle className="ring ring-dots" cx="100" cy="100" r="85" pathLength="100" />
          </g>
        </svg>
        <div className="hero-portrait-photo">
          <img src={src} alt={alt} />
        </div>
      </div>
    </div>
  )
}
