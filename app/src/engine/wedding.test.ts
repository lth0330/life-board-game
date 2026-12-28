import { describe, expect, it } from 'vitest'
import { choose, createGame } from './game'

// 결혼식 등급별 혜택 (12-28 사용자: 호화 결혼식 혜택 키우기)
describe('결혼식', () => {
  const wed = (tier: string) => {
    const s = createGame({ humanName: '나', humans: 1, aiCount: 3, settings: { startAdult: true, difficulty: 'normal' }, seed: 7 })
    const p = s.players[0]
    p.money = 5000
    p.suitors = [{ grade: 1, name: '다은', looks: 5, wealth: 0, fame: 0, trait: '평범', traitGood: true, affinity: 80 } as unknown as (typeof p.suitors)[number]]
    s.pending = { type: 'wedding', playerId: p.id, title: '', text: '', options: ['1', '2', '3'].map((id) => ({ id, label: id })), data: { key: 'x:다은:1' } }
    const happy = p.happy, others = s.players.slice(1).reduce((a, q) => a + q.money, 0), money = p.money
    choose(s, tier)
    return { happy: s.players[0].happy - happy, gifts: others - s.players.slice(1).reduce((a, q) => a + q.money, 0), married: !!s.players[0].spouse, spent: money - s.players[0].money }
  }
  it('비쌀수록 행복과 축의금이 늘고, 호화는 크게 는다', () => {
    const [a, b, c] = ['1', '2', '3'].map(wed)
    expect(a.married && b.married && c.married).toBe(true)
    expect(b.happy - a.happy).toBe(2)
    expect(c.happy - b.happy).toBe(8)
    expect(c.gifts).toBeGreaterThan(b.gifts * 2)
    expect(c.spent).toBeGreaterThan(b.spent)
  })
})
