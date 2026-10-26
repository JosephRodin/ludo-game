'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import VideoTestimonialCard from '@/components/ui/VideoTestimonialCard'

export interface VideoItem {
  id: string
  title: string
  videoUrl: string
  poster: string | null
}

interface VideoTestimonialsProps {
  videos: VideoItem[]
  layout: 'grid' | 'carousel'
}

function getCardsPerView() {
  if (typeof window === 'undefined') return 3
  const width = window.innerWidth
  if (width <= 800) return 1
  if (width <= 1024) return 2
  return 3
}

// Grid: one column per video up to four, then wraps. Carousel: scrolling track
// with arrows and dots. The admin picks per page which one to use.
export default function VideoTestimonials({ videos, layout }: VideoTestimonialsProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [cardsPerView, setCardsPerView] = useState(3)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [activePage, setActivePage] = useState(0)

  const pageCount = Math.max(1, Math.ceil(videos.length / cardsPerView))

  const updateState = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setAtStart(track.scrollLeft <= 4)
    setAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 4)
    const page = Math.round(track.scrollLeft / Math.max(1, track.clientWidth))
    setActivePage(Math.min(page, pageCount - 1))
  }, [pageCount])

  useEffect(() => {
    if (layout !== 'carousel') return
    const handleResize = () => {
      setCardsPerView(getCardsPerView())
      updateState()
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [layout, updateState])

  useEffect(() => {
    const track = trackRef.current
    if (layout !== 'carousel' || !track) return
    let timer: ReturnType<typeof setTimeout>
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(updateState, 80)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    updateState()
    return () => {
      clearTimeout(timer)
      track.removeEventListener('scroll', onScroll)
    }
  }, [layout, updateState, videos.length])

  if (videos.length === 0) return null

  if (layout === 'grid') {
    return (
      <div className="video-grid" style={{ ['--video-cols' as string]: Math.min(videos.length, 4) }}>
        {videos.map((v) => (
          <VideoTestimonialCard key={v.id} src={v.videoUrl} poster={v.poster} label={v.title} />
        ))}
      </div>
    )
  }

  const scrollByPage = (direction: 1 | -1) =>
    trackRef.current?.scrollBy({ left: direction * trackRef.current.clientWidth, behavior: 'smooth' })
  const scrollToPage = (page: number) =>
    trackRef.current?.scrollTo({ left: page * trackRef.current.clientWidth, behavior: 'smooth' })

  return (
    <div className="video-carousel">
      <div className="video-carousel-track" ref={trackRef}>
        {videos.map((v) => (
          <div key={v.id} className="video-carousel-item">
            <VideoTestimonialCard src={v.videoUrl} poster={v.poster} label={v.title} />
          </div>
        ))}
      </div>
      {pageCount > 1 && (
        <div className="video-carousel-controls">
          <button type="button" className="nav-btn" aria-label="Previous videos" onClick={() => scrollByPage(-1)} disabled={atStart}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="carousel-dots">
            {Array.from({ length: pageCount }).map((_, index) => (
              <button
                key={index}
                type="button"
                className={`dot${index === activePage ? ' active' : ''}`}
                aria-label={`Go to video page ${index + 1}`}
                onClick={() => scrollToPage(index)}
              />
            ))}
          </div>
          <button type="button" className="nav-btn" aria-label="Next videos" onClick={() => scrollByPage(1)} disabled={atEnd}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
