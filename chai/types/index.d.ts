// Chai's state contract: the person's choices (kept across sessions in
// $.state and $.store) and what the cat looks like right now.

/** The neon colour family Chai glows in; cycle moves through all three. */
export type ChaiPalette = 'purple' | 'blue' | 'green' | 'cycle'

export type ChaiPrefs = {
  palette: ChaiPalette
  /** false hides Chai until /chai show. */
  show: boolean
}

/** awake: blinks and wags; happy: hearts after a turn or a pet; worried: a shell command failed; nap: idle a while. */
export type ChaiMood = 'awake' | 'happy' | 'worried' | 'nap'

/** One animation step; a change redraws the status line. */
export type ChaiView = { frame: number; mood: ChaiMood }

declare module 'claude-code' {
  interface PluginState {
    chai: { prefs: Shaped<ChaiPrefs>; view: ChaiView }
  }
}
