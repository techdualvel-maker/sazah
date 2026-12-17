import { useEffect, useRef } from 'react'
import { brand, home } from '../content/site.js'
import { ButtonLink, TextLink } from './Button.jsx'
import Logo from './Logo.jsx'

/** Plain silk, with a soft light that follows the pointer and reveals the gold woven into it. */
export default function Hero() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rest = () => (el.clientWidth < 900 ? { x: 0.72, y: 0.2 } : { x: 0.75, y: 0.5 })
    let at = rest()
    let pointer = null
    let frame = 0
    let visible = false

    const paint = () => {
      el.style.setProperty('--x', `${(at.x * 100).toFixed(2)}%`)
      el.style.setProperty('--y', `${(at.y * 100).toFixed(2)}%`)
    }
    const tick = (time) => {
      const idle = rest()
      const goal = pointer ?? { x: idle.x + Math.sin(time / 3800) * 0.05, y: idle.y + Math.cos(time / 4700) * 0.06 }
      at = { x: at.x + (goal.x - at.x) * 0.06, y: at.y + (goal.y - at.y) * 0.06 }
      paint()
      frame = visible ? requestAnimationFrame(tick) : 0
    }
    const move = (event) => {
      if (event.pointerType !== 'mouse') return
      const box = el.getBoundingClientRect()
      pointer = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }
      if (still) { at = pointer; paint() }
    }
    const leave = () => { pointer = null }
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame && !still) frame = requestAnimationFrame(tick)
    })

    paint()
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    watch.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <section className="hero" ref={root}>
      <div className="hero-gold" aria-hidden="true" />
      <div className="hero-body wrap">
        <div className="hero-brand">
          <Logo />
          <p>{brand.tagline}</p>
        </div>
        <div className="hero-copy">
          <h1>{home.hero.title}</h1>
          <p>{home.hero.text}</p>
          <div className="actions">
            <ButtonLink to="/products">View the products</ButtonLink>
            <TextLink to="/about">Read our story</TextLink>
          </div>
        </div>
      </div>
      <p className="hero-hint" aria-hidden="true">{home.hero.hint}</p>
    </section>
  )
}
