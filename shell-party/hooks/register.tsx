import type { EngineInterface, Register, ThemeColors, ThemeResult, Timer } from 'claude-code'

import type { ShellPartyPrefs, ShellPartyReaction, ShellPartyView } from '../types'
import { bandCells } from './band'
import { REACTIONS, SCENE_NAMES, SCENES, SHARED, STYLES, type SceneName } from './scene'

// v2 holds the slideshow's clock offset and the 1-minute default; v1 choices carry over once.
const STORE_KEY = 'prefs-v2'
const OLD_STORE_KEY = 'prefs'
const STREAK_KEY = 'streak'
const OWL_KEY = 'owl'
const DEFAULTS: ShellPartyPrefs = {
  backdrop: true,
  band: true,
  motion: 'full',
  scene: 'neon-miami',
  slideshow: true,
  minutes: 1,
  offset: 0,
  reactions: true,
  mode: 'dark',
  playlist: 'all',
  favorites: [],
  idle: 5,
  sound: false,
}
// How often the slideshow, the idle pause and reactions look at the clock.
const TICK_MS = 2_000

// The one backdrop name the app holds for the whole session. The look (glass,
// text colors) is sent once per mode; the slideshow changes only the picture
// drawn for it, so a new scene fades in without the rest of the app redrawing.
const BACKDROP = 'shell-party'

// Reactions and how long each stays on screen.
const SHOW_MS: { readonly [R in ShellPartyReaction]: number } = { party: 7_000, alert: 9_000, rocket: 4_500, confetti: 6_000, owl: 8_000 }
const LONG_TASK_MS = 20_000
const TEST_COMMAND = /\b(tests?|jest|vitest|pytest|mocha|rspec|phpunit|go test|cargo test|dotnet test|spec)\b/i
const PUSH_COMMAND = /\bgit\s+push\b/
const MERGE_COMMAND = /\bgh\s+pr\s+merge\b/
const SOUND = { asset: 'sounds/fanfare.wav' } as const
// Auto mode: light scenes from 07:00 to 19:00 local time, dark ones the rest of the day.
const DAY_FROM = 7
const DAY_TO = 19

// The person's choices, and what the backdrop shows now; drawings that read them
// redraw when they change.
const PREFS = { plugin: 'shell-party', key: 'prefs' } as const
const VIEW = { plugin: 'shell-party', key: 'view' } as const

// The words the terminal's spinner and turn footer use while the theme is on.
const VERBS = [
  'Cruising', 'Synthwaving', 'Night-driving', 'Neon-glowing', 'Sunset-chasing',
  'Palm-swaying', 'Downshifting', 'Turbo-compiling', 'Overclocking', 'Moonlighting',
  'Pixel-pushing', 'Drifting', 'Bass-boosting', 'Retro-rendering', 'Skyline-scanning',
  'Boulevard-cruising', 'Beach-coding', 'Rewinding the VHS', 'Chasing taillights', 'Tuning the synth',
]
const PAST = [
  'Cruised', 'Drifted', 'Synthwaved', 'Downshifted', 'Overclocked',
  'Moonlit', 'Pixel-pushed', 'Night-drove', 'Turbo-charged', 'Neon-lit',
]

function pick(list: readonly string[], seed: string): string {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return list[(h >>> 0) % list.length] ?? seed
}

function isScene(name: unknown): name is SceneName {
  return typeof name === 'string' && (SCENE_NAMES as readonly string[]).includes(name)
}

type Look = 'dark' | 'light'
const mod = (n: number, m: number) => ((n % m) + m) % m
const slot = (now: number, minutes: number) => Math.floor(now / (minutes * 60_000))

// Scene packs, in the order their first scene appears.
const PACKS: readonly string[] = [...new Set(SCENE_NAMES.map(n => SCENES[n].pack))]
const LISTS = ['all', 'favorites', ...PACKS]

