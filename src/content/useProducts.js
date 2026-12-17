import { useEffect, useState } from 'react'

const url = import.meta.env.VITE_PRODUCTS_URL || '/data/products.json'
let request

function load() {
  request ??= fetch(url)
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
  const [state, setState] = useState({ status: 'loading', items: [] })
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
