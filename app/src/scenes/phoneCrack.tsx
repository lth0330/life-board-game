// 장면: 휴대폰 액정이 깨졌다 (안 좋은 일, 학생·어른·노인, 10초, 11-30). 버스 정류장 앞을 휴대폰만 보며 걸어옴 (고개 숙임, 히히)
// → 정류장 기둥에 '쿵' → 손에서 휴대폰이 튀어 올라 빙글 → 바닥에 '쨍그랑' → 쪼그려 주워 들어 봄 → 화면 크게: 거미줄처럼 금 간 액정 → "안 돼…!" · 먹구름
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { BusStop } from './Backdrops8'
import { Phone } from './Props2'
import { Bang, Bubble, Stars } from './Fx'
import { Gloom } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg, shakeT } from './kit'
import { gaitOf, HOLD_HEAD, SQUAT, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const BUMP = 2.2, LAND = 3.0, PICK = 4.0, LOOK = 5.0, OH = 6.6
const POLE = 170 // 정류장 오른쪽 기둥 (부딪힘)

/** 금 간 휴대폰 화면 크게 */
function CrackedZoom({ x, y, k }: { x: number; y: number; k: number }) {
  if (k <= 0.01) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round">
      <rect x="-30" y="-52" width="60" height="104" rx="10" fill="#2A2A30" stroke={INK} strokeWidth="2" />
      <rect x="-26" y="-46" width="52" height="92" rx="6" fill="#3E4A5C" />
      <rect x="-26" y="-46" width="52" height="92" rx="6" fill="#8FC3F0" opacity="0.5" />
      <g stroke="#FFFFFF" strokeWidth="1.1" fill="none">
        <path d="M6 -10 L-20 -40 M6 -10 L22 -36 M6 -10 L24 4 M6 -10 L-24 6 M6 -10 L-6 40 M6 -10 L18 38" />
        <path d="M-8 -26 L-14 -18 M14 -24 L18 -14 M-12 -2 L-16 10 M14 14 L20 24 M-2 20 L-10 28" />
        <circle cx="6" cy="-10" r="4" />
      </g>
      <rect x="-8" y="-50" width="16" height="4" rx="2" fill="#1A1A1E" />
    </g>
  )
}

export const phoneCrack: SceneDef = {
  id: 'phoneCrack',
  dur: 10,
  still: LOOK + 0.4,
  draw: (t, cast) => {
    const me = cast[0]
    const g = gaitOf(me)
    // 나: 오른쪽에서 왼쪽으로 걸어옴(폰 보며) → 기둥에 부딪혀 뒤로 휘청 → 쪼그려 줍기 → 일어나 들여다봄
    const meX = t < BUMP ? keys(t, [[0, 330], [BUMP, POLE + 16]], ease.linear) : keys(t, [[BUMP, POLE + 16], [BUMP + 0.4, POLE + 26]], ease.out)
    const phoneWalk = (tt: number): SidePose => ({ ...g.pose(tt), head: 22, armN: [60, 60], armF: [54, 64] })
    const recoil: SidePose = { ...STAND, lean: -16, head: -14, armN: [120, 40], armF: [100, 40] }
    const look: SidePose = { ...STAND, head: 18, armN: [62, 60], armF: [56, 64] }
    const pose = t < BUMP ? phoneWalk(t) : poseAt(t, [[BUMP, recoil], [BUMP + 0.6, recoil], [PICK - 0.4, STAND], [PICK, SQUAT], [PICK + 0.6, SQUAT], [LOOK, look], [OH, look], [OH + 0.3, HOLD_HEAD]])
    const expr = pick<Expr>(t, [[0, 'happy'], [BUMP, 'surprised'], [LOOK + 0.4, 'sad']])
    const top = GROUND - 8 - headH(me)
    // 휴대폰: 손 → 튀어 올라 빙글 → 바닥(기둥 오른쪽) → 다시 손
    const fly = seg(t, BUMP, LAND)
    const px = keys(fly, [[0, meX - 20], [1, POLE + 46]]), py = GROUND - 8 - 50 - Math.sin(fly * Math.PI) * 40 + fly * 48
    const inHand = t < BUMP || t > PICK + 0.4
    return (
      <g>
        <g transform={shakeT(t, BUMP, 0.35, 3)}><BusStop /></g>
        <Actor c={me} x={meX} y={GROUND - 8} flip pose={pose} expr={expr} noCane caneLean holding={inHand ? <g transform="rotate(-25)"><Phone lit={t < BUMP} /></g> : undefined} />
        {!inHand && <g transform={`translate(${t < LAND ? px : POLE + 46} ${t < LAND ? py : GROUND - 9}) rotate(${t < LAND ? fly * 720 : 90})`}><Phone lit={false} /></g>}
        <Bang t={t} t0={BUMP} x={POLE + 2} y={top + 10} text="쿵!" size={16} dur={0.7} />
        {t > BUMP && t < PICK && <Stars t={t} x={meX - 4} y={top - 4} />}
        <Bang t={t} t0={LAND} x={POLE + 46} y={GROUND - 34} text="쨍그랑" size={13} color="#5E8FC9" dur={0.8} />
        <CrackedZoom x={74} y={78} k={ease.back(seg(t, LOOK + 0.2, LOOK + 0.55))} />
        <Gloom t={t} t0={OH + 0.6} x={meX} y={top - 22} />
        <Bubble t={t} t0={0.4} t1={BUMP} at={meX} tail="right" y={top + 6} text="히히…" />
        <Bubble t={t} t0={OH} t1={9.9} at={meX} tail="right" y={top - 12} text="안 돼…! 내 폰…" size={12} />
      </g>
    )
  },
}
