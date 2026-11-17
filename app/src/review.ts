/* One-time rating request in the store apps (Google Play / App Store own sheet).
   Asked once, after real use: 5 times over at least 3 different days.
   The store decides whether the sheet actually shows. */
import { useEffect } from 'react'
import { nativeApp } from './native'

const KEY = 'reader.review'
type State = { n: number; days: string[]; asked?: boolean }

export function noteUse() {
  if (!nativeApp) return
  let s: State = { n: 0, days: [] }
  try {
    s = { ...s, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    /* fresh state */
  }
  if (s.asked) return
  const today = new Date().toISOString().slice(0, 10)
  s.n += 1
  if (!s.days.includes(today)) s.days = [...s.days, today].slice(-3)
  const ready = s.n >= 5 && s.days.length >= 3
  if (ready) s.asked = true
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage off: never ask rather than ask every time */
    return
  }
  if (ready) {
    setTimeout(() => {
      void import('@capacitor-community/in-app-review')
        .then(({ InAppReview }) => InAppReview.requestReview())
        .catch(() => {})
    }, 1500)
  }
}

/** Counts a reading session toward the ask when the reader closes after two minutes or more. */
export function useReadingSession() {
  useEffect(() => {
    const start = Date.now()
    return () => {
      if (Date.now() - start >= 120_000) noteUse()
    }
  }, [])
}
