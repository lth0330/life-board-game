// 장면: 투자 손실 (안 좋은 일, 어른·노인, 10초, 11-30). 증권사 객장, 의자에 앉아 시세 전광판을 봄 "오늘은 오르겠지~"
// → 전광판 숫자가 줄줄이 파랗게 ▼ (깜빡) → 놀라 휴대폰을 꺼내 봄 → 화면 크게 '내 주식 -47%' → 벌떡 일어나 머리 감쌈 "으악…!" → 의자에 털썩 · 먹구름 "다 파랗다…"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { StockRoom } from './Backdrops8'
import { SideChair } from './Props4'
import { PhoneZoom } from './Props5'
import { Phone } from './Props2'
import { Bubble, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { ease, pick, poseAt, seg } from './kit'
import { HOLD_HEAD, SIT_LEGS, sitLift } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const DROP = 2.0, PHONE = 3.6, ZOOM = 4.0, UP = 5.6, DOWN = 7.4
const ME_X = 236

export const investLoss: SceneDef = {
  id: 'investLoss',
  dur: 10,
  still: ZOOM + 0.6,
  draw: (t, cast) => {
    const me = cast[0]
    const lift = sitLift(me, 30)
    const seated = t < UP || t > DOWN
    const watch: SidePose = { ...SIT_LEGS, lean: -4, head: -16, armN: [30, 50], armF: [24, 50] }
    const look: SidePose = { ...SIT_LEGS, lean: 8, head: 16, armN: [44, 46], armF: [40, 50] }
    const slump: SidePose = { ...SIT_LEGS, lean: 28, head: 26, armN: [20, 30], armF: [16, 30] }
    const pose = seated ? poseAt(t, [[0, watch], [PHONE - 0.2, watch], [PHONE, look], [UP, look], [DOWN, slump]]) : HOLD_HEAD(t)
    const expr = pick<Expr>(t, [[0, 'happy'], [DROP + 0.6, 'surprised'], [ZOOM + 0.6, 'sad'], [UP, 'surprised'], [DOWN, 'sad']])
    const y = seated ? GROUND - lift : GROUND
    const top = seated ? y - (headH(me) - 22) : GROUND - headH(me)
    const zoom = ease.back(seg(t, ZOOM, ZOOM + 0.35)) * (1 - seg(t, UP + 1.2, UP + 1.6))
    return (
      <g>
        <StockRoom drop={ease.inOut(seg(t, DROP, DROP + 1.4))} t={t} />
        <SideChair x={ME_X + 4} y={GROUND} h={30} color="#5E6A86" back="right" />
        <Actor c={me} x={ME_X} y={y} flip pose={pose} expr={expr} noCane caneLean holding={t > PHONE && t < UP ? <g transform="rotate(-25)"><Phone /></g> : undefined} />
        <Exclaim t={t} t0={DROP + 0.6} x={ME_X - 8} y={top - 4} />
        <PhoneZoom x={110} y={124} k={zoom} app="내 주식" title="오늘 수익률" big="-47%" sub="평가 손실" color="#2E6FD8" />
        {t > ZOOM && t < DOWN + 1 && <Sweat t={t} t0={ZOOM} x={ME_X - 18} y={top + 14} dur={2} />}
        <Gloom t={t} t0={DOWN + 0.3} x={ME_X} y={top - 22} />
        <Bubble t={t} t0={0.3} t1={DROP + 0.4} at={ME_X} tail="right" y={top - 12} text="오늘은 오르겠지~" size={12} />
        <Bubble t={t} t0={UP} t1={DOWN} at={ME_X} tail="right" y={top - 12} text="으악…!" />
        <Bubble t={t} t0={DOWN + 0.6} t1={9.9} at={ME_X} tail="right" y={top - 58} text="다 파랗다…" />
      </g>
    )
  },
}
