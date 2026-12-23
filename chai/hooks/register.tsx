import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { ChaiMood, ChaiPalette, ChaiPrefs, ChaiSize, ChaiView } from '../types'

// Chai, a neon terminal cat. On the terminal it sits in the status line under
// the prompt; on the desktop, VS Code and phone apps (which have no status
// line) it sits in a band just above the prompt. Big Chai is five rows tall;
// small Chai is one line, and stands in wherever five rows don't fit.

const DEFAULT_PREFS: ChaiPrefs = { palette: 'purple', show: true, size: 'big' }
const prefsAtom = atom({ plugin: 'chai', key: 'prefs' } as const, DEFAULT_PREFS, { shape: 'prefs-1' })
const viewAtom = atom({ plugin: 'chai', key: 'view' } as const, { frame: 0, mood: 'awake' } as ChaiView)

const STORE_KEY = 'prefs'
const ROW_KEY = 'chai-row'
const TICK_MS = 500
const NAP_AFTER_MS = 5 * 60 * 1000
// Each step redraws Chai, so it slows down when nobody is there: half speed after a
// minute without a prompt, a quarter while napping, and still once fast asleep.
const DROWSY_AFTER_MS = 60 * 1000
const ASLEEP_AFTER_MS = 10 * 60 * 1000
const REACT_MS = 4000
const BIG_ROWS = 5

// Each family runs light to deep; the shimmer walks back and forth along it.
const PALETTES = {
  purple: ['#f5d0fe', '#f0abfc', '#e879f9', '#d946ef', '#c026d3', '#a855f7', '#9333ea'],
  blue: ['#e0f2fe', '#a5f3fc', '#67e8f9', '#22d3ee', '#38bdf8', '#3b82f6', '#2563eb'],
  green: ['#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#39ff14', '#22c55e', '#16a34a'],
} as const
// Big Chai colours one row at a time, as on the Chai page: row 0 the lightest.
const ROW_SHADES = {
  purple: ['#f0c6ff', '#d98cff', '#c061ff', '#a63dff', '#8a2be2'],
  blue: ['#c9f3ff', '#7fdcff', '#3fb8ff', '#1e8bff', '#2f5bff'],
  green: ['#d4ffe0', '#8dffb0', '#39ff88', '#14e06a', '#0aa850'],
} as const
const CYCLE = ['purple', 'blue', 'green'] as const
const CYCLE_TICKS = 16 // 8 seconds a colour in cycle mode
const HEART = '#ff4fd8'
const SWEAT = '#7fdfff'
const TWINKLE = ['·', '✧', '✦', '✧'] as const

// What Chai says when petted, from the Chai page.
const LINES = [
  "build passed? I'm sitting on your keyboard now.",
  'that semicolon looks suspicious.',
  'purr-fect commit message.',
  'have you tried turning it off and on again?',
  'I knocked your coffee off the desk. for science.',
  'ship it. then feed me.',
  'refactor? I prefer a nap.',
] as const
const SAY_MS = 6000
const STATS = 'Debugging 7 · Chaos 9 · Naps 10'

// Module variables start over at a reload, which only resets the reactions.
let saying = ''
let sayUntil = 0
let lastActive = 0
let happyUntil = 0
let worriedUntil = 0
let ticks = 0
// Whether Claude was working when Chai was last drawn: a watching cat stays quick.
let isWorking = false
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

  return {
    palette: isPalette(o.palette) ? o.palette : DEFAULT_PREFS.palette,
    show: o.show !== false,
    size: o.size === 'small' ? 'small' : 'big',
  }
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
  const now = await $.clock.now()
  const mood = moodAt(now)
  const idle = now - lastActive
  if (mood === 'nap' && idle > ASLEEP_AFTER_MS && (await read($, viewAtom)).mood === 'nap') return
  if (ticks % (mood === 'nap' ? 4 : mood === 'awake' && !isWorking && idle > DROWSY_AFTER_MS ? 2 : 1) !== 0) return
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
type Look = 'awake' | 'busy' | 'happy' | 'worried' | 'nap'

function paletteAt(palette: ChaiPalette, frame: number): readonly string[] {
  return PALETTES[palette === 'cycle' ? pick(CYCLE, Math.floor(frame / CYCLE_TICKS)) : palette]
}

// The colour of character i at this frame: a wave that rolls along the cat.
function shade(pal: readonly string[], i: number, frame: number): string {
  const period = 2 * pal.length - 2
  const k = (((i - frame) % period) + period) % period

  return pick(pal, k < pal.length ? k : period - k)
}

