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

async function start($: Engine, on: On): Promise<void> {
  mock.store(on)
  mock.clock(on)
  on('command.register', () => ({ value: { command: 'chai' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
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

test('while Claude works, Chai watches', async ($, on) => {
  await start($, on)
  const ui = await $.ui.mount({ ...band, props: { ...band.props, isWorking: true }, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /watching/ }))?.text).toMatch(/^ · watching/)
  await ui.unmount()
})
