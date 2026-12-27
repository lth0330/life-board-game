// 고른 뒤에 나오는 장면 (12-27): 특별 이벤트·딜레마의 모든 선택지에 장면이 있는지, 새 장면이 나이·시간마다 오류 없이 그려지는지
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { DILEMMAS, SPECIALS } from './special'
import { pickScene } from '../scenes/forGame'
import { SCENES, type AgeGroup } from '../scenes'
import { DEFAULT_OUTFIT } from './outfit'

const AGE: Record<AgeGroup, number> = { kid: 5, teen: 14, adult: 35, old: 70 }
describe('고른 뒤 장면', () => {
  it('특별 이벤트·딜레마의 모든 선택지에 장면이 있음', () => {
    const miss: string[] = []
    for (const table of [SPECIALS, DILEMMAS]) for (const [stage, evs] of Object.entries(table)) for (const ev of evs ?? []) for (const o of ev.options)
      for (const tag of o.check ? [':win', ':lose'] : ['']) if (!pickScene(`pick:special:${ev.id}:${o.id}${tag}`, stage)) miss.push(`${stage}/${ev.id}/${o.id}${tag}`)
    expect(miss).toEqual([])
  })
  it('새 장면이 나이·시간마다 숫자 오류(NaN) 없이 그려짐', () => {
    const bad: string[] = []
    for (const e of SCENES.filter((x) => /pick:/.test(x.match.source))) for (const g of e.ages) for (const k of [0, 0.15, 0.35, 0.55, 0.75, 0.99]) {
      const cast = [{ outfit: DEFAULT_OUTFIT, age: AGE[g] }]
      const html = renderToStaticMarkup(createElement('svg', null, e.scene.draw(e.scene.dur * k, cast, e.line ?? e.sample)))
      if (/NaN|undefined|Infinity/.test(html)) bad.push(`${e.title}/${g}/${k}`)
    }
    expect(bad).toEqual([])
  })
})
