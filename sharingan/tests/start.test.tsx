import { expect, test } from 'claude-code/testing'

const usage = (percent: number) => ({
  value: { startedAt: 0, context: { tokens: percent * 2000, window: 200000, percent }, rateLimits: [] },
})

test('session.start fija Santomoe al 60 %', async ($, on) => {
  const sets: { backdrop?: { scene?: string } }[] = []
  on('command.register', (_, e) => ({ value: { command: (e as { name: string }).name } }))
  on('session.usage', () => usage(60))
  on('theme.set', (_, e) => { sets.push(e as never); return { value: { isDrawn: true, requestId: 't' } } })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(1)
  expect(sets[0]?.backdrop?.scene).toBe('etapa-3-auto')
})

test('al pasar del 10 % al 90 % entra en Mangekyō, avisa y ofrece Kai', async ($, on) => {
  const toasts: string[] = []
  on('command.register', (_, e) => ({ value: { command: (e as { name: string }).name } }))
  on('session.usage', () => usage(10))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', (_, e) => { toasts.push(String((e as { text?: string }).text ?? e)); return { value: undefined } })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.session.measure({ context: { tokens: 180000, window: 200000, percent: 90 }, rateLimits: [], changed: ['context'] })
  expect(toasts.length).toBe(1)
  expect(toasts[0]?.includes('Mangekyō')).toBe(true)

  const ui = await $.ui.mount({ plugin: 'sharingan', component: 'AbovePrompt', surface: 'terminal', props: { hasSurvey: false } } as never)
  expect((await ui.find({ type: 'Text', text: /Mangekyō/ })) !== undefined).toBe(true)
  expect((await ui.find({ type: 'Button', key: 'kai' } as never)) !== undefined).toBe(true)
  await ui.unmount()
})

test('el modo claro pinta papel washi y fija el esquema claro', { options: { modo: 'claro' } }, async ($, on) => {
  const sets: { overrideColorScheme?: string }[] = []
  on('command.register', (_, e) => ({ value: { command: (e as { name: string }).name } }))
  on('session.usage', () => usage(5))
  on('theme.set', (_, e) => { sets.push(e as never); return { value: { isDrawn: true, requestId: 't' } } })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets[0]?.overrideColorScheme).toBe('light')

  const ui = await $.ui.mount({ plugin: 'sharingan', component: 'Backdrop', surface: 'desktop', props: { scene: 'etapa-1-claro', plugin: 'sharingan', glass: false } } as never)
  const svg = (await ui.find({ type: 'Svg' } as never)) as { props?: { source?: string } } | undefined
  expect(svg?.props?.source?.includes('--ground: #F3EBE6')).toBe(true)
  expect(svg?.props?.source?.includes('prefers-color-scheme')).toBe(false)
  await ui.unmount()
})

test('/kai deja Kai pendiente y encarga el /compact al terminar el turno', async ($, on) => {
  const runs: string[] = []
  on('ui.log', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('command.run', { command: 'compact' }, (_, e) => {
    runs.push(e.args)
    return { text: 'compacted' }
  })
  on('turn.complete', () => ({ text: '' }))

  const answer = await $.command.run({ command: 'kai', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as never)
  expect(answer.text?.startsWith('解 Kai')).toBe(true)
  expect(runs.length).toBe(0)

  await $.turn.complete({ reason: 'answer', answer: 'listo', durationMs: 1, isAborted: false, turnId: 't1' } as never)
  for (let i = 0; i < 20 && runs.length === 0; i++) {
    await Promise.resolve()
  }
  expect(runs.length).toBe(1)
  expect(runs[0]?.includes('verificado')).toBe(true)
})

test('la banda muestra cada límite con su reinicio y su color, como rogue-context-bar', async ($, on) => {
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const later = new Date(today)
  later.setDate(later.getDate() + 3)
  later.setHours(20, 0, 0, 0)
  const day = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][later.getDay()]
  on('command.register', (_, e) => ({ value: { command: (e as { name: string }).name } }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 100000, window: 200000, percent: 50 }, rateLimits: [{ kind: 'five_hour', percentUsed: 10, resetsAt: today.toISOString() }] } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  type El = { type?: string; props?: { color?: string }; children?: (El | string)[] }
  const mount = () => $.ui.mount({ plugin: 'sharingan', component: 'AbovePrompt', surface: 'terminal', props: { hasSurvey: false } } as never)
  // Las hojas de texto de la banda, cada una con su color.
  const leaves = (el: El | string, out: { text: string; color?: string }[] = []) => {
    if (typeof el === 'string') return out
    const kids = el.children ?? []
    if (el.type === 'Text' && kids.length > 0 && kids.every(k => typeof k === 'string')) {
      out.push({ text: kids.join(''), color: el.props?.color })
    } else {
      kids.forEach(k => leaves(k, out))
    }
    return out
  }
  const leaf = async (ui: Awaited<ReturnType<typeof mount>>, text: string) =>
    leaves((await ui.drawn()) as unknown as El).find(l => l.text === text)

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  let ui = await mount()
  expect(await leaf(ui, 'límite 5 h 10 % (reinicia 12:00)')).toEqual({ text: 'límite 5 h 10 % (reinicia 12:00)', color: undefined })
  // 50 % de contexto: amarillo (desde el 45 %).
  expect((await leaf(ui, '50 %'))?.color).toBe('warning')
  await ui.unmount()

  await $.session.measure({
    context: { tokens: 100000, window: 200000, percent: 50 },
    rateLimits: [
      { kind: 'five_hour', percentUsed: 75, resetsAt: today.toISOString() },
      { kind: 'seven_day', percentUsed: 95, resetsAt: later.toISOString() },
    ],
    changed: ['rateLimits'],
  } as never)
  ui = await mount()
  expect((await leaf(ui, 'límite 5 h 75 % (reinicia 12:00)'))?.color).toBe('warning')
  expect((await leaf(ui, `límite 7 días 95 % (reinicia ${day} 20:00)`))?.color).toBe('error')
  await ui.unmount()
})
