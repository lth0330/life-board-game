import { describe, expect, it } from 'vitest'
import { aiStep } from './ai'
import { choose, createGame, cur, roll, stageOf } from './game'
import { finishMini } from './mini'

describe('들르는 건물 (12-05)', () => {
  it('체육관을 지나가면 들를지 묻고, 운동하면 체력 게임 뒤 남은 칸을 계속 감', () => {
    const s = createGame({ humanName: '나', humans: 1, aiCount: 1, settings: { startAdult: true, difficulty: 'normal' }, seed: 3 })
    if (s.pending) choose(s, 'work')
    if (s.pending?.type === 'job') choose(s, 'job:office')
    const p = cur(s)
    const st = stageOf(s)
    const gym = st.tiles.findIndex((t) => t.point === 'gym')
    expect(gym).toBeGreaterThan(0)
    p.pos = st.tiles.findIndex((t) => t.road === 'main' && t.d === st.tiles[gym].d - 1)
    p.car = 0; p.bag = []
    const str = p.stats.str
    p.money = 500
    roll(s)
    expect(s.pending?.type).toBe('visit')
    choose(s, 'go')
    expect(p.money).toBe(440) // 12-15: 체육관 60만을 먼저 냄
    expect(['race', 'tug', 'throw']).toContain(s.mini?.game)
    finishMini(s, 2)
    expect(p.stats.str).toBe(Math.min(10, str + 1))
    expect(s.move).toBeNull() // 남은 칸까지 다 감
    expect(st.tiles[p.pos].d).toBeGreaterThanOrEqual(st.tiles[gym].d)
  })
  it('AI끼리 끝까지: 도서관·체육관·병원에 들름', () => {
    const seen = { lib: 0, gym: 0, hos: 0 }
    for (let seed = 1; seed <= 20; seed++) {
      const s = createGame({ humanName: '', humans: 0, aiCount: 4, settings: { startAdult: false, difficulty: 'normal' }, seed })
      let i = 0, last = 0
      while (s.phase !== 'gameover' && i++ < 20000) {
        aiStep(s)
        for (const l of s.log.slice(-(s.logCount - last))) {
          if (/^도서관에 들렀다/.test(l.text)) seen.lib++
          if (/^체육관에 들렀다/.test(l.text)) seen.gym++
          if (/^\[병원\] 건강검진/.test(l.text)) seen.hos++
        }
        last = s.logCount
      }
      expect(s.phase).toBe('gameover')
    }
    expect(seen.lib).toBeGreaterThan(0)
    expect(seen.gym).toBeGreaterThan(0)
    expect(seen.hos).toBeGreaterThan(0)
  })
  it('돈이 모자라면 체육관을 못 고르고, 찬스 카드를 얻으면 무엇인지 남음 (12-15)', async () => {
    const { giveChance, visitBuilding, promoInfo } = await import('./game')
    const s = createGame({ humanName: '나', humans: 1, aiCount: 1, settings: { startAdult: true, difficulty: 'normal' }, seed: 3 })
    const p = cur(s)
    p.money = 59
    visitBuilding(s, p, 'gym')
    expect(s.pending?.options.find((o) => o.id === 'go')?.disabled).toBe(true)
    s.pending = null
    giveChance(s, p, 'charm')
    expect(s.cardGot).toEqual({ id: 1, playerId: p.id, card: 'charm' })
    giveChance(s, s.players[1], 'block') // AI가 얻은 것은 안 띄움
    expect(s.cardGot?.id).toBe(1)
    p.jobId = 'office'; p.jobRank = 0; p.jobTurns = 1
    const info = promoInfo(s, p)
    expect(info && 'turns' in info && info.turns).toBeGreaterThan(0)
  })
})
