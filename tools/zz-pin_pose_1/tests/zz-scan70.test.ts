import { test } from 'vitest'
import * as C from '../src/scenes/pinball/kit/lens/cover'
test('scan70', () => { for (const s of (C as any).STANDS ?? []) console.log('s70', s); console.log('s70 keys', Object.keys(C).join(' ')) })
