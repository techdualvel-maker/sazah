import { useEffect, useState } from 'react'
import { site } from './live.js'

let request

function load() {
  if (site.items) return Promise.resolve(site.items)
  request ??= fetch('/data/products.json')
    .then((res) => {
      if (!res.ok) throw new Error(`Products request failed: ${res.status}`)
      return res.json()
    })
    .catch((error) => {
      request = undefined // let the next attempt try again
      throw error
    })
  return request
}

/** status is 'loading', 'ready' or 'error'. */
export function useProducts() {
  const [state, setState] = useState(() => (site.items ? { status: 'ready', items: site.items } : { status: 'loading', items: [] }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    load().then(
      (items) => active && setState({ status: 'ready', items }),
      () => active && setState({ status: 'error', items: [] }),
    )
    return () => { active = false }
  }, [attempt])

  return { ...state, retry: () => setAttempt((n) => n + 1) }
}
