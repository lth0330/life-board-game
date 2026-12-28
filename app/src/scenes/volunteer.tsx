// 장면: 봉사활동 (좋은 일, 모든 나이, 10.5초, 11-30). 강변 산책로에 캔·페트병·과자 봉지가 떨어져 있음 → 집게를 들고 하나씩 주워
// 뒤따라오는 친구의 쓰레기봉투에 휙 (봉투가 점점 불룩) → 지나가던 이웃 "고마워요, 길이 깨끗해졌네!" → 땀 닦으며 "뿌듯하다!"
import { Actor, GROUND, headH, type Cast, type SceneDef } from './Stage'
import { Riverside } from './Backdrops7'
import { Litter, TrashBag } from './Props5'
import { Tongs } from './Props4'
import { Bubble, Sparkle, Sweat } from './Fx'
import { ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SQUAT, STAND } from './poses'
import { CUSTOMER, pal } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const ITEMS: { x: number; kind: 'can' | 'bottle' | 'snack'; rot: number }[] = [{ x: 104, kind: 'can', rot: -10 }, { x: 158, kind: 'bottle', rot: 0 }, { x: 212, kind: 'snack', rot: 8 }]
const CYCLE = 2.0, START = 0.3
const T_PICK = (i: number) => START + i * CYCLE + 0.9 // 집는 순간
const T_TOSS = (i: number) => T_PICK(i) + 0.5 // 봉투로 던짐
const THANKS = START + 3 * CYCLE + 0.4, PROUD = THANKS + 1.8
const REACH = 24 // 사람 발 → 집게 끝 거리

export const volunteer: SceneDef = {
  id: 'volunteer',
  dur: 10.5,
  still: T_PICK(1) + 0.2,
  draw: (t, cast) => {
    const me = cast[0], fr = pal(cast, 1)
    const g = gaitOf(me)
    // 나: 쓰레기마다 그 앞까지 걸어가 멈춤 → 허리 숙여 집기 → 몸을 일으키며 뒤로 던짐
    const stops = ITEMS.map((it) => it.x - REACH)
    const meX = (() => {
      let x = 30
      for (let i = 0; i < ITEMS.length; i++) {
        const s0 = START + i * CYCLE
        if (t < s0) return x
        if (t < s0 + 0.8) return keys(t, [[s0, x], [s0 + 0.8, stops[i]]], ease.inOut)
        x = stops[i]
      }
      return x
    })()
    const walking = ITEMS.some((_, i) => t > START + i * CYCLE && t < START + i * CYCLE + 0.8)
    const bend: SidePose = { ...SQUAT, armN: [74, 4], armF: [30, 40] } // 쪼그려 앉아 집게가 땅에 닿게
    const toss: SidePose = { ...STAND, lean: -4, head: -6, armN: [120, 10], armF: [-10, 20] }
    const wipe: SidePose = { ...STAND, head: -6, armN: [150, 120], armF: [-4, 10] }
    const stepPose = (i: number) => [[T_PICK(i) - 0.15, STAND], [T_PICK(i), bend], [T_PICK(i) + 0.25, bend], [T_TOSS(i), toss], [T_TOSS(i) + 0.3, STAND]] as [number, SidePose][]
    const mePose = walking ? g.pose(t) : poseAt(t, [[0, STAND], ...stepPose(0), ...stepPose(1), ...stepPose(2), [PROUD - 0.2, STAND], [PROUD, wipe], [PROUD + 0.8, wipe], [PROUD + 1.1, STAND]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [T_TOSS(0), 'happy'], [THANKS, 'surprised'], [THANKS + 0.6, 'happy'], [PROUD + 0.8, 'happy']])
    // 친구: 봉투를 들고 뒤에서 따라옴
    const fg = gaitOf(fr)
    const frX = meX - 46
    const fPose = walking ? fg.pose(t + 0.3) : { ...STAND, armN: [40, 30] as [number, number] }
    const caught = ITEMS.filter((_, i) => t > T_TOSS(i) + 0.4).length
    // 이웃: 오른쪽에서 걸어와 멈춤 → 인사하고 지나감
    const neighbor: Cast = { ...CUSTOMER, age: 55 }
    const ng = gaitOf(neighbor)
    const nX = t < THANKS + 1.6 ? keys(t, [[THANKS - 1.6, 360], [THANKS, stops[2] + 56]], ease.out) : keys(t, [[THANKS + 1.6, stops[2] + 56], [THANKS + 4, 380]], ease.in)
    const nWalk = t < THANKS || t > THANKS + 1.6
    const top = GROUND - headH(me)
    return (
      <g>
        <Riverside />
        {/* 바닥 쓰레기: 집기 전엔 땅에, 집으면 집게 끝 → 봉투로 날아감 */}
        {ITEMS.map((it, i) => {
          if (t < T_PICK(i)) return <Litter key={i} x={it.x} y={GROUND} kind={it.kind} rot={it.rot} />
          if (t < T_TOSS(i)) return null // 집게에 집힘 (아래 holding)
          const k = seg(t, T_TOSS(i), T_TOSS(i) + 0.4)
          if (k >= 1) return null
          const x = keys(k, [[0, meX + 6], [1, frX + 10]], ease.linear), y = GROUND - 70 - Math.sin(k * Math.PI) * 30 + k * 24
          return <Litter key={i} x={x} y={y} kind={it.kind} rot={k * 360} />
        })}
        <Actor c={fr} x={frX} pose={fPose} expr="happy" noCane holding={<g transform="scale(1.5)"><TrashBag full={caught / 3} /></g>} />
        <Actor c={me} x={meX} pose={mePose} expr={meExpr} noCane holding={t < PROUD - 0.2 ? <g><Tongs pinch={ITEMS.some((_, i) => t > T_PICK(i) && t < T_TOSS(i)) ? 1 : 0} />{ITEMS.map((it, i) => t > T_PICK(i) && t < T_TOSS(i) ? <g key={i} transform="translate(11 18) scale(0.8)"><Litter x={0} y={0} kind={it.kind} rot={0} /></g> : null)}</g> : undefined} />
        {t > THANKS - 1.6 && t < THANKS + 4 && <Actor c={neighbor} x={nX} flip={t < THANKS + 1.6} pose={nWalk ? ng.pose(t) : { ...STAND, armN: [150, 20] }} expr="happy" />}
        {[0, 1, 2].map((i) => <Sparkle key={i} t={t} t0={T_TOSS(i) + 0.4} x={frX + 10} y={GROUND - 74} s={0.8} />)}
        {t > T_PICK(2) && t < PROUD + 0.6 && <Sweat t={t} t0={T_PICK(2)} x={meX + 18} y={top + 14} />}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={`p${i}`} t={t} t0={PROUD + 0.6 + d} x={meX - 10 + i * 12} y={top - 4 + i * 4} />)}
        <Bubble t={t} t0={T_PICK(0)} t1={T_PICK(1) - 0.2} at={meX} y={top - 12} text="영차!" />
        <Bubble t={t} t0={T_TOSS(1)} t1={T_PICK(2)} at={frX} y={GROUND - headH(fr) - 12} text="나이스!" />
        <Bubble t={t} t0={THANKS} t1={PROUD} at={nX} tail="right" y={GROUND - headH(neighbor) - 12} text="고마워요, 길이 깨끗해졌네!" size={11} />
        <Bubble t={t} t0={PROUD + 0.2} t1={10.4} at={meX} tail="right" y={top - 12} text="뿌듯하다!" />
      </g>
    )
  },
}
