import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { ChaiMood, ChaiPalette, ChaiPrefs, ChaiView } from '../types'

// Chai, a neon terminal cat. On the terminal it sits in the status line under
// the prompt; on the desktop, VS Code and phone apps (which have no status
// line) it sits in a one-line band just above the prompt.

const DEFAULT_PREFS: ChaiPrefs = { palette: 'purple', show: true }
const prefsAtom = atom({ plugin: 'chai', key: 'prefs' } as const, DEFAULT_PREFS, { shape: 'prefs-1' })
const viewAtom = atom({ plugin: 'chai', key: 'view' } as const, { frame: 0, mood: 'awake' } as ChaiView)

const STORE_KEY = 'prefs'
const ROW_KEY = 'chai-row'
const TICK_MS = 500
const NAP_AFTER_MS = 5 * 60 * 1000
const REACT_MS = 4000

// Each family runs light to deep; the shimmer walks back and forth along it.
const PALETTES = {
  purple: ['#f5d0fe', '#f0abfc', '#e879f9', '#d946ef', '#c026d3', '#a855f7', '#9333ea'],
  blue: ['#e0f2fe', '#a5f3fc', '#67e8f9', '#22d3ee', '#38bdf8', '#3b82f6', '#2563eb'],
  green: ['#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#39ff14', '#22c55e', '#16a34a'],
} as const
const CYCLE = ['purple', 'blue', 'green'] as const
const CYCLE_TICKS = 16 // 8 seconds a colour in cycle mode
const HEART = '#ff4fd8'
const TWINKLE = ['·', '✧', '✦', '✧'] as const

// Module variables start over at a reload, which only resets the reactions.
let lastActive = 0
let happyUntil = 0
let worriedUntil = 0
let ticks = 0
let clock: Timer | undefined
// When the terminal last drew Chai in its status line. Claude Code before
// 2.1.345 has no status line a mod can draw in, so there the terminal gets the
// band above the prompt instead.
let statusLineAt = -Infinity

// arr[i], wrapping around; never undefined for a non-empty list.
const pick = <T,>(arr: readonly T[], i: number): T => arr[((i % arr.length) + arr.length) % arr.length] as T

const isPalette = (v: unknown): v is ChaiPalette =>
  v === 'purple' || v === 'blue' || v === 'green' || v === 'cycle'

function normalize(raw: unknown): ChaiPrefs {
  const o = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>

  return { palette: isPalette(o.palette) ? o.palette : DEFAULT_PREFS.palette, show: o.show !== false }
}

function moodAt(now: number): ChaiMood {
  if (now < worriedUntil) return 'worried'
  if (now < happyUntil) return 'happy'
  if (lastActive > 0 && now - lastActive > NAP_AFTER_MS) return 'nap'

  return 'awake'
}

async function savePrefs($: EngineInterface, prefs: ChaiPrefs): Promise<void> {
  await update($, prefsAtom, () => prefs)
  await $.store.set(STORE_KEY, prefs)
}

async function refreshMood($: EngineInterface): Promise<void> {
  const mood = moodAt(await $.clock.now())
  await update($, viewAtom, v => ({ ...v, mood }))
}

async function tick($: EngineInterface): Promise<void> {
  ticks += 1
  const prefs = await read($, prefsAtom)
  if (!prefs.show) return
  const mood = moodAt(await $.clock.now())
  // A napping cat moves at half speed.
  if (mood === 'nap' && ticks % 2 === 1) return
  await update($, viewAtom, v => ({ frame: (v.frame + 1) % 1_000_000, mood }))
}

function startClock($: EngineInterface): void {
  clock?.cancel()
  try {
    clock = $.clock.every(TICK_MS, () => {
      tick($).catch(() => {
        // a tick that fails leaves Chai as it is; the next one tries again
      })
    })
  } catch {
    // no timers here: Chai still draws, it just holds still
  }
}

type Seg = { t: string; c: string; bold?: boolean; dim?: boolean }

function paletteAt(palette: ChaiPalette, frame: number): readonly string[] {
  return PALETTES[palette === 'cycle' ? pick(CYCLE, Math.floor(frame / CYCLE_TICKS)) : palette]
}

// The colour of character i at this frame: a wave that rolls along the cat.
function shade(pal: readonly string[], i: number, frame: number): string {
  const period = 2 * pal.length - 2
  const k = (((i - frame) % period) + period) % period

  return pick(pal, k < pal.length ? k : period - k)
}

function chaiSegs(view: ChaiView, palette: ChaiPalette, isWorking: boolean): Seg[] {
  const f = view.frame
  const pal = paletteAt(palette, f)
  const mood = view.mood === 'happy' || view.mood === 'worried' ? view.mood : isWorking ? 'busy' : view.mood

  let eyes = '◕'
  let mouth = 'ω'
  let tail = f % 2 === 0 ? '~' : '∽'
  let extra = ''
  let extraColor = pick(pal, 1)
  let caption = ''

  switch (mood) {
    case 'awake':
      if (f % 8 === 5) eyes = '-'
      break
    case 'busy':
      eyes = Math.floor(f / 2) % 2 === 0 ? '◐' : '◑'
      caption = `watching${'.'.repeat(f % 4)}`
      break
    case 'happy':
      eyes = '^'
      extra = pick([' ♥', '  ♥', ' ♥ ♥', '♥  ♥'], f)
      extraColor = HEART
      caption = 'purr'
      break
    case 'worried':
      eyes = '°'
      mouth = '□'
      caption = 'uh oh'
      break
    case 'nap':
      eyes = '-'
      tail = '~'
      extra = pick(['', ' z', ' zZ', ' zZz'], f)
      caption = 'napping'
      break
  }

  const body = ['(', '=', eyes, mouth, eyes, '=', ')', tail]
  const segs: Seg[] = [{ t: `${pick(TWINKLE, f)} `, c: shade(pal, 0, f) }]
  body.forEach((ch, i) => segs.push({ t: ch, c: shade(pal, i + 2, f), bold: true }))
  segs.push({ t: extra.padEnd(5, ' '), c: extraColor })
  segs.push({ t: `${pick(TWINKLE, f + 2)}  `, c: shade(pal, 12, f) })
  segs.push({ t: 'Chai', c: pick(pal, 2), bold: true })
  if (caption !== '') segs.push({ t: ` · ${caption}`, c: pick(pal, 1), dim: true })

  return segs
}

