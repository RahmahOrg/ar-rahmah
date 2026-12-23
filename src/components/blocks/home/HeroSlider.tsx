'use client'
/* The home hero photo (figure.hero-photo). One picture: a still photo with the scroll parallax. Two or more (Hero
 * laman utama › Gambar tambahan): a slider that cross-fades every 6 s with a slow zoom ("Ken Burns"), dots, arrows and
 * a pause button. It waits while the pointer or keyboard focus is on it and while the tab is hidden; with "reduce
 * motion" it never moves by itself (the buttons still work). Server-rendered with slide 1 showing, so it works
 * without JS. Styles: .hero-photo / .hero-slides in style.css. */
import { useCallback, useEffect, useState } from 'react'
import type { ImgFit } from '@/lib/format'

export type HeroSlide = { src: string; alt: string; width?: number; height?: number; fit?: ImgFit; caption?: string | null }

const EVERY_MS = 6000

export function HeroSlider({ slides, priority }: { slides: HeroSlide[]; priority: boolean }) {
  const n = slides.length
  const [i, setI] = useState(0)
  const [hold, setHold] = useState(false) // pointer / focus inside
  const [paused, setPaused] = useState(false) // pause button
  const [still, setStill] = useState(false) // prefers-reduced-motion

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setStill(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n])

  useEffect(() => {
    if (n < 2 || hold || paused || still) return
    const t = window.setInterval(() => {
      if (!document.hidden) setI((x) => (x + 1) % n)
    }, EVERY_MS)
    return () => window.clearInterval(t)
  }, [n, hold, paused, still, i])

  const imgProps = (s: HeroSlide, k: number) => ({
    ...(s.fit ?? {}),
    src: s.src,
    alt: s.alt,
    width: s.width ?? 1600,
    height: s.height ?? 721,
    ...(k === 0 && priority ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const }),
  })

  if (n < 2) {
    const s = slides[0]
    return (
      <figure className="hero-photo">
        <div className="frame" data-parallax>
          <img {...imgProps(s, 0)} alt={s.alt} />
        </div>
        {s.caption ? <figcaption>{s.caption}</figcaption> : null}
      </figure>
    )
  }

  const cur = slides[i]
  return (
    <figure
      className="hero-photo is-slider"
      aria-roledescription="carousel"
      aria-label="Gambar kegiatan"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false)
      }}
    >
      <div className="frame" data-parallax>
        <div className="hero-slides">
          {slides.map((s, k) => (
            <img
              key={s.src + k}
              {...imgProps(s, k)}
              alt={s.alt}
              className={k === i ? 'is-on' : undefined}
              aria-hidden={k === i ? undefined : true}
            />
          ))}
        </div>
        <div className="hero-arrows">
          <button type="button" className="hero-arrow" aria-label="Gambar sebelumnya" onClick={() => go(i - 1)}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="hero-arrow" aria-label="Gambar seterusnya" onClick={() => go(i + 1)}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div className="hero-slider-bar">
        <div className="hero-dots">
          {slides.map((s, k) => (
            <button
              key={k}
              type="button"
              className={k === i ? 'hero-dot is-on' : 'hero-dot'}
              aria-label={`Gambar ${k + 1} daripada ${n}`}
              aria-current={k === i ? 'true' : undefined}
              onClick={() => go(k)}
            >
              {k === i && !paused && !still ? <span key={i} className="hero-dot-fill" style={{ animationPlayState: hold ? 'paused' : 'running' }} /> : null}
            </button>
          ))}
        </div>
        {!still ? (
          <button type="button" className="hero-pause" aria-label={paused ? 'Main slider' : 'Jeda slider'} onClick={() => setPaused((p) => !p)}>
            {paused ? (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" /></svg>
            )}
          </button>
        ) : null}
      </div>
      {slides.some((s) => s.caption) ? <figcaption aria-live="polite">{cur.caption || '\u00a0'}</figcaption> : null}
    </figure>
  )
}
