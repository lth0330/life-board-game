// 업무 미니게임 32가지의 결과 장면 (12-28 사용자: 소방 호스가 갑자기 어디서 났는지, 요리사가 왜 주방이 아닌 데 있는지)
// 규칙: 그 일을 하는 장소 + 도구가 어디서 왔는지 + 상대(손님·환자·범인) + 결과가 물건으로 보이게. 앞 1.9초는 일, 그다음 결과
import type { ReactNode } from 'react'
import type { Outfit } from '../engine/outfit'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'
import { Actor, FrontActor, GROUND, type Cast } from './Stage'
import { ease, INK, keys, mixPose, seg, type PoseKey } from './kit'
import { aimArm, CLAP, handAt, HOLD_HEAD, HOORAY, mouthAt, run, SLUMP, STAND, unitX } from './poses'
import { atHome, CUSTOMER, pal, SUIT, TEACHER } from './people'
import { act, arc, at, DANCE, HOLD, NO, SITTING, WAVE, type Acted } from './choiceKit'
import { Building, CivilOffice, Concert, FilmSet, FireTruck, LabRoom, Microscope, ProKitchen, Ring, Robot, ServerRoom, SteelCounter, YoutubeRoom } from './Backdrops15'
import { Road, Street } from './Backdrops'
import { Clinic } from './Backdrops2'
import { Office } from './Backdrops3'
import { Classroom, SchoolDesk } from './Backdrops4'
import { Store, StoreCounter } from './Backdrops5'
import { CeoOffice } from './Backdrops6'
import { CourtOffice, SportsTrack } from './Backdrops8'
import { Auditorium } from './Backdrops9'
import { NightOffice } from './Backdrops10'
import { Courtroom } from './Backdrops11'
import { Car } from './Props'
import { Mic } from './Props2'
import { Desk, SideChair } from './Props4'
import { Bubble, Dust, Hearts, Steam, Sweat } from './Fx'
import { Notes } from './Fx2'
import { Fire, Stream } from './playProps'

export type G = 0 | 1 | 2
export interface JobOut { el: ReactNode; me: Acted; words: [string, string, string]; max?: number }
type Pt = [number, number]
export const R = 1.9
const TOP = GROUND - 41 // 조리대·실험대 윗면
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const wear = (c: Cast, o: Partial<Outfit>): Cast => { const b = atHome(c); return { ...b, outfit: { ...b.outfit, ...o } } }
const hop = (t: number, g: G) => (g === 2 && t > R + 0.25 ? Math.abs(Math.sin((t - R) * 7)) * 6 : 0)
const YES: SidePose = { ...STAND, head: -8, armN: [124, 14], armF: [-10, 14] }
const fin = (g: G) => (g === 2 ? HOORAY : g === 1 ? YES : SLUMP)
const face = (g: G): [number, Expr][] => [[0, 'normal'], [R, g ? 'happy' : 'tired']]
const inHand = (c: Cast, n: ReactNode) => <g transform={`scale(${0.9 / unitX(c)})`}>{n}</g>
/** 두 손(또는 한 손)이 정해진 곳에 닿는 자세 */
const reach = (c: Cast, x: number, base: SidePose, near?: Pt, far?: Pt, flip = false): SidePose => { let q = base; if (near) q = aimArm(c, q, x, GROUND, flip, near); if (far) q = aimArm(c, q, x, GROUND, flip, far, true); return q }
interface W { x?: number; end?: PoseKey[]; hold?: ReactNode; expr?: [number, Expr][]; still?: boolean; to?: number; dy?: number }
const worker = (t: number, g: G, c: Cast, doing: (t: number) => SidePose, o: W = {}) => act(t, { c, path: o.to === undefined ? [[0, o.x ?? 116]] : [[0, o.x ?? 116], [1.2, o.x ?? 116], [R - 0.05, o.to]], dy: (o.dy ?? 0) + (o.still ? 0 : hop(t, g)), poses: o.end ? [[0, doing], [R - 0.05, doing], ...o.end] : [[0, doing], [R - 0.05, doing], [R + 0.25, fin(g)]], expr: o.expr ?? face(g), hold: o.hold ? inHand(c, o.hold) : undefined })
/** 보고 있는 사람: 결과에 따라 기뻐하거나 실망 */
const other = (t: number, g: G, c: Cast, x: number, before: PoseKey[1] = STAND, o: { happy?: PoseKey[1]; sad?: PoseKey[1]; seat?: number; flip?: boolean; expr?: Expr; bad?: Expr; hold?: ReactNode } = {}) =>
  act(t, { c, path: [[0, x]], flip: o.flip ?? true, seat: o.seat, poses: [[0, before], [R, before], [R + 0.3, g ? o.happy ?? CLAP : o.sad ?? SLUMP]], expr: [[0, o.expr ?? 'normal'], [R + 0.1, g ? 'happy' : o.bad ?? 'tired']], hold: o.hold ? inHand(c, o.hold) : undefined })

// ── 손에 쥐는 것 ──
const Paper = ({ w = 16, h = 20, mark }: { w?: number; h?: number; mark?: 'o' | 'x' }) => <g strokeLinejoin="round"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.3" />{[0, 1, 2].map((i) => <path key={i} d={`M${-w / 2 + 3} ${-h / 2 + 5 + i * 4} h${w - 6}`} stroke="#9AA4AE" strokeWidth="1.1" />)}{mark && <circle cx={w / 2 - 5} cy={h / 2 - 5} r="3.6" fill="none" stroke="#E0533F" strokeWidth="1.8" />}</g>
const Clip = () => <g strokeLinejoin="round"><rect x="-10" y="-13" width="20" height="26" rx="2" fill="#C98B55" stroke={INK} strokeWidth="1.5" /><rect x="-7.6" y="-9" width="15.2" height="20" fill="#FFFDF5" stroke={INK} strokeWidth="0.9" /><rect x="-4" y="-15" width="8" height="5" rx="1.5" fill="#B9C2CC" stroke={INK} strokeWidth="1" /><path d="M-5 -4 h10 M-5 1 h10 M-5 6 h6" stroke="#9AA4AE" strokeWidth="1.2" /></g>
const Glove = ({ c }: { c: string }) => <g><ellipse rx="8" ry="7" fill={c} stroke={INK} strokeWidth="1.8" /><path d="M-3 -5 Q2 -8 5 -4" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.7" strokeLinecap="round" /></g>
const Stamp = () => <g strokeLinejoin="round"><rect x="-3.4" y="-9" width="6.8" height="13" rx="3" fill="#C98B55" stroke={INK} strokeWidth="1.4" /><rect x="-7" y="3" width="14" height="6" rx="1.5" fill="#C2452D" stroke={INK} strokeWidth="1.4" /></g>
const HoseNozzle = () => <path d="M-4 -4 L12 -8 L13 -2 L-2 4Z" fill="#F2C230" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
const LaptopOn = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`} strokeLinejoin="round"><path d="M-16 -3 H16 V0 H-16Z" fill="#B9C2CC" stroke={INK} strokeWidth="1.3" /><path d="M13 -3 L20 -26 L23 -25 L16 -3Z" fill="#8A95A3" stroke={INK} strokeWidth="1.3" /></g>
const Card = ({ x, y, w, h, k = 1, children }: { x: number; y: number; w: number; h: number; k?: number; children: ReactNode }) => k <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="6" fill="#FFFDF5" stroke={INK} strokeWidth="2" />{children}</g>
const Txt = ({ y, s = 9, c = INK, children }: { y: number; s?: number; c?: string; children: ReactNode }) => <text y={y} textAnchor="middle" fontSize={s} fill={c}>{children}</text>
const Check = ({ ok }: { ok: boolean }) => ok ? <path d="M-5 0 L-1 5 L7 -5" stroke="#2F8F5B" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#C2452D" strokeWidth="3.4" strokeLinecap="round" />

// ── 요리 ──
const COOK: Partial<Outfit> = { hat: 'chef', hatColor: '#FFFFFF', top: 'shirt', topColor: '#FFFFFF', outer: 'none' }
const LAYERS: [string, number, number][] = [['#E8A85A', 26, 6], ['#8A4A2A', 28, 5], ['#F2C230', 29, 3], ['#6FBF5E', 30, 4], ['#E0533F', 26, 3], ['#E8A85A', 26, 10]]
const Layer = ({ i }: { i: number }) => { const [c, w, h] = LAYERS[i]; return i === 5 ? <g><path d={`M${-w / 2} 0 Q${-w / 2} ${-h} 0 ${-h} Q${w / 2} ${-h} ${w / 2} 0Z`} fill={c} stroke={INK} strokeWidth="1.4" />{[-6, 0, 6].map((x) => <ellipse key={x} cx={x} cy={x ? -6 : -7.6} rx="1.4" ry="0.8" fill="#FFF3C0" />)}</g> : <rect x={-w / 2} y={-h} width={w} height={h} rx="1.6" fill={c} stroke={INK} strokeWidth="1.3" /> }
const jBurger = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], COOK), X = 118, bx = 158, T0 = 0.1, D = 0.28, n = Math.min(6, Math.floor((t - T0) / D)), k = seg((t - T0) % D, 0, D * 0.8)
  const base = (i: number) => TOP - 4 - LAYERS.slice(0, i).reduce((a, l) => a + l[2], 0)
  const doing = (tt: number) => { const i = Math.max(0, Math.min(5, Math.floor((tt - T0) / D))), q = ((tt - T0) % D) / D; return reach(c, X, { ...STAND, lean: 6, head: 8 }, [bx - 4, base(i) - 18 + 12 * Math.max(0, q)], [bx - 12, TOP - 6]) }
  const me = worker(t, g, c, doing, { x: X }), fall = g === 0 ? ease.in(seg(t, R - 0.1, R + 0.45)) : 0
  return { me, words: ['와르르… 다시!', '주문하신 버거요!', '완벽한 버거!'], el: <g><ProKitchen order="버거" /><SteelCounter x={138} w={176} /><g transform={`translate(${bx} ${TOP})`}><ellipse rx="22" ry="4" fill="#fff" stroke={INK} strokeWidth="1.5" /></g>
    <g transform={`translate(214 ${TOP})`} strokeLinejoin="round">{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 24} 0)`}><rect x="-10" y="-11" width="20" height="11" rx="1.5" fill="#DCE3E8" stroke={INK} strokeWidth="1.4" /><path d="M-9 -11 q4 -6 9 -3 q6 -3 9 3z" fill={['#6FBF5E', '#E0533F', '#F2C230', '#8A4A2A'][i]} stroke={INK} strokeWidth="1.2" /></g>)}</g>
    {me.el}{range(6).map((i) => i > n ? null : i === n && t < R - 0.1 ? <g key={i}>{at([bx, base(i) - 14 * (1 - k)], <Layer i={i} />)}</g> : <g key={i}>{at([bx + fall * (i - 1.5) * 13, base(i) + fall * (TOP - 2 - base(i))], <Layer i={i} />, 1, fall * (i - 2) * 26)}</g>)}
    {g > 0 && t > R && <path d={`M${bx} ${base(6)} v-13 l10 4 l-10 4`} fill="#E0533F" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />}</g> }
}
const Steak = ({ c }: { c: string }) => <g strokeLinejoin="round"><path d="M-14 0 Q-15 -7 -5 -7 Q8 -9 14 -4 Q15 1 6 2 Q-8 3 -14 0Z" fill={c} stroke={INK} strokeWidth="1.5" /><path d="M-7 -4 l5 3 M0 -5 l5 3 M7 -5 l4 2.4" stroke="rgba(42,20,10,0.55)" strokeWidth="1.5" /></g>
const jSteak = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], COOK), X = 118, px = 182, tip = Math.max(0, Math.sin(seg(t, 0.75, 1.25) * Math.PI)), ph: Pt = [px - 34, TOP - 12 - tip * 4]
  const me = worker(t, g, c, (tt) => { const q = Math.max(0, Math.sin(seg(tt, 0.75, 1.25) * Math.PI)); return reach(c, X, { ...STAND, lean: 6, head: 6, armF: [-6, 60] }, [px - 34, TOP - 12 - q * 4]) }, { x: X })
  const cook = seg(t, 0, R), color = g ? (cook > 0.65 ? '#A8633A' : '#D9806A') : cook > 0.6 ? '#2E2420' : '#D9806A', out = g > 0 ? ease.inOut(seg(t, R, R + 0.45)) : 0
  const pan: Pt = [px, TOP - 11 - tip * 5 - 26 * tip], sp = arc(out, pan, [258, TOP - 4], 34)
  return { me, words: ['까맣게 탔다…', '알맞게 구웠다!', '최고의 굽기!'], el: <g><ProKitchen order="스테이크" /><SteelCounter x={138} w={176} burner={px} />
    {t < R + 0.3 && range(5).map((i) => <path key={i} transform={`translate(${px - 14 + i * 7} ${TOP}) scale(1 ${1 + 0.3 * Math.sin(t * 15 + i * 2)})`} d="M-3 0 Q-4 -5 0 -9 Q4 -5 3 0Z" fill={i % 2 ? '#7FCBF0' : '#F2A33A'} stroke={INK} strokeWidth="0.8" />)}
    <g transform={`translate(258 ${TOP})`}><ellipse rx="24" ry="4.6" fill="#fff" stroke={INK} strokeWidth="1.6" /><path d="M14 -2 q-3 -9 3 -9 q5 0 3 9z M8 -2 q0 -5 5 -6" fill="#6FBF5E" stroke={INK} strokeWidth="1.1" /></g>
    {me.el}<g transform={`rotate(${-tip * 7} ${px - 34} ${TOP - 10})`} strokeLinejoin="round"><path d={`M${ph[0] - 4} ${TOP - 12} L${px - 18} ${TOP - 9}`} stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d={`M${px - 20} ${TOP - 13} H${px + 22} L${px + 17} ${TOP - 3} H${px - 15}Z`} fill="#4A4E58" stroke={INK} strokeWidth="1.7" /></g>
    {at(sp, <Steak c={color} />, 1, seg(t, 0.75, 1.25) * 360)}{g ? <Steam t={t} x={sp[0]} y={sp[1] - 12} /> : t > 1.2 && <Fire t={t} x={px} y={TOP - 14} k={0} />}</g> }
}

