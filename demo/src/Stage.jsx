import { useEffect, useRef, useState } from 'react'
import { site } from '../../src/content/live.js'

/** Loads the 3D stage after the words are on screen. `picture` stands in where 3D is not available. */
export default function Stage({ models, poses, onReady, picture, rootSelector }) {
  const canvas = useRef(null)
  const [failed, setFailed] = useState(false)
  const latest = useRef({ poses, onReady })
  latest.current = { poses, onReady }
  const names = models.join()

  useEffect(() => {
    let stage = null
    let gone = false
    import('./stage.js').then(({ openStage }) => {
      if (gone) return
      const el = canvas.current
      stage = openStage(el, { look: site.look, models: names.split(','), poses: (...a) => latest.current.poses(...a), root: (rootSelector && el.closest(rootSelector)) || el.parentElement })
      if (!stage) return setFailed(true)
      el.classList.add('is-on')
      latest.current.onReady?.(stage)
    }).catch(() => !gone && setFailed(true))
    return () => { gone = true; latest.current.onReady?.(null); stage?.close() }
  }, [names, rootSelector])

  return failed ? <img className="stage-still" src={picture} alt="" /> : <canvas ref={canvas} className="stage" aria-hidden="true" />
}
