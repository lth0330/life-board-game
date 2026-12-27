// 결과 장면(results.tsx)의 던지기·물총·불 끄기 도구 (12-28 두 번째 손질: 손에서 물건이 실제로 떠나고, 맞은 데서 터지게)
import type { ReactNode } from 'react'
import type { SidePose } from '../art/SideCharacter'
import { INK, mixPose, seg, ease } from './kit'
import { STAND } from './poses'
import { arc, at } from './choiceKit'

export type P2 = [number, number]
/** 정해진 때(초)마다 던지는 자세. back = 뒤로 뺀 팔, fwd = 놓는 순간 */
export const throwing = (times: number[], back: SidePose, fwd: SidePose) => (t: number): SidePose => {
  const rest: SidePose = { ...STAND, armN: [48, 60] }
  for (const T of times) {
    if (t < T - 0.42 || t > T + 0.3) continue
    if (t < T - 0.13) return mixPose(rest, back, ease.out(seg(t, T - 0.42, T - 0.18)))
    if (t < T) return mixPose(back, fwd, seg(t, T - 0.13, T))
    return mixPose(fwd, rest, ease.inOut(seg(t, T + 0.08, T + 0.3)))
  }
  return rest
}
export const TOSS_BACK: SidePose = { ...STAND, lean: -6, armN: [-52, 6], armF: [40, 20], legN: [10, 6, 0], legF: [-12, 6, 0] }
export const TOSS_FWD: SidePose = { ...STAND, lean: 10, head: -8, armN: [118, 0], armF: [-20, 20], legN: [16, 6, 0], legF: [-16, 8, 0] }
export const PITCH_BACK: SidePose = { ...STAND, lean: -14, head: 4, armN: [196, 40], armF: [74, 6], legN: [18, 4, 0], legF: [-14, 14, 0] }
export const PITCH_FWD: SidePose = { ...STAND, lean: 16, head: -6, armN: [92, 0], armF: [-30, 20], legN: [20, 14, 0], legF: [-18, 6, 0] }
/** 지금 손에 공이 있는지 (던진 직후 잠깐 비고, 다음 것이 있으면 다시 듦) */
export const holding = (t: number, times: number[]) => t < times[times.length - 1] && !times.some((T) => t >= T && t < T + 0.28)

export const Snowball = ({ r = 5.4 }: { r?: number }) => <g><circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth="1.3" /><path d={`M${-r * 0.5} ${r * 0.35} Q0 ${r * 0.8} ${r * 0.6} ${r * 0.1}`} stroke="#C9DCEB" strokeWidth="1.4" fill="none" strokeLinecap="round" /></g>
/** 날아가는 물건들 + 맞는 순간 터짐 */
export function Shots({ t, times, from, to, item, h = 16, dur = 0.34, splat }: { t: number; times: number[]; from: P2; to: P2; item: ReactNode; h?: number; dur?: number; splat?: string }) {
  return <>{times.map((T) => {
    const k = seg(t, T, T + dur), s = seg(t, T + dur, T + dur + 0.45)
    return <g key={T}>{k > 0 && k < 1 && at(arc(k, from, to, h), item, 1, k * 300)}{splat && s > 0 && s < 1 && <g opacity={1 - s}>{[0, 60, 120, 180, 240, 300].map((a, i) => { const r = 5 + 13 * ease.out(s), g = (a * Math.PI) / 180; return <circle key={a} cx={to[0] + Math.cos(g) * r} cy={to[1] + Math.sin(g) * r + s * s * 12} r={3.4 - s * 1.4 - (i % 2)} fill={splat} stroke={INK} strokeWidth="1" /> })}</g>}</g>
  })}</>
}

export const WaterGun = () => <g strokeLinejoin="round" stroke={INK} strokeWidth="1.5"><path d="M-3 -2 L-5 8 H2 L3 -2Z" fill="#F2C230" /><rect x="-7" y="-9" width="22" height="8" rx="2.5" fill="#3FB59A" /><rect x="-4" y="-15" width="11" height="6" rx="2" fill="#7FCBF0" /><rect x="15" y="-7" width="5" height="4" fill="#E0533F" /></g>
/** 이어진 물줄기 + 끝에서 튀는 물 */
export function Stream({ t, on, from, to, h = 18 }: { t: number; on: number; from: P2; to: P2; h?: number }) {
  if (on <= 0) return null
  const n = 12, pts = Array.from({ length: n + 1 }, (_, i) => arc((i / n) * on, from, to, h)), d = `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}`, e = pts[n]
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth="7" /><path d={d} stroke="#7FCBF0" strokeWidth="4.6" /><path d={d} stroke="#fff" strokeWidth="1.5" strokeDasharray="8 12" strokeDashoffset={-t * 160} />
      {on >= 1 && [0, 1, 2, 3, 4].map((i) => { const k = (t * 2.6 + i / 5) % 1, a = -2.5 + i * 0.5; return <circle key={i} cx={e[0] + Math.cos(a) * 16 * k} cy={e[1] + Math.sin(a) * 16 * k + 14 * k * k} r={2.8 - k * 1.4} fill="#BFE6F7" stroke={INK} strokeWidth="1" /> })}
    </g>
  )
}
/** 불꽃 (k = 크기 0~1) + 연기 */
export function Fire({ t, x, y, k }: { t: number; x: number; y: number; k: number }) {
  const f = (i: number) => 1 + 0.12 * Math.sin(t * 13 + i * 2)
  return (
    <g>
      {[0, 1, 2, 3].map((i) => { const s = (t * 0.5 + i / 4) % 1; return <circle key={i} cx={x + 6 * Math.sin(i * 2 + t) + s * 12} cy={y - 26 * k - s * 48} r={5 + s * 8} fill="#7A808C" stroke={INK} strokeWidth="1.2" opacity={(1 - s) * 0.75} /> })}
      {k > 0.02 && <g transform={`translate(${x} ${y})`} strokeLinejoin="round">{[[-13, 0.75, 1], [13, 0.7, 2], [0, 1.1, 0]].map(([dx, s, i]) => <g key={i} transform={`translate(${dx * k} 0) scale(${s * k} ${s * k * f(i)})`}><path d="M0 0 Q-17 -2 -14 -18 Q-12 -26 -6 -30 Q-7 -22 -2 -22 Q2 -30 -1 -42 Q14 -32 14 -16 Q14 -2 0 0Z" fill="#E8622C" stroke={INK} strokeWidth="2" /><path d="M0 -1 Q-9 -3 -7 -13 Q-2 -12 0 -22 Q9 -15 7 -7 Q6 -1 0 -1Z" fill="#FFD23F" /></g>)}</g>}
    </g>
  )
}