// ── 소방 ── 소방차에서 호스가 나와 땅을 지나 손까지 이어짐
const FIREMAN: Partial<Outfit> = { hat: 'helmet', hatColor: '#E0412F', outer: 'raincoat', outerColor: '#E8A13A', bottom: 'pants', bottomColor: '#3A3A44', shoes: 'boots', shoesColor: '#2A2A30' }
const jFire = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], FIREMAN), X = 142, hand: Pt = [168, 104], q: SidePose = reach(c, X, { ...STAND, lean: 8, legN: [16, 8, 0], legF: [-16, 6, 0] }, hand, [156, 112])
  const me = worker(t, g, c, () => q, { x: X, hold: <HoseNozzle /> }), h: Pt = me.hand, k = g ? 1 - seg(t, 0.5, R) : 1 - 0.3 * seg(t, 0.5, R), d = `M86 ${GROUND - 34} Q100 ${GROUND - 30} 100 ${GROUND + 4} Q112 ${GROUND + 14} 128 ${GROUND + 8} Q${h[0] - 6} ${GROUND - 4} ${h[0] - 8} ${GROUND - 24} Q${h[0] - 12} ${h[1] + 14} ${h[0] - 2} ${h[1] + 1}`
  return { me, words: ['불길이 너무 세다…', '불 다 껐다!', '순식간에 진압!'], el: <g><Street /><FireTruck x={-6} t={t} /><Building x={262}></Building>
    <Fire t={t} x={262} y={91} k={0.75 * k} /><Fire t={t + 1} x={240} y={135} k={0.55 * k} />
    {me.el}
    <path d={d} stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" /><path d={d} stroke="#E8D9B0" strokeWidth="4.4" fill="none" strokeLinecap="round" />{at(h, <HoseNozzle />)}
    {t < R && <Stream t={t} on={seg(t, 0.12, 0.4)} from={[h[0] + 11, h[1] - 5]} to={[t < 1.2 ? 258 : 242, t < 1.2 ? 80 : 124]} h={22} />}</g> }
}
const jLadder = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], FIREMAN), X = 34, k = ease.inOut(seg(t, 0.2, 1.6)), end = g ? 1 : 0.68, a: Pt = [120, GROUND - 82], b: Pt = [a[0] + 106 * k * end - (g ? 46 * ease.inOut(seg(t, R + 0.35, R + 1.2)) : 0), a[1] - 2 * k * end + (g ? 6 * k : -14 * k)], back = g ? 46 * ease.inOut(seg(t, R + 0.35, R + 1.2)) : 0
  const me = worker(t, g, c, (tt) => ({ ...STAND, head: -6, armN: [58 + 4 * Math.sin(tt * 9), 60], armF: [48, 70] }), { x: X, hold: t < R + 0.1 ? <g strokeLinejoin="round"><rect x="-7" y="-5" width="16" height="11" rx="2" fill="#F2C230" stroke={INK} strokeWidth="1.4" /><circle cx="-2" cy="0" r="1.8" fill="#E0533F" /><path d="M5 -5 V-11" stroke={INK} strokeWidth="2" /></g> : undefined })
  const kid: Cast = pal(cast, 1), saved = g > 0 ? ease.inOut(seg(t, R - 0.1, R + 0.4)) : 0, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  return { me, words: ['조금만 더 길게…', '구조 성공!', '완벽한 구조!'], el: <g><Street /><FireTruck x={48} t={t} /><Building x={266} /><Fire t={t} x={244} y={134} k={0.5} />
    <clipPath id="jl"><path d="M0 0 H320 V92 H0Z" /></clipPath><g clipPath="url(#jl)"><Actor c={kid} x={266 - 32 * saved - back} y={132 - (saved ? 46 * saved * (1 - saved) : 0) + 2} size={42} flip noShadow pose={t > R && g ? WAVE(t) : { ...STAND, armN: [130 + 20 * Math.sin(t * 11), 10], armF: [100, 20] }} expr={g && t > R ? 'happy' : 'surprised'} /></g>
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}><rect x="-12" y="-6" width="24" height="14" rx="4" fill="#8A95A3" stroke={INK} strokeWidth="1.8" /><path d={`M0 -5 H${L} M0 5 H${L}`} stroke={INK} strokeWidth="4" /><path d={`M0 -5 H${L} M0 5 H${L}`} stroke="#E6EBEF" strokeWidth="2" />{range(Math.floor(L / 9)).map((i) => <path key={i} d={`M${6 + i * 9} -5 V5`} stroke={INK} strokeWidth="1.8" />)}</g>
    <g transform={`translate(${b[0] + 8} ${b[1] + 5})`} strokeLinejoin="round"><path d="M-14 -8 H14 V8 H-14Z" fill="#F2C230" stroke={INK} strokeWidth="1.8" /><path d="M-7 -8 V8 M0 -8 V8 M7 -8 V8" stroke={INK} strokeWidth="1.1" /></g>{me.el}</g> }
}

