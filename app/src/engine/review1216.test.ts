// 12-16 코덱스 교차 리뷰에서 찾은 것
import { describe, expect, it } from 'vitest'
import { AWARDS, beginTurn, choose, createGame, giveChance, promoInfo, promoResult, setJob, visitBuilding } from './game'
import type { GameState, Player } from './types'

const make = (seed = 3) => {
  const s = createGame({ humanName: '나', humans: 1, aiCount: 1, settings: { startAdult: true, difficulty: 'normal' }, seed })
  s.pending = null; s.mini = null
  const p = s.players[0]
  p.collegeDecided = true; p.money = 5000
  return { s, p }
}
const toMiddle = (s: GameState) => { s.stageIdx = s.stages.findIndex((x) => x.id === 'middle'); for (const q of s.players) q.pos = 0 }
const turn = (s: GameState, p: Player) => { s.pending = null; s.mini = null; s.move = null; s.current = p.id; p.lottery.addicted = false; beginTurn(s) }

describe('승진 시험 (12-16)', () => {
  it('커리어 주사위를 굴리는 차례엔 승진 시험이 겹치지 않고, 다음 차례부터 나옴', () => {
    let later = 0
    for (let seed = 1; seed <= 60; seed++) {
      const { s, p } = make(seed)
      toMiddle(s)
      setJob(s, p, 'youtuber'); p.stats.cha = 10; p.stats.int = 10; p.promoBoost = true; p.careerDue = true
      turn(s, p)
      expect(s.pending?.data).toMatchObject({ kind: 'career' })
      expect(s.mini).toBeNull()
      turn(s, p)
      if (s.mini?.promo) later++
    }
    expect(later).toBeGreaterThan(0)
  })
  it('떨어지면 능력치가 올라도 내려도 꼭 2차례 뒤 다시', () => {
    for (const change of [4, -4]) {
      const { s, p } = make()
      setJob(s, p, 'office'); p.stats.int = 5
      promoResult(s, p, 0)
      p.stats.int += change
      expect(promoInfo(s, p)).toEqual({ turns: 2 })
      turn(s, p)
      expect(s.mini?.promo).toBeFalsy()
      expect(promoInfo(s, p)).toEqual({ turns: 1 })
      turn(s, p)
      expect(s.mini?.promo).toBe(true)
    }
  })
  it('직업을 바꾸면 떨어진 기록이 지워짐', () => {
    const { s, p } = make()
    setJob(s, p, 'idol'); promoResult(s, p, 0)
    expect(p.promoBoost).toBe(true)
    setJob(s, p, 'actor')
    expect(p.promoBoost).toBe(false)
    setJob(s, p, 'office'); promoResult(s, p, 0); setJob(s, p, 'teacher')
    expect(p.promoRetry).toBeUndefined()
  })
})

describe('돈·가방 기록 (12-16)', () => {
  it('들르는 건물 비용도 큰손 상에', () => {
    for (const [kind, cost] of [['library', 2], ['gym', 20], ['hospital', 60]] as const) {
      const { s, p } = make()
      const big = AWARDS.find((a) => a.id === 'spend')!, before = big.value(p, s), money = p.money
      visitBuilding(s, p, kind); choose(s, 'go')
      expect(big.value(p, s) - before).toBe(cost)
      expect(money - p.money).toBeGreaterThanOrEqual(cost)
    }
  })
  it('가방이 꽉 찬 채 사도 상점에서 쓴 돈에 들어감', () => {
    const { s, p } = make()
    p.bag = ['block', 'block', 'block']
    const visit = { big: false, n: 0, reunion: false }
    s.pending = { type: 'shopDiscard', playerId: p.id, title: '', text: '', options: [{ id: 'drop0', label: '' }], data: { item: 'chance', visit } }
    const a = p.record.spent, b = p.record.shopSpent
    choose(s, 'drop0')
    expect(p.record.spent).toBeGreaterThan(a)
    expect(p.record.shopSpent - b).toBe(p.record.spent - a)
  })
  it('찬스 카드 얻음 창은 가방에 들어갔을 때만', () => {
    const { s, p } = make()
    p.bag = ['block', 'block', 'block']
    giveChance(s, p, 'charm')
    expect(s.pending?.type).toBe('bagFull')
    expect(s.cardGot ?? null).toBeNull()
    choose(s, 'new')
    expect(s.cardGot ?? null).toBeNull()
    s.pending = null
    giveChance(s, p, 'charm'); choose(s, 'drop0')
    expect(s.cardGot?.card).toBe('charm')
  })
})
