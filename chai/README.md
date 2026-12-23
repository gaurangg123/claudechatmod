# Chai, a neon terminal cat for Claude Code

```
    /\_____/\
   (  ◕   ◕  )      Chai
   =\   ω   /=      · watching...
    /  ---  \
   (__|   |__)~~    Debugging 7 · Chaos 9 · Naps 10
```

Chai is an animated cat that lives in your Claude Code status line, five lines tall. It glows in
purple, blue or green, one shade a row, and it's always doing something: blinking, swishing its
tail, twitching an ear, flicking its whiskers, breathing, and now and then yawning and stretching.
It reacts to your work: it kneads with hearts floating up when Claude finishes a turn, taps its
paws and darts its eyes while Claude works, flattens its ears when a shell command fails, and curls
up asleep, Z's rising, when you step away. Pet it and it tells you what it thinks.

Short on space? `/chai small` turns Chai into one line: `✦ (=◕ω◕=)~ ✧  Chai`.

Part of [Shell Party](../README.md), and included in its `party-pack` bundle. To install Chai on its
own:

```
/plugin install chai --marketplace gaurangg123/claudechatmod
```

## Commands

| Command | What it does |
| --- | --- |
| `/chai purple` \| `blue` \| `green` \| `cycle` | Pick Chai's glow (cycle moves through all three) |
| `/chai big` \| `/chai small` | The five-line cat (the default), or one line |
| `/chai pet` | Hearts, a purr and a remark |
| `/chai nap` \| `/chai wake` | Send Chai to sleep, or wake it up |
| `/chai hide` \| `/chai show` | Tuck Chai away, or bring it back |

Your choices are remembered across sessions.

## Moods

| Mood | When | Looks like |
| --- | --- | --- |
| awake | the default | blinks, swishes its tail, twitches, breathes; yawns and stretches now and then |
| busy | while Claude works | eyes darting `◐ ◑`, paws tapping, "watching..." |
| happy | 4 s after a turn ends or a pet | `^ ^` eyes, kneading paws, hearts floating up, "purr" |
| worried | 4 s after a shell command fails | `° °` eyes, ears flat, a sweat drop, "uh oh" |
| nap | after 5 minutes with no prompt | the sleeping pose, a heartbeat and rising Z's, slowing down until it's fast asleep |

## Where it shows

- **Terminal, Claude Code 2.1.345 or later:** in the status line under the prompt, five rows tall.
  Where five rows don't fit, or a `statusLine` command of your own needs a row, Chai shrinks to one
  line so your command's output keeps its place.
- **Desktop app, VS Code, phones, and older terminals:** a band just above the prompt. With room to
  spare, Chai bobs up and down over a glowing ground line.

There is only ever one Chai on screen, even with two copies of the plugin loaded.

## Develop

`hooks/register.tsx` holds everything; `types/index.d.ts` is its state contract. Run
`claude plugin test chai` and `claude plugin validate chai` from the repository root.