// ── 의사 ──
const DOCTOR: Partial<Outfit> = { outer: 'gown', outerColor: '#FFFFFF', top: 'shirt', topColor: '#BFE0F2' }
const jCpr = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], DOCTOR), X = 176, chest: Pt = [205, GROUND - 17], pat = atHome(pal(cast, 1)), push = (tt: number) => 3 + 3 * Math.sin(tt * 13)
  const legs = { legN: [82, 128, 40] as [number, number, number], legF: [4, 92, 150] as [number, number, number] }
  const kneel = (tt: number) => reach(c, X, { lean: 28 + push(tt), head: 0, armN: [40, 0], armF: [40, 0], ...legs }, [chest[0], chest[1] - 5 + push(tt)], [chest[0] + 3, chest[1] - 5 + push(tt)])
  const rest: SidePose = { lean: 8, head: g ? -6 : 14, armN: g ? [124, 14] : [30, 20], armF: [20, 20], ...legs }
  const me = worker(t, g, c, kneel, { x: X, still: true, end: [[R + 0.25, rest]] }), on = g > 0 && t > R
  const wave = range(30).map((i) => { const x = -19 + i * 1.31, p = (x + 28 + t * 34) % 19, y = p < 2 ? -7 : p < 4 ? 6 : 0; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(on ? y : y * 0.25).toFixed(1)}` }).join('')
  return { me, words: ['구급차 불러 줘요!', '숨을 쉰다!', '살려냈다!'], el: <g><Street /><ellipse cx="206" cy={GROUND + 8} rx="66" ry="4" fill="rgba(42,33,24,0.16)" />{me.el}<g transform={`translate(262 ${GROUND + 2})`}><Actor c={pat} x={0} y={-4} rot={-90} noShadow pose={{ ...STAND, armN: [4, 4], armF: [0, 6] }} expr={on ? 'happy' : 'sleep'} /></g>
    {/* 손은 환자 가슴 위에 */}{t < R && at([chest[0], chest[1] - 3 + push(t)], <g fill="#F6D3B3" stroke={INK} strokeWidth="1.6"><circle cx="3" cy="-2" r="4.4" /><circle r="4.8" /></g>)}
    {/* 바닥에 놓인 심장 충격기: 줄이 환자 가슴까지 */}
    <path d={`M80 ${GROUND + 6} Q130 ${GROUND + 22} 176 ${GROUND + 14} Q206 ${GROUND + 10} 212 ${GROUND - 9}`} stroke={INK} strokeWidth="2.2" fill="none" /><rect x="207" y={GROUND - 13} width="10" height="7" rx="1.5" fill="#fff" stroke={INK} strokeWidth="1.2" />
    <g transform={`translate(62 ${GROUND + 8})`} strokeLinejoin="round"><path d="M-10 -52 v-7 h20 v7" stroke={INK} strokeWidth="3.6" fill="none" /><rect x="-28" y="-52" width="56" height="52" rx="5" fill="#F2803A" stroke={INK} strokeWidth="2" /><rect x="-22" y="-46" width="44" height="24" rx="2" fill="#14243A" stroke={INK} strokeWidth="1.4" /><g transform="translate(0 -34)"><path d={wave} stroke={on ? '#6BE88A' : '#FF8A6A'} strokeWidth="1.8" fill="none" /></g><path d="M-9 -8 q-8 -7 -3 -10 q3 -1.4 4 2 q1 -3.4 4 -2 q5 3 -3 10z" transform="translate(-6 1)" fill="#fff" stroke={INK} strokeWidth="1.1" /><text x="8" y="-7" textAnchor="middle" fontSize="10" fill="#fff">AED</text></g>{on && <Hearts t={t} t0={R + 0.2} x={222} y={GROUND - 34} n={g + 1} />}</g> }
}
const jDiag = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], DOCTOR), X = 161, tip = (tt: number): Pt => [202, 106 + 3 * Math.sin(tt * 5)], me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 6, head: 4, armF: [30, 90] }, tip(tt)), { x: X, end: g ? undefined : [[R + 0.25, { ...STAND, lean: -4, head: 4, armN: [58, 118] }]] }), h = me.hand
  const p = other(t, g, atHome(pal(cast, 1)), 212, { ...STAND, ...SITTING, lean: 4, armN: [30, 40], armF: [24, 40] }, { seat: 30, happy: { ...STAND, ...SITTING, armN: [120, 12], armF: [30, 40] }, sad: { ...STAND, ...SITTING, lean: 6, head: 10, armN: [62, 118], armF: [30, 40] }, expr: 'tired' })
  return { me, words: ['다시 검사해 봐요…', '금방 나을 거예요!', '병 이름을 맞혔다!'], el: <g><Clinic /><SideChair x={214} y={GROUND} h={30} back="right" color="#7FB7E8" />{p.el}{me.el}{t < R && <g fill="none" strokeLinecap="round"><path d={`M${X - 2} ${me.top + 44} Q${X + 14} ${h[1] + 26} ${h[0] + 2} ${h[1]}`} stroke={INK} strokeWidth="4" /><path d={`M${X - 2} ${me.top + 44} Q${X + 14} ${h[1] + 26} ${h[0] + 2} ${h[1]}`} stroke="#5E8FC9" strokeWidth="2.2" /><circle cx={h[0] + 4} cy={h[1]} r="4.4" fill="#DCE3E8" stroke={INK} strokeWidth="1.5" /></g>}
    <Card x={262} y={72} w={52} h={34} k={ease.back(seg(t, R, R + 0.3))}><Txt y={-3} s={9}>{g ? '감기' : '???'}</Txt><g transform="translate(0 7)"><Check ok={g > 0} /></g></Card></g> }
}

// ── 과학 ──
const jLab = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { ...DOCTOR, acc: 'glasses' } as Partial<Outfit>), X = 107, cx = 172, lv = 34 * ease.inOut(seg(t, 0.35, 1.6)) * (g ? 1 : 1.3), line = 34, hp: Pt = [150, TOP - 58]
  const me = worker(t, g, c, () => reach(c, X, { ...STAND, lean: 4, head: 6 }, hp, [cx - 12, TOP - 22]), { x: X }), h = me.hand, boom = g === 0 && t > R - 0.1
  return { me, words: ['넘쳤다… 콜록!', '눈금에 딱 맞다!', '새 물질 발견!'], el: <g><LabRoom /><SteelCounter x={140} w={174} />{me.el}
    <g transform={`translate(${cx} ${TOP})`} strokeLinejoin="round"><path d="M-9 -46 V-3 H9 V-46" fill="rgba(255,255,255,0.75)" stroke={INK} strokeWidth="1.7" /><rect x="-8" y={-3 - Math.min(lv, 43)} width="16" height={Math.min(lv, 43)} fill={g === 2 && t > R ? '#F2C230' : g || t < 1.4 ? '#7FCB8A' : '#B98ADB'} /><path d={`M-9 ${-3 - line} H16`} stroke="#E0533F" strokeWidth="1.8" />{[8, 16, 25].map((y) => <path key={y} d={`M2 ${-3 - y} H9`} stroke={INK} strokeWidth="1" />)}<rect x="-14" y="-4" width="28" height="4" rx="1" fill="#DCE3E8" stroke={INK} strokeWidth="1.3" /></g>
    {t < R && <g transform={`translate(${h[0]} ${h[1]}) rotate(${40 + 62 * seg(t, 0.1, 0.35)})`} strokeLinejoin="round"><path d="M-4.6 -25 V3 Q0 9 4.6 3 V-25Z" fill="rgba(255,255,255,0.8)" stroke={INK} strokeWidth="1.5" /><path d={`M-3.6 ${-12 - 12 * seg(t, 0.15, 0.35)} V2 Q0 7 3.6 2 V-12Z`} fill="#7FCB8A" /></g>}
    {t > 0.35 && t < 1.6 && <path d={`M${h[0] + 23} ${h[1] + 5} Q${cx} ${h[1] + 6} ${cx} ${h[1] + 16} V${TOP - 4 - Math.min(lv, 43)}`} stroke="#7FCB8A" strokeWidth="3.4" fill="none" strokeLinecap="round" />}
    {[226, 262, 294].map((x, i) => <g key={x} transform={`translate(${x} ${TOP})`} strokeLinejoin="round"><path d="M-4 -26 V-15 L-13 0 H13 L4 -15 V-26Z" fill="#fff" stroke={INK} strokeWidth="1.5" /><path d="M-8 -8 L-12 -1 H12 L8 -8Z" fill={['#F2708A', '#7FCBE8', '#F2C230'][i]} /></g>)}
    {boom && range(7).map((i) => { const k = seg(t, R - 0.1, R + 1.6); return <circle key={i} cx={cx + Math.cos(i * 0.9) * (10 + 26 * k)} cy={TOP - 48 + Math.sin(i * 0.9) * 16 - 26 * k} r={8 + 6 * k} fill="#B7A6C9" stroke={INK} strokeWidth="1.4" opacity={1 - k} /> })}</g> }
}
const jScope = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], DOCTOR), X = 124, me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 16, head: 14 }, [156, TOP - 24 + 2 * Math.sin(tt * 6)], [150, TOP - 6]), { x: X }), f = g ? seg(t, 0.4, 1.7) : 0.25 + 0.1 * Math.sin(t * 6)
  return { me, words: ['흐려서 안 보여…', '세균을 찾았다!', '새 세균 발견!'], el: <g><LabRoom /><SteelCounter x={140} w={174} />{at([164, TOP - 1], <Microscope />, 1.15)}{me.el}
    <path d="M176 100 L212 84 M178 110 L214 110" stroke={INK} strokeWidth="1.6" strokeDasharray="4 3" /><clipPath id="jsc"><circle cx="250" cy="90" r="34" /></clipPath><circle cx="250" cy="90" r="36" fill="#EAF6E6" stroke={INK} strokeWidth="3" />
    <g clipPath="url(#jsc)">{[['#F2708A', 238, 78, 9], ['#7FCB8A', 264, 100, 8], ['#9D7FD0', 262, 74, 6], ['#7FCBE8', 234, 104, 6]].map(([k, x, y, r], i) => { const z = (r as number) * (1 + (1 - f) * 0.5); return <g key={i} transform={`translate(${(x as number) + 3 * Math.sin(t * 3 + i)} ${(y as number) + 3 * Math.cos(t * 2.4 + i)}) rotate(${t * 20 * (i % 2 ? 1 : -1)})`} opacity={0.35 + 0.65 * f}>{range(8).map((a) => <path key={a} transform={`rotate(${a * 45})`} d={`M0 ${-z} v-4`} stroke={k as string} strokeWidth="2.4" />)}<circle r={z} fill={k as string} stroke={INK} strokeWidth={1.8 * f} />{f > 0.6 && <><circle cx="-2.4" cy="-1" r="1.2" fill={INK} /><circle cx="2.4" cy="-1" r="1.2" fill={INK} /></>}</g> })}{f < 0.6 && <rect x="210" y="50" width="80" height="80" fill="#EAF6E6" opacity="0.45" />}</g>
    {g > 0 && t > R && <circle cx={238 + 3 * Math.sin(t * 3)} cy={78 + 3 * Math.cos(t * 2.4)} r="16" fill="none" stroke="#E0533F" strokeWidth="3" />}</g> }
}

// ── 경찰 ──
const POLICE: Partial<Outfit> = { hat: 'police', hatColor: '#2E4A7A', top: 'police', topColor: '#7FA8D8', outer: 'none', bottom: 'pants', bottomColor: '#2E3A5C' }
const Bag = ({ flip = false }: { flip?: boolean }) => <g strokeLinejoin="round"><path d="M-9 8 Q-13 -4 -3 -8 L-5 -13 H5 L3 -8 Q13 -4 9 8Z" fill="#C98B55" stroke={INK} strokeWidth="1.6" /><text transform={flip ? 'scale(-1 1)' : undefined} y="5" textAnchor="middle" fontSize="9" fill={INK}>돈</text></g>
const jSuspect = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], POLICE), X = 96, thief = wear(pal(cast, 2), { hat: 'beanie', hatColor: '#3A3A44', top: 'stripe', topColor: '#3A3A44', outer: 'none' }), look: SidePose = { ...STAND, head: 4, armN: [52, 90], armF: [30, 60] }, point: SidePose = { ...STAND, lean: 6, armN: [88, 0], armF: [-6, 14] }
  const me = worker(t, g, c, (tt) => mixPose(look, point, ease.inOut(seg(tt, 1.1, 1.35))), { x: X })
  const a = other(t, g, atHome(pal(cast, 1)), 252, STAND, { sad: STAND, bad: 'surprised' }), away = g === 0 ? 120 * ease.in(seg(t, R + 0.2, R + 1.4)) : 0
  const b = act(t, { c: thief, path: g ? [[0, 192]] : [[0, 192], [R + 0.2, 192], [R + 1.4, 372]], gait: run, flip: true, poses: [[0, STAND], [R, STAND], [R + 0.25, g ? { ...STAND, head: 8, armN: [140, 40], armF: [130, 40] } : STAND]], expr: [[0, 'tease'], [R, g ? 'surprised' : 'tease']], hold: g && t > R ? undefined : inHand(thief, <Bag flip={t < R + 0.2} />) })
  return { me, words: ['앗, 놓쳤다…', '범인은 당신이야!', '한눈에 찾았다!'], el: <g><Street />{a.el}{b.el}{g > 0 && t > R && at([178, GROUND - 6], <Bag />, 0.9)}{me.el}{g > 0 && t > R && <g transform={`translate(192 ${b.top - 8 + 2 * Math.sin(t * 8)})`}><path d="M-8 -11 H8 L0 2Z" fill="#E0533F" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /></g>}{away > 0 && <Dust t={t} t0={R + 0.3} x={196} y={GROUND} />}</g> }
}
const jTraffic = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { ...POLICE, outer: 'vest', outerColor: '#C8E04A' }), X = 120, stop: SidePose = { ...STAND, armN: [90, 0], armF: [-6, 14] }, go = (tt: number): SidePose => ({ ...STAND, armN: [70 + 34 * Math.sin(tt * 8), 50], armF: [-6, 14] })
  const me = worker(t, g, c, (tt) => mixPose(stop, go(tt), ease.inOut(seg(tt, 1.2, 1.4))), { x: X, hold: <g strokeLinecap="round"><path d="M0 4 V-18" stroke={INK} strokeWidth="6.4" /><path d="M0 -4 V-18" stroke="#FF6A4A" strokeWidth="3.8" /><path d="M0 4 V-2" stroke="#4A4E58" strokeWidth="3.8" /></g> })
  const x1 = g ? keys(t, [[0, 250], [1.3, 250], [2.3, 60], [3, -90]], ease.inOut) : keys(t, [[0, 300], [0.6, 232], [9, 232]], ease.out), x2 = g ? keys(t, [[0, 400], [1.7, 400], [3, 232], [4.6, 30]], ease.inOut) : keys(t, [[0, 420], [1.5, 420], [R, 306]], ease.in)
  return { me, words: ['꽉 막혔다…', '차들이 잘 지나간다!', '막힘없이 술술!'], el: <g><Road /><g transform="translate(0 -4)"><Car x={x1} y={136} color="#5E8FC9" flip spin={-x1 * 4} /></g>{me.el}<Car x={x2} y={172} color="#F2C230" flip spin={-x2 * 4} dent={g === 0 && t > R ? 1 : 0} />{g === 0 && t > R && <Bubble t={t} t0={R + 0.1} t1={9} at={262} y={92} tail="right" text="빵빵!" size={13} />}{range(2).map((i) => <path key={i} transform={`translate(${34 + i * 44} ${GROUND + 14})`} d="M-8 0 H8 M-5 0 L-1.5 -18 H1.5 L5 0Z" fill="#F2803A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />)}</g> }
}

// ── 운동 ──
const jBox = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { top: 'sport', topColor: '#C2452D', bottom: 'shorts', bottomColor: '#C2452D' }), f = wear(pal(cast, 2), { top: 'sport', topColor: '#1B4DDB', bottom: 'shorts', bottomColor: '#1B4DDB' }), Y = GROUND + 2
  const punch = (o: number) => (tt: number): SidePose => { const a = Math.max(0, Math.sin(tt * 9 + o)), b = Math.max(0, -Math.sin(tt * 9 + o)); return { ...STAND, lean: 6 + 5 * a, armN: [46 + 40 * a, 96 * (1 - a)], armF: [46 + 40 * b, 96 * (1 - b)], legN: [14, 10, 0], legF: [-14, 10, 0], bob: -1.5 * Math.abs(Math.sin(tt * 9)) } }
  const DOWN: SidePose = { lean: 14, head: 20, armN: [10, 10], armF: [0, 10], legN: [84, 124, 40], legF: [4, 92, 150] }, down: PoseKey[] = [[R + 0.35, DOWN]]
  const m = (cc: Cast, x: number, flip: boolean, lose: boolean, o: number) => { const P = punch(o), poses: PoseKey[] = lose ? [[0, P], [R, P], ...down] : [[0, P], [R, P], [R + 0.35, HOORAY]]; const p = act(t, { c: cc, path: [[0, x]], y: Y, flip, dy: !lose && g !== 1 ? hop(t, 2) : 0, poses, expr: [[0, 'angry'], [R, lose ? 'tired' : 'happy']] }); return p }
  const me = m(c, 128, false, g === 0, 0), fo = m(f, 200, true, g > 0, 2)
  const gl = (cc: Cast, x: number, flip: boolean, col: string, o: number, lose: boolean, a: Acted) => { const end = lose ? DOWN : typeof HOORAY === 'function' ? HOORAY(t) : HOORAY, p = mixPose(punch(o)(t), end, ease.inOut(seg(t, R, R + 0.35))); if (t > R) return <g transform={`translate(0 ${a.hand[1] - handAt(cc, p, x, Y, flip)[1]})`}>{at(handAt(cc, p, x, Y, flip, true), <Glove c={col} />, 0.9)}{at(handAt(cc, p, x, Y, flip), <Glove c={col} />)}</g>; return <>{at(handAt(cc, p, x, Y, flip, true), <Glove c={col} />, 0.9)}{at(handAt(cc, p, x, Y, flip), <Glove c={col} />)}</> }
  return { me, words: ['한 방 맞았다…', '다운시켰다!', 'KO 승리!'], el: <g><Ring />{fo.el}{me.el}{gl(f, 200, true, '#1B4DDB', 2, g > 0, fo)}{gl(c, 128, false, '#E0533F', 0, g === 0, me)}{t > 0.3 && t < R && Math.sin(t * 9) > 0.75 && <path transform="translate(168 84)" d="M0 -11 L3 -4 L11 -4 L5 1 L8 9 L0 4 L-8 9 L-5 1 L-11 -4 L-3 -4Z" fill="#F2C230" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />}<Ring front /></g> }
}
const jArchery = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { top: 'sport', topColor: '#FFFFFF', hat: 'bucket', hatColor: '#FFFFFF' }), X = 84, S = 1.35, by = 88, bow: Pt = [114, by], pull = ease.inOut(seg(t, 0.3, 0.9)), str = t < S ? bow[0] - 6 - 20 * pull : bow[0] - 6
  const Bow = <g fill="none" strokeLinecap="round"><path d="M-2 -26 Q18 0 -2 26" stroke={INK} strokeWidth="5" /><path d="M-2 -26 Q18 0 -2 26" stroke="#C2452D" strokeWidth="2.8" /><path d="M-2 -26 V26" stroke={INK} strokeWidth="1.2" /></g>
  const hold = (tt: number) => { const p = ease.inOut(seg(tt, 0.3, 0.9)); return reach(c, X, { ...STAND, legN: [10, 2, 0], legF: [-10, 2, 0] }, tt < S ? [bow[0] - 7 - 19 * p, by] : [X + 2, by - 4], bow) }
  const me = worker(t, g, c, hold, { x: X, hold: t >= R ? Bow : undefined, end: [[R - 0.04, hold], [R + 0.3, g === 2 ? HOORAY : g === 1 ? YES : SLUMP]] }), T: Pt = [270, 96], hit: Pt = [[222, GROUND - 6], [258, 82], [262, 96]][g] as Pt, k = seg(t, S, S + 0.3), ar = arc(k, [bow[0] + 8, by], hit, g ? 6 : 14)
  return { me, words: ['바람이 불었어…', '9점!', '10점 만점!'], el: <g><SportsTrack /><g transform={`translate(${T[0]} ${T[1]})`} strokeLinejoin="round"><path d="M-4 20 L-18 66 M10 20 L22 66" stroke={INK} strokeWidth="5" /><path d="M-4 20 L-18 66 M10 20 L22 66" stroke="#C98B55" strokeWidth="2.6" />{[['#fff', 34], ['#4A4E58', 28], ['#5E8FC9', 22], ['#E0533F', 15], ['#F2C230', 7.5]].map(([f, r]) => <ellipse key={f as string} rx={(r as number) * 0.62} ry={r as number} fill={f as string} stroke={INK} strokeWidth="1.4" />)}</g>
    {me.el}{t < R && <g fill="none" strokeLinecap="round"><path d={`M${bow[0] - 6} ${by - 30} Q${bow[0] + 14} ${by} ${bow[0] - 6} ${by + 30}`} stroke={INK} strokeWidth="5" /><path d={`M${bow[0] - 6} ${by - 30} Q${bow[0] + 14} ${by} ${bow[0] - 6} ${by + 30}`} stroke="#C2452D" strokeWidth="2.8" /><path d={`M${bow[0] - 6} ${by - 30} L${str} ${by} L${bow[0] - 6} ${by + 30}`} stroke={INK} strokeWidth="1.2" /></g>}
    {(t < S ? [[str, by, 0]] : [[ar[0] - 22, ar[1], g ? 0 : 24 * k]]).map(([x, y, r]) => <g key="a" transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0 H32" stroke={INK} strokeWidth="2.2" /><path d="M32 -3 L38 0 L32 3Z" fill="#8A95A3" stroke={INK} strokeWidth="1" /><path d="M0 0 l-4 -3.6 h7 l3 3.6 l-3 3.6 h-7z" fill="#F2C230" stroke={INK} strokeWidth="0.9" /></g>)}</g> }
}
const COACH: Partial<Outfit> = { hat: 'cap', hatColor: '#2E4A7A', top: 'sport', topColor: '#2E4A7A', bottom: 'track', bottomColor: '#2E4A7A' }
const player = (cast: Cast[], i: number): Cast => wear(pal(cast, i), { top: 'sport', topColor: '#E0533F', bottom: 'shorts', bottomColor: '#FFFFFF' })
const jTactic = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], COACH), X = 98, k = seg(t, 0.4, 1.5), tip: Pt = [130 + 26 * k, 92 - 14 * Math.sin(k * 3)], me = worker(t, g, c, (tt) => { const q = seg(tt, 0.4, 1.5); return reach(c, X, STAND, [130 + 26 * q - (q > 0.4 ? 8 : 0), 92 - 14 * Math.sin(q * 3)]) }, { x: X })
  return { me, words: ['작전이 읽혔다…', '작전대로 막았다!', '완벽한 작전!'], el: <g><SportsTrack /><g strokeLinejoin="round"><path d="M136 116 L126 158 M176 116 L186 158" stroke={INK} strokeWidth="4.6" /><path d="M136 116 L126 158 M176 116 L186 158" stroke="#B9C2CC" strokeWidth="2.2" /><rect x="124" y="60" width="64" height="58" rx="3" fill="#3F7D52" stroke={INK} strokeWidth="2.4" /><path d="M156 62 V116 M126 76 h9 v26 h-9 M186 76 h-9 v26 h9" stroke="#fff" strokeWidth="1.2" fill="none" /><circle cx="156" cy="89" r="8" fill="none" stroke="#fff" strokeWidth="1.2" />{[[140, 72], [146, 106], [166, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill="#F2C230" stroke={INK} strokeWidth="1" />)}{k > 0 && <path d={range(12).map((i) => { const q = (i / 11) * k; return `${i ? 'L' : 'M'}${130 + 26 * q} ${92 - 14 * Math.sin(q * 3)}` }).join('')} stroke="#FF6A5A" strokeWidth="2.6" fill="none" strokeLinecap="round" />}<circle cx={tip[0]} cy={tip[1]} r="2" fill="#fff" /></g>
    {other(t, g, player(cast, 1), 226, HOLD, { happy: HOORAY }).el}{other(t, g, player(cast, 2), 272, HOLD, { happy: HOORAY }).el}{me.el}</g> }
}
const jSubs = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], COACH), X = 92, me = worker(t, g, c, () => ({ ...STAND, head: -4, armN: [158, 6], armF: [150, 6] }), { x: X }), h = me.hand
  const out = act(t, { c: player(cast, 1), path: [[0, 226], [0.4, 226], [R + 0.3, 150]], y: GROUND - 4, flip: true, poses: [[0, SLUMP], [R + 0.4, CLAP]], expr: [[0, 'tired']] })
  const inn = act(t, { c: player(cast, 2), path: [[0, 146], [0.5, 146], [R, 264]], y: GROUND + 10, gait: run, dy: hop(t, g), poses: [[R + 0.2, STAND], [R + 0.5, g ? HOORAY : SLUMP]], expr: [[0, 'normal'], [R, g ? 'happy' : 'tired']] })
  return { me, words: ['바꾸길 잘못했나…', '교체 성공!', '교체 선수가 해냈다!'], el: <g><SportsTrack />{out.el}{inn.el}{me.el}{t < 0.9 ? null : <Sweat t={t} t0={0.9} x={out.x + 14} y={out.top + 14} />}{<g transform={t < R ? `translate(${h[0] + 2} ${h[1] - 11})` : `translate(44 ${GROUND - 11})`} strokeLinejoin="round"><rect x="-22" y="-13" width="44" height="26" rx="4" fill="#2A2A30" stroke={INK} strokeWidth="2" /><text x="-10" y="6" textAnchor="middle" fontSize="16" fill="#FF6A5A">7</text><text x="10" y="6" textAnchor="middle" fontSize="16" fill="#6BE88A">9</text></g>}</g> }
}

// ── 회사 · 공무원 ──
const DTOP = GROUND - 40
const jStamp = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 118, p: Pt = [158, DTOP - 6], q = (tt: number) => Math.abs(Math.sin(tt * 6)), done = Math.min(6, Math.floor((t * 6) / Math.PI))
  const me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 6, head: 10 }, [p[0] - 2, p[1] - 6 - 20 * q(tt)], [p[0] - 14, DTOP - 3]), { x: X, hold: t < R ? <Stamp /> : undefined })
  return { me, words: ['잘못 찍었다…', '결재 완료!', '전부 정확히 처리!'], el: <g><Office clear /><Desk x={210} y={GROUND} w={148} lamp={false} /><g transform={`translate(${p[0]} ${DTOP - 2})`}><path d="M-15 0 L-10 -4 H16 L13 0Z" fill="#FFFDF5" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />{done > 0 && <ellipse cx="6" cy="-2" rx="4" ry="1.4" fill="none" stroke="#E0533F" strokeWidth="1.6" />}</g>
    {me.el}{range(3 + done).map((i) => <g key={i} transform={`translate(214 ${DTOP - 3 - i * 4})`}><path d="M-15 0 L-11 -4 H15 L12 0Z" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /></g>)}
    <Card x={258} y={84} w={40} h={46} k={ease.back(seg(t, R, R + 0.3))}><Txt y={-10} s={8}>결재</Txt><circle cy="6" r="11" fill="none" stroke={g ? '#E0533F' : '#8A95A3'} strokeWidth="2.4" /><Txt y={10} s={9} c={g ? '#E0533F' : '#8A95A3'}>{g ? '승인' : '반려'}</Txt></Card></g> }
}
const jTower = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 120, n = Math.min(9, 3 + Math.floor(t / 0.28)), sw = (i: number) => Math.sin(t * 4 + i * 0.3) * i * 0.55, fall = g === 0 ? ease.in(seg(t, R - 0.1, R + 0.5)) : 0
  const me = worker(t, g, c, (tt) => { const m = Math.min(9, 3 + Math.floor(tt / 0.28)), k = (tt % 0.28) / 0.28; const y = DTOP - m * 7 - 14 + 10 * k; return reach(c, X, { ...STAND, lean: 6, head: -4 }, [156, y], [154, y + 4]) }, { x: X, hold: t < 1.68 ? <g strokeLinejoin="round"><rect x="-6" y="-4" width="30" height="6" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.3" /></g> : undefined })
  return { me, words: ['와르르… 야근이다', '안 무너졌다!', '서류 탑 완성!'], el: <g><NightOffice /><Desk x={214} y={GROUND} w={140} lampOn />{me.el}{range(n).map((i) => { const x = 172 + (g ? sw(i) * (t > R ? 0.3 : 1) : sw(i)), y = DTOP - 1 - i * 7; return <g key={i}>{at([x + fall * (i === 1 ? 40 : i * 8 + ((i * 23) % 30)), y + fall * (GROUND + 4 - (i % 3) * 5 - y) * (i > 1 ? 1 : 0) + (i === 1 ? fall * 7 : 0)], <g strokeLinejoin="round"><rect x="-17" y="-6" width="34" height="6" rx="1" fill={['#FFFDF5', '#F7D3A6', '#CFE7F5'][i % 3]} stroke={INK} strokeWidth="1.3" /><path d="M-14 -3 H8" stroke="#B9C2CC" strokeWidth="1" /></g>, 1, fall * (i > 1 ? 340 + (i % 3) * 14 : 0))}</g> })}</g> }
}
const jTicket = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { outer: 'vest', outerColor: '#2F8F5B' }), X = 128, k = ease.inOut(seg(t, 0.8, 1.4)), me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 4 }, [146 + 16 * ease.inOut(seg(tt, 0.8, 1.4)), 106]), { x: X }), done = t > 1.45
  const cu = other(t, g, CUSTOMER, 238, (tt) => ({ ...STAND, armN: [tt > 1.2 ? 76 : 10, 10], armF: [0, 10] }), { happy: { ...STAND, armN: [60, 60], armF: [4, 10] }, sad: NO, bad: 'angry' }), P = <g strokeLinejoin="round"><rect x="-10" y="-13" width="20" height="26" fill="#FFFDF5" stroke={INK} strokeWidth="1.4" /><path d="M-6 -7 h12 M-6 -2 h12 M-6 3 h7" stroke="#9AA4AE" strokeWidth="1.3" /><circle cx="4" cy="7" r="3" fill="none" stroke="#E0533F" strokeWidth="1.5" /></g>
  return { me, words: ['다른 서류였다…', '여기 있습니다!', '빠르고 친절하게!'], el: <g><CivilOffice />{cu.el}{me.el}<g strokeLinejoin="round"><rect x="148" y={GROUND - 36} width="60" height="36" fill="#E3B987" stroke={INK} strokeWidth="2" /><rect x="142" y={GROUND - 41} width="72" height="6" rx="1.5" fill="#C98B55" stroke={INK} strokeWidth="1.8" /><path d="M178 -0" /></g>{at(done ? [cu.hand[0] - 2, cu.hand[1] - 4] : [me.hand[0] + 6 + 4 * k, me.hand[1] - 4], P)}
    {t > R && <g transform={`translate(284 ${cu.top + 10})`}><circle r="11" fill="#fff" stroke={INK} strokeWidth="1.8" />{g ? <Check ok /> : <Txt y={5} s={15} c="#C2452D">?</Txt>}</g>}</g> }
}
const jRoad = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { hat: 'helmet', hatColor: '#F2C230', outer: 'vest', outerColor: '#F2803A' }), X = 116, f = g ? seg(t, 0.3, R) : 0.35 * seg(t, 0.3, R), dig = (tt: number) => Math.sin(tt * 7), H: Pt = [186, GROUND + 7]
  const hp = (tt: number): Pt => [146 + 5 * dig(tt), 112 + 5 * dig(tt)], me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 16 + 4 * dig(tt), head: 6, legN: [14, 10, 0], legF: [-14, 6, 0] }, hp(tt), [132 + 4 * dig(tt), 98 + 4 * dig(tt)]), { x: X }), h = me.hand
  return { me, words: ['아직 울퉁불퉁…', '도로를 고쳤다!', '새 도로 같다!'], el: <g><Road /><path d={`M${H[0] - 30} ${H[1]} Q${H[0] - 20} ${H[1] - 8} ${H[0]} ${H[1] - 6} Q${H[0] + 22} ${H[1] - 8} ${H[0] + 30} ${H[1]} Q${H[0] + 20} ${H[1] + 8} ${H[0]} ${H[1] + 7} Q${H[0] - 24} ${H[1] + 9} ${H[0] - 30} ${H[1]}Z`} fill="#3A3634" stroke={INK} strokeWidth="2" /><ellipse cx={H[0]} cy={H[1]} rx={31 * f} ry={8.6 * f} fill="#77757A" stroke="rgba(42,33,24,0.35)" strokeWidth={f > 0.1 ? 1.2 : 0} />
    {t >= R && <g strokeLinecap="round"><path d={`M252 ${GROUND - 14} L262 ${GROUND - 78}`} stroke={INK} strokeWidth="5" /><path d={`M252 ${GROUND - 14} L262 ${GROUND - 78}`} stroke="#D9B080" strokeWidth="2.8" /></g>}{/* 삽은 자갈 더미에 꽂아 둠 */}
    <g transform={`translate(250 ${GROUND + 4})`} strokeLinejoin="round"><path d="M-26 0 Q-20 -26 0 -28 Q20 -24 26 0Z" fill="#55555A" stroke={INK} strokeWidth="2" />{range(7).map((i) => <circle key={i} cx={-14 + i * 5} cy={-6 - (i * 7) % 15} r="1.8" fill="#8A8A90" />)}</g>
    {me.el}{t < R ? <g strokeLinecap="round"><path d={`M${h[0] - 18} ${h[1] - 18} L${h[0] + 26} ${h[1] + 34}`} stroke={INK} strokeWidth="5" /><path d={`M${h[0] - 18} ${h[1] - 18} L${h[0] + 26} ${h[1] + 34}`} stroke="#D9B080" strokeWidth="2.8" /><path transform={`translate(${h[0] + 26} ${h[1] + 34}) rotate(-38)`} d="M-7 0 H7 V13 Q0 20 -7 13Z" fill="#8A95A3" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />{dig(t) < 0.3 && <ellipse cx={h[0] + 32} cy={h[1] + 39} rx="8" ry="5" fill="#55555A" stroke={INK} strokeWidth="1.3" />}</g> : null}
    {[56, 292].map((x) => <path key={x} transform={`translate(${x} ${GROUND + 12})`} d="M-9 0 H9 M-6 0 L-1.8 -22 H1.8 L6 0Z M-4 -7 H4" fill="#F2803A" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />)}</g> }
}

// ── 선생님 ──
const TEACH: Partial<Outfit> = { top: 'tie', topColor: '#FFFFFF', outer: 'cardigan', outerColor: '#8A6A55' }
const KIDS = (): Cast[] => [0, 1, 2].map((i) => ({ outfit: { ...TEACHER.outfit, acc: 'none', gender: i === 1 ? 'f' : 'm', hair: ['short', 'twin', 'curly'][i], hairColor: ['#2A1E17', '#5A3A21', '#3A2A1A'][i], top: 'stripe', outer: 'none', topColor: ['#F2C230', '#F3A3C0', '#7FCBE8'][i], bottomColor: '#3E5F9A' }, age: 10 }) as Cast)
const jGrade = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], TEACH), X = 84, tip = (tt: number): Pt => [112, 78 + 4 * Math.sin(tt * 5)], me = worker(t, g, c, (tt) => reach(c, X, STAND, tip(tt)), { x: X }), K = KIDS(), sit: SidePose = { ...STAND, ...SITTING, armN: [48, 50], armF: [44, 50] }
  return { me, words: ['다들 졸려 하네…', '모두 이해했다!', '최고의 수업!'], el: <g><Classroom board={<g fill="#fff"><text x="62" y="32" fontSize="15">3 + 4 = {t > 1 ? '7' : '?'}</text><path d="M34 40 H92" stroke="#F2C230" strokeWidth="1.6" /></g>} />{me.el}{t < R && <path d={`M${me.hand[0]} ${me.hand[1]} L${me.hand[0] + 18} ${me.hand[1] - 24}`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />}
    {[210, 276].map((x, i) => { const a = other(t, g, K[i], x, sit, { seat: 22, happy: { ...sit, head: -6, armN: [166, 0] }, sad: { ...sit, lean: 24, head: 34 }, bad: 'sleep' }); return <g key={x}><SideChair x={x + 3} y={GROUND} h={22} back="right" />{a.el}<SchoolDesk x={x - 28} y={GROUND} />{at([x - 28, GROUND - 33], <path d="M-9 0 L-6 -4 H9 L7 0Z" fill="#fff" stroke={INK} strokeWidth="1.1" />)}{g === 0 && t > R + 0.2 && <text x={x + 8} y={a.top - 4 - ((t * 9) % 10)} fontSize="12" fill="#5E8FC9" stroke="#fff" strokeWidth="2" paintOrder="stroke">zZ</text>}</g> })}</g> }
}
const jRoll = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], TEACH), X = 84, K = KIDS(), me = worker(t, g, c, (tt) => ({ ...STAND, head: 8 - 10 * Math.abs(Math.sin(tt * 3)), armN: [58, 60], armF: [48 + 5 * Math.sin(tt * 9), 74] }), { x: X, hold: <Clip /> })
  return { me, words: ['한 명이 안 보여…', '모두 다 왔네!', '이름을 다 외웠다!'], el: <g><Classroom />{me.el}{[178, 226, 274].map((x, i) => { const T = 0.35 + i * 0.45, gone = g === 0 && i === 1, up = t > T; if (gone) return <g key={x}><ellipse cx={x} cy={GROUND + 1} rx="16" ry="4" fill="rgba(42,33,24,0.14)" /><path d={`M${x - 17} ${GROUND - 78} h34 v76 h-34z`} fill="rgba(255,255,255,0.45)" stroke={INK} strokeWidth="1.8" strokeDasharray="5 4" /><text x={x} y={GROUND - 32} textAnchor="middle" fontSize="26" fill="#C2452D">?</text></g>
    const a = act(t, { c: K[i], path: [[0, x]], flip: true, dy: up && t < T + 0.4 ? 4 : 0, poses: [[T - 0.15, STAND], [T, { ...STAND, armN: [168, 0] }], [T + 0.5, { ...STAND, armN: [168, 0] }], [T + 0.7, STAND], [R + 0.1, STAND], [R + 0.3, g ? CLAP : STAND]], expr: [[0, 'normal'], [T, 'happy'], [R, g ? 'happy' : 'surprised']] }); return <g key={x}>{a.el}{up && <g transform={`translate(${x} ${a.top - 14})`}><circle r="9" fill="#fff" stroke={INK} strokeWidth="1.6" /><g transform="scale(0.8)"><Check ok /></g></g>}</g> })}</g> }
}

// ── 개발 ──
const jBug = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 100, me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 12, head: 8 }, [128 + 2 * Math.sin(tt * 20), DTOP - 6], [123 - 2 * Math.sin(tt * 17), DTOP - 6]), { x: X }), rx = g ? keys(t, [[0, 206], [0.6, 206], [R, 268]], ease.inOut) : keys(t, [[0, 206], [0.6, 206], [1.3, 236]], ease.out)
  return { me, words: ['로봇이 멈췄다…', '로봇이 도착했다!', '한 번에 성공!'], el: <g><Office clear /><g transform={`translate(296 ${GROUND + 2})`}><path d="M0 0 V-58" stroke={INK} strokeWidth="3.4" /><path d="M-1 -58 L-24 -49 L-1 -40Z" fill="#E0533F" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /></g><Desk x={140} y={GROUND} w={76} lamp={false} /><LaptopOn x={132} y={DTOP - 1} />{me.el}
    <g transform={`translate(${rx} ${GROUND + 6 - (g && t > R ? Math.abs(Math.sin(t * 8)) * 7 : 0)}) rotate(${g === 0 && t > 1.3 ? 6 * Math.sin(t * 30) * (1 - seg(t, 1.3, 2.4)) : 0})`}><Robot t={t} sad={g === 0 && t > 1.3} move={t > 0.6 && (g > 0 || t < 1.3)} /></g>{g === 0 && t > 1.3 && <Fire t={t} x={rx} y={GROUND - 44} k={0} />}
    {t < 1.6 && <Card x={176} y={70} w={64} h={34} k={ease.back(seg(t, 0.05, 0.3))}>{range(Math.min(3, 1 + Math.floor(t / 0.4))).map((i) => <g key={i} transform={`translate(${-18 + i * 18} 0)`}><rect x="-7.5" y="-7.5" width="15" height="15" rx="3" fill={['#7FCBE8', '#7FCB8A', '#F2C230'][i]} stroke={INK} strokeWidth="1.3" /><path d="M-3.6 0 H3.6 M0.6 -3 L3.8 0 L0.6 3" stroke={INK} strokeWidth="1.6" fill="none" /></g>)}</Card>}</g> }
}
const jWire = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 139, k = ease.inOut(seg(t, 0.4, 1.3)), port: Pt = [181, 95], pl = (tt: number): Pt => { const q = ease.inOut(seg(tt, 0.4, 1.3)); return [156 + 15 * q, 106 - 11 * q] }, me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 4 + 6 * seg(tt, 0.4, 1.3) }, pl(tt)), { x: X }), on = g ? seg(t, 1.5, R + 0.2) : 0
  const e: Pt = t < R ? [me.hand[0] + 6, me.hand[1]] : g ? [port[0] - 4, port[1]] : [150, GROUND + 4], d = `M58 ${GROUND - 40} Q74 ${GROUND - 34} 74 ${GROUND - 14} Q78 ${GROUND + 14} 104 ${GROUND + 8} Q140 ${GROUND + 2} ${e[0] - 6} ${e[1]}`
  return { me, words: ['연결이 끊겼다…', '서버가 켜졌다!', '모든 불이 초록!'], el: <g><ServerRoom t={t} ok={on} bad={g === 0 && t > 1.4} /><g transform={`translate(38 ${GROUND})`} strokeLinejoin="round"><path d="M-28 -24 H28 V-20 H-28Z M-24 -20 V0 M24 -20 V0" fill="#8A95A3" stroke={INK} strokeWidth="2.4" /><rect x="-20" y="-60" width="40" height="28" rx="2" fill="#1E2738" stroke={INK} strokeWidth="2" /><rect x="-16" y="-56" width="32" height="20" fill={on >= 1 ? '#BFF0CC' : '#4A5670'} />{on >= 1 && <g transform="translate(0 -46)"><Check ok /></g>}<path d="M0 -32 V-24" stroke={INK} strokeWidth="4" /></g>
    <rect x={port[0] - 4} y={port[1] - 7} width="12" height="14" rx="1.5" fill="#F2C230" stroke={INK} strokeWidth="1.6" /><rect x={port[0] - 1} y={port[1] - 3.4} width="6" height="7" fill={INK} />
    {me.el}<path d={d} stroke={INK} strokeWidth="5" fill="none" /><path d={d} stroke="#F2C230" strokeWidth="2.8" fill="none" /><rect x={e[0] - 6} y={e[1] - 4} width="13" height="8" rx="2" fill="#E6EBEF" stroke={INK} strokeWidth="1.5" />{g === 0 && t > 1.3 && t < 1.9 && k > 0 && <path transform={`translate(${port[0]} ${port[1]})`} d="M0 -12 L3 -4 L11 -5 L5 1 L8 9 L0 4 L-8 9 L-5 1 L-11 -5 L-3 -4Z" fill="#F2C230" stroke={INK} strokeWidth="1.4" />}</g> }
}

// ── 변호사 ──
const LAWYER: Partial<Outfit> = { top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#2E3A5C', bottomColor: '#2E3A5C', shoes: 'loafers', shoesColor: '#2A2118' }
const jObjection = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], LAWYER), X = 78, me = worker(t, g, c, (tt) => mixPose({ ...STAND, armN: [40, 70], armF: [-4, 10] }, { ...STAND, lean: 12, head: -4, armN: [92, 0], armF: [-30, 30], legN: [18, 10, 0], legF: [-12, 4, 0] }, ease.back(seg(tt, 0.3, 0.5))), { x: X }), hit = Math.max(0, 1 - Math.abs(t - R) * 7)
  const judge: Cast = { outfit: { ...SUIT[0].outfit, hair: 'short', hairColor: '#D8D4CC', outer: 'gown', outerColor: '#2A2A30' }, age: 58 }
  return { me, words: ['기각됐다…', '이의를 받아들였다!', '재판에서 이겼다!'], max: 136, el: <g><Courtroom /><clipPath id="jj"><rect x="100" y="0" width="120" height="60" /></clipPath><g clipPath="url(#jj)"><FrontActor c={judge} x={160} y={124} noShadow expr={t > R && g ? 'happy' : 'normal'} /></g><rect x="164" y="53" width="18" height="5" rx="1.5" fill="#5A3A22" stroke={INK} strokeWidth="1.4" /><path d="M174 60 Q190 60 198 47" stroke={INK} strokeWidth="12" fill="none" /><path d="M174 60 Q190 60 198 47" stroke="#2A2A30" strokeWidth="8.6" fill="none" /><g transform={`translate(197 45) rotate(${32 * (1 - seg(t, R - 0.14, R))})`} strokeLinejoin="round"><path d="M0 0 H-20" stroke={INK} strokeWidth="4.4" strokeLinecap="round" /><path d="M0 0 H-20" stroke="#C98B55" strokeWidth="2.4" strokeLinecap="round" /><rect x="-27" y="-8" width="10" height="16" rx="2" fill="#8A5A34" stroke={INK} strokeWidth="1.6" /></g><circle cx="197" cy="45" r="4.6" fill="#F0C8A0" stroke={INK} strokeWidth="1.6" /><path d="M168 58.5 H214 V63 H168Z" fill="#A8693E" />
    {other(t, g ? 0 : 1, SUIT[0], 252, HOLD, { sad: HOLD_HEAD, happy: YES, bad: 'surprised', hold: <Paper /> }).el}{me.el}<Bubble t={t} t0={0.4} t1={R - 0.1} at={X} y={me.top - 12} max={136} text="이의 있습니다!" size={13} />{hit > 0.6 && <g stroke={INK} strokeWidth="2.4" strokeLinecap="round"><path d="M164 50 l-6 -5 M170 44 l-1 -8 M178 48 l5 -6" /></g>}</g> }
}
const jEvidence = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], LAWYER), X = 104, me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 10, head: 10 }, [140 + 5 * Math.sin(tt * 6), DTOP - 5], [128 - 4 * Math.sin(tt * 6), DTOP - 4]), { x: X }), P: [Pt, Pt][] = [[[-24, -18], [-44, -34]], [[0, -18], [16, -40]], [[-24, 6], [-42, 26]], [[0, 6], [22, 24]]]
  return { me, words: ['한 조각이 안 맞아…', '사진이 맞춰졌다!', '결정적 증거다!'], el: <g><CourtOffice sign="변호사 사무실" /><Desk x={172} y={GROUND} w={104} lamp={false} />{me.el}{range(3).map((i) => <path key={i} transform={`translate(${136 + i * 18} ${DTOP - 1}) rotate(${i * 9 - 8})`} d="M-7 0 L-4 -4 H7 L5 0Z" fill="#fff" stroke={INK} strokeWidth="1.1" />)}
    <g transform="translate(248 92)"><rect x="-42" y="-36" width="84" height="70" rx="4" fill="#F4EBD6" stroke={INK} strokeWidth="2.2" /><path d="M-41 4 L-60 20 L-41 18Z" fill="#F4EBD6" stroke={INK} strokeWidth="2" strokeLinejoin="round" /><path d="M-41 5.5 V17" stroke="#F4EBD6" strokeWidth="3" /><clipPath id="jev"><rect x="-40" y="-34" width="80" height="66" /></clipPath><g clipPath="url(#jev)">{P.map(([a, b], i) => { const k = g === 0 && i === 3 ? 0.35 : ease.inOut(seg(t, 0.2 + i * 0.35, 0.6 + i * 0.35)), id = `jp${i}`; return <g key={i} transform={`translate(${b[0] + (a[0] - b[0]) * k} ${b[1] + (a[1] - b[1]) * k}) rotate(${(1 - k) * (i % 2 ? 24 : -20)} 12 12)`}><clipPath id={id}><rect width="24" height="24" /></clipPath><g clipPath={`url(#${id})`}><g transform={`translate(${-a[0]} ${-a[1]})`}><rect x="-24" y="-18" width="48" height="48" fill="#BFE0F2" /><path d="M-24 18 H24 V32 H-24Z" fill="#8FBF7A" /><circle cy="0" r="9" fill="#F0C8A0" stroke={INK} strokeWidth="1.4" /><path d="M-9 -2 Q0 -16 9 -2Z" fill="#3A3A44" /><path d="M-13 28 Q-12 10 0 10 Q12 10 13 28Z" fill="#E0533F" stroke={INK} strokeWidth="1.4" /></g></g><rect width="24" height="24" fill="none" stroke={INK} strokeWidth="1.1" /></g> })}</g>{t > R && <g transform="translate(28 -24)"><circle r="9" fill="#fff" stroke={INK} strokeWidth="1.5" /><g transform="scale(0.85)"><Check ok={g > 0} /></g></g>}</g></g> }
}

// ── 무대 ──
export const Audience = ({ t, on }: { t: number; on: boolean }) => <g>{range(11).map((i) => { const b = on ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 6 : 0, x = 8 + i * 31, a = 14 * Math.sin(t * 5 + i); return <g key={i} transform={`translate(${x} ${188 - b})`}>{on && <g transform={`rotate(${a} 10 0)`}><path d="M10 0 V-22" stroke="#14122A" strokeWidth="5" strokeLinecap="round" /><path d="M10 -20 V-34" stroke={['#FF8AB0', '#8AE0FF', '#FFE27A'][i % 3]} strokeWidth="3.6" strokeLinecap="round" /></g>}<circle cy="-7" r="9" fill="#14122A" /></g> })}</g>
const Spot = ({ x }: { x: number }) => <><path d={`M${x} 10 L${x - 40} ${GROUND} H${x + 40}Z`} fill="#FFF3C0" opacity="0.2" /><ellipse cx={x} cy={GROUND + 2} rx="42" ry="6" fill="#FFF3C0" opacity="0.3" /></>
/** 노래하는 자세 (마이크를 입에) */
export const singing = (c: Cast, x: number) => (tt: number): SidePose => { const p: SidePose = { ...DANCE(tt), lean: 4 * Math.sin(tt * 6), head: -6, armF: [112 + 16 * Math.sin(tt * 6), 10] }; const [mx, my] = mouthAt(c, p, x, GROUND); return aimArm(c, p, x, GROUND, false, [mx + 9, my + 9]) }
export const concert = (t: number, g: G, c: Cast, words: [string, string, string], extra?: ReactNode): JobOut => {
  const X = 130, me = worker(t, g, c, singing(c, X), { x: X, hold: <Mic /> })
  return { me, words, el: <g><Concert t={t} /><Spot x={X} />{extra}{me.el}{t < R && <Notes t={t} t0={0.2} x={178} y={92} />}<Audience t={t} on={t < R || g > 0} /></g> }
}
const jPitch = (t: number, g: G, cast: Cast[]): JobOut => {
  const y = (x: number) => 88 + 12 * Math.sin((x + t * 60) / 17), mine = y(222) + (g ? 0 : 17 * Math.sin(t * 9))
  const line = range(21).map((i) => `${i ? 'L' : 'M'}${190 + i * 5} ${y(190 + i * 5).toFixed(1)}`).join('')
  return concert(t, g, atHome(cast[0]), ['음이 나갔다…', '음정이 딱 맞았다!', '소름 돋는 라이브!'], <g><rect x="180" y="62" width="120" height="52" rx="5" fill="#14122A" stroke={INK} strokeWidth="2" /><path d={line} stroke="#5E8FC9" strokeWidth="11" fill="none" strokeLinecap="round" opacity="0.7" /><circle cx="222" cy={mine} r="5" fill={g || Math.abs(mine - y(222)) < 6 ? '#6BE88A' : '#FF6A5A'} stroke="#fff" strokeWidth="1.8" /></g>)
}
const jIdol = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 122, heart = (tt: number): SidePose => ({ ...STAND, lean: -3, head: -6, armN: [98, 72 + 3 * Math.sin(tt * 5)], armF: [92, 80] })
  const me = act(t, { c, path: [[0, X]], flip: g === 0 ? [[0, false], [1.4, true]] : false, poses: [[0, (tt) => DANCE(tt)], [1.2, (tt) => DANCE(tt)], [1.45, g ? heart : STAND], [R + 0.3, g ? heart : STAND], [R + 0.6, g ? heart : SLUMP]], expr: [[0, 'happy'], [1.4, g ? 'happy' : 'normal'], [R + 0.2, g ? 'love' : 'tired']] })
  return { me, words: ['카메라를 못 봤어…', '엔딩 포즈 성공!', '오늘의 엔딩 요정!'], el: <g><Concert t={t} /><Spot x={X} />{me.el}{g > 0 && <Hearts t={t} t0={1.5} x={X + 34} y={me.top + 34} n={2 + g} dur={2.4} />}
    <g transform="translate(236 104)" strokeLinejoin="round"><path d="M10 14 L-6 62 M10 14 L28 62 M10 14 V62" stroke={INK} strokeWidth="4.4" /><path d="M-24 -10 L-12 -6 V6 L-24 10Z" fill="#4A4E58" stroke={INK} strokeWidth="1.8" /><rect x="-12" y="-14" width="44" height="28" rx="3" fill="#3A3F4A" stroke={INK} strokeWidth="2" /><circle cx="24" cy="-7" r="3.4" fill={Math.sin(t * 9) > -0.3 ? '#FF4A3A' : '#7A2A24'} stroke={INK} strokeWidth="1" /><text x="5" y="6" fontSize="9" textAnchor="middle" fill="#fff">LIVE</text></g><Audience t={t} on={t < 1.3 || g > 0} /></g> }
}
const jLines = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 112, read: SidePose = { ...STAND, head: 10, armN: [54, 84], armF: [44, 80] }, play = (tt: number): SidePose => ({ ...STAND, head: -8, armN: [36, 70], armF: [112 + 10 * Math.sin(tt * 5), 8] }), me = worker(t, g, c, (tt) => mixPose(read, g ? play(tt) : { ...STAND, head: 6 }, ease.inOut(seg(tt, 1, 1.3))), { x: X, hold: <Paper />, end: g ? undefined : [[R + 0.2, HOLD_HEAD]] })
  return { me, words: ['대사가 뭐였더라…', '대사를 다 외웠다!', '명연기다!'], el: <g><Auditorium title="연극 연습" t={t} />{other(t, g, atHome(pal(cast, 1)), 222, HOLD, { happy: CLAP, sad: STAND, bad: 'surprised', hold: <Paper /> }).el}{me.el}{t > 1.1 && t < R && <Bubble t={t} t0={1.15} t1={R} at={X} y={me.top - 12} text={g ? '오, 그대여!' : '어… 음…'} size={12} />}</g> }
}
const jActing = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 106, cry = (tt: number): SidePose => ({ ...STAND, lean: 8, head: 14 + 3 * Math.sin(tt * 9), armN: [64, 122], armF: [10, 20] }), me = worker(t, g, c, cry, { x: X, expr: [[0, g ? 'sad' : 'normal'], [R, g ? 'happy' : 'tired']] })
  const dir = other(t, g, wear(pal(cast, 2), { hat: 'cap', hatColor: '#2A2118' }), 284, { ...STAND, lean: 6, armN: [58, 50], armF: [44, 50] }, { happy: CLAP, sad: NO, bad: 'angry' }), snap = 34 * (1 - ease.in(seg(t, R - 0.25, R - 0.1)))
  return { me, words: ['표정이 어색했어…', '감독님이 웃었다!', '한 번에 오케이!'], el: <g><FilmSet />{me.el}{dir.el}<g transform="translate(232 98)" strokeLinejoin="round"><path d="M8 12 L-10 62 M8 12 L28 62 M8 12 V62" stroke={INK} strokeWidth="4.4" /><path d="M-26 -9 L-13 -5 V7 L-26 11Z" fill="#8A95A3" stroke={INK} strokeWidth="1.8" /><rect x="-13" y="-12" width="40" height="26" rx="3" fill="#2A2A30" stroke={INK} strokeWidth="2" /><circle cx="-1" cy="-20" r="9" fill="#4A4E58" stroke={INK} strokeWidth="1.8" /><circle cx="17" cy="-20" r="9" fill="#4A4E58" stroke={INK} strokeWidth="1.8" /></g>
    {t > 1.2 && t < 2.6 && <g transform="translate(178 96)" strokeLinejoin="round"><path d="M-6 90 L-2 34 H8 L14 90Z" fill="#5E8FC9" stroke={INK} strokeWidth="2" /><ellipse cx="3" cy="27" rx="7" ry="6" fill="#F6D3B3" stroke={INK} strokeWidth="1.8" /><rect x="-20" y="0" width="40" height="26" fill="#2A2A30" stroke={INK} strokeWidth="2" /><text y="17" textAnchor="middle" fontSize="11" fill="#fff">컷!</text><g transform={`translate(-20 -1) rotate(${-snap})`}><rect y="-7" width="40" height="7" fill="#fff" stroke={INK} strokeWidth="1.8" /><path d="M6 -7 l5 7 M17 -7 l5 7 M28 -7 l5 7" stroke={INK} strokeWidth="4" /></g></g>}</g> }
}

