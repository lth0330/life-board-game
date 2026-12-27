import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { aiStep } from '../engine/ai'
import { createGame, stageOf } from '../engine/game'
import { MINI_NAMES } from '../engine/mini'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import { pickPop } from './forGame'

const AGE: Record<string, number> = { child: 6, student: 15, young: 26, middle: 48, old: 70 }
const draw = (p: ReturnType<typeof pickPop>, stage: string) => {
  const { scene } = p.entry
  for (const k of [0, 0.3, 0.45, 0.7, 1]) {
    const html = renderToStaticMarkup(<svg>{scene.draw(scene.dur * k, [{ outfit: DEFAULT_OUTFIT, age: AGE[stage] }], p.line)}</svg>)
    expect(html, `${scene.id} ${k}`).not.toMatch(/NaN|undefined/)
  }
}

it('모든 미니게임 결과에 장면이 있고 깨지지 않음', () => {
  for (const stage of ['child', 'young', 'old']) for (const g of Object.keys(MINI_NAMES)) for (const v of [0, 1, 2]) {
    const p = pickPop({ text: 'x', scene: `mini:${g}:${v}\nx`, title: '미니게임 결과', tone: 'good' }, stage)
    expect(p.entry.scene.id).toMatch(/^res-/)
    draw(p, stage)
  }
}, 60000)

it('게임에서 뜨는 결과 창마다 장면이 나옴', () => {
  const seen = new Set<string>()
  for (let seed = 1; seed <= 30; seed++) {
    const s = createGame({ humanName: '', humans: 0, aiCount: 4, settings: { startAdult: false, difficulty: 'normal' }, seed })
    let n = 0, id = 0
    while (s.phase !== 'gameover' && n++ < 8000) {
      aiStep(s)
      if (!s.popup || s.popup.id === id) continue
      id = s.popup.id
      const stage = stageOf(s).id, p = pickPop(s.popup, stage), key = `${p.entry.scene.id}:${stage}`
      if (p.basic && !seen.has(key)) { seen.add(key); draw(p, stage) }
    }
  }
  expect(seen.size).toBeGreaterThan(20)
}, 60000)
