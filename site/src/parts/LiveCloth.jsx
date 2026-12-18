import { useEffect, useRef, useState } from 'react'
import { hangCloth } from '../cloth.js'
import { COLOURS } from '../pieces.js'

/** The moving hijab. `fallback` is a still picture for browsers without WebGL. */
export default function LiveCloth({ fabric, tone, place, fallback }) {
  const canvas = useRef(null)
  const cloth = useRef(null)
  const first = useRef({ fabric, color: COLOURS[tone], place })
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    cloth.current = hangCloth(canvas.current, first.current)
    if (!cloth.current) setMissing(true)
    return () => cloth.current?.destroy()
  }, [])
  useEffect(() => { cloth.current?.set({ fabric, color: COLOURS[tone] }) }, [fabric, tone])

  if (missing) return <img className="cloth-still" src={fallback.src} alt={fallback.alt} />
  return <canvas className="cloth" ref={canvas} aria-hidden="true" />
}