// Reactions outrank Claude working, which outranks the resting moods.
const lookOf = (view: ChaiView, isWorking: boolean): Look =>
  view.mood === 'happy' || view.mood === 'worried' ? view.mood : isWorking ? 'busy' : view.mood

function captionOf(look: Look, f: number): string {
  switch (look) {
    case 'busy':
      return `watching${'.'.repeat(f % 4)}`
    case 'happy':
      return 'purr'
    case 'worried':
      return 'uh oh'
    case 'nap':
      return 'napping'
    default:
      return ''
  }
}

// ---- small Chai: one line

function smallSegs(view: ChaiView, palette: ChaiPalette, isWorking: boolean): Seg[] {
  const f = view.frame
  const pal = paletteAt(palette, f)
  const look = lookOf(view, isWorking)

  let eyes = '◕'
  let mouth = 'ω'
  let tail = f % 2 === 0 ? '~' : '∽'
  let extra = ''
  let extraColor = pick(pal, 1)

  switch (look) {
    case 'awake':
      if (f % 8 === 5) eyes = '-'
      break
    case 'busy':
      eyes = Math.floor(f / 2) % 2 === 0 ? '◐' : '◑'
      break
    case 'happy':
      eyes = '^'
      extra = pick([' ♥', '  ♥', ' ♥ ♥', '♥  ♥'], f)
      extraColor = HEART
      break
    case 'worried':
      eyes = '°'
      mouth = '□'
      break
    case 'nap':
      eyes = '-'
      tail = '~'
      extra = pick(['', ' z', ' zZ', ' zZz'], f)
      break
  }

  const body = ['(', '=', eyes, mouth, eyes, '=', ')', tail]
  const segs: Seg[] = [{ t: `${pick(TWINKLE, f)} `, c: shade(pal, 0, f) }]
  body.forEach((ch, i) => segs.push({ t: ch, c: shade(pal, i + 2, f), bold: true }))
  segs.push({ t: extra.padEnd(5, ' '), c: extraColor })
  segs.push({ t: `${pick(TWINKLE, f + 2)}  `, c: shade(pal, 12, f) })
  segs.push({ t: 'Chai', c: pick(pal, 2), bold: true })
  const caption = captionOf(look, f)
  if (caption !== '') segs.push({ t: ` · ${caption}`, c: pick(pal, 1), dim: true })

  return segs
}

// ---- big Chai: five rows
//
// The awake cat, its face changing with the mood:
//
//     /\_____/\
//    (  ◕   ◕  )
//    =\   ω   /=
//     /  ---  \
//    (__|   |__)~
//
// and the sleeping pose for naps. Every frame is five rows of the same width,
// so nothing around Chai shifts as it moves.

const ART_WIDTH = 19
// The tail's swish, as on the Chai page.
const TAILS = ['~   ', '~~  ', '~   ', ' ~  '] as const

function bigRows(look: Look, f: number): string[] {
  if (look === 'nap') {
    // zZz drifting up from the sleeping cat, one step a frame
    const z = ['', '', '']
    const step = f % 4
    if (step >= 1) z[2] = 'z'
    if (step >= 2) z[1] = 'Z'
    if (step >= 3) z[0] = 'z'
    const heart = Math.floor(f / 2) % 2 === 0 ? '♥' : '♡'

    return [
      `          ${z[0]}`,
      `      /\\_/\\  ${z[1]}`,
      `     ( -.- ) ${z[2]}`,
      `    (  >${heart}<  )${f % 2 === 1 ? ' ~' : '~ '}`,
      '     ‾‾‾‾‾‾‾',
    ]
  }

  // A yawn and a stretch now and then, while Chai is awake and idle.
  const yawn = look === 'awake' ? f % 60 : -1
  const isYawning = yawn >= 40 && yawn <= 43

  let ears = '/\\_____/\\'
  let eyeL = '◕'
  let eyeR = '◕'
  let mouth = 'ω'
  let whiskL = '=\\'
  let whiskR = '/='
  let chest = '---'
  let paws = '(__|   |__)'
  let tail = pick(TAILS, f) as string

  // small fidgets: an ear twitch, a whisker flick, breathing
  if (f % 23 === 0) ears = '/|_____/\\'
  if (f % 17 === 0) [whiskL, whiskR] = ['-\\', '/-']
  if (Math.floor(f / 3) % 2 === 1) chest = '-~-'

  switch (look) {
    case 'awake':
      if (f % 14 === 0) [eyeL, eyeR] = ['-', '-']
      if (isYawning) {
        ;[eyeL, eyeR] = yawn === 40 || yawn === 43 ? ['-', '-'] : ['>', '<']
        mouth = yawn === 40 || yawn === 43 ? 'o' : 'O'
        if (yawn === 41 || yawn === 42) paws = '(_/|   |\\_)'
      }
      break
    case 'busy':
      // eyes darting from side to side, paws tapping away
      ;[eyeL, eyeR] = Math.floor(f / 2) % 2 === 0 ? ['◐', '◐'] : ['◑', '◑']
      paws = f % 2 === 0 ? '(_.|   |__)' : '(__|   |._)'
      tail = pick(['~~  ', ' ~~ '], f)
      break
    case 'happy':
      ;[eyeL, eyeR] = ['^', '^']
      chest = '-♥-'
      // kneading
      paws = f % 2 === 0 ? '(_/|   |\\_)' : '(__|   |__)'
      break
    case 'worried':
      ;[eyeL, eyeR] = ['°', '°']
      mouth = '□'
      ears = '\\/‾‾‾‾‾\\/'
      tail = '|   '
      break
  }

  return [
    `    ${ears}`,
    `   (  ${eyeL}   ${eyeR}  )`,
    `   ${whiskL}   ${mouth}   ${whiskR}`,
    `    /  ${chest}  \\`,
    `   ${paws}${tail}`,
  ]
}

