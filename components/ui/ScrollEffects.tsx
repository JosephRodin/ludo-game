'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

export default function ScrollEffects() {
  const pathname = usePathname()

  // Progress bar + scroll listener: set up once for the life of the layout.
  useEffect(() => {
    const bar = document.createElement('div')
    bar.className = 'progress-bar'
    bar.setAttribute('aria-hidden', 'true')
    document.body.appendChild(bar)

    const updateProgress = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - doc.clientHeight
      const progress = scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0
      bar.style.width = `${progress}%`
    }
    window.addEventListener('scroll', updateProgress, { passive: true })
    updateProgress()

    return () => {
      window.removeEventListener('scroll', updateProgress)
      bar.remove()
    }
  }, [])

  // Reveal-on-scroll + tilt: re-wire whenever the route changes, since new
  // .reveal/[data-tilt] elements mount without this layout-level component remounting.
  useEffect(() => {
    const revealItems = document.querySelectorAll('.reveal:not(.is-visible)')
    let observer: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible')
              observer?.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.12 }
      )
      revealItems.forEach((item, index) => {
        ;(item as HTMLElement).style.transitionDelay = `${Math.min(index % 5, 4) * 55}ms`
        observer?.observe(item)
      })
    } else {
      revealItems.forEach((item) => item.classList.add('is-visible'))
    }

    const tiltCards = document.querySelectorAll<HTMLElement>('[data-tilt]')
    const cleanups: Array<() => void> = []
    tiltCards.forEach((card) => {
      const onMove = (event: MouseEvent) => {
        if (window.matchMedia('(pointer: coarse)').matches) return
        const rect = card.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top
        const rotateX = (y / rect.height - 0.5) * -4
        const rotateY = (x / rect.width - 0.5) * 4
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`
      }
      const onLeave = () => {
        card.style.transform = ''
      }
      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)
      cleanups.push(() => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      })
    })

    return () => {
      observer?.disconnect()
      cleanups.forEach((fn) => fn())
    }
  }, [pathname])

  return null
}