// Local calendar time, from the engine's clock.
const localHour = (now: number) => new Date(now).getHours()
const localDay = (now: number) => {
  const d = new Date(now)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// The look in force: the chosen mode, or the clock's in auto mode.
const lookAt = (p: ShellPartyPrefs, now: number): Look =>
  p.mode === 'auto' ? (localHour(now) >= DAY_FROM && localHour(now) < DAY_TO ? 'light' : 'dark') : p.mode

// The slideshow's scenes: the look's scenes, narrowed by the playlist. A playlist
// with nothing in this look falls back to all of the look's scenes.
function poolFor(p: ShellPartyPrefs, now: number): readonly SceneName[] {
  const look = lookAt(p, now)
  const all = SCENE_NAMES.filter(n => SCENES[n].mode === look)
  const narrowed =
    p.playlist === 'favorites' ? all.filter(n => p.favorites.includes(n)) : p.playlist === 'all' ? all : all.filter(n => SCENES[n].pack === p.playlist)
  return narrowed.length > 0 ? narrowed : all
}

// The scene on show: with the slideshow on, it follows the wall clock through
// the pool, so every window and every copy of the theme agrees on it.
function sceneAt(p: ShellPartyPrefs, now: number): SceneName {
  if (!p.slideshow && isScene(p.scene) && SCENES[p.scene].mode === lookAt(p, now)) return p.scene
  const pool = poolFor(p, now)
  return pool[mod(slot(now, p.minutes) + p.offset, pool.length)] ?? 'neon-miami'
}

// The offset that puts `scene` on show right now, for prefs `p`.
function offsetFor(p: ShellPartyPrefs, scene: SceneName, now: number): number {
  const pool = poolFor(p, now)
  return mod(Math.max(0, pool.indexOf(scene)) - slot(now, p.minutes), pool.length)
}

function normalize(value: unknown): ShellPartyPrefs {
  const v = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
  const num = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(x) : d)
  const bool = (x: unknown, d: boolean) => (typeof x === 'boolean' ? x : d)
  // motion was a boolean before 1.4
  const motion = v.motion === 'smooth' || v.motion === 'full' || v.motion === 'lite' || v.motion === 'off' ? v.motion : v.motion === false ? 'off' : DEFAULTS.motion
  return {
    backdrop: bool(v.backdrop, DEFAULTS.backdrop),
    band: bool(v.band, DEFAULTS.band),
    motion,
    scene: isScene(v.scene) ? v.scene : DEFAULTS.scene,
    slideshow: bool(v.slideshow, DEFAULTS.slideshow),
    minutes: Math.max(1, Math.min(240, num(v.minutes, DEFAULTS.minutes))),
    offset: mod(num(v.offset, 0), SCENE_NAMES.length),
    reactions: bool(v.reactions, DEFAULTS.reactions),
    mode: v.mode === 'light' || v.mode === 'auto' ? v.mode : 'dark',
    playlist: typeof v.playlist === 'string' && LISTS.includes(v.playlist) ? v.playlist : DEFAULTS.playlist,
    favorites: Array.isArray(v.favorites) ? [...new Set(v.favorites.filter(isScene))] : [],
    idle: Math.max(0, Math.min(240, num(v.idle, DEFAULTS.idle))),
    sound: bool(v.sound, DEFAULTS.sound),
  }
}

// Copies kept in the module, for engines without $.state (older terminal builds).
let heldPrefs: ShellPartyPrefs = DEFAULTS
let heldView: ShellPartyView | undefined
// When the person last typed or a turn ended, for the idle pause.
let lastActive = 0
// The look last sent to the app, so auto mode re-sends only when it changes.
let sentLook: Look | undefined

async function readPrefs($: EngineInterface): Promise<ShellPartyPrefs> {
  try {
    const { value } = await $.state.get(PREFS)
    if (value !== undefined) return normalize(value)
  } catch {
    // no $.state here: the module's copy stands
  }
  return heldPrefs
}

async function readView($: EngineInterface): Promise<ShellPartyView | undefined> {
  try {
    const { value } = await $.state.get(VIEW)
    if (value !== undefined) return value
  } catch {
    // no $.state here: the module's copy stands
  }
  return heldView
}

// Writes go to $.state, which redraws the drawings that read the value; with
// no $.state, the module's copy and a redraw request stand in.
async function writeState($: EngineInterface, write: () => Promise<unknown>, hold: () => void): Promise<void> {
  hold()
  try {
    await write()
  } catch {
    try {
      $.ui.invalidate('ui.render')
    } catch {
      // nothing more to do; the next redraw picks the change up
    }
  }
}

