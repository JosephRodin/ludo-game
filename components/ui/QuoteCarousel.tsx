'use client'

import { useEffect, useRef, useState } from 'react'

interface Quote {
  id: string
  quote: string
  name: string
  title: string | null
}

interface QuoteCarouselProps {
  quotes: Quote[]
}

const AUTOPLAY_MS = 5000
const SWIPE_THRESHOLD = 40

export default function QuoteCarousel({ quotes }: QuoteCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)

  const goTo = (index: number) => {
    setActiveIndex(((index % quotes.length) + quotes.length) % quotes.length)
  }

  // Depending on activeIndex restarts the 5s countdown on every change (autoplay
  // tick, dot click, or swipe) so a manual jump doesn't get cut short right after.
  useEffect(() => {
    if (isPaused || quotes.length <= 1) return
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % quotes.length)
    }, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [isPaused, quotes.length, activeIndex])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const deltaX = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
      goTo(activeIndex + (deltaX < 0 ? 1 : -1))
    }
    touchStartX.current = null
  }

  if (quotes.length === 0) return null

  return (
    <div
      className="quote-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="quote-carousel-track">
        {quotes.map((q, index) => (
          <div
            key={q.id}
            className={`quote-carousel-slide${index === activeIndex ? ' is-active' : ''}`}
            aria-hidden={index !== activeIndex}
          >
            <p className="quote-carousel-quote">&quot;{q.quote}&quot;</p>
            <p className="quote-carousel-name">
              <strong>{q.name}</strong>
              {q.title && (
                <>
                  <span className="quote-carousel-sep">|</span>
                  {q.title}
                </>
              )}
            </p>
          </div>
        ))}
      </div>
      <div className="quote-carousel-dots">
        {quotes.map((q, index) => (
          <button
            key={q.id}
            type="button"
            className={`quote-carousel-dot${index === activeIndex ? ' is-active' : ''}`}
            aria-label={`Show quote from ${q.name}`}
            aria-current={index === activeIndex}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </div>
  )
}
