import { useEffect } from 'react'
import { api, jsonBody } from './api'

export const guideNames = {
  games: 'Mini games', island: 'Savings Island', pet: 'Money Pet', life: 'Life Path',
  price: 'Price Guess', wrapped: 'Money Wrapped', events: 'Seasonal Events',
  hours: 'After Hours', map: 'Spending Map', debt: 'Debt Management',
}

const memory = new Map()
const key = (user, guide) => `budgetly:guide:v1:${user}:${guide}`
export const guidePath = guide => '/api/tutorial/features/' + guide

export function readDecision(user, guide) {
  const id = key(user, guide)
  try { return JSON.parse(localStorage.getItem(id)) || memory.get(id) }
  catch { return memory.get(id) }
}
function store(user, guide, decision) {
  const id = key(user, guide)
  memory.set(id, decision)
  try { localStorage.setItem(id, JSON.stringify(decision)) } catch { /* Keep this session usable. */ }
}
export function decide(user, guide, status) {
  if (readDecision(user, guide)?.status === 'completed') return
  store(user, guide, {status, pending: true})
  window.dispatchEvent(new Event('budgetly:guide-decision'))
}
export async function syncDecisions(user, signal) {
  for (const guide of Object.keys(guideNames)) {
    const decision = readDecision(user, guide)
    if (!decision?.pending || signal.aborted) continue
    try {
      const result = await api(guidePath(guide), {method:'PUT', signal, ...jsonBody({status:decision.status})})
      if (!signal.aborted && readDecision(user, guide)?.status === decision.status)
        store(user, guide, {status:result.status, pending:false})
    } catch { /* Retry outstanding decisions on reconnect, focus or the next interval. */ }
  }
}

export function useTutorialSync(user) {
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    const sync = () => { if (navigator.onLine !== false) void syncDecisions(user, controller.signal) }
    sync()
    const events = ['online','focus','budgetly:guide-decision']
    events.forEach(type => window.addEventListener(type,sync))
    const timer = setInterval(sync,60000)
    return () => {
      controller.abort()
      clearInterval(timer)
      events.forEach(type => window.removeEventListener(type,sync))
    }
  }, [user])
}

