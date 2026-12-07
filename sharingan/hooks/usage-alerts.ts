// usage-alerts.ts: how rogue-context-bar shows the usage limits, for every mod
// that shows them. Copy this file into your mod's hooks folder and leave it as
// it is; scripts/sync-shared.sh keeps the copies in step.

/** Alert colour: `warning` (yellow) from `warn` %, `error` (red) from `danger` %, none below. */
export type Alert = 'warning' | 'error' | undefined

/** A usage-limit window turns yellow from 70 % and red from 90 %. */
export const LIMIT_ALERT = { warn: 70, danger: 90 } as const

/** The context percentage turns yellow from 45 % and red from 60 %. */
export const CONTEXT_ALERT = { warn: 45, danger: 60 } as const

export function alertOf(percent: number, at: { warn: number; danger: number }): Alert {
  if (percent >= at.danger) return 'error'
  if (percent >= at.warn) return 'warning'
  return undefined
}

/**
 * When a limit window resets: `04:10` today, `Fri 20:00` on another day, with
 * the weekday from `days` (Sunday first). `null` with no valid reset.
 */
export function resetClock(resetsAt: string | null | undefined, days: readonly string[], now = new Date()): string | null {
  if (resetsAt === null || resetsAt === undefined) return null
  const at = new Date(resetsAt)
  if (Number.isNaN(at.getTime())) return null
  const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
  const isToday = at.toDateString() === now.toDateString()

  return isToday ? time : `${days[at.getDay()] ?? ''} ${time}`.trim()
}
