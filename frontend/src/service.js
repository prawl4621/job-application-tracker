// Only safe reads can be replayed. Never repeat an uncertain form submission.
const origin = import.meta.env.VITE_API_ORIGIN || ''
const pause = ms => new Promise(resolve => setTimeout(resolve, ms))
export async function readJSON(path, options = {}) {
  const deadline = Date.now() + 95000
  while (true) {
    try {
      const res = await fetch(origin + path, { ...options, cache: 'no-store', signal: AbortSignal.timeout(15000) })
      if (res.status < 500 && res.headers.get('content-type')?.includes('application/json')) return res
    } catch (error) {
      if (error.name !== 'TimeoutError' && error.name !== 'TypeError') throw error
    }
    if (Date.now() >= deadline) throw Error('Connection unavailable. Please try again.')
    await pause(3000)
  }
}
let pending
let readyUntil = 0
export function ready(path) {
  if (!origin || readyUntil > Date.now()) return Promise.resolve()
  if (!pending) pending = readJSON(path).then(async res => {
    if (!res.ok || (await res.json()).status !== 'ok') throw Error('Please try again.')
    readyUntil = Date.now() + 60000
  }).finally(() => { pending = null })
  return pending
}
