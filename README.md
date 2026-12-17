<div align="center">

<img src="screenshots/banner.png" alt="Shell Party: 48 animated pixel-art scenes behind your Claude Code chat" width="100%">

# Shell Party for Claude Code 🎉

**Animated pixel-art worlds behind your chat, in dark and light mode. Fireworks when Claude finishes a big task.**

[![CI](https://github.com/gaurangg123/claudechatmod/actions/workflows/ci.yml/badge.svg)](https://github.com/gaurangg123/claudechatmod/actions/workflows/ci.yml) [![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-ff2d95?style=for-the-badge)](https://claude.com/claude-code) [![Scenes](https://img.shields.io/badge/scenes-48-00e5ff?style=for-the-badge)](#-scenes) [![Release](https://img.shields.io/badge/release-v1.5.0-3dff8a?style=for-the-badge)](https://github.com/gaurangg123/claudechatmod/releases) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-9b4dff?style=for-the-badge)](LICENSE) [![Install](https://img.shields.io/badge/install-one%20command-ffd23f?style=for-the-badge)](#-install-in-one-command)

[What's new](#-whats-new-in-15) • [Meet Chai](#-meet-chai) • [Gallery](https://gaurangg123.github.io/claudechatmod/) • [Install](#-install-in-one-command) • [Scenes](#-scenes) • [Commands](#-commands) • [Reactions](#-reactions) • [Where it works](#-where-it-works) • [Troubleshooting](#-troubleshooting) • [Make your own scene](#-make-your-own-scene)

</div>

---

## 🆕 What's new in 1.5

- **Meet [Chai](#-meet-chai)**, a neon cat that lives in your status line. It blinks, naps, purrs
  when Claude finishes and looks worried when a command fails. The installer adds it with
  Shell Party; set `SHELL_PARTY_NO_CHAI=1` to leave it out.
- The repository is now a marketplace of two plugins, `shell-party` and `chai`, each in its own
  folder.

Already installed? Run the install command again to update; it's safe to repeat.

<details>
<summary><b>What came in 1.4</b></summary>


- **20 new scenes in 7 packs**: winter, festivals, sport, cities, nature, developer jokes and cosy
  corners. That's 48 scenes in all.
- **Smoother on laptops**: `/party-shell motion lite`, and the animation pauses by itself when you
  stop typing.
- **Auto mode, playlists and favorites**: light scenes by day and dark at night; play one pack or
  just your stars.
- **New reactions**: a rocket on `git push`, confetti on a merged pull request, a night-owl badge
  and a daily streak, with an optional chiptune.
- **More terminals**: a light Windows Terminal profile and iTerm2 profiles on macOS.

[All release notes](https://github.com/gaurangg123/claudechatmod/releases).

</details>

## ✨ What you get

<img src="screenshots/demo.gif" alt="Shell Party demo: the chat over an animated neon city, then fireworks and a new scene" align="right" width="420">

- **48 animated scenes in 14 packs**: music, cities, winter, festivals, sport, space, nature,
  developer jokes, cosy corners, pets and more. Lasers sweep, decks spin, snow falls, rain falls.
- **Dark, light and auto mode**: bright scenes with dark text by day, night scenes with light text
  after dark. `/party-shell mode auto` switches by the clock.
- **Playlists and favorites**: play one pack (`/party-shell playlist winter`), or star the scenes
  you love and play only those.
- **Laptop friendly**: `/party-shell motion lite` keeps the big movement and drops the costly glow,
  and the animation pauses by itself when you stop typing.
- **A slideshow**: a new scene fades in every minute (or pick one and keep it).
- **Reactions**: fireworks when Claude finishes a long task, a red alert when tests fail, a rocket
  on `git push`, confetti when a pull request merges, a night-owl badge after midnight, and a
  daily streak. An optional chiptune plays along.
- **Neon text colors** that stay readable on every scene.
- **A pixel skyline** above the prompt when you use Claude Code in a terminal, and an animated
  **Windows Terminal** profile (dark and light) that the installer sets up, plus iTerm2 profiles on
  macOS.
- **One `/party-shell` command** to change all of it.
- **Chai**, a neon cat in your status line that keeps you company (`/chai`).

<br clear="right">

## 🚀 Install in one command

You need [Claude Code](https://claude.com/claude-code) and `git`.

**Windows** (PowerShell):

```powershell
irm https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.ps1 | iex
```

**macOS / Linux**:

```bash
curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash
```

Then **start a new Claude Code session**, or type `/reload-plugins` in an open one. That's it.
Run the same command again any time to update; it's safe to repeat.

<details>
<summary><b>What does the installer do?</b></summary>

1. Checks that `claude` and `git` are installed.
2. Installs the plugin (or updates it, if it's already there):
   `claude plugin install shell-party --marketplace gaurangg123/claudechatmod`.
3. Sets `"theme": "custom:shell-party:shell-party"` in your Claude Code `settings.json`, keeping
   every other setting.
4. **Terminal profiles.** On Windows, if Windows Terminal is installed, adds **Shell Party** and
   **Shell Party Light** profiles with animated backgrounds. On macOS, if iTerm2 is installed, adds
   the same two as iTerm2 profiles with a wallpaper. Your other profiles aren't touched. Set
   `SHELL_PARTY_NO_TERMINAL=1` before running it to skip this step.

Every file it edits is backed up once, next to the file, as `*.before-shell-party.bak`. Nothing
else on your computer changes. Read [install.ps1](install.ps1) or [install.sh](install.sh) before
you run them. Both are tested on every change, on Windows (PowerShell 5.1 and 7), macOS and Linux.

</details>

<details>
<summary><b>Install by hand instead</b></summary>

In Claude Code, run:

```
/plugin install shell-party --marketplace gaurangg123/claudechatmod
```

Then pick the theme with `/theme` → **Shell Party**.

</details>

## 🐱 Meet Chai

```
    /\_____/\
   (  ◕   ◕  )      Chai
   =\   ω   /=      · watching...
    /  ---  \
   (__|   |__)~~    Debugging 7 · Chaos 9 · Naps 10
```

Chai is an animated cat that lives in your status line, five lines tall. It glows in neon purple,
blue or green, blinks, swishes its tail, twitches its ears, yawns and stretches, and it notices what
you're doing:

| When | Chai |
| --- | --- |
| Claude is working | its eyes dart `◐ ◑`, paws tapping: *watching...* |
| A turn finishes, or you pet it | kneading paws and floating hearts: *purr*, and a remark when petted |
| A shell command fails | ears flat, a sweat drop: *uh oh* |
| Nobody has typed for 5 minutes | it curls up asleep, Z's rising: *napping* |

| Command | What it does |
| --- | --- |
| `/chai purple` \| `blue` \| `green` \| `cycle` | Pick Chai's glow (cycle moves through all three) |
| `/chai big` \| `/chai small` | The five-line cat (the default), or one line |
| `/chai pet` | Hearts, a purr and a remark |
| `/chai nap` \| `/chai wake` | Send Chai to sleep, or wake it up |
| `/chai hide` \| `/chai show` | Tuck Chai away, or bring it back |

In a terminal, Chai sits in the status line (Claude Code 2.1.345 or later; older versions and the
desktop app show it in a band above the prompt, where it bobs over a glowing ground line). Where
five rows don't fit, it shrinks to one line by itself. The installer adds Chai with Shell
Party; to add or remove it on its own:

```
/plugin install chai --marketplace gaurangg123/claudechatmod
/plugin uninstall chai@claudechatmod
```

More in [chai/README.md](chai/README.md).

## 🎨 Scenes

**[See every scene move in the gallery](https://gaurangg123.github.io/claudechatmod/).**

A new scene fades in every minute. Dark mode (the default) rotates through the night scenes;
`/party-shell mode light` rotates through the bright ones, and `/party-shell mode auto` follows the
clock. Narrow it to one pack with `/party-shell playlist <pack>`, or jump to any scene with
`/party-shell scene <name>` (the mode follows it). `/party-shell scenes` lists them all. All of the
art is original, drawn from code in [shell-party/dev/build-scene.mjs](shell-party/dev/build-scene.mjs).

### ☀️ Light mode

| | |
| :---: | :---: |
| ![Portal Garage](screenshots/portal-garage.png) | ![Shadow Office](screenshots/shadow-office.png) |
| **Portal Garage** · `portal-garage`<br>A sunny garage lab, a swirling green portal, a saucer | **Shadow Office** · `shadow-office`<br>A conspiracy board, a TOP SECRET screen, a moon-landing set |
| ![Crayon Town](screenshots/crayon-town.png) | ![Sky Lot](screenshots/sky-lot.png) |
| **Crayon Town** · `crayon-town`<br>A sunny street, crayon doodles, a kindergarten bus | **Sky Lot** · `sky-lot`<br>Concrete pipes in a vacant lot, propeller toys flying |
| ![Shape Games](screenshots/shape-games.png) | ![Exclusion Zone](screenshots/exclusion-zone.png) |
| **Shape Games** · `shape-games`<br>Pastel stair mazes, shapes, a red light and a green light | **Exclusion Zone** · `exclusion-zone`<br>An abandoned Ferris wheel, a reactor stack, a dosimeter |

Blocklands Day and Dog Park (below) are light-mode scenes too.

### 🎧 Music and parties

| | |
| :---: | :---: |
| ![Main Stage](screenshots/main-stage.png) | ![DJ Booth](screenshots/dj-booth.png) |
| **Main Stage** · `main-stage`<br>A festival: lasers, strobes, CO2 jets and a drop | **DJ Booth** · `dj-booth`<br>Spinning decks, a mixer, an equalizer wall |
| ![Robot Disco](screenshots/robot-disco.png) | ![Loop Room](screenshots/loop-room.png) |
| **Robot Disco** · `robot-disco`<br>A robot DJ, an LED pyramid, a disco ball | **Loop Room** · `loop-room`<br>A late-night bedroom studio, pads lighting up |
| ![Thunder Amps](screenshots/thunder-amps.png) | ![Static Stage](screenshots/static-stage.png) |
| **Thunder Amps** · `thunder-amps`<br>Lightning, walls of amps, fire jets | **Static Stage** · `static-stage`<br>A dark arena, a glitching screen, spotlights |
| ![Stadium Rock](screenshots/stadium-rock.png) | |
| **Stadium Rock** · `stadium-rock`<br>An open-air stadium at sunset, confetti in the air | |

### 🌆 Neon cities

| | |
| :---: | :---: |
| ![Neon Miami](screenshots/neon-miami.png) | ![Neon Rain](screenshots/neon-rain.png) |
| **Neon Miami** · `neon-miami`<br>Palm trees, a striped sunset, cars on a neon causeway | **Neon Rain** · `neon-rain`<br>A rainy megacity, hover cars, a hologram billboard |
| ![Gargoyle City](screenshots/gargoyle-city.png) | ![Night Ops](screenshots/night-ops.png) |
| **Gargoyle City** · `gargoyle-city`<br>Gothic towers in the rain, a searchlight on the clouds | **Night Ops** · `night-ops`<br>A night-vision base, a helicopter, a radar sweep |

### 🏜️ Desert

| | |
| :---: | :---: |
| ![Dune Sea](screenshots/dune-sea.png) | ![Desert Lab](screenshots/desert-lab.png) |
| **Dune Sea** · `dune-sea`<br>Dunes at sunset, a camel caravan, a rolling tumbleweed | **Desert Lab** · `desert-lab`<br>An old camper van under the stars, flasks bubbling |

### 🪐 Space

| | |
| :---: | :---: |
| ![Deep Space](screenshots/deep-space.png) | ![Black Hole](screenshots/black-hole.png) |
| **Deep Space** · `deep-space`<br>A ringed planet, a spinning station, a drifting astronaut | **Black Hole** · `black-hole`<br>A glowing black hole over an ocean world and a giant wave |

### 🏁 Games and racing

| | |
| :---: | :---: |
| ![Grand Prix](screenshots/grand-prix.png) | ![Blocklands Day](screenshots/blocklands-day.png) |
| **Grand Prix** · `grand-prix`<br>A night race, start lights counting down, cars flying by | **Blocklands Day** · `blocklands-day`<br>A sunny blocky world, clouds drifting over a lake |
| ![Blocklands Night](screenshots/blocklands.png) | |
| **Blocklands Night** · `blocklands`<br>The blocky world under a full moon, fireflies glowing | |

### 🤖 Tech

| | |
| :---: | :---: |
| ![AI Lab](screenshots/ai-lab.png) | ![Light Grid](screenshots/light-grid.png) |
| **AI Lab** · `ai-lab`<br>Server racks, a neural network lighting up, a model training | **Light Grid** · `light-grid`<br>A glowing grid world, light-bikes racing |

### 🐾 Pets

| | |
| :---: | :---: |
| ![Rooftop Cats](screenshots/rooftop-cats.png) | ![Dog Park](screenshots/dog-park.png) |
| **Rooftop Cats** · `rooftop-cats`<br>Cats on the roofs under a big moon, one says MEOW | **Dog Park** · `dog-park`<br>Dogs chasing a ball, catching a frisbee, napping in the shade |


### ❄️ Winter

| | |
| :---: | :---: |
| ![Neon Snow](screenshots/neon-snow.png) | ![Cosy Cabin](screenshots/cosy-cabin.png) |
| **Neon Snow** · `neon-snow`<br>A neon city under falling snow | **Cosy Cabin** · `cosy-cabin`<br>A log cabin in snowy pines, a snowman ☀️ |
| ![Fairy Lights](screenshots/fairy-lights.png) | |
| **Fairy Lights** · `fairy-lights`<br>A twinkling tree by a frosty window | |

### 🪔 Festivals

| | |
| :---: | :---: |
| ![Lamp Night](screenshots/lamp-night.png) | ![Lantern Street](screenshots/lantern-street.png) |
| **Lamp Night** · `lamp-night`<br>Rooftops of lamps, a rangoli, sky lanterns | **Lantern Street** · `lantern-street`<br>Red lanterns swaying, a paper dragon dancing |
| ![Haunted Hill](screenshots/haunted-hill.png) | |
| **Haunted Hill** · `haunted-hill`<br>A spooky house, pumpkins, a little ghost | |

### 🏏 More sport

| | |
| :---: | :---: |
| ![Cricket Night](screenshots/cricket-night.png) | ![Football Final](screenshots/football-final.png) |
| **Cricket Night** · `cricket-night`<br>A floodlit ground and a tense scoreboard | **Football Final** · `football-final`<br>A sunny cup final, flags waving ☀️ |

### 🏙️ More cities

| | |
| :---: | :---: |
| ![Monsoon City](screenshots/monsoon-city.png) | ![Tokyo Night](screenshots/tokyo-night.png) |
| **Monsoon City** · `monsoon-city`<br>A rainy seafront curve of streetlights | **Tokyo Night** · `tokyo-night`<br>A scramble crossing and a lattice tower |
| ![Rooftop Skyline](screenshots/rooftop-skyline.png) | |
| **Rooftop Skyline** · `rooftop-skyline`<br>A water tower over the city at dusk | |

### 🌌 Nature

| | |
| :---: | :---: |
| ![Aurora](screenshots/aurora.png) | ![Coral Reef](screenshots/coral-reef.png) |
| **Aurora** · `aurora`<br>Northern lights over peaks and a lake | **Coral Reef** · `coral-reef`<br>Sun rays, coral, fish and a turtle ☀️ |
| ![Rainforest](screenshots/rainforest.png) | |
| **Rainforest** · `rainforest`<br>Mist, a waterfall and parrots ☀️ | |

### 🧑‍💻 Developer jokes

| | |
| :---: | :---: |
| ![Container Port](screenshots/container-port.png) | ![Git Metro](screenshots/git-metro.png) |
| **Container Port** · `container-port`<br>Cranes shipping containers ☀️ | **Git Metro** · `git-metro`<br>A metro map of branches and merges ☀️ |
| ![Server Fire](screenshots/server-fire.png) | |
| **Server Fire** · `server-fire`<br>One rack on fire; ALL SYSTEMS NOMINAL | |

### ☕ Cosy

| | |
| :---: | :---: |
| ![Night Library](screenshots/night-library.png) | ![Lo-fi Cafe](screenshots/lofi-cafe.png) |
| **Night Library** · `night-library`<br>Tall shelves, a lamp, an arched window | **Lo-fi Cafe** · `lofi-cafe`<br>Rain on the window, a coffee steaming |
| ![Rooftop Garden](screenshots/rooftop-garden.png) | |
| **Rooftop Garden** · `rooftop-garden`<br>Planters, deck chairs, butterflies ☀️ | |

☀️ marks a light-mode scene.

<sub>The pictures of Neon Miami, Neon Rain, Night Ops and both Blocklands scenes are mockups of the
desktop app; the others show the scene on its own. In the app, every scene moves.</sub>

## ⌨️ Commands

Type these in any Claude Code chat:

| Command | What it does |
| --- | --- |
| `/party-shell` | Show what's on and the list of commands |
| `/party-shell next` | Show the next scene |
| `/party-shell scenes` | List every scene by pack |
| `/party-shell mode light` \| `dark` \| `auto` | Bright scenes with dark text, night scenes with light text, or by the clock (light 07:00 to 19:00) |
| `/party-shell playlist <name>` | Play `all`, your `favorites`, or one pack (`music`, `winter`, `city`, ...) |
| `/party-shell favorite` | Star or unstar the scene on show |
| `/party-shell scene <name>` | Pick a scene, for example `/party-shell scene dog-park` |
| `/party-shell slideshow on` \| `off` | Change scenes on a timer, or keep the current one |
| `/party-shell every <minutes>` | How long each scene stays, 1 to 240 minutes |
| `/party-shell motion full` \| `lite` \| `off` | Everything moves; big movement only (lighter on laptops); or a still picture |
| `/party-shell idle <minutes>` \| `off` | Pause the animation after that long without a prompt (default 5) |
| `/party-shell reactions on` \| `off` | All reactions on or off |
| `/party-shell sound on` \| `off` | A short chiptune with fireworks, rockets and confetti (off by default) |
| `/party-shell party` \| `alert` \| `rocket` \| `confetti` \| `owl` | Show a reaction now |
| `/party-shell streak` | Days in a row you've used Claude Code |
| `/party-shell backdrop on` \| `off` | The scene behind the chat (desktop app) |
| `/party-shell band on` \| `off` | The pixel skyline above the prompt (terminal) |

Your choices are remembered across sessions.

## 🎆 Reactions

| When | What you see |
| --- | --- |
| Claude finishes a task that took **20 seconds or more** | 🎆 Fireworks over the scene for 7 seconds |
| A test command fails (`npm test`, `pytest`, `jest`, `cargo test`, `go test` and similar) | 🚨 The edges glow red with **TESTS FAILED** for 9 seconds, or until a run passes |
| A `git push` goes through | 🚀 A rocket lifts off: **PUSHED** |
| A pull request merges (`gh pr merge`) | 🎉 Confetti rains down: **MERGED** |
| Claude answers after midnight | 🦉 A **NIGHT OWL** badge, once a night |
| You open Claude Code on a new day | 🔥 A note with your streak of days in a row |

Sound plays in the desktop app and in macOS terminals; Windows and Linux terminals stay quiet.

Turn them off with `/party-shell reactions off`.

## 💻 Where it works

| Where | What you get |
| --- | --- |
| **Claude desktop app** (Code tab) | ✅ Animated scenes, slideshow, reactions, neon text colors |
| **Windows Terminal** | ✅ Shell Party and Shell Party Light profiles with animated backgrounds |
| **iTerm2** (macOS) | ✅ Shell Party and Shell Party Light profiles with a wallpaper (iTerm2 can't animate one) |
| **Any terminal** (PowerShell, macOS Terminal, iTerm2, Linux) | ✅ Neon colors and the pixel skyline above the prompt |
| **Chai's status line** | ✅ Terminals on Claude Code 2.1.345 or later; elsewhere a band above the prompt |
| **Cloud sessions** (claude.ai/code) | ⚠️ Only with the project settings below |
| **Other AI tools** (Codex, Cursor…) | ❌ It's a Claude Code plugin, so it runs only in Claude Code |

<details>
<summary><b>Turn it on for cloud sessions</b></summary>

Cloud sessions run on Anthropic's servers and can't see plugins on your computer. Add this to the
project's `.claude/settings.json` and commit it:

```json
{
  "extraKnownMarketplaces": {
    "claudechatmod": { "source": { "source": "github", "repo": "gaurangg123/claudechatmod" } }
  },
  "enabledPlugins": { "shell-party@claudechatmod": true }
}
```

</details>

## 🛠️ Troubleshooting

<details>
<summary><b>Scrolling the chat feels slow or laggy</b></summary>

The scene is animated, and scrolling over moving art is heavy for some laptops. Try
`/party-shell motion lite` first: cars, rain and lasers still move, but the glow and twinkling
lights (the costly part) stop. `/party-shell motion off` gives a still picture. The animation also
pauses by itself after 5 minutes without a prompt (`/party-shell idle <minutes>` to change it).

</details>

<details>
<summary><b>The text is hard to read on a bright scene</b></summary>

Bright scenes belong to light mode, which uses dark text. Type `/party-shell mode light`, or
`/party-shell mode dark` to go back to the night scenes.

</details>

<details>
<summary><b>Where's the animated background in my terminal?</b></summary>

On Windows, open **Shell Party** or **Shell Party Light** from Windows Terminal's tab menu (the
installer adds them), then run `claude`. On macOS, pick them from iTerm2's **Profiles** menu; iTerm2
shows a still wallpaper. Terminal.app and the old PowerShell console can't show a background; they
get the colors and the skyline above the prompt.

</details>

<details>
<summary><b>The theme shows in one chat but not in another</b></summary>

The desktop app starts a chat's Claude Code session only when you send something in it. Open the
chat and send any message, or just type `/party-shell`.

</details>

<details>
<summary><b><code>/party-shell</code> is not found, or nothing changed after an update</b></summary>

Type `/reload-plugins`, or start a new session. To get the newest version:

```bash
claude plugin update shell-party@claudechatmod
```

</details>

<details>
<summary><b>The text colors changed but there's no scene behind the chat</b></summary>

Scenes are drawn by the Claude desktop app. In a terminal you get the colors and the skyline above
the prompt instead. In the desktop app, check that `/party-shell backdrop on` is set.

</details>

## 🧩 Make your own scene

Every scene is drawn from code, so you can change one or add your own.

```mermaid
flowchart LR
  A["shell-party/dev/build-scene.mjs<br/>draws each scene as pixel art"] -->|node shell-party/dev/build-scene.mjs| B["shell-party/hooks/scenes/*.ts<br/>one SVG module per scene"]
  B --> C["shell-party/hooks/register.tsx<br/>slideshow, reactions, /party-shell"]
  C --> D["Claude desktop app<br/>draws the scene behind the chat"]
```

1. Write a function in [shell-party/dev/build-scene.mjs](shell-party/dev/build-scene.mjs) that draws your scene for any
   width and height (see `dogs()` or `space()` for a short example), and add it to `BUILDERS`.
2. Add its pack and a one-line description to `META` in the same file.
3. Run `node shell-party/dev/build-scene.mjs --gallery <folder>` and open `index.html` in a browser.
4. Run the tests: `claude plugin test shell-party`

Pull requests with new scenes are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) has a scene
template and the checklist. Please keep them original art, with no logos or characters from games,
films or shows.

<details>
<summary><b>What's in this repository</b></summary>

```
.claude-plugin/     the marketplace: lists the two plugins below
shell-party/        the Shell Party plugin
  hooks/
    register.tsx    the theme: backdrop, slideshow, reactions, /party-shell
    band.ts         the pixel skyline above the terminal prompt
    scene.ts        the list of scenes (generated)
    scenes/         one generated module per scene
  themes/           Claude Code terminal colors
  sounds/           the reactions' chiptune
  types/            the plugin's state types
  dev/              the scene builder (build-scene.mjs) and the tests
chai/               the Chai plugin: the status-line cat, its types and tests
terminal/           Windows Terminal backgrounds and iTerm2 wallpapers
screenshots/        the pictures and the demo in this README
install.ps1         one-line installer for Windows
install.sh          one-line installer for macOS and Linux
.github/workflows/  CI on Windows, macOS and Linux, tagged releases, the gallery site
```

</details>

## 🗑️ Uninstall

**Windows** (PowerShell): removes the plugin, the Windows Terminal profile and the background, and
puts your previous theme back.

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.ps1))) -Uninstall
```

**macOS / Linux**:

```bash
curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash -s -- --uninstall
```

## 📄 License

[GPL-3.0](LICENSE). All scenes are original pixel art made for this project, inspired by moods
and genres; none uses a band's, film's or team's name, logo or characters.

<sub>Shell Party was called Neon Miami before version 1.2.0. The installer removes the old
`neon-miami` plugin for you.</sub>