const writePrefs = ($: EngineInterface, p: ShellPartyPrefs) =>
  writeState($, () => $.state.set(PREFS, p), () => (heldPrefs = p))
const writeView = ($: EngineInterface, v: ShellPartyView) =>
  writeState($, () => $.state.set(VIEW, v), () => (heldView = v))

// Saves the choices for this session and the next ones.
async function savePrefs($: EngineInterface, p: ShellPartyPrefs): Promise<void> {
  await writePrefs($, p)
  try {
    await $.store.set(STORE_KEY, p)
  } catch {
    // no store here: the choice lasts for this session
  }
}

async function storeGet<T>($: EngineInterface, key: string): Promise<T | undefined> {
  try {
    return (await $.store.get(key)) as T | undefined
  } catch {
    return undefined
  }
}

async function storeSet($: EngineInterface, key: string, value: unknown): Promise<void> {
  try {
    await $.store.set(key, value)
  } catch {
    // no store here: nothing to keep
  }
}

function toast($: EngineInterface, text: string): void {
  try {
    void Promise.resolve($.ui.toast(text)).catch(() => undefined)
  } catch {
    // no toasts on this surface
  }
}

// A text palette per look, sent with the backdrop. The desktop app picks the
// inputs by the person's own light or dark setting and ignores
// overrideColorScheme, so both slots carry the palette of the theme's look:
// text stays readable on the scenes whatever the app's own setting is.
const ACCENT = '#ff7ac6'
const DARK_COLORS = {
  'text-primary': '#f6f2ff',
  'text-secondary': '#d6cff0',
  'text-muted': '#b0a8d2',
  'text-accent': ACCENT,
  'text-link-color': ACCENT,
  'fill-accent': ACCENT,
  'on-accent': '#0a0612',
  'border-accent': ACCENT,
  border: '#3d2f60',
  'border-strong': '#5a468e',
  'bg-user-message': '#25173f',
  'text-success': '#62ffb4',
  'text-warning': '#ffd45f',
  'text-danger': '#ff6f8f',
} as const
const LIGHT_ACCENT = '#c0187a'
const LIGHT_COLORS = {
  'text-primary': '#1b1530',
  'text-secondary': '#3a3354',
  'text-muted': '#655d80',
  'text-accent': LIGHT_ACCENT,
  'text-link-color': LIGHT_ACCENT,
  'fill-accent': LIGHT_ACCENT,
  'on-accent': '#ffffff',
  'border-accent': LIGHT_ACCENT,
  border: '#d6cfe8',
  'border-strong': '#b4a8d6',
  'bg-user-message': '#f1ecfb',
  'text-success': '#0f8a52',
  'text-warning': '#a86a00',
  'text-danger': '#c4214a',
} as const
const paletteFor = (look: Look): ThemeColors => {
  const c = look === 'light' ? LIGHT_COLORS : DARK_COLORS
  return { v: 1, id: `shell-party-${look}`, label: `Shell Party (${look})`, inputs: { light: c, dark: c } }
}

// Glass with no blur: a blur over a moving scene is redrawn every frame, which
// stutters on laptops. The tint alone keeps the text readable.
const GLASS: { readonly [L in Look]: { blur: number; tint: string; opacity: number } } = {
  dark: { blur: 0, tint: '#07050c', opacity: 0.5 },
  light: { blur: 0, tint: '#fbf9ff', opacity: 0.6 },
}

// What the app answered when the theme asked for the backdrop, and the first
// time a surface asked to draw one: /party-shell shows it, and last-run.json keeps it.
const report: { set?: string; asked?: string; ticks: number; changes: number; shown?: string } = { ticks: 0, changes: 0 }

function describe(result: ThemeResult): string {
  return result.isDrawn ? 'the app accepted the backdrop' : `the app is not drawing it: ${result.reason}`
}

async function saveReport($: EngineInterface): Promise<void> {
  try {
    const text = JSON.stringify({ at: new Date().toISOString(), ...report }, null, 2)
    await $.fs.write(`${$.plugin.root}/last-run.json`, text)
  } catch {
    // only a diagnostic: nothing depends on it
  }
}

