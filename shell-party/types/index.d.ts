// Shell Party's state contract: the person's choices, kept for the session in
// $.state (so drawings redraw when they change) and across sessions in $.store,
// and what the backdrop shows right now.

export type ShellPartyPrefs = {
  /** The pixel-art scene drawn behind the conversation (desktop and mobile apps). */
  backdrop: boolean
  /** The pixel skyline band above the prompt (terminal). */
  band: boolean
  /**
   * full: everything moves, on a 30-a-second clock; smooth: at the screen's own rate, for about
   * twice the cost; lite: no glow or twinkling lights; off: a still picture.
   */
  motion: 'smooth' | 'full' | 'lite' | 'off'
  /** The scene on show while the slideshow is off. */
  scene: string
  /** Rotate through the scenes on a timer. */
  slideshow: boolean
  /** Minutes between scenes while the slideshow runs. */
  minutes: number
  /** Shifts the slideshow's clock-based order, so /party-shell next and /party-shell scene take effect. */
  offset: number
  /** Fireworks, test alerts, rockets, confetti and the night-owl badge. */
  reactions: boolean
  /** dark or light scenes with a text palette to match; auto follows the local clock. */
  mode: 'dark' | 'light' | 'auto'
  /** The slideshow's scenes: all, favorites, or one pack (music, city, winter, ...). */
  playlist: string
  /** Scene names starred with /party-shell favorite. */
  favorites: string[]
  /** Minutes without a prompt before the animation pauses; 0 never pauses. */
  idle: number
  /** A short chiptune with fireworks, rockets and confetti, where the app can play sound. */
  sound: boolean
}

/** A reaction drawn over the scene for a few seconds. */
export type ShellPartyReaction = 'party' | 'alert' | 'rocket' | 'confetti' | 'owl'

/** What the backdrop draws now; a change redraws the picture alone. */
export type ShellPartyView = {
  scene: string
  /** A reaction drawn over the scene until `until` (ms since the epoch). */
  reaction?: ShellPartyReaction
  until?: number
  /** Fade the scene in: true right after the scene changed. */
  fade: boolean
  /** The animation is paused: nobody has typed for `idle` minutes. */
  paused?: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'shell-party': { prefs: ShellPartyPrefs; view: ShellPartyView }
  }
}
