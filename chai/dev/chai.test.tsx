import { expect, mock, test } from 'claude-code/testing'

const band = {
  plugin: 'chai',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 12,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 11 },
    view: {},
  },
} as const

type Engine = Parameters<Parameters<typeof test>[1]>[0]
type On = Parameters<Parameters<typeof test>[1]>[1]

async function start($: Engine, on: On): Promise<ReturnType<typeof mock.clock>> {
  mock.store(on)
  const clock = mock.clock(on, { now: 1_800_000_000_000 })
  on('command.register', () => ({ value: { command: 'chai' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  return clock
}

const run = ($: Engine, args: string) =>
  $.command.run({ command: 'chai', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })

test('Chai draws one neon row above the prompt on every surface', async ($, on) => {
  await start($, on)

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...band, surface })
    const name = await ui.find({ type: 'Text', text: /Chai/ })
    expect(name?.text).toBe('Chai')
    expect(name?.props.color).toBe('#e879f9')
    expect((await ui.find({ type: 'Text', text: /◕|-/ }))?.text).toMatch(/◕|-/)
    await ui.unmount()
  }
})

test('/chai blue recolours Chai, /chai pet makes it purr, /chai hide tucks it away', async ($, on) => {
  await start($, on)

  await run($, 'blue')
  let ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Chai/ }))?.props.color).toBe('#67e8f9')
  await ui.unmount()

  await run($, 'pet')
  ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /purr/ }))?.text).toBe(' · purr')
  await ui.unmount()

  await run($, 'hide')
  ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Chai/ })).toBeUndefined()
  await ui.unmount()
})

const statusLine = {
  plugin: 'chai',
  component: 'StatusLine',
  requestId: 'status',
  props: { text: null, isManaged: false, isWorking: false, maxRows: 5, columns: 80 },
} as const

test('big Chai is five rows tall, and /chai small brings it back to one line', async ($, on) => {
  await start($, on)
  let ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect(await ui.find({ key: 'chai-row-4' })).toBeDefined()
  // the ears' row (an ear may be mid-twitch)
  expect((await ui.find({ type: 'Text', text: /_____/ }))?.text).toMatch(/\/[\\|]_____\/\\/)
  expect(await ui.find({ type: 'Text', text: /Debugging 7/ })).toBeDefined()
  await ui.unmount()

  expect(JSON.stringify(await run($, 'small'))).toContain('one line')
  ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect(await ui.find({ key: 'chai-row' })).toBeDefined()
  expect(await ui.find({ key: 'chai-row-1' })).toBeUndefined()
  await ui.unmount()
})

test('in the status line Chai is big when five rows fit, and one line beside a status-line command', async ($, on) => {
  await start($, on)
  let ui = await $.ui.mount({ ...statusLine, surface: 'terminal' })
  expect(await ui.find({ key: 'chai-row-4' })).toBeDefined()
  await ui.unmount()

  ui = await $.ui.mount({ ...statusLine, props: { ...statusLine.props, maxRows: 3 }, surface: 'terminal' })
  expect(await ui.find({ key: 'chai-row-1' })).toBeUndefined()
  await ui.unmount()

  ui = await $.ui.mount({ ...statusLine, props: { ...statusLine.props, text: 'main · 3 files' }, surface: 'terminal' })
  expect(await ui.find({ key: 'chai-row-1' })).toBeUndefined()
  expect(await ui.find({ key: 'chai-row' })).toBeDefined()
  await ui.unmount()
})

test('petting Chai makes it say something', async ($, on) => {
  await start($, on)
  const said = JSON.stringify(await run($, 'pet'))
  expect(said).toContain('Chai purrs')
  const ui = await $.ui.mount({ ...band, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^> / })).toBeDefined()
  expect((await ui.find({ type: 'Text', text: /purr/ }))?.text).toBe(' · purr')
  await ui.unmount()
})

test('Chai moves while awake, and holds still once fast asleep', async ($, on) => {
  const clock = await start($, on)
  const picture = async () => {
    const ui = await $.ui.mount({ ...band, surface: 'desktop' })
    const text = (await ui.findAll({ type: 'Text' })).map(t => `${t.props.color}${t.text}`).join('|')
    await ui.unmount()
    return text
  }
  const awake = await picture()
  await clock.advance(1_000)
  expect(await picture()).not.toBe(awake)
  // a nap counts as five idle minutes, and Chai is fast asleep after ten
  await run($, 'nap')
  await clock.advance(5 * 60_000 + 5_000)
  const asleep = await picture()
  expect(asleep).toContain('napping')
  await clock.advance(30_000)
  expect(await picture()).toBe(asleep)
})

test('while Claude works, Chai watches', async ($, on) => {
  await start($, on)
  const ui = await $.ui.mount({ ...band, props: { ...band.props, isWorking: true }, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /watching/ }))?.text).toMatch(/^ · watching/)
  await ui.unmount()
})