// ── 유튜버 ──
const jComment = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 114, me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 12, head: 8 }, [142 + 2 * Math.sin(tt * 20), DTOP - 6], [137, DTOP - 6]), { x: X }), C: [string, boolean][] = [['재밌어요!', true], ['별로예요', false], ['구독했어요', true]]
  return { me, words: ['악플이 남았다…', '댓글이 깨끗하다!', '좋은 댓글 가득!'], el: <g><YoutubeRoom /><Desk x={172} y={GROUND} w={104} lamp={false} /><LaptopOn x={146} y={DTOP - 1} />{me.el}{C.map(([s, ok], i) => { const k = ease.back(seg(t, 0.2 + i * 0.3, 0.45 + i * 0.3)), gone = !ok && g > 0 ? seg(t, 1.35, R) : 0, bad = !ok; return k > 0 && gone < 1 && <g key={i} transform={`translate(${244 + gone * 60} ${64 + i * 25}) scale(${k})`} opacity={1 - gone} strokeLinejoin="round"><path d="M-46 -10 H46 V10 H-36 L-44 16 L-43 10 H-46Z" fill={bad ? '#F6C9C0' : '#fff'} stroke={INK} strokeWidth="1.8" /><circle cx="-34" r="6" fill={bad ? '#8A95A3' : ['#F2C230', '', '#7FCB8A'][i]} stroke={INK} strokeWidth="1.3" /><text x="8" y="4" textAnchor="middle" fontSize="11" fill={INK}>{s}</text></g> })}{g > 0 && <Hearts t={t} t0={R + 0.1} x={206} y={96} n={g + 1} />}</g> }
}
const jShorts = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = atHome(cast[0]), X = 108, me = worker(t, g, c, (tt) => DANCE(tt), { x: X, to: g ? undefined : 52 }), n = Math.floor([12, 8400, 1000000][g] * ease.out(seg(t, R, R + 0.9)))
  return { me, words: ['틀 밖으로 나갔어…', '인기 동영상 됐다!', '백만 조회수!'], el: <g><YoutubeRoom />{me.el}<g transform="translate(212 92)" strokeLinejoin="round"><path d="M0 20 V34 M0 34 L-16 66 M0 34 L16 66 M0 34 V66" stroke={INK} strokeWidth="4.4" /><circle r="22" fill="none" stroke={INK} strokeWidth="8" /><circle r="22" fill="none" stroke="#FFF6D0" strokeWidth="5" /><rect x="-8" y="-14" width="13" height="28" rx="2.5" fill="#2A2A30" stroke={INK} strokeWidth="1.8" /><circle cx="-4" cy="-9" r="1.8" fill="#7FCBF0" /></g>
    {t < R && <circle cx="236" cy="66" r="4" fill={Math.sin(t * 9) > 0 ? '#FF4A3A' : '#7A2A24'} stroke={INK} strokeWidth="1.2" />}
    <Card x={276} y={92} w={68} h={48} k={ease.back(seg(t, R, R + 0.3))}><path d="M-6 -17 L7 -10 L-6 -3Z" fill="#E0533F" stroke={INK} strokeWidth="1.4" /><Txt y={9} s={8} c="#6B7280">조회수</Txt><Txt y={19} s={11} c={g ? '#C2452D' : INK}>{n.toLocaleString()}</Txt></Card></g> }
}