// Little things around big Chai: floating hearts, a sweat drop, sparkles.
function decor(look: Look, f: number): (string | null)[] {
  const d: (string | null)[] = [null, null, null, null, null]
  if (look === 'happy') {
    d[2 - (f % 3)] = '♥'
    if (f % 2 === 0) d[Math.max(0, 1 - (f % 3))] = ' ♥'
  } else if (look === 'worried') {
    d[1 + (f % 2)] = "'"
  } else if (look !== 'nap') {
    d[f % 5] = pick(TWINKLE, f)
  }

  return d
}

type Row = Seg[]

function rowShades(palette: ChaiPalette, frame: number): readonly string[] {
  return ROW_SHADES[palette === 'cycle' ? pick(CYCLE, Math.floor(frame / CYCLE_TICKS)) : palette]
}

function bigSegs(view: ChaiView, palette: ChaiPalette, isWorking: boolean, now: number): Row[] {
  const f = view.frame
  const pal = paletteAt(palette, f)
  const shades = rowShades(palette, f)
  const look = lookOf(view, isWorking)
  const art = bigRows(look, f)
  const extras = decor(look, f)
  const caption = captionOf(look, f)
  const said = now < sayUntil ? saying : ''
  // the glow pulse: every few seconds each row brightens a shade, then settles
  const lift = Math.floor(f / 3) % 2 === 1 ? 1 : 0

  return art.map((line, r) => {
    const colour = pick(shades, Math.max(0, r - lift))
    const row: Row = [{ t: line.padEnd(ART_WIDTH, ' '), c: colour, bold: true }]
    const extra = extras[r]
    row.push({ t: (extra ?? '').padEnd(3, ' '), c: look === 'happy' ? HEART : look === 'worried' ? SWEAT : pick(shades, 1) })
    if (r === 1) row.push({ t: 'Chai', c: pick(pal, 2), bold: true })
    if (r === 2 && caption !== '') row.push({ t: ` · ${caption}`, c: pick(pal, 1), dim: true })
    if (r === 3 && said !== '') row.push({ t: `> ${said}`, c: pick(shades, 0) })
    if (r === 4) row.push({ t: STATS, c: pick(shades, 2), dim: true })

    return row
  })
}

