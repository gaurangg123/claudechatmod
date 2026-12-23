# Contributing to Shell Party

Thanks for helping. New scenes are the most welcome contribution, and you don't need to know the
plugin's internals to add one.

## The one rule: original art

Every scene is drawn from code and is **original**. A scene can capture the *mood* of a film, show,
game, band or place, but must not use anyone's characters, faces, logos, names, costumes or
signature props. "A rainy neon city" is fine; a famous character standing in it is not. Pull
requests that copy someone else's art or trademarks will be closed.

## Add a scene in five steps

1. **Draw it.** Add a function to [shell-party/dev/build-scene.mjs](shell-party/dev/build-scene.mjs) that takes a width and
   a height and returns the scene. Start from the template below, or copy a short scene such as
   `lofiCafe()` or `rooftopGarden()`.
2. **Register it.** Add a line to `BUILDERS` (its mode and the color behind it) and to `META` (its
   pack and a one-line description, which screen readers use).
3. **Build and look.** Run:

   ```bash
   node shell-party/dev/build-scene.mjs --preview ./preview --gallery ./gallery
   ```

   Open `gallery/index.html` in a browser to see every scene move. Check both the wide (desktop)
   and tall (phone) layouts in `preview/`.
4. **Test.** Add your scene's name to the list in `shell-party/dev/shell-party.test.tsx`, then run
   `claude plugin test shell-party` and `claude plugin validate shell-party`.
5. **Commit the generated files too** (`shell-party/hooks/scene.ts` and `shell-party/hooks/scenes/`). CI rebuilds them and
   fails if they don't match byte for byte.

### Scene template

```js
// ---- My Scene: one line on what it shows
function myScene(W, H) {
  const isTall = H > W                       // the phone layout is 180 x 320
  const rand = rng(isTall ? 9001 : 9002)     // fixed seeds keep builds identical
  const HY = Math.round(H * 0.75)            // the horizon
  const bg = new Layer()
  const art = new Layer()
  const glow = new Layer('filter="url(#glow)"')

  bg.px(fill('#060818'), 0, 0, W, H)
  band(bg, W, 0, HY, [[0, '#060818'], [1, '#2a1a4a']])
  dots(bg, rand, [0, 0, W, HY * 0.6], 60, ['#ffffff'], [0.2, 0.7], 0.3)
  art.px(fill('#120e1c'), 0, HY, W, H - HY)
  glow.px(`${fill('#ff7ac6')} class="blink"`, W / 2, HY - 10, 2, 2)
  moving(art, 'd1', a => a.px(fill('#7fe8ff'), 40, HY + 4, 10, 3))

  return darkScene(W, H, [bg, art, glow])   // or lightScene(...) for a light-mode scene
}
```

### Guidelines

- **Keep the middle calm.** The chat sits in the centre; put detail along the bottom and the edges.
- **Light or dark.** Dark scenes get light text, light scenes get dark text. Pick the mode that
  matches the picture, and use `lightScene()` for light ones.
- **Mind the cost.** The browser gives every animated piece its own window-sized layer in graphics
  memory, so the build merges the pieces of a `Layer` that share an animation class and fails a
  scene with more than 40 animated pieces or 110,000 characters. Reuse the existing classes
  (`d1`–`d7`, `dt`, `fy`, `tw1`–`tw3`, `blink`, `pu`, `sn1`/`sn2`, `up1`–`up3`, ...) and put
  pieces that move alike in the same `Layer`.
- **Write animations normally.** `onClock()` moves every smooth animation onto one shared
  30-a-second clock, so the window is redrawn half as often. One animation off that clock would
  undo it for the whole scene.
- **Draw back to front.** Within a `Layer`, still shapes are drawn first and animated ones on top.
  When something still belongs in front of something animated, give it its own later `Layer`.
- **Everything is deterministic.** Use `rng(seed)`, never `Math.random()`.

## Other changes

- The theme's behaviour lives in [shell-party/hooks/register.tsx](shell-party/hooks/register.tsx); its
  state types are in [shell-party/types/index.d.ts](shell-party/types/index.d.ts). Add a test for any
  behaviour you change.
- `party-pack` is the bundle: a manifest whose `dependencies` install the other two plugins.
- Chai, the status-line cat, is its own plugin in [chai/](chai/), with its tests in
  `chai/dev/chai.test.tsx` (`claude plugin test chai`).
- Installers: [install.ps1](install.ps1) and [install.sh](install.sh) must stay safe to re-run and
  fully undo with `-Uninstall` / `--uninstall`. CI runs both end to end on Windows, macOS and Linux.

## Pull requests

Describe what changed and attach a screenshot of any new or changed scene. CI must be green.