// Sends the look (backdrop, glass, text colors) for the look in force, or clears
// it when the person turned the backdrop off. An engine without backdrops
// rejects, and the caller carries on.
async function applyLook($: EngineInterface, p: ShellPartyPrefs, isPersonAsking: boolean): Promise<string> {
  if (!p.backdrop) {
    sentLook = undefined
    if (isPersonAsking) await $.theme.clear()
    return 'Backdrop off.'
  }
  const look = lookAt(p, await $.clock.now())
  let result: ThemeResult
  try {
    result = await $.theme.set({ backdrop: { scene: BACKDROP, glass: GLASS[look] }, overrideColorScheme: look, colors: paletteFor(look) })
  } catch (err) {
    report.set = `the engine refused the theme: ${err instanceof Error ? err.message : String(err)}`
    await saveReport($)
    throw err
  }
  sentLook = look
  report.set = describe(result)
  await saveReport($)
  return result.isDrawn ? 'Backdrop on.' : `Backdrop set; ${report.set}.`
}

// Looks at the clock: moves to the next scene when its minute has come, ends a
// reaction whose time is up, pauses the animation when nobody has typed for a
// while, and in auto mode switches between the light and dark looks.
async function tick($: EngineInterface): Promise<void> {
  report.ticks++
  const p = await readPrefs($)
  if (!p.backdrop) return
  const now = await $.clock.now()
  if (sentLook !== undefined && lookAt(p, now) !== sentLook) await applyLook($, p, false).catch(() => undefined)
  const v = await readView($)
  const scene = sceneAt(p, now)
  const paused = p.motion !== 'off' && p.idle > 0 && now - lastActive > p.idle * 60_000
  let next: ShellPartyView = v ?? { scene, fade: false }
  let changed = v === undefined
  if (next.scene !== scene) {
    next = { scene, fade: p.motion !== 'off', reaction: next.reaction, until: next.until, paused }
    changed = true
  }
  if (next.reaction !== undefined && (next.until ?? 0) <= now) {
    next = { scene: next.scene, fade: changed && next.fade, paused }
    changed = true
  }
  if ((next.paused ?? false) !== paused) {
    next = { ...next, paused, fade: false }
    changed = true
  }
  if (!changed) return
  await writeView($, next)
  if (next.scene !== v?.scene) {
    report.changes++
    report.shown = next.scene
    await saveReport($)
  }
}

// Counts the person typing or a turn ending; wakes a paused animation.
async function markActive($: EngineInterface): Promise<void> {
  lastActive = await $.clock.now()
  const v = await readView($)
  if (v?.paused === true) await writeView($, { ...v, paused: false, fade: false })
}

// Draws a reaction over the scene, with the chiptune where it's on and can play.
async function react($: EngineInterface, reaction: ShellPartyReaction, isPersonAsking = false): Promise<void> {
  const p = await readPrefs($)
  if (!p.backdrop || (!p.reactions && !isPersonAsking)) return
  const now = await $.clock.now()
  const v = await readView($)
  await writeView($, { scene: v?.scene ?? sceneAt(p, now), reaction, until: now + SHOW_MS[reaction], fade: false })
  if (p.sound && reaction !== 'alert' && reaction !== 'owl') {
    try {
      void $.audio.play(SOUND).catch(() => undefined)
    } catch {
      // no sound here
    }
  }
}

// Days in a row with a session: counts today once, and says so on a new day.
async function countStreak($: EngineInterface, now: number): Promise<number> {
  const today = localDay(now)
  const yesterday = localDay(now - 86_400_000)
  const s = await storeGet<{ last?: string; days?: number }>($, STREAK_KEY)
  if (s?.last === today) return s.days ?? 1
  const days = s?.last === yesterday ? (s.days ?? 0) + 1 : 1
  await storeSet($, STREAK_KEY, { last: today, days })
  if (days >= 2) toast($, `Shell Party: day ${days} in a row. Keep it going!`)
  return days
}

// One clock per loaded copy of the module; a reload ends the old one's by itself.
let clock: Timer | undefined