const HELP = [
  'Chai, your neon terminal cat',
  '  /chai purple | blue | green | cycle   pick Chai\'s glow',
  '  /chai big | small                     the five-line cat, or one line',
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
      description: 'Chai, your neon status-line cat: change its colour or size, pet it, nap, hide or show',
      argumentHint: '[purple|blue|green|cycle|big|small|pet|nap|wake|hide|show]',
    })
    lastActive = await $.clock.now()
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
    const words = e.args.trim().toLowerCase().split(/\s+/)
    // "/chai size big" and "/chai big" both work
    const arg = words[0] === 'size' ? (words[1] ?? '') : (words[0] ?? '')
    const prefs = await read($, prefsAtom)
    const now = await $.clock.now()

    if (isPalette(arg)) {
      await savePrefs($, { ...prefs, palette: arg, show: true })

      return { text: arg === 'cycle' ? 'Chai now cycles through purple, blue and green.' : `Chai now glows ${arg}.` }
    }
    if (arg === 'big' || arg === 'small') {
      const size: ChaiSize = arg
      await savePrefs($, { ...prefs, size, show: true })

      return { text: size === 'big' ? 'Chai stretches out to full size.' : 'Chai curls up into one line.' }
    }
    if (arg === 'hide' || arg === 'show') {
      await savePrefs($, { ...prefs, show: arg === 'show' })

      return { text: arg === 'show' ? 'Chai is back.' : 'Chai is tucked away. /chai show brings it back.' }
    }
    if (arg === 'pet') {
      lastActive = now
      happyUntil = now + REACT_MS
      saying = pick(LINES, Math.floor(now / 1000))
      sayUntil = now + SAY_MS
      await refreshMood($)

      return { text: `Chai purrs. ♥  "${saying}"` }
    }
    if (arg === 'nap') {
      lastActive = now - NAP_AFTER_MS - 1
      happyUntil = 0
      worriedUntil = 0
      saying = 'zzz… do not deploy on Friday…'
      sayUntil = now + SAY_MS
      await refreshMood($)

      return { text: 'Chai curls up for a nap. zZz' }
    }
    if (arg === 'wake') {
      lastActive = now
      saying = "I'm up. what are we building?"
      sayUntil = now + SAY_MS
      await refreshMood($)

      return { text: 'Chai stretches and wakes up.' }
    }

    return { text: `${HELP}\n\nNow: ${prefs.palette}, ${prefs.size ?? 'big'}${prefs.show ? '' : ', hidden'}` }
  })

  // Terminal: the status line under the prompt (five rows at most).
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const prefs = await read($, prefsAtom)
    if (!prefs.show || e.props.maxRows < 1) return next(e)
    const below = await next(e)
    // A second copy of this mod (an installed one beside a working copy) draws one Chai, not two.
    if (JSON.stringify(below ?? null).includes(ROW_KEY)) return below
    statusLineAt = await $.clock.now()
    const view = await read($, viewAtom)
    isWorking = e.props.isWorking
    // Big when five rows fit and no status-line command of the person's needs a row.
    const isBig = prefs.size !== 'small' && e.props.maxRows >= BIG_ROWS && e.props.text === null
    const now = await $.clock.now()
    const rows = isBig ? bigSegs(view, prefs.palette, e.props.isWorking, now) : [smallSegs(view, prefs.palette, e.props.isWorking)]
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {rows.map((segs, r) => (
          <Box key={r === 0 ? ROW_KEY : `chai-row-${r}`} flexDirection="row">
            {segs.map(s => (
              <Text color={s.c} weight={s.bold ? 'bold' : undefined} dimColor={s.dim} wrap="truncate-end">
                {s.t}
              </Text>
            ))}
          </Box>
        ))}
        {e.props.text !== null && below}
      </Box>
    )
  })

  // Desktop, VS Code and phones have no status line: a band above the prompt.
  // So does a terminal whose Claude Code has no status line for mods.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const prefs = await read($, prefsAtom)
    const isInStatusLine = e.surface === 'terminal' && (await $.clock.now()) - statusLineAt < 3000
    if (!prefs.show || isInStatusLine) return next(e)
    const below = await next(e)
    if (JSON.stringify(below ?? null).includes(ROW_KEY)) return below
    const view = await read($, viewAtom)
    isWorking = e.props.isWorking
    // Big leaves at least one of the band's rows for whatever else is there.
    const isBig = prefs.size !== 'small' && e.props.maxRows > BIG_ROWS
    const now = await $.clock.now()
    const art = isBig ? bigSegs(view, prefs.palette, e.props.isWorking, now) : [smallSegs(view, prefs.palette, e.props.isWorking)]
    // With two rows to spare: Chai bobs up and down a row, over a glowing ground line.
    const room = isBig && e.props.maxRows >= BIG_ROWS + 3
    const shades = rowShades(prefs.palette, view.frame)
    const blank: Row = [{ t: ' ', c: pick(shades, 0) }]
    const ground: Row = [{ t: '   ' + '▔'.repeat(16), c: pick(shades, 2), bold: true }]
    const isUp = Math.floor(view.frame / 5) % 2 === 1 && view.mood !== 'nap'
    const rows = room ? (isUp ? [...art, blank, ground] : [blank, ...art, ground]) : art
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {rows.map((segs, r) => (
          <Box key={r === 0 ? ROW_KEY : `chai-row-${r}`} flexDirection="row">
            {segs.map(s => (
              <Text color={s.c} weight={s.bold ? 'bold' : undefined} dimColor={s.dim} mono wrap="truncate-end">
                {s.t}
              </Text>
            ))}
          </Box>
        ))}
        {below}
      </Box>
    )
  })
}