// ── 사장 ──
const jDeal = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], { outer: 'vest', outerColor: '#2E8A5A' }), X = 74, sell = Math.min(2, Math.floor(t / 0.7)), me = worker(t, g, c, (tt) => reach(c, X, { ...STAND, lean: 4 }, [98 + 5 * Math.sin(tt * 9), 108]), { x: X }), A = [CUSTOMER, atHome(pal(cast, 1)), atHome(pal(cast, 2))]
  const goods = g === 0 ? (t > 1.2 ? 0 : 2 - sell) : 3
  return { me, words: ['물건이 모자랐다…', '오늘 장사 잘됐다!', '모두 다 팔았다!'], el: <g><Store />{A.map((p, i) => <g key={i}>{act(t, { c: p, path: [[0, 188 + i * 46]], flip: true, poses: [[0, STAND], [R, STAND], [R + 0.3, g ? CLAP : i === 0 ? NO : SLUMP]], expr: [[0, 'normal'], [R, g ? 'happy' : 'tired']], hold: g > 0 && t > 0.6 + i * 0.4 ? inHand(p, <g strokeLinejoin="round"><path d="M-7 -4 H7 L8 13 H-8Z" fill="#F2C230" stroke={INK} strokeWidth="1.5" /><path d="M-3 -4 q0 -7 3 -7 q3 0 3 7" fill="none" stroke={INK} strokeWidth="1.5" /></g>) : undefined }).el}</g>)}{me.el}<StoreCounter x={128} y={GROUND} total={g ? '9,000' : '0'} />
    {range(goods).map((i) => <g key={i} transform={`translate(${152 + i * 10} ${GROUND - 40})`}><rect x="-4.6" y="-12" width="9" height="12" rx="1.5" fill={['#E0533F', '#7FCB8A', '#5E8FC9'][i]} stroke={INK} strokeWidth="1.2" /></g>)}{goods === 0 && <g transform={`translate(158 ${GROUND - 48})`}><rect x="-14" y="-8" width="28" height="16" rx="2" fill="#fff" stroke={INK} strokeWidth="1.5" /><text y="4" textAnchor="middle" fontSize="10" fill="#C2452D">품절</text></g>}
    {g > 0 && t > R && range(3 * g).map((i) => { const k = seg(t, R + i * 0.12, R + 0.6 + i * 0.12); return k > 0 && k < 1 && <g key={i}>{at(arc(k, [176, 100], [118, 112], 34), <circle r="5" fill="#F2C230" stroke={INK} strokeWidth="1.3" />)}</g> })}</g> }
}
const JOBS: [string, string][] = [['창고', '#F2C230'], ['계산', '#7FCBE8'], ['배달', '#7FCB8A']]
const jHire = (t: number, g: G, cast: Cast[]): JobOut => {
  const c = wear(cast[0], LAWYER), X = 78, me = worker(t, g, c, (tt) => ({ ...STAND, armN: [84 + 8 * Math.sin(tt * 7), 6], armF: [36, 80] }), { x: X }), hats: Partial<Outfit>[] = [{ hat: 'helmet', hatColor: '#F2C230', outer: 'vest', outerColor: '#F2803A' }, { outer: 'vest', outerColor: '#5E8FC9' }, { hat: 'cap', hatColor: '#2F8F5B', outer: 'jacket', outerColor: '#2F8F5B' }], S: Cast[] = [atHome(pal(cast, 1)), atHome(pal(cast, 2)), CUSTOMER]
  return { me, words: ['자리가 안 맞나 봐…', '모두 자리를 찾았다!', '최고의 팀이다!'], el: <g><CeoOffice />{S.map((p, i) => { const x = 166 + i * 50, a = act(t, { c: { ...p, outfit: { ...p.outfit, ...hats[i] } }, path: [[0, x]], flip: true, dy: g === 2 ? hop(t + i * 0.1, 2) * 0.6 : 0, poses: [[0, STAND], [R, STAND], [R + 0.3, g ? (i === 1 ? CLAP : YES) : i === 1 ? NO : SLUMP]], expr: [[0, 'normal'], [R, g ? 'happy' : 'tired']] }), j = g ? i : (i + 1) % 3, k = ease.back(seg(t, 0.2 + i * 0.45, 0.5 + i * 0.45)); return <g key={i}>{a.el}{k > 0 && <g transform={`translate(${x} 110) scale(${k})`} strokeLinejoin="round"><rect x="-15" y="-9" width="30" height="18" rx="3" fill={JOBS[j][1]} stroke={INK} strokeWidth="1.8" /><text y="4.4" textAnchor="middle" fontSize="11" fill={INK}>{JOBS[j][0]}</text></g>}</g> })}{me.el}</g> }
}

export const JOB_SCENES: Record<string, (t: number, g: G, cast: Cast[]) => JobOut> = {
  jBox, jTactic, jSuspect, jFire, jCpr, jLab, jBurger, jStamp, jTicket, jGrade, jBug, jObjection, jIdol, jLines, jComment, jDeal,
  jArchery, jSubs, jTraffic, jLadder, jDiag, jScope, jSteak, jTower, jRoad, jRoll, jWire, jEvidence, jPitch, jActing, jShorts, jHire,
}
