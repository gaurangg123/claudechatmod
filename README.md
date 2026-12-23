<div align="center">

<img src="screenshots/banner.webp" alt="Shell Party: animated pixel-art scenes behind your Claude Code chat" width="100%">

# Shell Party for Claude Code

**48 animated pixel-art worlds behind your chat, and a neon cat to keep you company.**

[![CI](https://github.com/gaurangg123/claudechatmod/actions/workflows/ci.yml/badge.svg)](https://github.com/gaurangg123/claudechatmod/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/gaurangg123/claudechatmod?color=ff2d95&label=release)](https://github.com/gaurangg123/claudechatmod/releases)
[![Platforms](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-tested-00b8d4)](#where-it-works)
[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-9b4dff)](LICENSE)

[Install](#install) · [Scenes](#scenes) · [Chai](#chai-the-neon-cat) · [Reactions](#reactions) · [Commands](#commands) · [Performance](#performance) · [Help](#troubleshooting) · [Contribute](#make-your-own-scene)

<img src="screenshots/demo.webp" alt="The scene behind the chat changes from a neon city to a festival stage, a lantern street, a coral reef and deep space, while Chai the cat reacts" width="860">

<sub>A mock-up of the desktop app, drawn with the real scenes, reactions and cat.</sub>

</div>

## Install

You need [Claude Code](https://claude.com/claude-code) and [git](https://git-scm.com). One command
installs everything, and running it again updates everything.

**Windows** (PowerShell)

```powershell
irm https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.ps1 | iex
```

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash
```

Start a new Claude Code session, and the party is on.

### Or install it from inside Claude Code

```
/plugin install party-pack --marketplace gaurangg123/claudechatmod
```

Then type `/reload-plugins`, and pick **Shell Party** in `/theme` for the neon text colors.

| Plugin | What you get |
| --- | --- |
| **`party-pack`** | Both of the plugins below, in one install |
| `shell-party` | The scenes, reactions, colors and terminal skyline |
| `chai` | The status-line cat |

<details>
<summary><b>What does the one-line installer change on my computer?</b></summary>

1. It installs or updates `party-pack` for your Claude Code user.
2. It sets `"theme"` in Claude Code's `settings.json` and keeps every other setting.
3. On Windows, if you have Windows Terminal, it adds two profiles with animated backgrounds:
   **Shell Party** and **Shell Party Light**. On macOS, if you have iTerm2, it adds the same two
   with a still wallpaper. Your other profiles stay as they are.

Before it edits a settings file, it saves a copy next to it as `*.before-shell-party.bak`. You can
read [install.ps1](install.ps1) and [install.sh](install.sh) first; every change to this repository
runs them end to end on Windows, macOS and Linux.

Two switches, set as environment variables before you run it: `SHELL_PARTY_NO_CHAI=1` leaves the cat
out, and `SHELL_PARTY_NO_TERMINAL=1` leaves your terminal app alone.

</details>

## Highlights

- **48 original scenes in 14 packs.** Lasers sweep, snow falls, race cars fly by, cats meow. A new scene
  fades in every minute.
- **Dark, light or auto.** Night scenes with light text, bright scenes with dark text, or the right
  one for the time of day.
- **It reacts to your work.** Fireworks after a long task, a red alert when tests fail, a rocket on
  `git push`.
- **It works in terminals too.** Neon colors and a pixel skyline above the prompt, plus ready-made
  profiles for Windows Terminal and iTerm2.
- **It knows when to rest.** The animation pauses when you've been away for five minutes.

## Scenes

Jump to any scene with `/party-shell scene <name>`, using the small name under its picture. Scenes
marked *light* belong to light mode.

**Music**

![Main Stage, DJ Booth, Thunder Amps, Robot Disco, Static Stage, Loop Room and Stadium Rock](screenshots/music.webp)

**Cities**

![Neon Miami, Neon Rain, Gargoyle City, Monsoon City, Tokyo Night and Rooftop Skyline](screenshots/cities.webp)

**Space, tech and developer jokes**

![Deep Space, Black Hole, Light Grid, AI Lab, Server Fire, Container Port and Git Metro](screenshots/space-tech.webp)

<details>
<summary><b>See the other 28 scenes</b></summary>

**Winter and festivals**

![Neon Snow, Fairy Lights, Cosy Cabin, Lamp Night, Lantern Street and Haunted Hill](screenshots/seasons.webp)

**Nature and desert**

![Aurora, Coral Reef, Rainforest, Dune Sea and Desert Lab](screenshots/outdoors.webp)

**Sport and games**

![Grand Prix, Cricket Night, Football Final, Blocklands Day, Night Ops and Blocklands Night](screenshots/play.webp)

**Cosy corners and pets**

![Night Library, Lo-fi Cafe, Rooftop Garden, Rooftop Cats and Dog Park](screenshots/cosy-pets.webp)

**Screen moods**

![Portal Garage, Crayon Town, Shadow Office, Sky Lot, Shape Games and Exclusion Zone](screenshots/screen-moods.webp)

</details>

## Chai, the neon cat

```
    /\_____/\
   (  ◕   ◕  )      Chai
   =\   ω   /=      · watching...
    /  ---  \
   (__|   |__)~~    Debugging 7 · Chaos 9 · Naps 10
```

Chai sits in your status line, or just above the prompt in the desktop app, and notices what you're
doing:

| When | Chai |
| --- | --- |
| Claude is working | watches, eyes darting and paws tapping |
| Claude finishes, or you pet it | purrs, kneads and sends hearts |
| A shell command fails | flattens its ears: *uh oh* |
| You've been away for 5 minutes | curls up and naps |

Try `/chai pet`, or give it a new glow with `/chai blue`. [More about Chai](chai/README.md).

## Reactions

| When | You see |
| --- | --- |
| Claude finishes a task of 20 seconds or more | 🎆 Fireworks |
| A test command fails (`npm test`, `pytest`, `cargo test` and similar) | 🚨 Red edges and **TESTS FAILED**, until a run passes or 9 seconds go by |
| A `git push` goes through | 🚀 A rocket |
| A pull request merges with `gh pr merge` | 🎉 Confetti |
| Claude answers after midnight | 🦉 A night-owl badge, once a night |
| You open Claude Code on a new day | 🔥 Your streak of days in a row |

Add a short chiptune with `/party-shell sound on`, or switch them all off with
`/party-shell reactions off`.

## Commands

The ones you'll use most. Your choices are remembered.

| Command | What it does |
| --- | --- |
| `/party-shell` | Show what's on, and every command |
| `/party-shell next` | Go to the next scene |
| `/party-shell mode light` \| `dark` \| `auto` | Bright scenes, night scenes, or by the clock |
| `/party-shell playlist <pack>` | Play one pack, `favorites` or `all` |
| `/party-shell favorite` | Star the scene on show |
| `/party-shell motion full` \| `lite` \| `off` | Everything moves, only the big things move, or a still picture |

<details>
<summary><b>All the other commands</b></summary>

| Command | What it does |
| --- | --- |
| `/party-shell scenes` | List every scene by pack |
| `/party-shell scene <name>` | Go to one scene, for example `dog-park` |
| `/party-shell slideshow on` \| `off` | Change scenes on a timer, or keep this one |
| `/party-shell every <minutes>` | How long each scene stays, 1 to 240 minutes |
| `/party-shell motion smooth` | Draw at your screen's full rate instead of 30 times a second. Costs more to draw |
| `/party-shell idle <minutes>` \| `off` | Pause the animation after this long without a prompt (5 by default) |
| `/party-shell reactions on` \| `off` | All reactions |
| `/party-shell sound on` \| `off` | The chiptune (off by default) |
| `/party-shell party` \| `alert` \| `rocket` \| `confetti` \| `owl` | Show a reaction now |
| `/party-shell streak` | Your days in a row |
| `/party-shell backdrop on` \| `off` | The scene behind the chat, in the desktop app |
| `/party-shell band on` \| `off` | The skyline above the prompt, in a terminal |
| `/chai purple` \| `blue` \| `green` \| `cycle` | Chai's glow |
| `/chai big` \| `small` | Five lines, or one |
| `/chai pet` \| `nap` \| `wake` | Hearts, sleep, or wake up |
| `/chai hide` \| `show` | Tuck Chai away, or bring it back |

</details>

## Performance

Version 1.6 draws the same scenes with 70 to 90% less processor time. The browser used to keep a
separate window-sized layer for every moving piece; now pieces that move alike share one, and they
all step together 30 times a second.

| Scene | Processor, 1.5 | Processor, 1.6 | Memory, 1.5 | Memory, 1.6 |
| --- | ---: | ---: | ---: | ---: |
| Main Stage | 110% | **15%** | 261 MB | **217 MB** |
| Neon Miami | 109% | **11%** | 344 MB | **241 MB** |
| Neon Rain | 103% | **30%** | 315 MB | **247 MB** |
| Black Hole | 41% | **12%** | 213 MB | **176 MB** |

<sub>Medians of four runs in Microsoft Edge on a laptop with Intel Iris Xe graphics. 100% is one processor
core. Memory is for the graphics process; an empty page takes about 116 MB. Your numbers will differ.</sub>

If your computer still feels slow, `/party-shell motion lite` drops the glow and the twinkling
lights, and `/party-shell motion off` shows a still picture.

## Where it works

| Where | What you get |
| --- | --- |
| **Claude desktop app** (Code tab) | Animated scenes, reactions, neon text, Chai above the prompt |
| **Windows Terminal** | Dark and light profiles with animated backgrounds, neon text, the skyline, Chai |
| **iTerm2** on macOS | The same, with a still wallpaper |
| **Any other terminal** | Neon text, the skyline, Chai |
| **Cloud sessions** on claude.ai/code | Only with the project settings below |

Chai sits in the status line from Claude Code 2.1.345 on, and above the prompt before that. These are
Claude Code plugins, so they don't run in other AI tools.

<details>
<summary><b>Turn it on for cloud sessions</b></summary>

Cloud sessions can't see the plugins on your computer. Add this to the project's
`.claude/settings.json` and commit it:

```json
{
  "extraKnownMarketplaces": {
    "claudechatmod": { "source": { "source": "github", "repo": "gaurangg123/claudechatmod" } }
  },
  "enabledPlugins": { "shell-party@claudechatmod": true, "chai@claudechatmod": true }
}
```

</details>

## Troubleshooting

<details>
<summary><b>Nothing changed after installing or updating</b></summary>

Type `/reload-plugins`, or start a new session. The desktop app starts a chat's session when you send
something in it, so an older chat shows the scene after your next message.

</details>

<details>
<summary><b>The text colors changed, but there's no scene behind the chat</b></summary>

The Claude desktop app draws the scenes. In a terminal you get the skyline above the prompt instead.
In the desktop app, type `/party-shell backdrop on`.

</details>

<details>
<summary><b>Where's the animated background in my terminal?</b></summary>

Open **Shell Party** or **Shell Party Light** from Windows Terminal's tab menu or iTerm2's
**Profiles** menu, then run `claude`. macOS Terminal and the old PowerShell window can't show one.

</details>

<details>
<summary><b>The text is hard to read</b></summary>

Type `/party-shell mode light` for dark text on bright scenes, or `/party-shell mode dark` for light
text on night scenes.

</details>

## Make your own scene

Every scene is drawn by code in one file,
[shell-party/dev/build-scene.mjs](shell-party/dev/build-scene.mjs). Add a function that draws yours,
then look at it moving:

```bash
node shell-party/dev/build-scene.mjs --gallery ./gallery
```

[CONTRIBUTING.md](CONTRIBUTING.md) has a template and a checklist. New scenes are welcome, as long as
they're original art: no logos, characters or names from films, games, bands or shows.

<details>
<summary><b>What's in this repository</b></summary>

| Folder or file | What it holds |
| --- | --- |
| `party-pack/` | The bundle: a manifest that installs the two plugins below |
| `shell-party/` | The theme: scenes, reactions, colors, sounds, the scene builder and tests |
| `chai/` | The cat, and its tests |
| `terminal/` | Backgrounds for Windows Terminal and iTerm2 |
| `screenshots/` | The pictures on this page |
| `install.ps1`, `install.sh` | The one-line installers |
| `.claude-plugin/` | The list of plugins Claude Code reads |
| `.github/` | Tests on every change, releases, and forms for issues and pull requests |

</details>

## Uninstall

This removes the plugins and terminal profiles, and puts your previous theme back.

**Windows** (PowerShell)

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.ps1))) -Uninstall
```

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/gaurangg123/claudechatmod/main/install.sh | bash -s -- --uninstall
```

## License

[GPL-3.0](LICENSE). All the art is original and made for this project.
