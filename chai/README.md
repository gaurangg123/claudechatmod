# Chai, a neon terminal cat for Claude Code

```
✦ (=◕ω◕=)~ ✧  Chai · watching...
```

Chai is a small animated cat that lives in your Claude Code status line. It shimmers in purple,
blue or green, blinks, wags its tail, naps when you step away and reacts to your work: hearts when
Claude finishes a turn, a worried face when a shell command fails, darting eyes while Claude works.

Part of [Shell Party](../README.md). The one-line installer sets up both; Chai can also be
installed on its own:

```
/plugin install chai --marketplace gaurangg123/claudechatmod
```

## Commands

| Command | What it does |
| --- | --- |
| `/chai purple` \| `blue` \| `green` \| `cycle` | Pick Chai's glow (cycle moves through all three) |
| `/chai pet` | Hearts and a purr |
| `/chai nap` \| `/chai wake` | Send Chai to sleep, or wake it up |
| `/chai hide` \| `/chai show` | Tuck Chai away, or bring it back |

Your choices are remembered across sessions.

## Moods

| Mood | When | Looks like |
| --- | --- | --- |
| awake | the default | `(=◕ω◕=)~`, blinking now and then |
| busy | while Claude works | eyes darting `◐ ◑`, "watching..." |
| happy | 4 s after a turn ends or a pet | `(=^ω^=)` with hearts, "purr" |
| worried | 4 s after a shell command fails | `(=°□°=)`, "uh oh" |
| nap | after 5 minutes with no prompt | `(=-ω-=)~ zZz`, half speed |

## Where it shows

- **Terminal, Claude Code 2.1.345 or later:** in the status line under the prompt. If you have a
  `statusLine` command of your own, its output stays on the rows below Chai.
- **Desktop app, VS Code, phones, and older terminals:** a one-line band just above the prompt.

There is only ever one Chai on screen, even with two copies of the plugin loaded.

## Develop

`hooks/register.tsx` holds everything; `types/index.d.ts` is its state contract. Run
`claude plugin test chai` and `claude plugin validate chai` from the repository root.