function startClock($: EngineInterface): void {
  clock?.cancel()
  try {
    clock = $.clock.every(TICK_MS, () => {
      tick($).catch(() => {
        // a tick that fails leaves the scene as it is; the next one tries again
      })
    })
  } catch {
    // no timers on this engine: the scene changes with /party-shell next
  }
}

const label = (name: string) => (isScene(name) ? SCENES[name].label : name)
const flag = (b: boolean) => (b ? 'on' : 'off')
const yes = (arg: string | undefined, current: boolean) => (arg === undefined ? !current : arg === 'on' || arg === 'true' || arg === 'yes')
const count = (list: string) => SCENE_NAMES.filter(n => SCENES[n].pack === list).length

const HELP = [
  'Shell Party: animated pixel-art scenes behind the chat',
  '  /party-shell next                   show the next scene',
  '  /party-shell scene <name>           pick a scene (its mode comes with it)',
  '  /party-shell scenes                 list every scene by pack',
  '  /party-shell mode dark|light|auto   night or bright scenes; auto follows the clock',
  '  /party-shell playlist <name>        all, favorites, or a pack: ' + PACKS.join(', '),
  '  /party-shell favorite               star or unstar the scene on show',
  '  /party-shell slideshow on|off       change scenes on a timer',
  '  /party-shell every <minutes>        how long each scene stays (1 to 240)',
  '  /party-shell motion full|lite|off   lite drops glow and twinkles; smooth runs at the screen\'s full rate',
  '  /party-shell idle <minutes>|off     pause the animation when nobody types',
  '  /party-shell reactions on|off       fireworks, test alerts, rockets, confetti',
  '  /party-shell sound on|off           a short chiptune with the fireworks',
  '  /party-shell party|alert|rocket|confetti|owl   show a reaction now',
  '  /party-shell streak                 days in a row with Claude Code',
  '  /party-shell backdrop on|off        the scene behind the chat (desktop, mobile)',
  '  /party-shell band on|off            the pixel skyline above the prompt (terminal)',
].join('\n')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    let raw = await $.store.get(STORE_KEY)
    if (raw === undefined) {
      // first run of v2: keep the on/off choices, move to the 1-minute slideshow
      const old = normalize(await $.store.get(OLD_STORE_KEY))
      raw = { ...DEFAULTS, backdrop: old.backdrop, band: old.band, motion: old.motion }
    }
    const prefs = normalize(raw)
    await savePrefs($, prefs)
    await $.command.register({
      name: 'party-shell',
      description: 'Shell Party theme: scenes, modes, playlists, motion, reactions and sound',
      argumentHint: '[next|scene <name>|scenes|mode dark|light|auto|playlist <name>|favorite|motion smooth|full|lite|off|idle <min>|sound on|off|party|streak]',
    })
    const now = await $.clock.now()
    lastActive = now
    await writeView($, { scene: sceneAt(prefs, now), fade: prefs.motion !== 'off' })
    try {
      await applyLook($, prefs, false)
    } catch {
      // No backdrop on this engine or surface; the rest of the theme stays on.
    }
    await countStreak($, now).catch(() => undefined)
    startClock($)

    return next(e)
  })

  // The person typing wakes a paused animation. Fails open: a prompt is never held up.
  on('prompt.submit', ($, e, next) => {
    markActive($).catch(() => undefined)
    return next(e)
  }).catch(($, e, next) => next(e))

  // Fireworks when Claude finishes a long task; the night-owl badge after midnight.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (e.agentId === undefined && e.reason === 'answer') {
      await markActive($).catch(() => undefined)
      const now = await $.clock.now()
      if (e.durationMs >= LONG_TASK_MS) await react($, 'party').catch(() => undefined)
      else if (localHour(now) < 4 && (await storeGet<string>($, OWL_KEY)) !== localDay(now)) {
        await storeSet($, OWL_KEY, localDay(now))
        await react($, 'owl').catch(() => undefined)
        toast($, 'Night owl: still coding after midnight.')
      }
    }
    return result
  })

  // Bash commands: a red alert when tests fail (a passing run clears it), a
  // rocket when a git push goes through, confetti when a pull request merges.
  // If this hook throws, the catch hands the call on unchanged, so a Bash
  // command is never blocked.
  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const result = await next(e)
    const command = String(e.command ?? '')
    const failed = 'isError' in result && result.isError === true
    if (TEST_COMMAND.test(command)) {
      if (failed) await react($, 'alert').catch(() => undefined)
      else {
        const v = await readView($)
        if (v?.reaction === 'alert') await writeView($, { scene: v.scene, fade: false })
      }
    } else if (!failed && MERGE_COMMAND.test(command)) await react($, 'confetti').catch(() => undefined)
    else if (!failed && PUSH_COMMAND.test(command)) await react($, 'rocket').catch(() => undefined)
    return result
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'party-shell' }, async ($, e) => {
    const [part, arg] = e.args.trim().toLowerCase().split(/\s+/)
    const current = await readPrefs($)
    const now = await $.clock.now()
    const onShow = sceneAt(current, now)
    const change = async (p: ShellPartyPrefs, text: string) => {
      await savePrefs($, p)
      // a new look needs its own text palette and glass
      if (lookAt(p, now) !== sentLook) await applyLook($, p, false).catch(() => undefined)
      await tick($)
      return { text }
    }
    // Keeps the scene on show when a setting reshapes the pool.
    const keep = (p: ShellPartyPrefs): ShellPartyPrefs => {
      const scene = poolFor(p, now).includes(onShow) ? onShow : (poolFor(p, now)[0] ?? onShow)
      return { ...p, scene, offset: offsetFor(p, scene, now) }
    }

    if (part === undefined || part === '' || part === 'help' || part === 'status') {
      const streak = await storeGet<{ days?: number }>($, STREAK_KEY)
      return {
        text: [
          HELP,
          '',
          `Now: ${label(onShow)} (${lookAt(current, now)}${current.mode === 'auto' ? ', auto' : ''}); ` +
            `playlist ${current.playlist}, ${poolFor(current, now).length} scenes; slideshow ${flag(current.slideshow)} (every ${current.minutes} min).`,
          `Motion ${current.motion}, idle pause ${current.idle > 0 ? `${current.idle} min` : 'off'}, reactions ${flag(current.reactions)}, ` +
            `sound ${flag(current.sound)}, backdrop ${flag(current.backdrop)}, band ${flag(current.band)}. Streak: ${streak?.days ?? 1} day(s).`,
          `Backdrop check: ${report.set ?? 'no answer from the app yet'}; ${report.asked ?? 'no window has asked to draw it yet'}.`,
        ].join('\n'),
      }
    }

    if (part === 'scenes') {
      const lines = PACKS.map(pack => {
        const names = SCENE_NAMES.filter(n => SCENES[n].pack === pack)
        return `  ${pack} (${names.length}): ${names.map(n => `${n}${SCENES[n].mode === 'light' ? '*' : ''}${current.favorites.includes(n) ? ' (fav)' : ''}`).join(', ')}`
      })
      return { text: [`${SCENE_NAMES.length} scenes; * marks a light-mode scene.`, ...lines].join('\n') }
    }

    if (part === 'next') {
      const pool = poolFor(current, now)
      const target = pool[mod(pool.indexOf(onShow) + 1, pool.length)] ?? onShow
      return change({ ...current, scene: target, offset: offsetFor(current, target, now) }, `Now showing ${label(target)}.`)
    }

    if (part === 'mode') {
      if (arg !== 'dark' && arg !== 'light' && arg !== 'auto') return { text: `Mode is ${current.mode}. Pick one: /party-shell mode dark, light or auto` }
      const p = keep({ ...current, mode: arg })
      const look = lookAt(p, now)
      const what = look === 'light' ? 'bright scenes with dark text' : 'night scenes with light text'
      return change(p, arg === 'auto' ? `Auto mode: light from ${DAY_FROM}:00 to ${DAY_TO}:00, dark otherwise. Now: ${what}.` : `${arg === 'light' ? 'Light' : 'Dark'} mode: ${what}, starting with ${label(p.scene)}.`)
    }

    if (part === 'scene') {
      const wanted = SCENE_NAMES.find(n => n === arg || n.replace(/-/g, '') === arg?.replace(/-/g, ''))
      if (wanted === undefined) return { text: 'Pick a scene by name; /party-shell scenes lists them.' }
      // a scene brings its mode with it (leaving auto), and widens a playlist that leaves it out
      const look = SCENES[wanted].mode
      const mode = lookAt(current, now) === look ? current.mode : look
      let p: ShellPartyPrefs = { ...current, mode }
      if (!poolFor(p, now).includes(wanted)) p = { ...p, playlist: 'all' }
      p = { ...p, scene: wanted, offset: offsetFor(p, wanted, now) }
      const notes = [mode !== current.mode ? `${mode} mode` : '', p.playlist !== current.playlist ? 'playlist all' : ''].filter(Boolean)
      return change(p, `Now showing ${label(wanted)}${notes.length ? ` (switched to ${notes.join(', ')})` : ''}.`)
    }

    if (part === 'playlist') {
      if (arg === undefined || !LISTS.includes(arg)) {
        const packs = PACKS.map(k => `${k} (${count(k)})`).join(', ')
        return { text: `Playlist is ${current.playlist}. Pick: all, favorites (${current.favorites.length}), ${packs}.` }
      }
      if (arg === 'favorites' && current.favorites.length === 0) return { text: 'No favorites yet: star the scene on show with /party-shell favorite.' }
      const p = keep({ ...current, playlist: arg })
      const n = poolFor(p, now).length
      return change(p, `Playlist ${arg}: ${n} scene${n === 1 ? '' : 's'} in ${lookAt(p, now)} mode, starting with ${label(p.scene)}.`)
    }

    if (part === 'favorite' || part === 'fav' || part === 'unfavorite') {
      const has = current.favorites.includes(onShow)
      const favorites = has ? current.favorites.filter(n => n !== onShow) : [...current.favorites, onShow]
      const p = { ...current, favorites }
      await savePrefs($, current.playlist === 'favorites' ? keep(p) : p)
      return { text: has ? `Unstarred ${label(onShow)}.` : `Starred ${label(onShow)}. /party-shell playlist favorites plays only your stars (${favorites.length}).` }
    }

    if (part === 'every') {
      const minutes = Math.round(Number(arg))
      if (!Number.isFinite(minutes) || minutes < 1 || minutes > 240) return { text: 'Give the minutes between scenes, 1 to 240: /party-shell every 1' }
      const p = { ...current, minutes }
      return change({ ...p, offset: offsetFor(p, onShow, now) }, `Each scene now stays ${minutes} min.`)
    }

    if (part === 'slideshow') {
      const value = yes(arg, current.slideshow)
      const p = { ...current, slideshow: value, scene: onShow, offset: offsetFor(current, onShow, now) }
      return change(p, value ? `Slideshow on: a new scene every ${p.minutes} min.` : `Slideshow off: ${label(onShow)} stays.`)
    }

    if (part === 'motion') {
      const motion = arg === 'smooth' ? 'smooth' : arg === 'lite' ? 'lite' : arg === 'off' ? 'off' : arg === 'on' || arg === 'full' ? 'full' : current.motion === 'off' ? 'full' : 'off'
      const words = { smooth: 'Motion smooth: everything moves at the screen\'s full rate. It costs about twice as much to draw as full.', full: 'Motion full: everything moves, on a light 30-a-second clock.', lite: 'Motion lite: the big movement stays; glow and twinkling lights are off.', off: 'Motion off: a still picture.' }
      return change({ ...current, motion }, words[motion])
    }

    if (part === 'idle') {
      const minutes = arg === 'off' ? 0 : Math.round(Number(arg))
      if (!Number.isFinite(minutes) || minutes < 0 || minutes > 240) return { text: 'Give the minutes before the animation pauses, 1 to 240, or off: /party-shell idle 5' }
      return change({ ...current, idle: minutes }, minutes > 0 ? `The animation pauses after ${minutes} min without a prompt, and wakes when you type.` : 'Idle pause off: the animation always runs.')
    }

    if (part === 'party' || part === 'alert' || part === 'rocket' || part === 'confetti' || part === 'owl') {
      await react($, part, true)
      const words = { party: 'Fireworks!', alert: 'Red alert (a failing test run looks like this).', rocket: 'Liftoff (a git push looks like this).', confetti: 'Confetti (a merged pull request looks like this).', owl: 'Night owl (after midnight, once a night).' }
      return { text: words[part] }
    }

    if (part === 'streak') {
      const s = await storeGet<{ days?: number }>($, STREAK_KEY)
      const days = s?.days ?? 1
      return { text: `Day ${days} in a row with Claude Code${days >= 7 ? '. A whole week!' : '.'}` }
    }

    if (part === 'reactions' || part === 'band' || part === 'sound') {
      const value = yes(arg, current[part])
      const words = { reactions: 'Reactions', band: 'Skyline band', sound: 'Sound' }[part]
      const note = part === 'sound' && value ? ' (plays in the desktop app and macOS terminals)' : ''
      return change({ ...current, [part]: value }, `${words} ${flag(value)}${note}.`)
    }

    if (part === 'backdrop') {
      const p = { ...current, backdrop: yes(arg, current.backdrop) }
      await savePrefs($, p)
      try {
        const text = await applyLook($, p, true)
        if (p.backdrop) await tick($)
        return { text }
      } catch {
        return { text: 'This Claude Code build draws no backdrop; it shows in the desktop and mobile apps.' }
      }
    }

    return { text: HELP }
  })

  // The scene behind the conversation: wide on desktop, tall on mobile. It reads
  // the view, so a new scene or a reaction redraws the picture and nothing else.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (report.asked === undefined) {
      report.asked = `the ${e.surface} app asked to draw scene "${e.props.scene}" from "${e.props.plugin}"`
      await saveReport($)
    }
    if (e.surface === 'terminal' || (e.props.scene !== BACKDROP && !isScene(e.props.scene))) return next(e)
    const p = await readPrefs($)
    const v = await readView($)
    const name: SceneName = isScene(v?.scene) ? v.scene : isScene(e.props.scene) ? e.props.scene : 'neon-miami'
    const scene = SCENES[name]
    const layout = e.surface === 'mobile' ? 'tall' : 'wide'
    const still = p.motion === 'off' || v?.paused === true
    const stored: string = scene[layout]
    // scenes are stored still, without the pieces they share: the motion's
    // stylesheet and those go in after the opening tag
    const start = stored.indexOf('>') + 1
    const style = still ? '' : STYLES[p.motion === 'off' ? 'full' : p.motion]
    let source = stored.slice(0, start) + style + SHARED + stored.slice(start)
    if (!still && p.motion === 'lite') source = source.replace(/ filter="url\(#glow\)"/g, '')
    let over = ''
    if (!still && v?.fade === true) over += `<rect width="100%" height="100%" fill="${scene.sky}" opacity="0" class="fi"/>`
    if (v?.reaction !== undefined) over += REACTIONS[v.reaction][layout]
    if (over !== '') source = source.replace(/<\/svg>$/, `${over}</svg>`)
    const { Svg } = $.ui.resolve(e)

    // isInteractive draws it in a sandboxed frame, where its CSS animations run;
    // without it the app draws a still image.
    return <Svg source={source} alt={`${scene.label}: ${scene.alt}`} isInteractive />
  })

  // The terminal's skyline band, above the prompt.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey) return next(e)
    const p = await readPrefs($)
    if (!p.band || e.props.maxRows < 5) return next(e)
    const below = await next(e)
    // A second copy of this mod (say, an installed one beside a working copy) draws one band, not two.
    if (JSON.stringify(below ?? null).includes('neon-skyline')) return below
    const { Box, Raster } = $.ui.resolve(e)
    const columns = Math.max(1, Math.min(512, e.props.bodyColumns))

    return (
      <Box flexDirection="column">
        <Raster key="neon-skyline" columns={columns} rows={4} cells={bandCells(columns)} />
        {below}
      </Box>
    )
  })

  // Spinner and turn footer words, terminal only (the desktop's spinner says what a step does).
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.message !== null) return next(e)

    return next({ ...e, props: { ...e.props, word: pick(VERBS, e.props.word) } })
  })

  on('ui.render', { component: 'TurnDuration' }, ($, e, next) => {
    if (e.surface !== 'terminal') return next(e)

    return next({ ...e, props: { ...e.props, word: pick(PAST, `${e.props.word}${e.props.durationMs}`) } })
  })
}
