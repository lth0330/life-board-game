// 선택 뒤 장면(choice*.tsx)에서 같이 쓰는 도구 (12-27): 한 사람의 시간표(어디로 걷고, 어떤 자세·표정인지)를 넣으면 그려 주고 머리·손 위치를 돌려줌
import type { ReactNode } from 'react'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'
import { Actor, GROUND, headH, type Cast } from './Stage'
import { Bubble, Sparkle } from './Fx'
import { ease, INK, keys, pick, poseAt, type PoseKey } from './kit'
import { gaitOf, handAt, sitLift, STAND } from './poses'

export interface Role {
  c: Cast
  path?: [number, number][] // [초, x] 걷는 길 (움직이는 동안 저절로 걷는 자세·방향)
  y?: number
  poses?: PoseKey[]
  expr?: [number, Expr][]
  flip?: boolean | [number, boolean][] // 멈춰 있을 때 보는 방향 (true = 왼쪽)
  hold?: ReactNode
  seat?: number // 앉는 높이(px): 앉은 자세일 때
  carry?: [number, number] // 걸을 때 든 팔 각도
  runner?: boolean
  gait?: (t: number) => SidePose // 움직일 때 자세를 따로 (달리기 등)
  rot?: number
  dy?: number // 뛰어오르기 등 (위로 +)
  noShadow?: boolean
  size?: number // 멀리 있는 사람은 작게 (보통 62)
}
export interface Acted { el: ReactNode; x: number; y: number; top: number; hand: [number, number]; flip: boolean }
export function act(t: number, r: Role): Acted {
  const path = r.path ?? [[0, 160]]
  const x = keys(t, path, ease.linear), dx = keys(t + 0.03, path, ease.linear) - x
  const moving = Math.abs(dx) > 0.05
  const lift = r.seat ? sitLift(r.c, r.seat) : 0
  const y = (r.y ?? GROUND) - lift - (r.dy ?? 0)
  let pose: SidePose = poseAt(t, r.poses ?? [[0, STAND]])
  if (moving && !r.seat) pose = { ...(r.gait ? r.gait(t) : gaitOf(r.c, r.runner ? 1.8 : 1).pose(t)), ...(r.carry ? { armN: r.carry } : {}) }
  const flip = moving && !r.seat ? dx < 0 : Array.isArray(r.flip) ? pick(t, r.flip) : !!r.flip
  const hh = headH(r.c, r.size)
  return {
    el: <Actor c={r.c} x={x} y={y} flip={flip} pose={pose} expr={pick<Expr>(t, r.expr ?? [[0, 'normal']])} noCane={!moving || !!r.hold || !!r.seat} holding={r.hold} rot={r.rot} size={r.size} noShadow={r.noShadow} />,
    x, y, top: y - hh + (r.seat ? hh * 0.2 : 0), hand: handAt(r.c, pose, x, y, flip, false, r.size), flip,
  }
}
/** 말풍선: 그 사람 머리 위에 (오른쪽에 있으면 꼬리도 오른쪽) */
export function say(t: number, a: Acted, t0: number, t1: number, text: string, size = 12) {
  return <Bubble key={`${text}${t0}`} t={t} t0={t0} t1={t1} at={a.x} tail={a.x > 170 ? 'right' : 'left'} y={a.top - 13} text={text} size={size} />
}
/** 던지거나 건네는 물건: a에서 b로 포물선 */
export function arc(k: number, a: [number, number], b: [number, number], h = 24): [number, number] {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * h]
}
export const at = (p: [number, number], node: ReactNode, s = 1, rot = 0) => <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${s})`}>{node}</g>

// ── 자세 ──
export const SITTING = { legN: [88, 92, 0] as [number, number, number], legF: [84, 88, 0] as [number, number, number] }
export const GIVE: SidePose = { ...STAND, lean: 6, armN: [78, 8], armF: [-4, 10] }
export const HOLD: SidePose = { ...STAND, armN: [38, 62], armF: [30, 60] }
export const THINK: SidePose = { ...STAND, head: 8, armN: [52, 122], armF: [40, 90] }
export const FLEX: SidePose = { ...STAND, head: -8, armN: [96, 100], armF: [92, 104] }
export const WAVE = (t: number): SidePose => ({ ...STAND, head: -4, armN: [150 + 14 * Math.sin(t * 11), 14], armF: [-4, 10] })
export const NO = (t: number): SidePose => ({ ...STAND, head: 5 * Math.sin(t * 14), armN: [74, 40 + 16 * Math.sin(t * 12)], armF: [70, 40 - 16 * Math.sin(t * 12)] })
export const TIPTOE = (t: number): SidePose => ({ ...STAND, lean: 12, head: -6, armN: [44, 90], armF: [40, 92], bob: -Math.abs(Math.sin(t * 6)) * 2 })
export const DANCE = (t: number, o = 0): SidePose => {
  const s = Math.sin(t * 6 + o)
  return { lean: 7 * s, head: -7 * s, armN: [118 + 46 * s, 22], armF: [118 - 46 * s, 22], legN: [14 * s, 10 + 10 * Math.abs(s), 0], legF: [-14 * s, 10, 0], bob: -Math.abs(Math.cos(t * 6 + o)) * 5 }
}

// ── 소품 ──
export function SoccerBall({ r = 6, rot = 0 }: { r?: number; rot?: number }) {
  return (
    <g transform={`scale(${r / 6}) rotate(${rot})`} strokeLinejoin="round">
      <circle r="6" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
      <path d="M0 -2.4 L2.3 -0.7 L1.4 2 L-1.4 2 L-2.3 -0.7Z" fill={INK} />
      {[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -2.4 V-4.4" stroke={INK} strokeWidth="0.7" /><path d="M-1.7 -5.6 L0 -4.3 L1.7 -5.6Z" fill={INK} /></g>)}
      <path d="M-3.8 -2.6 Q-2.8 -4.2 -1.4 -4.8" stroke="#D8DCE2" strokeWidth="0.9" fill="none" />
    </g>
  )
}
export function GoalPost({ x, y, w = 46, h = 62, shakeK = 0 }: { x: number; y: number; w?: number; h?: number; shakeK?: number }) {
  const b = shakeK * 7
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d={`M0 ${-h} L${w + b} ${-h + 10} L${w + 8 + b} 0 H0`} fill="rgba(255,255,255,0.35)" stroke="none" />
      {[0.2, 0.4, 0.6, 0.8].map((k) => <path key={k} d={`M${k * w} ${-h + k * 10} L${k * (w + 8) + b * k} 0 M0 ${-h * (1 - k)} L${w + 8 * k + b} ${(-h + 10) * (1 - k)}`} stroke="#B9C2CC" strokeWidth="0.8" />)}
      <path d={`M${w} ${-h + 10} L${w + 8} 0`} stroke={INK} strokeWidth="3" /><path d={`M${w} ${-h + 10} L${w + 8} 0`} stroke="#D5DAE0" strokeWidth="1.4" />
      <path d={`M0 0 V${-h} L${w} ${-h + 10}`} stroke={INK} strokeWidth="5" /><path d={`M0 0 V${-h} L${w} ${-h + 10}`} stroke="#FFFFFF" strokeWidth="2.8" />
    </g>
  )
}
/** 삼각 플라스크 (c = 액체 색, bub = 거품) */
export function Flask({ c = '#7FCB8A', t = 0, bub = 0, s = 1 }: { c?: string; t?: number; bub?: number; s?: number }) {
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round">
      <path d="M-3 -24 V-15 L-10 -2 Q-11 0 -8 0 H8 Q11 0 10 -2 L3 -15 V-24Z" fill="rgba(230,244,250,0.85)" stroke={INK} strokeWidth="1.5" />
      <path d="M-6.4 -8 L-9 -2.4 Q-9.6 -1 -7.8 -1 H7.8 Q9.6 -1 9 -2.4 L6.4 -8 Q3 -6.4 0 -8 T-6.4 -8Z" fill={c} />
      {bub > 0 && [0, 1, 2, 3].map((i) => { const k = (t * 1.4 + i * 0.27) % 1; return <circle key={i} cx={-3 + i * 2} cy={-3 - k * 16} r={1 + (i % 2) * 0.6} fill="#fff" stroke={c} strokeWidth="0.6" opacity={bub} /> })}
      <rect x="-4.4" y="-26" width="8.8" height="2.8" rx="1.2" fill="#EAF4F8" stroke={INK} strokeWidth="1.1" />
      <path d="M-5.6 -9 L-7.6 -5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}
/** 토끼 인형 */
export function BunnyDoll({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`} stroke={INK} strokeWidth="1.3" strokeLinejoin="round">
      <path d="M-5 -17 Q-9 -29 -5.4 -31 Q-1.8 -30 -2 -18Z" fill="#F7D3E2" /><path d="M5 -17 Q9 -29 5.4 -31 Q1.8 -30 2 -18Z" fill="#F7D3E2" />
      <path d="M-4.8 -19 Q-6.4 -26 -5.2 -28.4" stroke="#F08FB0" strokeWidth="1.4" fill="none" /><path d="M4.8 -19 Q6.4 -26 5.2 -28.4" stroke="#F08FB0" strokeWidth="1.4" fill="none" />
      <ellipse cx="-6" cy="-1.6" rx="3.6" ry="2.4" fill="#FBE6EE" /><ellipse cx="6" cy="-1.6" rx="3.6" ry="2.4" fill="#FBE6EE" />
      <path d="M-6 -9 Q-7 -1 0 -0.6 Q7 -1 6 -9Z" fill="#7FB7E8" />
      <ellipse cx="-7" cy="-7" rx="2.2" ry="3.4" transform="rotate(24 -7 -7)" fill="#FBE6EE" /><ellipse cx="7" cy="-7" rx="2.2" ry="3.4" transform="rotate(-24 7 -7)" fill="#FBE6EE" />
      <circle cy="-14.4" r="6.8" fill="#FBE6EE" />
      <circle cx="-2.4" cy="-15" r="0.9" fill={INK} stroke="none" /><circle cx="2.4" cy="-15" r="0.9" fill={INK} stroke="none" />
      <path d="M-1 -12.8 h2 L0 -11.8Z" fill="#F08FB0" strokeWidth="0.6" /><circle cx="-4.4" cy="-12.6" r="1.1" fill="#F7A3C0" stroke="none" /><circle cx="4.4" cy="-12.6" r="1.1" fill="#F7A3C0" stroke="none" />
    </g>
  )
}
/** 초콜릿 바 (n = 남은 칸, half = 반쪽) */
export function ChocoBar({ n = 4 }: { n?: number }) {
  return (
    <g strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(0 ${-6 - i * 5})`}><rect x="-5" y="-2.6" width="10" height="5.4" rx="1" fill="#7A4A2A" stroke={INK} strokeWidth="1" /><path d="M-3.4 -1.2 h6" stroke="#A9714A" strokeWidth="0.9" /></g>)}
      <path d="M-6 -5 L-4 -6.4 L-2 -4.8 L0 -6.4 L2 -4.8 L4 -6.4 L6 -5 V5 H-6Z" fill="#E0533F" stroke={INK} strokeWidth="1.1" /><path d="M-6 0 H6" stroke="#F2C230" strokeWidth="2" />
    </g>
  )
}
/** 모금함 (사랑의 온도 모양) */
export function DonationBox({ x, y, full = 0.3 }: { x: number; y: number; full?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M-13 0 L-9 -22 M13 0 L9 -22" stroke={INK} strokeWidth="3.6" /><path d="M-13 0 L-9 -22 M13 0 L9 -22" stroke="#B07A48" strokeWidth="1.8" />
      <path d="M12 -46 L18 -50 V-24 L12 -20Z" fill="#B53A2A" stroke={INK} strokeWidth="1.5" />
      <rect x="-16" y="-46" width="28" height="26" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="1.8" />
      <path d="M-16 -46 L-10 -50 H18 L12 -46Z" fill="#F0705A" stroke={INK} strokeWidth="1.5" /><path d="M-6 -48 H8" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="-12" y="-41" width="20" height="16" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="0.9" /><rect x="-11.4" y={-25.6 - 15 * full} width="18.8" height={15 * full} fill="#FBD9D2" />
      <path d="M-2 -28.4 C-8 -32.4 -6.4 -37.4 -2 -34.8 C2.4 -37.4 4 -32.4 -2 -28.4Z" fill="#E0533F" stroke={INK} strokeWidth="0.8" />
    </g>
  )
}
export function HandBell({ t }: { t: number }) {
  return <g transform={`rotate(${22 * Math.sin(t * 14)})`} strokeLinejoin="round"><rect x="-1.4" y="-2" width="2.8" height="7" fill="#8A5A34" stroke={INK} strokeWidth="0.9" /><path d="M-5.4 13 Q-4.4 4.6 0 4.6 Q4.4 4.6 5.4 13Z" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><circle cy="14" r="1.6" fill="#C98B1F" stroke={INK} strokeWidth="0.8" /></g>
}
/** 통기타 (몸통이 배에 오게 기울여 씀) */
export function Guitar({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round">
      <rect x="8" y="-2.2" width="25" height="4.4" fill="#6A4228" stroke={INK} strokeWidth="1" />{[13, 17, 21, 25, 29].map((x) => <path key={x} d={`M${x} -2.2 V2.2`} stroke="#D8C9A8" strokeWidth="0.5" />)}
      <path d="M33 -3 L41 -3.8 V3.8 L33 3Z" fill="#3A2A1A" stroke={INK} strokeWidth="1" />{[35.4, 38.6].map((x) => <g key={x}><circle cx={x} cy="-5" r="1" fill="#D8DCE2" stroke={INK} strokeWidth="0.5" /><circle cx={x} cy="5" r="1" fill="#D8DCE2" stroke={INK} strokeWidth="0.5" /></g>)}
      <path d="M9 -6 Q5 -7 3 -5.4 Q0 -10.6 -7 -10 Q-15 -8.6 -15 0 Q-15 8.6 -7 10 Q0 10.6 3 5.4 Q5 7 9 6 Q12 3 12 0 Q12 -3 9 -6Z" fill="#E0A050" stroke={INK} strokeWidth="1.6" />
      <path d="M-12 -4 Q-10 -7.6 -6 -8" stroke="#F5CE8E" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="3" r="3.6" fill="#4A2E1A" stroke="#8A5A34" strokeWidth="0.9" /><rect x="-9" y="-3.6" width="2" height="7.2" fill="#4A2E1A" />
      {[-1.2, 0, 1.2].map((y) => <path key={y} d={`M-8 ${y} H34`} stroke="#F4EBD6" strokeWidth="0.35" />)}
    </g>
  )
}
/** 업라이트 피아노 옆모습: 건반은 왼쪽 */
export function Piano({ x, y, press = 0 }: { x: number; y: number; press?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="6" y="-68" width="34" height="68" rx="2" fill="#6A3E28" stroke={INK} strokeWidth="2" /><rect x="3" y="-72" width="40" height="6" rx="1.6" fill="#8A5638" stroke={INK} strokeWidth="1.6" />
      <rect x="12" y="-30" width="22" height="22" rx="1.4" fill="none" stroke="#8A5638" strokeWidth="1.6" />
      <path d="M-18 -34 H6 V-26 H-14Z" fill="#7A4A30" stroke={INK} strokeWidth="1.8" />
      <path d="M-17 -36 H6 V-33 H-17Z" fill="#FFFDF5" stroke={INK} strokeWidth="1" />{[-13, -9, -5, -1, 3].map((k, i) => <path key={k} d={`M${k} -36 v${i === Math.floor(press) % 5 ? 4 : 3}`} stroke={INK} strokeWidth="1.2" />)}
      <path d="M-11 -26 V0" stroke={INK} strokeWidth="4" /><path d="M-11 -26 V0" stroke="#7A4A30" strokeWidth="2.2" />
      <path d="M4 -40 L-3 -58 H9 V-40Z" fill="#FFFDF5" stroke={INK} strokeWidth="1.1" />{[-54, -50, -46].map((k) => <path key={k} d={`M${-1 + (k + 54) * 0.3} ${k} h6`} stroke={INK} strokeWidth="0.6" />)}
      <g transform="translate(22 -72)"><ellipse rx="7" ry="1.6" fill="#D9B080" stroke={INK} strokeWidth="0.8" /><path d="M-3 -1 L-4 -8 H4 L3 -1Z" fill="#7FCBE8" stroke={INK} strokeWidth="1" />{[[-3, -13, '#F08FB0'], [1, -16, '#F2C230'], [4, -12, '#E0533F']].map(([a, b, c]) => <g key={c as string}><path d={`M0 -8 L${a} ${b}`} stroke="#4F9A5E" strokeWidth="1" /><circle cx={a as number} cy={b as number} r="2.6" fill={c as string} stroke={INK} strokeWidth="0.7" /></g>)}</g>
    </g>
  )
}
/** 사원증 */
export function IdCard() {
  return <g strokeLinejoin="round"><path d="M-3 -12 L0 -4 L3 -12" stroke="#2E6FD8" strokeWidth="1.8" fill="none" /><rect x="-7" y="-4" width="14" height="17" rx="1.6" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect x="-7" y="-4" width="14" height="4" fill="#2E6FD8" stroke={INK} strokeWidth="0.8" /><circle cy="4" r="2.4" fill="#F3C9A5" stroke={INK} strokeWidth="0.6" /><path d="M-3.6 9 Q0 5.4 3.6 9Z" fill="#5E8FC9" stroke={INK} strokeWidth="0.6" /><path d="M-4 11 h8" stroke="#8A95A3" strokeWidth="0.8" /></g>
}
/** 장난감 상자 (앞판은 따로 그려 물건이 안으로 들어가 보이게) */
export function ToyBox({ x, y, front = false }: { x: number; y: number; front?: boolean }) {
  return front
    ? <g transform={`translate(${x} ${y})`} strokeLinejoin="round"><rect x="-24" y="-25" width="48" height="25" rx="2" fill="#5E8FC9" stroke={INK} strokeWidth="2" /><path d="M-21 -21 H21" stroke="#8FB7E4" strokeWidth="1.6" /><path d="M0 -17 L2.4 -12 L7.6 -11.4 L3.8 -7.8 L4.8 -2.6 L0 -5.2 L-4.8 -2.6 L-3.8 -7.8 L-7.6 -11.4 L-2.4 -12Z" fill="#F2C230" stroke={INK} strokeWidth="1" /></g>
    : <g transform={`translate(${x} ${y})`} strokeLinejoin="round"><path d="M-24 -25 L-19 -32 H29 L24 -25Z" fill="#3A5A86" stroke={INK} strokeWidth="1.6" /><path d="M24 -25 L29 -32 V-7 L24 0Z" fill="#4A76AC" stroke={INK} strokeWidth="1.6" /></g>
}
export const ToyCar = () => <g strokeLinejoin="round"><path d="M-9 -3 V-7 H-4 L-1.6 -11.4 H5 L7 -7 H9.4 V-3Z" fill="#E0533F" stroke={INK} strokeWidth="1.3" /><path d="M-1.4 -7.4 L0 -10 H4 L5.2 -7.4Z" fill="#BFE6F7" stroke={INK} strokeWidth="0.7" /><circle cx="-5" cy="-3" r="2.8" fill="#3A3A44" stroke={INK} /><circle cx="5" cy="-3" r="2.8" fill="#3A3A44" stroke={INK} /><circle cx="-5" cy="-3" r="0.9" fill="#D8DCE2" /><circle cx="5" cy="-3" r="0.9" fill="#D8DCE2" /></g>
export const ToyBlock = ({ c = '#F2C230', w = 14, ch }: { c?: string; w?: number; ch?: string }) => <g strokeLinejoin="round"><path d={`M${-w / 2} -11 L${-w / 2 + 3} -14 H${w / 2 + 3} L${w / 2} -11Z M${w / 2} -11 L${w / 2 + 3} -14 V-3 L${w / 2} 0Z`} fill={c} stroke={INK} strokeWidth="1.1" /><path d={`M${w / 2} -11 L${w / 2 + 3} -14 V-3 L${w / 2} 0Z`} fill="rgba(42,33,24,0.2)" /><rect x={-w / 2} y="-11" width={w} height="11" rx="0.8" fill={c} stroke={INK} strokeWidth="1.2" /><path d={`M${-w / 2 + 2} -9 h${w - 6}`} stroke="#fff" strokeWidth="1.1" opacity="0.6" />{ch && <text y="-2.4" textAnchor="middle" fontSize="7" fill="#fff" stroke={INK} strokeWidth="0.3">{ch}</text>}</g>
/** 대걸레 */
export const Mop = () => <g strokeLinejoin="round"><path d="M0 -14 V40" stroke={INK} strokeWidth="3.4" strokeLinecap="round" /><path d="M0 -14 V40" stroke="#D9B080" strokeWidth="1.8" strokeLinecap="round" /><rect x="-7" y="38" width="14" height="4" rx="1.6" fill="#5E8FC9" stroke={INK} strokeWidth="1.1" />{[-6, -3, 0, 3, 6].map((x) => <path key={x} d={`M${x} 42 q${x / 3} 4 ${x / 2} 8`} stroke="#EDE6D6" strokeWidth="2.6" strokeLinecap="round" />)}</g>
/** 큰북 (받침 포함) */
export const BigDrum = ({ hit = 0 }: { hit?: number }) => <g strokeLinejoin="round"><path d="M-12 0 L-6 -10 M12 0 L6 -10" stroke={INK} strokeWidth="3.2" /><circle cy="-20" r={16 + hit} fill="#C2452D" stroke={INK} strokeWidth="2" /><circle cy="-20" r={12.4 + hit} fill="#FBF3E2" stroke={INK} strokeWidth="1.4" /><circle cy="-20" r="4.6" fill="none" stroke="#2E6FD8" strokeWidth="2" /><path d="M0 -24.6 A4.6 4.6 0 0 0 0 -15.4" fill="#E0533F" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={14.4 * Math.cos((a * Math.PI) / 180)} cy={-20 + 14.4 * Math.sin((a * Math.PI) / 180)} r="1.1" fill="#F2C230" />)}</g>
export const DrumStick = () => <g><path d="M0 2 L6 -13" stroke={INK} strokeWidth="3" strokeLinecap="round" /><path d="M0 2 L6 -13" stroke="#E9CFA0" strokeWidth="1.5" strokeLinecap="round" /><circle cx="6.4" cy="-14" r="2.2" fill="#FBF3E2" stroke={INK} strokeWidth="1" /></g>
/** 이젤 + 그림 (k = 그려진 정도) */
export const Easel = ({ k = 1 }: { k?: number }) => <g strokeLinejoin="round"><path d="M-12 0 L-2 -58 M12 0 L2 -58 M0 -20 V-58" stroke={INK} strokeWidth="3.2" strokeLinecap="round" /><path d="M-12 0 L-2 -58 M12 0 L2 -58" stroke="#C98B55" strokeWidth="1.5" /><rect x="-20" y="-52" width="40" height="30" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.6" /><clipPath id="ez"><rect x="-19" y="-51" width={38 * k} height="28" /></clipPath><g clipPath="url(#ez)"><rect x="-19" y="-51" width="38" height="28" fill="#BFE4F7" /><path d="M-19 -31 Q-6 -37 4 -31 T19 -32 V-23 H-19Z" fill="#8CC67A" /><circle cx="11" cy="-44" r="4" fill="#FFD45C" /><path d="M-13 -29 V-37 L-7.6 -42 L-2 -37 V-29Z" fill="#F6E3BE" stroke={INK} strokeWidth="0.8" /><path d="M-14.4 -36.6 L-7.6 -42.6 L-0.8 -36.6Z" fill="#E0533F" stroke={INK} strokeWidth="0.8" /></g><path d="M-22 -21 H22" stroke={INK} strokeWidth="3.4" /><path d="M-22 -21 H22" stroke="#C98B55" strokeWidth="1.6" /></g>
export const Brush = () => <g><path d="M-4 5 L5 -7" stroke={INK} strokeWidth="2.8" strokeLinecap="round" /><path d="M-4 5 L5 -7" stroke="#E9CFA0" strokeWidth="1.4" strokeLinecap="round" /><path d="M4 -8.4 L10 -13 L7 -5.6Z" fill="#E0533F" stroke={INK} strokeWidth="0.9" /></g>
/** 큰 장학 증서 판 */
export const BigCheck = ({ text = '장학금', sub = '꿈을 응원합니다' }: { text?: string; sub?: string }) => <g strokeLinejoin="round"><rect x="-32" y="-16" width="64" height="32" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" /><rect x="-29" y="-13" width="58" height="26" rx="1" fill="none" stroke="#E2A92C" strokeWidth="1.2" /><text y="1" textAnchor="middle" fontSize="11" fill="#2E4A7A">{text}</text><text y="9" textAnchor="middle" fontSize="5" fill="#5A5A6A">{sub}</text></g>
/** 만 원짜리 지폐 */
export const Bill = () => <g strokeLinejoin="round"><rect x="-9" y="-5" width="18" height="10" rx="1" fill="#A9D8A0" stroke={INK} strokeWidth="1" /><circle r="2.8" fill="#E4F4DE" stroke="#5DAA5E" strokeWidth="0.8" /><path d="M-7 -3 h2 M5 3 h2" stroke="#5DAA5E" strokeWidth="0.8" /></g>

/** 훈훈한 반짝임 (하트는 연애 장면에만 쓰는 규칙이라 대신 씀) */
export const Glow = ({ t, t0, x, y, n = 3 }: { t: number; t0: number; x: number; y: number; n?: number }) => <g>{Array.from({ length: n + 1 }, (_, i) => <Sparkle key={i} t={t} t0={t0 + i * 0.22} x={x + (i - n / 2) * 13} y={y - (i % 2) * 11} s={i % 2 ? 0.7 : 1} />)}</g>
