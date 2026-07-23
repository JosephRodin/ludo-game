'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface Testimonial {
  id: string
  quote: string
  name: string
  title: string | null
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[]
}

function getCardsPerView() {
  if (typeof window === 'undefined') return 3
  const width = window.innerWidth
  if (width <= 640) return 1
  if (width <= 960) return 2
  return 3
}

export default function TestimonialCarousel({ testimonials }: TestimonialCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])
  // Fixed default (matches SSR's `typeof window === 'undefined'` fallback) so the
  // client's first render matches the server's — the real value is set client-side
  // in the resize effect below, right after mount.
  const [cardsPerView, setCardsPerView] = useState(3)
  const [activePage, setActivePage] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const pageCount = Math.max(1, Math.ceil(testimonials.length / cardsPerView))

  const updateState = useCallback(() => {
    const track = trackRef.current
    if (!track) return

    setAtStart(track.scrollLeft <= 4)
    setAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 4)

    const cards = cardRefs.current.filter((el): el is HTMLElement => el !== null)
    let closestIndex = 0
    let closestDistance = Infinity
    cards.forEach((card, index) => {
      const distance = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    })
    setActivePage(Math.round(closestIndex / cardsPerView))
  }, [cardsPerView])

  useEffect(() => {
    const handleResize = () => setCardsPerView(getCardsPerView())
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    updateState()
  }, [cardsPerView, updateState])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let timer: ReturnType<typeof setTimeout>
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(updateState, 80)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [updateState])

  const scrollToPage = (page: number) => {
    const track = trackRef.current
    const cards = cardRefs.current.filter((el): el is HTMLElement => el !== null)
    if (!track || cards.length === 0) return
    const index = Math.min(page * cardsPerView, cards.length - 1)
    const card = cards[index]
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
  }

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' })
  }

  if (testimonials.length === 0) return null

  return (
    <div className="testimonial-carousel">
      <div className="section-head reveal">
        <div className="head-copy">
          <p className="eyebrow">Student Voices</p>
          <h2>What practitioners say.</h2>
        </div>
        <div className="carousel-nav">
          <button
            type="button"
            className="nav-btn"
            aria-label="Previous testimonials"
            onClick={() => scrollByPage(-1)}
            disabled={atStart}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="nav-btn"
            aria-label="Next testimonials"
            onClick={() => scrollByPage(1)}
            disabled={atEnd}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="testimonial-track" ref={trackRef}>
        {testimonials.map((t, index) => (
          <article
            key={t.id}
            className="quote-card"
            ref={(el) => {
              cardRefs.current[index] = el
            }}
          >
            <p>&quot;{t.quote}&quot;</p>
            <strong>{t.name}</strong>
            <span>{t.title ?? ''}</span>
          </article>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="carousel-dots">
          {Array.from({ length: pageCount }).map((_, index) => (
            <button
              key={index}
              type="button"
              className={`dot${index === activePage ? ' active' : ''}`}
              aria-label={`Go to testimonials page ${index + 1}`}
              onClick={() => scrollToPage(index)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
