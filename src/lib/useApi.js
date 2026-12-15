import { useEffect, useState } from 'react'
import { api } from './api.js'

/** Carga una ruta GET. slow avisa cuando el servidor gratuito está despertando. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, path: null })
  const [slow, setSlow] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const abort = new AbortController()
    const timer = setTimeout(() => setSlow(true), 4000)
    setSlow(false)
    setState({ data: null, error: null, path })
    api(path, { signal: abort.signal })
      .then((data) => setState({ data, error: null, path }))
      .catch((error) => error.name !== 'AbortError' && setState({ data: null, error, path }))
      .finally(() => clearTimeout(timer))
    return () => { abort.abort(); clearTimeout(timer) }
  }, [path, attempt])

  const fresh = state.path === path
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    slow,
    retry: () => setAttempt((n) => n + 1),
  }
}