const HELP = [
  'Chai, your neon terminal cat',
  '  /chai purple | blue | green | cycle   pick Chai\'s glow',
  '  /chai pet                             hearts and a purr',
  '  /chai nap  |  /chai wake              send Chai to sleep, or wake it up',
  '  /chai hide |  /chai show              tuck Chai away, or bring it back',
].join('\n')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const prefs = normalize(await $.store.get(STORE_KEY))
    await update($, prefsAtom, () => prefs)
    await $.command.register({
      name: 'chai',
      description: 'Chai, your neon status-line cat: change its colour, pet it, nap, hide or show',
      argumentHint: '[purple|blue|green|cycle|pet|nap|wake|hide|show]',
    })
    lastActive = await $.clock.now()
    // When Chai last started here: a quick way to check the mod is loading.
    await $.store.set('startedAt', lastActive)
    startClock($)

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    lastActive = await $.clock.now()

    return next(e)
  })

  // Hearts when a turn finishes: Chai sits on the keyboard right when the work is done.
  on('turn.complete', async ($, e, next) => {
    const now = await $.clock.now()
    lastActive = now
    happyUntil = now + REACT_MS

    return next(e)
  })

  // A failed shell command makes Chai look worried for a few seconds.
  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    const tool = String(e.tool)
    if ((tool === 'Bash' || tool === 'PowerShell') && ran.deny === undefined && ran.isError === true) {
      worriedUntil = (await $.clock.now()) + REACT_MS
    }

    return ran
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'chai' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    const prefs = await read($, prefsAtom)
    const now = await $.clock.now()

    if (isPalette(arg)) {
      await savePrefs($, { ...prefs, palette: arg, show: true })

      return { text: arg === 'cycle' ? 'Chai now cycles through purple, blue and green.' : `Chai now glows ${arg}.` }
    }
    if (arg === 'hide' || arg === 'show') {
      await savePrefs($, { ...prefs, show: arg === 'show' })

      return { text: arg === 'show' ? 'Chai is back.' : 'Chai is tucked away. /chai show brings it back.' }
    }
    if (arg === 'pet') {
      lastActive = now
      happyUntil = now + REACT_MS
      await refreshMood($)

      return { text: 'Chai purrs. ♥' }
    }
    if (arg === 'nap') {
      lastActive = now - NAP_AFTER_MS - 1
      happyUntil = 0
      worriedUntil = 0
      await refreshMood($)

      return { text: 'Chai curls up for a nap. zZz' }
    }
    if (arg === 'wake') {
      lastActive = now
      await refreshMood($)

      return { text: 'Chai stretches and wakes up.' }
    }

    return { text: `${HELP}\n\nNow: ${prefs.palette}${prefs.show ? '' : ', hidden'}` }
  })

  // Terminal: the status line under the prompt.
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const prefs = await read($, prefsAtom)
    if (!prefs.show || e.props.maxRows < 1) return next(e)
    const below = await next(e)
    // A second copy of this mod (an installed one beside a working copy) draws one Chai, not two.
    if (JSON.stringify(below ?? null).includes(ROW_KEY)) return below
    statusLineAt = await $.clock.now()
    const view = await read($, viewAtom)
    const { Box, Text } = $.ui.resolve(e)
    const segs = chaiSegs(view, prefs.palette, e.props.isWorking)

    return (
      <Box flexDirection="column">
        <Box key={ROW_KEY} flexDirection="row">
          {segs.map(s => (
            <Text color={s.c} weight={s.bold ? 'bold' : undefined} dimColor={s.dim} wrap="truncate-end">
              {s.t}
            </Text>
          ))}
        </Box>
        {e.props.text !== null && below}
      </Box>
    )
  })

  // Desktop, VS Code and phones have no status line: a one-line band above the
  // prompt. So does a terminal whose Claude Code has no status line for mods.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const prefs = await read($, prefsAtom)
    const isInStatusLine = e.surface === 'terminal' && (await $.clock.now()) - statusLineAt < 3000
    if (!prefs.show || isInStatusLine) return next(e)
    const below = await next(e)
    if (JSON.stringify(below ?? null).includes(ROW_KEY)) return below
    const view = await read($, viewAtom)
    const { Box, Text } = $.ui.resolve(e)
    const segs = chaiSegs(view, prefs.palette, e.props.isWorking)

    return (
      <Box flexDirection="column">
        <Box key={ROW_KEY} flexDirection="row">
          {segs.map(s => (
            <Text color={s.c} weight={s.bold ? 'bold' : undefined} dimColor={s.dim} mono wrap="truncate-end">
              {s.t}
            </Text>
          ))}
        </Box>
        {below}
      </Box>
    )
  })
}
