import { vi } from 'vitest'

type Order = typeof import('../../src/film-order.json')

export const FILM_LENGTHS = ['fightLong', 'verifyRest', 'powerUp', 'vacuumCut'] as const

export const filmLengthsOn = async (): Promise<void> => {
  vi.doMock('../../src/film-order.json', async () => {
    const real = (await vi.importActual<{ default: Order }>('../../src/film-order.json')).default
    const on = { ...real } as Record<string, unknown>
    for (const key of FILM_LENGTHS) on[key] = { ...(real[key] as object), on: true }
    return { default: on as Order }
  })
  vi.resetModules()
  await import('../setup')
}
