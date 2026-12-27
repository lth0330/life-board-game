// 결과 장면 (12-28 사용자: 미니게임이 끝나면 그림 한 장만 떠서 짜침 → 내 캐릭터가 나오는 짧은 장면으로)
// 미니게임 결과(놀이·업무·카지노·축제·대회), 노후 펀드, 골인, 그리고 따로 만든 장면이 없는 모든 사건의 기본 장면. forGame.ts pickPop이 고름
import type { ReactNode } from 'react'
import { MINI_NAMES } from '../engine/mini'
import type { SidePose } from '../art/SideCharacter'
import { aged } from '../art/Character'
import type { Outfit } from '../engine/outfit'
import { holding, PITCH_BACK, PITCH_FWD, Shots, Snowball, Stream, throwing, TOSS_BACK, TOSS_FWD, WaterGun } from './playProps'
import { FrontActor, GROUND, headH, partnerOf, type Cast, type SceneDef } from './Stage'
import { Street } from './Backdrops'
import { Home, Park } from './Backdrops2'
import { Playground } from './Backdrops3'
import { Classroom, SchoolYard } from './Backdrops4'
import { TeenRoom } from './Backdrops5'
import { Meadow, Yard } from './Backdrops7'
import { Casino, SlotMachine, SportsTrack, StockRoom } from './Backdrops8'
import { Auditorium, KidClass, KidRoom } from './Backdrops9'
import { Seaside } from './Backdrops10'
import { FinishArch } from './Backdrops11'
import { ParkBench } from './Nature'
import { Mic } from './Props2'
import { Bubble, Dust, Hearts, Sparkle, SpeedLines } from './Fx'
import { Gloom, Notes } from './Fx2'
import { Confetti } from './Fx3'
import { ease, INK, keys, mixPose, seg, type PoseKey } from './kit'
import { aimArm, handAt, HOORAY, mouthAt, unitX, CLAP, HOLD_HEAD, SLUMP, STAND, run } from './poses'
import { atHome, pal, SUIT } from './people'
import { tugWar } from './tugWar'
import { act, arc, at, Bill, BunnyDoll, ChocoBar, GIVE, HOLD, say, SITTING, SoccerBall, ToyCar, WAVE, type Acted } from './choiceKit'
import { concert, JOB_SCENES, type JobOut } from './jobScenes'

export type Grade = 0 | 1 | 2
const R = 1.9 // 결과가 나오는 때 (초)
const DUR = 4.6

// ── 결과 깃발 ── 위에서 떨어져 탁
function Verdict({ t, g, text, x = 238 }: { t: number; g: Grade; text?: string; x?: number }) {
  const k = seg(t, R, R + 0.35)
  if (k <= 0) return null
  const s = text ?? ['아쉬워요', '성공!', '대성공!'][g], w = s.length * 17 + 40, c = ['#8C93A0', '#2F8F5B', '#E2A92C'][g], d = ['#6B7280', '#1F6B42', '#B57F12'][g]
  return (
    <g transform={`translate(${Math.min(x, 302 - w / 2)} ${-30 + 54 * ease.back(k)})`} strokeLinejoin="round">
      <path d={`M${-w / 2 - 15} -8 L${-w / 2 + 6} -8 V16 H${-w / 2 - 15} L${-w / 2 - 7} 4Z M${w / 2 + 15} -8 L${w / 2 - 6} -8 V16 H${w / 2 + 15} L${w / 2 + 7} 4Z`} fill={d} stroke={INK} strokeWidth="2" />
      <rect x={-w / 2} y="-14" width={w} height="26" rx="5" fill={c} stroke={INK} strokeWidth="2.2" />
      <path d={`M${-w / 2 + 6} -10 H${w / 2 - 6}`} stroke="#fff" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
      <text textAnchor="middle" y="5.6" fontSize="17" fill="#fff" stroke={INK} strokeWidth="2.4" paintOrder="stroke">{s}</text>
    </g>
  )
}
const wow = (t: number, g: Grade, a: Acted) => <>
  {g === 2 && <Confetti t={t} t0={R + 0.1} n={24} dur={2.6} />}
  {g > 0 && [0, 1, 2, 3].slice(0, g * 2).map((i) => <Sparkle key={i} t={t} t0={R + 0.3 + i * 0.3} x={a.x + (i % 2 ? 27 : -27)} y={a.top + 12 + i * 9} dur={1} />)}
  {g === 0 && <Gloom t={t} t0={R + 0.3} x={a.x} y={a.top - 4} />}
</>
/** 말풍선을 깃발 반대쪽으로 (left = 사람 왼쪽으로 뻗음) */
const tell = (t: number, a: Acted, text: string, left = true, t0 = R + 0.7) => <Bubble t={t} t0={t0} t1={DUR + 1} at={a.x + (left ? 0 : -4)} tail={left ? 'right' : 'left'} y={a.top - 13} text={text} size={12} />
const YES: SidePose = { ...STAND, head: -8, armN: [124, 14], armF: [-10, 14] } // 주먹 번쩍
const after = (g: Grade): PoseKey[] => [[R, STAND], [R + 0.25, g === 2 ? HOORAY : g === 1 ? YES : SLUMP]]
const face = (g: Grade): [number, 'normal' | 'happy' | 'tired' | 'surprised'][] => [[0, 'normal'], [R, g ? 'happy' : 'tired']]
const hop = (t: number, g: Grade) => (g === 2 && t > R + 0.25 ? Math.abs(Math.sin((t - R) * 7)) * 7 : 0)

// ── 소품 ──
const Card = ({ children, w = 22, h = 28, c = '#FFFDF5' }: { children?: ReactNode; w?: number; h?: number; c?: string }) => <g strokeLinejoin="round"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="2" fill={c} stroke={INK} strokeWidth="1.5" />{children}</g>
const lines = (n: number) => Array.from({ length: n }, (_, i) => <path key={i} d={`M-7 ${-8 + i * 5} h${i % 2 ? 10 : 14}`} stroke="#9AA4AE" strokeWidth="1.3" strokeLinecap="round" />)
const Star = ({ x, y, on, r = 6 }: { x: number; y: number; on: boolean; r?: number }) => <path transform={`translate(${x} ${y}) scale(${r / 6})`} d="M0 -6 L1.8 -2 L6 -1.6 L2.8 1.3 L3.8 5.6 L0 3.4 L-3.8 5.6 L-2.8 1.3 L-6 -1.6 L-1.8 -2Z" fill={on ? '#F2C230' : '#E3DDCF'} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
const Camera = () => <g strokeLinejoin="round"><path d="M-10 -6 h5 l2 -3 h6 l2 3 h5 v13 h-20z" fill="#3A3F4A" stroke={INK} strokeWidth="1.4" /><circle cy="0.6" r="4.6" fill="#BFE6F7" stroke={INK} strokeWidth="1.4" /><circle cy="0.6" r="1.8" fill={INK} /><rect x="5" y="-4.4" width="3" height="2" fill="#F2C230" /></g>
const Net = () => <g strokeLinejoin="round"><path d="M0 12 V-18" stroke={INK} strokeWidth="3.4" strokeLinecap="round" /><path d="M0 12 V-18" stroke="#D9B080" strokeWidth="1.7" strokeLinecap="round" /><path d="M-9 -24 Q-6 -8 6 -9 Q12 -14 9 -24Z" fill="rgba(255,255,255,0.75)" stroke="#9AA4AE" strokeWidth="1" /><ellipse cy="-24" rx="9" ry="3.4" fill="none" stroke="#E0533F" strokeWidth="2.4" /></g>
const Melon = ({ cut = false }: { cut?: boolean }) => cut
  ? <g strokeLinejoin="round">{[-14, 14].map((x) => <g key={x} transform={`translate(${x} 0) rotate(${x})`}><path d="M-12 0 A12 12 0 0 1 12 0Z" fill="#2F8F4B" stroke={INK} strokeWidth="1.6" transform="scale(1 -1)" /><ellipse rx="12" ry="4" fill="#F0705A" stroke={INK} strokeWidth="1.5" />{[-6, 0, 6].map((s) => <circle key={s} cx={s} r="0.9" fill={INK} />)}</g>)}</g>
  : <g><circle cy="-12" r="13" fill="#3FA35A" stroke={INK} strokeWidth="1.8" /><path d="M-8 -21 Q-11 -12 -8 -3 M0 -24.6 Q-2.4 -12 0 0.4 M8 -21 Q11 -12 8 -3" stroke="#1F6B38" strokeWidth="2.2" fill="none" /></g>
const Flower = ({ c, k }: { c: string; k: number }) => <g transform={`scale(${k})`}><path d="M0 0 V-14 M0 -5 q6 -2 7 -6 M0 -7 q-6 -2 -7 -6" stroke="#3FA35A" strokeWidth="2" fill="none" strokeLinecap="round" />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} transform={`translate(0 -18) rotate(${r})`} cy="-4" rx="3" ry="4.4" fill={c} stroke={INK} strokeWidth="0.9" />)}<circle cy="-18" r="2.4" fill="#F2C230" stroke={INK} strokeWidth="0.8" /></g>
const Coin = () => <g><circle r="5" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><circle r="3" fill="none" stroke="#C98B1F" strokeWidth="0.9" /></g>
const Can = ({ tilt = 0 }: { tilt?: number }) => <g transform={`rotate(${tilt * 22})`} strokeLinejoin="round"><path d="M10 2 L25 -6" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d="M10 2 L25 -6" stroke="#5E8FC9" strokeWidth="2.6" strokeLinecap="round" /><ellipse cx="26" cy="-6.6" rx="2.4" ry="4.2" transform="rotate(-28 26 -6.6)" fill="#5E8FC9" stroke={INK} strokeWidth="1.2" /><path d="M-3 0 Q4 -13 12 0" fill="none" stroke={INK} strokeWidth="2" /><path d="M-4 0 H12 L13 14 H-5Z" fill="#7FB7E8" stroke={INK} strokeWidth="1.5" /></g>
const Drop = () => <path d="M0 -6 Q5 1 0 4 Q-5 1 0 -6Z" fill="#7FCBF0" stroke={INK} strokeWidth="1.1" />

// ── 놀이·공부·업무 한 가지 틀 ── 앞 1.9초는 하던 일, 그다음 결과
interface Cfg {
  bg: (t: number) => ReactNode
  doing: SidePose | ((t: number) => SidePose)
  x?: number
  prop?: ReactNode | ((t: number) => ReactNode) // 손에 든 것 (장면 px 크기로 그림)
  drop?: boolean // 결과가 나오면 손에서 놓음
  wear?: Partial<Outfit> // 일할 때 옷
  foeDoing?: (t: number) => SidePose
  foeProp?: ReactNode | ((t: number) => ReactNode)
  sing?: boolean // 마이크를 입에
  extra?: (t: number, g: Grade, me: Acted, c: Cast, foe: Acted | null) => ReactNode // 장면마다 다른 것
  back?: (t: number, g: Grade) => ReactNode // 사람 뒤
  words: [string, string, string] // 아쉬움·성공·대성공 때 하는 말
  home?: boolean
  foe?: boolean // 맞은편에 상대
}
const nod = (p: SidePose, a = 6, v = 7) => (t: number): SidePose => ({ ...p, head: (p.head ?? 0) + a * Math.sin(t * v), armN: [(p.armN?.[0] ?? 0) + a * Math.sin(t * v), p.armN?.[1] ?? 0] })
const swing = (t: number): SidePose => ({ ...STAND, lean: 6 * Math.sin(t * 6), armN: [100 + 46 * Math.sin(t * 6), 12], armF: [40, 30] })
const held = (c: Cast, p: Cfg['prop'], t: number) => { const n = typeof p === 'function' ? p(t) : p; return n ? <g transform={`scale(${0.9 / unitX(c)})`}>{n}</g> : undefined }
const make = (id: string, g: Grade, c: Cfg): SceneDef => ({
  id: `res-${id}-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => {
    const base = c.home || c.wear ? atHome(cast[0]) : cast[0], who: Cast = c.wear ? { ...base, outfit: { ...base.outfit, ...c.wear } } : base, X = c.x ?? 130
    const doing = (tt: number): SidePose => {
      const p = typeof c.doing === 'function' ? c.doing(tt) : c.doing
      if (!c.sing) return p
      const [mx, my] = mouthAt(who, p, X, GROUND); return aimArm(who, p, X, GROUND, false, [mx + 9, my + 9])
    }
    const me = act(t, { c: who, path: [[0, X]], dy: hop(t, g), poses: [[0, doing], [R - 0.05, doing], ...after(g)], expr: face(g), hold: t < R || !c.drop ? held(who, c.prop, t) : undefined })
    const other = atHome(pal(cast, 1)), fd = c.foeDoing ?? c.doing
    const foe = c.foe ? act(t, { c: other, path: [[0, 262]], flip: true, dy: g === 0 && t > R ? hop(t, 2) : 0, poses: [[0, fd], [R - 0.05, fd], [R + 0.25, g === 0 ? HOORAY : g === 1 ? CLAP : SLUMP]], expr: [[0, 'normal'], [R, g === 0 ? 'happy' : 'tired']], hold: t < R || !c.drop ? held(other, c.foeProp ?? c.prop, t) : undefined }) : null
    return <g>{c.bg(t)}{c.back?.(t, g)}{foe?.el}{me.el}{c.extra?.(t, g, me, who, foe)}{wow(t, g, me)}<Verdict t={t} g={g} />{tell(t, me, c.words[g])}</g>
  },
})

// 업무 32가지는 jobScenes.tsx (일마다 맞는 장소·도구·상대)
const framed = (id: string, g: Grade, f: (t: number, cast: Cast[]) => JobOut): SceneDef => ({
  id: `res-${id}-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => { const { el, me, words, max = 166 } = f(t, cast); return <g>{el}{wow(t, g, me)}<Verdict t={t} g={g} /><Bubble t={t} t0={R + 0.7} t1={DUR + 1} at={me.x} max={max} tail={me.x > 90 ? 'right' : 'left'} y={me.top - 13} text={words[g]} size={12} /></g> },
})
const paper = <Card>{lines(4)}</Card>
const Ball = () => <g><circle r="6.5" fill="#E0533F" stroke={INK} strokeWidth="1.5" /><path d="M-3.6 -2.4 Q-1.6 -4.8 1.6 -4.2" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.8" /></g> // 운동회 콩주머니 공
const BALLS = [0.5, 1.05, 1.6]
const MY_SNOW = [0.55, 1.35], FOE_SNOW = [0.95]
const PUT = 1.25 // 짐을 놓는 때
const PLAY: Record<string, Cfg> = {
  throw: {
    bg: () => <SchoolYard dusk={0} />, doing: throwing(BALLS, TOSS_BACK, TOSS_FWD), x: 90, prop: (t) => holding(t, BALLS) && <Ball />, words: ['앗, 빗나갔다…', '들어갔다!', '백발백중!'], home: true,
    back: () => <g strokeLinejoin="round"><path d="M250 158 V84" stroke={INK} strokeWidth="6" /><path d="M250 158 V84" stroke="#D9B080" strokeWidth="3" /><path d="M230 66 H270 L264 90 H236Z" fill="#F7E3B8" stroke={INK} strokeWidth="2" /><path d="M233 74 H267 M235 82 H265 M242 66 L244 90 M258 66 L256 90" stroke="#C98B55" strokeWidth="1.2" /><ellipse cx="250" cy="66" rx="20" ry="5" fill="#7A4A30" stroke={INK} strokeWidth="2" /></g>,
    extra: (t, g, _me, c) => {
      const from = handAt(c, TOSS_FWD, 90, GROUND)
      return <>{BALLS.map((T, i) => {
        const hit = i < [0, 2, 3][g], k = seg(t, T, T + 0.55), f = seg(t, T + 0.55, T + 1)
        if (k <= 0) return null
        if (hit) return k < 1 ? <g key={i}>{at(arc(k, from, [250, 62], 34), <Ball />)}</g> : <g key={i} clipPath="url(#thr)">{at([242 + i * 8, 62 + (i === 1 ? -3 : 0)], <Ball />)}</g>
        const rim: [number, number] = [230, 66], land: [number, number] = [196 - i * 22, GROUND + 4 + i * 4]
        return <g key={i}>{at(k < 1 ? arc(k, from, rim, 34) : [rim[0] + (land[0] - rim[0]) * f, rim[1] + (land[1] - rim[1]) * ease.bounce(f)], <Ball />)}</g>
      })}<clipPath id="thr"><path d="M228 40 H272 V66 Q250 74 228 66Z" /></clipPath></>
    },
  },
  paper: {
    bg: () => <Classroom />, doing: nod({ ...STAND, head: 10, armN: [52, 96], armF: [40, 80] }, 3, 5), x: 104, prop: paper, words: ['다음엔 더 잘할래', '통과했다!', '다 맞혔어!'],
    extra: (t, g) => { const k = ease.back(seg(t, R, R + 0.35)); return k > 0 && <g transform={`translate(214 98) scale(${k}) rotate(5)`}><rect x="-30" y="-38" width="60" height="76" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="2.2" /><text textAnchor="middle" y="-23" fontSize="9" fill={INK}>두뇌 시험지</text>{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M-20 ${-10 + i * 7} h28`} stroke="#B9C2CC" strokeWidth="1.6" /><path d={i <= [0, 2, 3][g] ? `M13 ${-10 + i * 7} l3 3 l6 -7` : `M14 ${-13 + i * 7} l6 6 m0 -6 l-6 6`} stroke={i <= [0, 2, 3][g] ? '#2F8F5B' : '#C2452D'} strokeWidth="1.8" fill="none" /></g>)}<text textAnchor="middle" y="33" fontSize="17" fill="#C2452D">{[40, 80, 100][g]}점</text><path d="M-17 36 H17" stroke="#C2452D" strokeWidth="1.8" /></g> },
  },
  photo: {
    bg: (t) => <><Seaside t={t} /><g transform={`translate(${206 + 3 * Math.sin(t)} 104)`} strokeLinejoin="round"><path d="M-3 0 V-24 L20 0Z" fill="#fff" stroke={INK} strokeWidth="1.6" /><path d="M-16 2 H22 L15 11 H-10Z" fill="#E0533F" stroke={INK} strokeWidth="1.6" /></g></>, doing: { ...STAND, head: -2, armN: [66, 96], armF: [60, 92] }, x: 96, prop: <Camera />, words: ['흔들렸다…', '잘 나왔네!', '인생 사진이다!'], home: true,
    extra: (t, g) => { const k = ease.back(seg(t, R, R + 0.4)); return <>{t > 1.6 && t < 1.8 && <rect width="320" height="180" fill="#fff" opacity="0.85" />}{k > 0 && <g transform={`translate(216 96) scale(${k}) rotate(-5)`} strokeLinejoin="round"><rect x="-38" y="-38" width="76" height="80" rx="2" fill="#fff" stroke={INK} strokeWidth="2.2" /><g opacity={g ? 1 : 0.5}><rect x="-32" y="-32" width="64" height="54" fill="#A9DDF6" stroke={INK} strokeWidth="1.2" /><circle cx="17" cy="-19" r="6.5" fill="#F2C230" /><path d="M-32 4 H32 V22 H-32Z" fill="#4A9BD8" /><path d="M-32 14 Q0 8 32 14 V22 H-32Z" fill="#F2DDA6" /><path d="M-12 14 V-2 L4 9Z" fill="#fff" stroke={INK} strokeWidth="1.1" /><path d="M-18 13 H8 L4 19 H-14Z" fill="#E0533F" stroke={INK} strokeWidth="1.1" /></g>{g === 0 && <path d="M-30 -20 H30 M-30 -8 H30 M-30 6 H30" stroke="#fff" strokeWidth="5" opacity="0.6" />}{[-13, 0, 13].map((x, i) => <Star key={x} x={x} y={32} r={5} on={i <= g} />)}</g>}</> },
  },
  pack: {
    bg: () => <TeenRoom />, doing: (t) => mixPose(nod({ ...STAND, lean: 14, head: 6, armN: [58, 40], armF: [40, 40] }, 5, 7)(t), { ...STAND, lean: 34, head: 2, armN: [62, 4], armF: [34, 20] }, ease.inOut(seg(t, 0.75, 1.15))), x: 126, prop: (t) => t < PUT && <g strokeLinejoin="round"><rect x="-8" y="-4" width="17" height="12" rx="3" fill="#F08FB0" stroke={INK} strokeWidth="1.4" /><path d="M-4 1 H5" stroke="#fff" strokeWidth="1.6" /></g>, words: ['뚜껑이 안 닫혀…', '짐 다 쌌다!', '딱 맞게 쌌어!'], home: true,
    extra: (t, g, me) => { const fall = ease.in(seg(t, PUT, PUT + 0.25)), open = t < R ? 1 : g ? 1 - ease.out(seg(t, R, R + 0.25)) : 0.35; return <g transform="translate(184 158)" strokeLinejoin="round"><g transform={`translate(34 -26) rotate(${78 * open})`}><rect x="-68" y="-9" width="68" height="10" rx="4" fill="#E88A5A" stroke={INK} strokeWidth="2" /></g>{t >= PUT && fall < 1 && <rect x={me.hand[0] - 192 + (170 - me.hand[0]) * fall} y={me.hand[1] - 162 + (138 - me.hand[1]) * fall} width="15" height="12" rx="3" fill="#F08FB0" stroke={INK} strokeWidth="1.4" />}{(t < R || !g) && [[-20, '#7FB7E8'], [-4, '#F2C230'], [12, '#7FCB8A'], [24, '#F08FB0']].map(([x, c], i) => <rect key={i} x={(x as number) - 7} y={-36 - (i % 2) * 5 + (t > PUT + 0.2 && t < PUT + 0.4 ? -3 : 0)} width="15" height="14" rx="3" fill={c as string} stroke={INK} strokeWidth="1.4" />)}<rect x="-34" y="-28" width="68" height="28" rx="5" fill="#E0733F" stroke={INK} strokeWidth="2.2" /><path d="M-20 -28 V0 M20 -28 V0" stroke="#B5522A" strokeWidth="4" /><circle cx="-24" cy="1" r="3" fill={INK} /><circle cx="24" cy="1" r="3" fill={INK} /></g> },
  },
  catch: {
    bg: () => <Meadow />, doing: (t) => mixPose(mixPose(swing(t * 0.7), { ...STAND, lean: -12, armN: [158, 14], armF: [50, 20], legN: [14, 6, 0], legF: [-12, 8, 0] }, ease.out(seg(t, 0.8, 1.1))), { ...STAND, lean: 14, armN: [84, 0], armF: [-20, 20], legN: [18, 12, 0], legF: [-16, 6, 0] }, ease.inOut(seg(t, 1.15, 1.4))), x: 118, prop: <g transform="scale(1.5)"><Net /></g>, words: ['다 놓쳤다…', '몇 개 잡았어!', '잔뜩 잡았다!'], home: true,
    extra: (t, g, me) => <>{Array.from({ length: 6 }, (_, i) => { const got = i < g * 3 && t > 1.38, pull = i < g * 3 ? ease.in(seg(t, 1.1, 1.38)) : 0, a = t * (1.6 + i * 0.2) + i * 2.1; const net = [me.hand[0] + (t < R ? 9 : 0) + [-5, 5, 0, -8, 8, 0][i] + Math.sin(t * 9 + i), me.hand[1] - 24 - [0, 2, 7, 9, 10, 14][i]], free = [172 + i * 24 + 16 * Math.sin(a), 66 + (i % 3) * 20 + 9 * Math.cos(a * 1.3)], p = [free[0] + (net[0] - free[0]) * (got ? 1 : pull), free[1] + (net[1] - free[1]) * (got ? 1 : pull)]; const c = ['#F2C230', '#F08FB0', '#7FB7E8'][i % 3], f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i)); return <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${got ? 0.75 : 1})`} stroke={INK} strokeWidth="1.1" strokeLinejoin="round">{[-1, 1].map((s) => <g key={s} transform={`scale(${s * f} 1)`}><path d="M0 0 Q3 -9 9 -8 Q11 -2 0 1Z" fill={c} /><path d="M0 1 Q8 1 7 6 Q3 8 0 2Z" fill={c} /></g>)}<path d="M0 -5 V6" strokeWidth="1.8" strokeLinecap="round" /></g> })}</>,
  },
  leaves: {
    bg: () => <Park fall />, x: 126, words: ['다 떨어졌네…', '몇 장 잡았어!', '낙엽 부자다!'], home: true,
    doing: (t) => ({ ...STAND, lean: 5 * Math.sin(t * 5), head: -10, armN: [118 + 16 * Math.sin(t * 8), 10], armF: [96 - 16 * Math.sin(t * 8), 14] }),
    extra: (t, g, me) => <>{Array.from({ length: 12 }, (_, i) => { const got = t > R && i < g * 3, c = ['#E8622C', '#F2A33A', '#C2452D'][i % 3], y = ((i * 41 + t * 46) % 210) - 20, p: [number, number] = got ? [me.hand[0] - 5 + (i % 3) * 5, me.hand[1] - 6 - (i >> 1) * 3] : [24 + ((i * 67) % 280) + 12 * Math.sin(t * 2.4 + i), Math.min(y, GROUND + 6)]; return <g key={i}>{at(p, <g strokeLinejoin="round"><path d="M0 9 V-2" stroke={INK} strokeWidth="1.6" /><path d="M0 4 Q-10 2 -8 -5 L-4 -3 L0 -11 L4 -3 L8 -5 Q10 2 0 4Z" fill={c} stroke={INK} strokeWidth="1.3" /></g>, 0.95, got ? (i - 2) * 22 : 50 * Math.sin(t * 2 + i))}</g> })}</>,
  },
  snow: {
    bg: () => <SchoolYard dusk={0} snow />, doing: throwing(MY_SNOW, PITCH_BACK, PITCH_FWD), foeDoing: throwing(FOE_SNOW, PITCH_BACK, PITCH_FWD), x: 80, foe: true, drop: true, words: ['으, 차가워…', '한 방 맞혔다!', '눈싸움 챔피언!'],
    prop: (t) => holding(t, MY_SNOW) && <Snowball />, foeProp: (t) => holding(t, FOE_SNOW) && <Snowball />,
    extra: (t, g, me, c, foe) => {
      const a = handAt(c, PITCH_FWD, me.x, GROUND), b: [number, number] = [foe!.x - (a[0] - me.x), a[1]], hitFoe: [number, number] = [foe!.x - 12, foe!.top + 40], hitMe: [number, number] = [me.x + 12, me.top + (g === 0 ? 24 : 40)]
      const cap = (x: number, y: number) => <path d={`M${x - 14} ${y + 8} Q${x - 13} ${y - 6} ${x} ${y - 6} Q${x + 13} ${y - 6} ${x + 14} ${y + 8} Q${x + 8} ${y + 4} ${x + 3} ${y + 9} Q${x - 3} ${y + 4} ${x - 14} ${y + 8}Z`} fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      return <><Shots t={t} times={MY_SNOW} from={a} to={g === 0 ? [foe!.x - 50, GROUND + 4] : hitFoe} item={<Snowball />} splat="#fff" /><Shots t={t} times={g === 0 ? [0.95, 1.5] : FOE_SNOW} from={b} to={g === 2 ? [me.x + 56, GROUND + 4] : hitMe} item={<Snowball />} splat="#fff" />
        {t > R && g === 0 && cap(me.x + 6, me.top + 10)}{t > R && g === 2 && cap(foe!.x - 6, foe!.top + 10)}
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 53 + 14 * Math.sin(t + i)) % 320} cy={(i * 37 + t * 26) % 180} r={1.6 + (i % 3) * 0.5} fill="#fff" opacity="0.9" />)}</>
    },
  },
  water: {
    bg: () => <Park />, doing: { ...STAND, lean: 4, armN: [84, 0], armF: [70, 14], legN: [12, 6, 0], legF: [-10, 4, 0] }, x: 80, prop: <WaterGun />, foeProp: <WaterGun />, foe: true, words: ['흠뻑 젖었다…', '시원하다!', '물총 챔피언!'], home: true,
    extra: (t, g, me, _c, foe) => {
      const mine: [number, number] = [me.hand[0] + 17, me.hand[1] - 5], his: [number, number] = [foe!.hand[0] - 17, foe!.hand[1] - 5], mine2 = g > 0
      return <>{t > 0.2 && t < (mine2 ? R : 0.95) && <Stream t={t} on={seg(t, 0.2, 0.45)} from={mine} to={mine2 ? [foe!.x - 8, foe!.top + 34] : [me.x + 104, GROUND]} h={mine2 ? 18 : 8} />}
        {!mine2 && t > 0.7 && t < R + 0.15 && <Stream t={t} on={seg(t, 0.7, 0.9)} from={his} to={[me.x + 8, me.top + 26]} />}
        {t > R && [0, 1, 2, 3].map((i) => { const w = g === 0 ? me : foe!, k = (t * 1.2 + i / 4) % 1; return <path key={i} transform={`translate(${w.x - 15 + i * 10} ${w.top + 34 + k * 46}) scale(0.8)`} opacity={1 - k} d="M0 -6 Q5 1 0 4 Q-5 1 0 -6Z" fill="#7FCBF0" stroke={INK} strokeWidth="1.1" /> })}</>
    },
  },
  flower: {
    bg: () => <Yard />, doing: nod({ ...STAND, lean: 10, head: 10, armN: [62, 18], armF: [20, 40] }, 4, 4), x: 104, prop: (t) => <Can tilt={t < R ? 1 : 0} />, words: ['하나만 폈네…', '예쁘게 피었다!', '꽃밭이 됐어!'], home: true,
    extra: (t, g, me) => <>{t < R && [0, 1, 2, 3, 4, 5].map((i) => { const k = (t * 1.6 + i / 6) % 1; return <g key={`d${i}`} opacity={1 - k * 0.4}>{at([me.hand[0] + 24 + (i % 3) * 5 + k * 10, me.hand[1] + 4 + k * k * (GROUND - me.hand[1] - 6)], <Drop />, 0.6)}</g> })}{[0, 1, 2, 3, 4].map((i) => { const on = i < [1, 3, 5][g]; return <g key={i} transform={`translate(${146 + i * 27} ${GROUND + 4 - (i % 2) * 5})`}><path d="M-9 0 Q0 -7 9 0Z" fill="#8A5A34" stroke={INK} strokeWidth="1.2" /><g transform="translate(0 -3)"><Flower c={['#F08FB0', '#F2A33C', '#B08FE8', '#E0533F', '#7FB7E8'][i]} k={on ? 0.35 + ease.back(seg(t, R + i * 0.12, R + 0.4 + i * 0.12)) * 1.1 : 0.35} /></g></g> })}</>,
  },
  melon: {
    bg: (t) => <Seaside t={t} />, x: 122, words: ['헛스윙이다…', '쪼갰다!', '한 방에 쩍!'], home: true,
    // 두 손으로 막대를 머리 앞 위로 들었다가 내리침
    doing: (t) => { const k = ease.in(seg(t, 1.15, 1.35)), up = 4 * Math.sin(t * 5) * (1 - k); return { ...STAND, lean: -8 + 26 * k, head: -4 + 8 * k, armN: [122 - 62 * k + up, 4], armF: [116 - 58 * k + up, 8], legN: [14, 8, 0], legF: [-12, 8, 0] } },
    prop: (t) => { const k = ease.in(seg(t, 1.15, 1.35)); return <g transform={`rotate(${t < R ? 14 + 88 * k : 20})`}><path d="M0 9 V-44" stroke={INK} strokeWidth="6.4" strokeLinecap="round" /><path d="M0 9 V-44" stroke="#D9B080" strokeWidth="3.8" strokeLinecap="round" /></g> },
    extra: (t, g) => <><g transform={`translate(${g ? 190 : 212} ${GROUND})`}><Melon cut={g > 0 && t > 1.35} /></g>{g ? [0, 1, 2, 3, 4, 5].map((i) => { const k = seg(t, 1.35, 1.95); return k > 0 && k < 1 && <g key={i} opacity={1 - k}>{at(arc(k, [190, GROUND - 14], [190 + (i - 2.5) * 22, GROUND - 4], 30 + (i % 3) * 12), <path d="M0 -5 Q4 1 0 3 Q-4 1 0 -5Z" fill="#F0705A" stroke={INK} strokeWidth="1" />)}</g> }) : <Dust t={t} t0={1.35} x={176} y={GROUND} />}</>,
  },
}
const GAME_KIND: Record<string, string> = {
  race: 'race', tug: 'tug', throw: 'throw', memory: 'paper', pairs: 'paper', quickmath: 'paper', firstImpression: 'love', confess: 'love', rhythm: 'stage', dance: 'stage',
  oddEven: 'casino', highLow: 'casino', slot: 'casino', shell: 'casino', snap: 'photo', photo: 'photo', pack: 'pack', leaves: 'leaves', butterfly: 'catch', snowball: 'snow', watergun: 'water', flower: 'flower', melon: 'melon',
}

// ── 따로 그리는 것 ──
const PRONE: SidePose = { lean: 72, head: -58, armN: [124, 6], armF: [110, 10], legN: [-80, 4, 150], legF: [-72, 14, 150] } // 앞으로 엎어짐
const KNEEL: SidePose = { lean: 20, head: 10, armN: [40, 10], armF: [24, 20], legN: [70, 78, 0], legF: [-20, 80, 130] }
const race = (g: Grade): SceneDef => ({
  id: `res-race-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => {
    const FIN = 226, cam = Math.min(t, R) * 70
    const fall = g === 0 && t > 1.3
    const me = act(t, { c: atHome(cast[0]), path: g === 0 ? [[0, 40], [1.3, 138]] : [[0, 40], [R, FIN - (g === 1 ? 14 : 0)], [R + 0.3, FIN + 14]], gait: run, dy: hop(t, g), poses: g === 0 ? [[0, run], [1.3, run], [1.55, PRONE], [2.5, PRONE], [2.8, KNEEL], [3.1, KNEEL], [3.4, SLUMP]] : [[0, run], [R + 0.3, STAND], [R + 0.5, g === 2 ? HOORAY : CLAP]], expr: [[0, 'normal'], [g === 0 ? 1.3 : R, g ? 'happy' : 'tired']] })
    const fr = act(t, { c: atHome(pal(cast, 1)), path: g === 2 ? [[0, 20], [2.6, 176]] : [[0, 56], [1.6, FIN + 10], [2.1, 286]], gait: run, poses: [[2.6, g === 2 ? CLAP : HOORAY]], expr: [[0, 'normal'], [2.1, 'happy']] })
    return <g><SportsTrack cam={cam * 0.3} /><FinishArch x={FIN + 4} tape={g === 2 ? t < R - 0.05 : t < 1.5} />{fr.el}{me.el}{t < R && !fall && <SpeedLines x={me.x - 24} y={GROUND - 60} />}<Dust t={t} t0={g === 0 ? 1.55 : R} x={me.x} y={GROUND} />{wow(t, g, me)}<Verdict t={t} g={g} x={84} text={['넘어졌다…', '입상!', '1등!'][g]} />{tell(t, me, ['아야, 다시 뛸래', '메달권이다!', '내가 1등이야!'][g], false, g ? undefined : 3.3)}</g>
  },
})
const tug = (g: Grade): SceneDef => ({
  id: `res-tug-${g}`, dur: DUR + 0.4, still: 3.5,
  draw: (t, cast) => {
    const { el, me } = tugWar(t, cast, g, R)
    return <g>{el}{t > 2.5 && wow(t, g, me)}<Verdict t={t - 0.5} g={g} text={['졌다…', '이겼다!', '완승!'][g]} />{tell(t, me, ['손이 미끄러졌어', '영차, 이겼다!', '우리 팀 최고!'][g], true, 3)}</g>
  },
})
const love = (g: Grade): SceneDef => ({
  id: `res-love-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => {
    const him = partnerOf(cast[0])
    const me = act(t, { c: cast[0], path: [[0, 96], [0.9, 134]], dy: hop(t, g), poses: [[0.9, STAND], [1.2, GIVE], [R + 0.3, GIVE], [R + 0.6, g === 2 ? HOORAY : g === 1 ? WAVE : SLUMP]], expr: face(g), hold: t < R + 0.2 || g === 0 ? <g transform={`translate(2 2) rotate(${g === 0 ? 125 * seg(t, R + 0.3, R + 0.6) : 0}) scale(${0.85 / unitX(cast[0])})`}><Flower c="#E0533F" k={0.9} /></g> : undefined })
    const yo = act(t, { c: him, path: g === 0 ? [[0, 190], [R + 0.3, 190], [R + 2.4, 360]] : [[0, 190]], flip: g === 0 ? [[0, true], [R + 0.3, false]] : true, poses: [[0, STAND], [R - 0.2, STAND], [R, g === 2 ? CLAP : g === 1 ? HOLD : STAND]], expr: [[0, 'normal'], [1.2, 'surprised'], [R, g ? 'happy' : 'normal']], hold: g && t > R + 0.2 ? <g transform={`translate(2 2) scale(${0.85 / unitX(him)})`}><Flower c="#E0533F" k={0.9} /></g> : undefined })
    return <g><Park sunset={0.55} />{yo.el}{me.el}{g > 0 && <Hearts t={t} t0={R + 0.2} x={163} y={me.top + 4} n={g * 3} dur={2.2} />}{g === 0 && <Gloom t={t} t0={R + 0.4} x={me.x} y={me.top - 4} />}{g === 2 && <Confetti t={t} t0={R + 0.1} n={18} dur={2.4} />}<Verdict t={t} g={g} text={['긴장했어요', '설렌다!', '통했다!'][g]} />{tell(t, me, ['말이 꼬였어…', '또 만나요!', '진짜 좋아!'][g])}</g>
  },
})
const casino = (g: Grade): SceneDef => ({
  id: `res-casino-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => {
    const sp = t < R - 0.2 ? Math.floor(t * 14) : 0, S = ['7', '★', '♥', '●']
    const reels = t < R - 0.2 ? [S[sp % 4], S[(sp + 1) % 4], S[(sp + 2) % 4]] : g === 2 ? ['7', '7', '7'] : g === 1 ? ['★', '★', '♥'] : ['●', '7', '♥']
    const lever = ease.inOut(seg(t, 0.35, 0.65)) * (1 - seg(t, 0.8, 1.05)), X = 132, grab = (tt: number): SidePose => { const l = ease.inOut(seg(tt, 0.35, 0.65)); return aimArm(cast[0], { ...STAND, lean: 6 * l, armF: [10, 20] }, X, GROUND, false, [159, GROUND - 68 + 24 * l]) }
    const wait: SidePose = { ...STAND, head: 4, armN: [40, 96], armF: [34, 100] }
    const me = act(t, { c: cast[0], path: [[0, X]], dy: hop(t, g), poses: [[0, STAND], [0.25, grab], [0.75, grab], [1.05, wait], [R - 0.1, wait], [R + 0.2, g === 2 ? HOORAY : g === 1 ? CLAP : HOLD_HEAD]], expr: face(g) })
    return <g><Casino t={t} sign={t < R} /><SlotMachine x={196} y={GROUND} reels={reels} lever={lever} left win={g === 2 && t > R} />{me.el}
      {g > 0 && Array.from({ length: g === 2 ? 16 : 5 }, (_, i) => { const k = seg(t, R + 0.1 + i * 0.1, R + 0.9 + i * 0.1); return k > 0 && <g key={i}>{at(arc(k, [196, 118], [150 + ((i * 47) % 130), GROUND + 4 + (i % 3) * 5], 40 + (i % 4) * 14), <Coin />)}</g> })}
      {g === 0 && [0, 1, 2].map((i) => { const k = seg(t, R + 0.2 + i * 0.25, R + 2 + i * 0.25); return k > 0 && k < 1 && <g key={i} opacity={1 - k}>{at([me.x - 14 - i * 12 - k * 34, me.top + 34 - k * 62], <Bill />, 0.9, k * 60 - 20)}</g> })}
      {wow(t, g, me)}<Verdict t={t} g={g} text={['잃었다…', '조금 땄다!', '대박!!'][g]} />{tell(t, me, ['내 돈…', '운이 좋네', '터졌다!'][g])}</g>
  },
})
/** 홀짝·카드 높낮이·야바위: 딜러가 있는 탁자에서 */
const table = (kind: string, g: Grade): SceneDef => ({
  id: `res-${kind}-${g}`, dur: DUR, still: 3.2,
  draw: (t, cast) => {
    const X = 92, TY = GROUND - 42, open = ease.back(seg(t, R - 0.35, R)), slide = ease.inOut(seg(t, 0.2, 0.6)), push = (tt: number): SidePose => aimArm(cast[0], { ...STAND, lean: 6, armF: [10, 30] }, X, GROUND, false, [116 + 10 * ease.inOut(seg(tt, 0.2, 0.6)), TY - 5])
    const me = act(t, { c: cast[0], path: [[0, X]], dy: hop(t, g), poses: [[0, push], [R - 0.1, push], [R + 0.25, g === 2 ? HOORAY : g === 1 ? CLAP : HOLD_HEAD]], expr: face(g) })
    const dealer: Cast = { outfit: { ...SUIT[0].outfit, outer: 'vest', outerColor: '#7A2A3A', acc: 'none' }, age: 40 }
    const mix = (i: number) => { const q = Math.min(t, 1.3) * 6.04; return 206 + 26 * Math.cos(q + (i * Math.PI * 2) / 3) }, chips = [...Array(3)].map((_, i) => <g key={i}>{at([124 + 14 * slide, TY - 2 - i * 4], <g><ellipse rx="8" ry="3" fill={['#E0533F', '#1B4DDB', '#F2C230'][i]} stroke={INK} strokeWidth="1.3" /></g>)}</g>)
    const play = kind === 'shell' ? <>{[0, 1, 2].sort((a, b) => Math.sin(t * 5 + a * 2.1) - Math.sin(t * 5 + b * 2.1)).map((i) => <g key={i}>{i === (g ? 0 : 1) && open > 0 && <circle cx={mix(i)} cy={TY - 5} r="4.4" fill="#E0533F" stroke={INK} strokeWidth="1.3" />}{at([mix(i), TY - (i === 0 || (g === 0 && i === 1) ? 17 * open : 0)], <path d="M-10 0 L-7 -19 H7 L10 0Z" fill="#C98B55" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />)}</g>)}{t > 1.35 && <path d={`M${mix(0)} ${TY + 9} l-7 11 h14z`} fill="#F2C230" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />}</>
      : kind === 'highLow' ? <>{[0, 1].map((i) => { const back = i === 1 && open < 0.5; return <g key={i}>{at([188 + i * 34, TY - 18], <g transform={`scale(${i ? Math.max(0.08, Math.abs(1 - 2 * Math.min(1, open))) : 1} 1)`} strokeLinejoin="round"><rect x="-12" y="-17" width="24" height="34" rx="3" fill={back ? '#C2452D' : '#FFFDF5'} stroke={INK} strokeWidth="1.8" />{back ? <path d="M-7 -11 L7 11 M7 -11 L-7 11" stroke="#F2C230" strokeWidth="2" /> : <text y="6" textAnchor="middle" fontSize="17" fill="#C2452D">{i ? (g ? 'K' : '2') : '7'}</text>}</g>)}</g> })}</>
      : <>{[0, 1, 2].slice(0, g ? 2 : 3).map((i) => open > 0 && <circle key={i} cx={194 + i * 13} cy={TY - 4} r="5.4" fill="#F2C230" stroke={INK} strokeWidth="1.5" />)}{open < 1 && at([206, TY - 14 * open], <path d="M-22 0 Q-22 -20 0 -20 Q22 -20 22 0Z" fill="#8A2A4A" stroke={INK} strokeWidth="1.8" />)}</>
    return <g><Casino t={t} sign={t < R} /><FrontActor c={dealer} x={206} y={GROUND - 4} noShadow expr={t > R && g === 0 ? 'happy' : 'normal'} />
      <g strokeLinejoin="round"><rect x="112" y={TY} width="190" height="42" fill="#7A4A2A" stroke={INK} strokeWidth="2" /><path d={`M106 ${TY - 3} H308 V${TY + 5} H106Z`} fill="#2F8F5B" stroke={INK} strokeWidth="2" /></g>{play}{kind !== 'shell' && <g transform={`translate(134 ${TY - 26})`}><rect x="-15" y="-9" width="30" height="18" rx="3" fill="#fff" stroke={INK} strokeWidth="1.5" /><text y="5" textAnchor="middle" fontSize="12" fill="#C2452D">{kind === 'oddEven' ? '짝' : '높다'}</text></g>}{(g > 0 || t < R + 0.2) && chips}{me.el}
      {g > 0 && Array.from({ length: g * 5 }, (_, i) => { const k = seg(t, R + 0.1 + i * 0.09, R + 0.8 + i * 0.09); return k > 0 && <g key={i}>{at(arc(k, [206, TY - 20], [122 + (i % 4) * 11, TY - 4 - (i >> 2) * 5], 40), <Coin />)}</g> })}
      {wow(t, g, me)}<Verdict t={t} g={g} text={['잃었다…', '조금 땄다!', '대박!!'][g]} />{tell(t, me, ['내 돈…', '운이 좋네', '딱 맞혔어!'][g], false)}</g>
  },
})
const duel: SceneDef = {
  id: 'res-duel', dur: DUR, still: 3.2,
  draw: (t, cast, text) => {
    const coop = /함께하기/.test(text), kind = /주사위/.test(text) ? 'dice' : /가위|바위/.test(text) ? 'rps' : 'timing', TY = GROUND - 40, back = pal(cast, 1), hit = Math.max(0, 1 - Math.abs(t - 1.4) * 9)
    const pose = (c: Cast, x: number, flip: boolean) => (tt: number): SidePose => kind === 'rps' ? { ...STAND, lean: 6, armN: [70 + (tt < 1.3 ? 26 * Math.sin(tt * 12) : 14), 10], armF: [-10, 20] } : aimArm(c, { ...STAND, lean: 6, armF: [-10, 20] }, x, GROUND, flip, [x + (flip ? -26 : 26), TY - 8 - 16 * (1 - Math.max(0, 1 - Math.abs(tt - 1.4) * 5))])
    const mk = (c: Cast, x: number, flip: boolean) => act(t, { c, path: [[0, x]], flip, poses: [[0, pose(c, x, flip)], [R - 0.1, pose(c, x, flip)], [R + 0.25, coop ? HOORAY : CLAP]], expr: [[0, coop ? 'normal' : 'angry'], [R, 'happy']] })
    const a = mk(cast[0], 100, false), b = mk(back, 220, true)
    const sign = (x: number, k: number) => t > 1.35 && <g transform={`translate(${x} 76)`}><circle r="14" fill="#fff" stroke={INK} strokeWidth="2" />{k ? <circle r="7" fill="#F6D3B3" stroke={INK} strokeWidth="1.8" /> : <g><path d="M-2 2 L-6 -8 M2 2 L6 -8" stroke={INK} strokeWidth="6" strokeLinecap="round" /><path d="M-2 2 L-6 -8 M2 2 L6 -8" stroke="#F6D3B3" strokeWidth="3.4" strokeLinecap="round" /><circle cy="5" r="6" fill="#F6D3B3" stroke={INK} strokeWidth="1.6" /></g>}</g>
    const die = (x: number, n: number, d: number) => { const k = seg(t, 0.5 + d, 1.4 + d); return at(arc(k, [x < 160 ? 128 : 192, TY - 14], [x, TY - 9], 34), <g><rect x="-8" y="-8" width="16" height="16" rx="3" fill="#fff" stroke={INK} strokeWidth="1.8" />{(n === 5 ? [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]] : [[-4, -4], [0, 0], [4, 4]]).map(([u, v], i) => <circle key={i} cx={u} cy={v} r="1.6" fill="#C2452D" />)}</g>, 1, (1 - k) * 720) }
    return <g><Park />{a.el}{b.el}{kind !== 'rps' && <g strokeLinejoin="round"><path d={`M126 ${TY} L122 ${GROUND} M194 ${TY} L198 ${GROUND}`} stroke={INK} strokeWidth="5" /><rect x="114" y={TY - 4} width="92" height="7" rx="2" fill="#C98B55" stroke={INK} strokeWidth="2" /></g>}
      {kind === 'dice' && <>{die(146, 5, 0)}{die(174, 3, 0.1)}</>}{kind === 'rps' && <>{sign(136, 1)}{sign(184, 0)}</>}
      {kind === 'timing' && <>{[128, 192].map((x) => <g key={x} transform={`translate(${x} ${TY - 4})`}><rect x="-11" y="-4" width="22" height="4" fill="#4A4E58" stroke={INK} strokeWidth="1.4" /><path d={`M-8 -4 V${-9 + 4 * hit} Q0 ${-14 + 5 * hit} 8 ${-9 + 4 * hit} V-4Z`} fill="#E0533F" stroke={INK} strokeWidth="1.5" /></g>)}<g transform="translate(160 78)"><circle r="19" fill="#fff" stroke={INK} strokeWidth="2.4" /><path d="M-4 -23 H4 M0 -23 V-19" stroke={INK} strokeWidth="3.4" /><path d="M0 0 L0 -13" transform={`rotate(${Math.min(t, 1.4) * 240})`} stroke="#E0533F" strokeWidth="2.6" strokeLinecap="round" /><circle r="2.4" fill={INK} /></g></>}
      {wow(t, 1, a)}<Verdict t={t} g={coop && /대성공/.test(text) ? 2 : 1} x={92} text={coop ? (/대성공/.test(text) ? '대성공!' : /성공/.test(text) ? '성공!' : '즐거웠다!') : /무승부/.test(text) ? '무승부!' : '승부 끝!'} />{tell(t, b, coop ? '손발이 척척!' : '재밌었다!', false)}</g>
  },
}
/** 시상대: cast 순서 = 1등·2등·3등 */
const podium: SceneDef = {
  id: 'res-podium', dur: 5.6, still: 4,
  draw: (t, cast) => (
    <g>
      <Auditorium title="시상식" t={t} />
      {[[2, 222, 16, '#D08A4E'], [1, 98, 22, '#B9C2CC'], [0, 160, 32, '#F2C230']].map(([i, x, h, c]) => {
        const who: Cast | undefined = cast[i as number], t0 = 1.4 - (i as number) * 0.55, k = ease.back(seg(t, t0, t0 + 0.4)), y = GROUND - (h as number)
        const jump = i === 0 && t > 2 ? Math.abs(Math.sin(t * 6)) * 6 : 0
        return (
          <g key={i as number}>
            <path d={`M${(x as number) - 29} ${y} l5 -6 h58 l-5 6z`} fill="#fff" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><rect x={(x as number) - 29} y={y} width="58" height={h as number} fill={c as string} stroke={INK} strokeWidth="2.2" /><text x={x as number} y={y + 15} textAnchor="middle" fontSize="14" fill="#fff" stroke={INK} strokeWidth="2.4" paintOrder="stroke">{(i as number) + 1}</text>
            {who && k > 0 && <g transform={`translate(0 ${(1 - k) * -50 - jump})`} opacity={Math.min(1, k * 2)}><FrontActor c={who} x={x as number} y={y - 2} size={40} expr={t > 1.6 ? 'happy' : 'normal'} noShadow /><g transform={`translate(${x} ${y - 2 - headH(who, 42) * 0.42})`}><path d="M-6 -9 L0 0 L6 -9" stroke="#C2452D" strokeWidth="2.6" fill="none" /><circle cy="3" r="5.4" fill={c as string} stroke={INK} strokeWidth="1.3" /></g></g>}
          </g>
        )
      })}
      <Confetti t={t} t0={1.7} n={34} dur={3.6} />
    </g>
  ),
}
const goal: SceneDef = {
  id: 'res-goal', dur: 6.2, still: 4.4,
  draw: (t, cast, text) => {
    const n = Number(/(\d+)(번째로 골인|등으로 골인)/.exec(text)?.[1] ?? 0), IN = 2.6
    const me = act(t, { c: cast[0], path: [[0, 24], [IN, 206]], dy: t > IN + 0.3 ? Math.abs(Math.sin((t - IN) * 5)) * 4 : 0, poses: [[IN, STAND], [IN + 0.3, HOORAY]], expr: [[0, 'normal'], [IN - 0.5, 'happy']] })
    const f = [1, 2].map((i) => act(t, { c: pal(cast, i), path: [[0, 248 + i * 24]], flip: true, poses: [[0, CLAP]], expr: [[0, 'happy']] }))
    const k = ease.back(seg(t, IN + 0.1, IN + 0.45))
    return <g><Park sunset={0.35} />{f[1].el}{f[0].el}<FinishArch x={200} tape={t < IN - 0.2} />{me.el}{t > IN && aged(cast[0].outfit, cast[0].age).cane && at([me.x - 34, keys(t, [[IN, GROUND - 26], [IN + 0.35, GROUND + 6]], ease.bounce)], <g fill="none" strokeLinecap="round"><path d="M36 0 H0 Q-7 0 -7 -5 Q-7 -9 -2 -9" stroke={INK} strokeWidth="5" /><path d="M36 0 H0 Q-7 0 -7 -5 Q-7 -9 -2 -9" stroke="#9A6A3E" strokeWidth="2.8" /></g>, 1, -60 * (1 - seg(t, IN, IN + 0.35)))}<Confetti t={t} t0={IN} n={36} dur={3.2} />{k > 0 && <g transform={`translate(96 72) scale(${k}) rotate(-4)`}><path d="M-30 14 L-36 44 L-22 36 L-14 46 L-12 14Z M30 14 L36 44 L22 36 L14 46 L12 14Z" fill="#C2452D" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><circle r="30" fill="#F2C230" stroke={INK} strokeWidth="2.4" /><circle r="23" fill="#FFF3C9" stroke="#C98B1F" strokeWidth="1.6" /><text textAnchor="middle" y="8" fontSize="22" fill="#C2452D">{n ? `${n}등` : '골인'}</text></g>}{say(t, me, IN + 0.8, 6.1, '참 잘 살았다!')}</g>
  },
}
const fund = (up: boolean): SceneDef => ({
  id: up ? 'res-fundUp' : 'res-fundDown', dur: 5, still: 3.6,
  draw: (t, cast) => {
    const pts = up ? [[0, 54], [18, 48], [34, 52], [54, 40], [72, 43], [96, 28], [118, 18]] : [[0, 6], [18, 12], [34, 8], [54, 24], [72, 20], [96, 40], [118, 50]]
    const k = seg(t, 0.4, 2) * (pts.length - 1), n = Math.floor(k), c = up ? '#FF6A5A' : '#6FA8FF'
    const shown = pts.slice(0, n + 1); if (n < pts.length - 1) shown.push([pts[n][0] + (pts[n + 1][0] - pts[n][0]) * (k - n), pts[n][1] + (pts[n + 1][1] - pts[n][1]) * (k - n)])
    const tip = shown[shown.length - 1], phone = <g strokeLinejoin="round"><rect x="-4" y="-8" width="8" height="15" rx="1.6" fill="#2E3A5C" stroke={INK} strokeWidth="1.2" /><rect x="-2.8" y="-6" width="5.6" height="10" fill={up ? '#FFD9D2' : '#D5E4FF'} /></g>
    const me = act(t, { c: cast[0], path: [[0, 240]], flip: true, dy: up && t > 2.2 ? Math.abs(Math.sin(t * 6)) * 5 : 0, poses: [[0, HOLD], [2, HOLD], [2.25, up ? HOORAY : HOLD_HEAD]], expr: [[0, 'normal'], [1.3, up ? 'happy' : 'surprised'], [2.6, up ? 'happy' : 'tired']], hold: t < 2.1 ? phone : undefined })
    return <g><StockRoom drop={up ? 0 : 1} t={t} /><g transform="translate(26 20)"><rect x="-4" y="-8" width="200" height="100" rx="4" fill="#141A28" stroke={INK} strokeWidth="2.4" /><text x="4" y="7" fontSize="11" fill="#F4F1E8">내 노후 펀드</text>{[24, 40, 56, 72].map((y) => <path key={y} d={`M4 ${y} H188`} stroke="#2E3A52" strokeWidth="1" />)}<g transform="translate(18 18)"><path d={`M${shown.map((p) => p.join(' ')).join(' L')}`} stroke={c} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path transform={`translate(${tip[0]} ${tip[1]}) rotate(${up ? 50 : 130})`} d="M0 -10 L7 5 L0 1.6 L-7 5Z" fill={c} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /></g></g>{me.el}{up ? <>{[0, 1, 2, 3, 4, 5].map((i) => { const q = seg(t, 2.1 + i * 0.16, 3.6 + i * 0.16); return q > 0 && q < 1 && <g key={i}>{at([206 + ((i * 37) % 84), 20 + q * 130], i % 2 ? <Coin /> : <Bill />, 1, q * 200)}</g> })}</> : <Gloom t={t} t0={2.3} x={me.x} y={me.top - 4} />}{say(t, me, 2.9, 4.9, up ? '펀드가 올랐다!' : '펀드가 떨어졌네…')}</g>
  },
})
const restStop: SceneDef = {
  id: 'res-rest', dur: 4.6, still: 3,
  draw: (t, cast) => {
    const lazy = (tt: number): SidePose => ({ ...STAND, ...SITTING, lean: -8, head: -8 + 3 * Math.sin(tt * 2), armN: [30, 40], armF: [22, 40] })
    const me = act(t, { c: cast[0], path: [[0, 160]], seat: 22, poses: [[0, lazy]], expr: [[0, 'normal'], [1, 'happy']] })
    return <g><Park /><ParkBench x={156} y={GROUND} />{me.el}<Notes t={t} t0={0.8} x={196} y={92} />{say(t, me, 0.6, 4.5, '아, 좀 쉬자!')}</g>
  },
}

// ── 그 밖의 모든 사건 ── 나이에 맞는 곳에서, 글에 나온 물건을 들고 기뻐하거나 속상해함
const PLACES: Record<string, ((t: number) => ReactNode)[]> = {
  child: [() => <KidRoom />, () => <Playground />, () => <KidClass />], student: [() => <Classroom />, () => <SchoolYard />, () => <TeenRoom />],
  young: [() => <Street />, () => <Home />, () => <Park />], middle: [() => <Home />, () => <Street />, () => <Park />], old: [() => <Park />, () => <Yard />, () => <Home />],
}
const Umbrella = () => <g strokeLinejoin="round"><path d="M0 8 V-52" stroke={INK} strokeWidth="2.6" /><g transform="translate(0 -28)"><path d="M-24 -24 Q-20 -46 0 -46 Q20 -46 24 -24 Q18 -29 12 -24 Q6 -29 0 -24 Q-6 -29 -12 -24 Q-18 -29 -24 -24Z" fill="#E0533F" stroke={INK} strokeWidth="1.8" /></g></g>
const Book = () => <g strokeLinejoin="round"><path d="M-13 -7 L0 -4 L13 -7 V7 L0 10 L-13 7Z" fill="#5E8FC9" stroke={INK} strokeWidth="1.5" /><path d="M-11 -8 Q-5 -9 0 -5 Q5 -9 11 -8 V5 Q5 4 0 8 Q-5 4 -11 5Z" fill="#FFFDF5" stroke={INK} strokeWidth="1.1" /><path d="M0 -5 V8" stroke={INK} strokeWidth="0.9" /></g>
const Gift = () => <g strokeLinejoin="round"><rect x="-9" y="-8" width="18" height="16" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="1.5" /><path d="M0 -8 V8 M-9 -1 H9" stroke="#F2C230" strokeWidth="3" /><path d="M0 -8 Q-9 -16 -8 -9 Z M0 -8 Q9 -16 8 -9Z" fill="#F2C230" stroke={INK} strokeWidth="1.1" /></g>
const THINGS: [RegExp, ReactNode][] = [
  [/비가|비를|태풍|장마|우산/, <Umbrella />], [/인형/, <BunnyDoll s={0.7} />], [/책|공부|시험|학원|숙제|숫자|지력/, <Book />], [/초콜릿|간식|과자|빵|떡|밥|맛/, <ChocoBar />], [/공을|축구|농구|운동|체력/, <SoccerBall r={6} />],
  [/장난감|자동차|게임기|자전거/, <ToyCar />], [/노래|박수|무대/, <Mic />], [/사진|여행|체험/, <Camera />], [/선물|생일|축하|카드|쿠폰/, <Gift />], [/만|돈|용돈|병원비|수리/, <Bill />],
]
const SHOW: SidePose = { ...STAND, head: -8, armN: [80, 24], armF: [138, 4] } // 가슴 앞에 들어 보이고 다른 손은 번쩍
const mood = (stage: string, bad: boolean): SceneDef => ({
  id: `res-mood-${stage}-${bad ? 'bad' : 'good'}`, dur: 4.6, still: 3,
  draw: (t, cast, text) => {
    const L = PLACES[stage] ?? PLACES.young, h = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7)
    const thing = THINGS.find(([re]) => re.test(text))?.[1], big = stage !== 'child'
    const me = act(t, { c: cast[0], path: [[0, -20], [1.4, 160]], carry: thing ? [50, 60] : undefined, dy: !bad && t > R + 0.2 ? Math.abs(Math.sin((t - R) * 6)) * 5 : 0, poses: [[1.4, HOLD], [R, HOLD], [R + 0.3, bad ? HOLD_HEAD : thing ? SHOW : HOORAY], [3.2, bad ? SLUMP : thing ? SHOW : HOORAY]], expr: [[0, 'normal'], [R, bad ? 'surprised' : 'happy'], [2.6, bad ? 'tired' : 'happy']], hold: (bad && t > R + 0.2) || !thing ? undefined : <g transform={`scale(${0.9 / unitX(cast[0])})`}>{thing}</g> })
    const drop = bad && thing && t > R + 0.2 ? keys(t, [[R + 0.2, GROUND - 46], [R + 0.7, GROUND - 4]], ease.bounce) : null, isUmb = /비가|비를|태풍|장마|우산/.test(text)
    return <g>{L[h % L.length](t)}{me.el}{drop !== null && at([188 + (isUmb ? 6 : 0), drop], thing, 0.9, (isUmb ? 82 : 24) * seg(t, R + 0.2, R + 0.6))}{bad ? <Gloom t={t} t0={R + 0.4} x={me.x} y={me.top - 4} /> : [0, 1, 2, 3].map((i) => <Sparkle key={i} t={t} t0={R + 0.2 + i * 0.35} x={me.x + (i % 2 ? 32 : -32)} y={me.top + 4 + i * 9} dur={1} />)}{say(t, me, R + 0.5, 4.5, bad ? (big ? '이런, 속상하네…' : '히잉…') : big ? '오늘 운이 좋은데?' : '우아, 신난다!')}</g>
  },
})

// 같은 장면은 한 번만 만들어 둠 (장면이 새로 만들어지면 처음부터 다시 돌아서)
const made = new Map<string, SceneDef>()
const once = (id: string, f: () => SceneDef) => { let v = made.get(id); if (!v) { v = f(); made.set(id, v) } return v }

const ID_OF = Object.fromEntries(Object.entries(MINI_NAMES).map(([id, name]) => [name, id]))
export function miniScene(game: string, g: Grade, stage: string): SceneDef {
  const job = JOB_SCENES[game]
  if (job) return once(`${game}:${g}`, () => framed(game, g, (t, cast) => job(t, g, cast)))
  let kind = GAME_KIND[game] ?? 'duel'
  if (kind === 'love' && stage !== 'young' && stage !== 'middle') kind = 'stage' // 학교 축제는 연애가 아니라 매력 뽐내기
  if (kind === 'casino' && game !== 'slot') return once(`${game}:${g}`, () => table(game, g))
  if (kind === 'stage') return once(`stage:${g}`, () => framed('stage', g, (t, cast) => concert(t, g, cast[0], ['너무 떨렸어…', '박수 받았다!', '앙코르!'])))
  if (kind === 'pack') return once(`pack:${stage}:${g}`, () => make('pack', g, { ...PLAY.pack, bg: () => (stage === 'child' ? <KidRoom /> : stage === 'student' ? <TeenRoom /> : <Home />) }))
  const own: Record<string, (g: Grade) => SceneDef> = { race, tug, love, casino, duel: () => duel }
  return once(`${kind}:${g}`, () => (own[kind] ? own[kind](g) : make(kind, g, PLAY[kind])))
}

/** 결과 창에 맞는 장면. 미니게임·대회·펀드·골인이면 그 장면, 아니면 null (last = 아무것도 못 찾았을 때 쓰는 기본 장면) */
export function resultScene(raw: string, title: string, stage: string): SceneDef | null {
  const m = /^mini:(\w+):([012])/.exec(raw)
  if (m) return miniScene(m[1], Number(m[2]) as Grade, stage)
  const ai = /^\[([^\]]+)\] (대성공|성공|실패)/.exec(raw)
  if (ai && ID_OF[ai[1]]) return miniScene(ID_OF[ai[1]], ({ 실패: 0, 성공: 1, 대성공: 2 } as const)[ai[2] as '실패'], stage)
  if (/등으로 골인/.test(title)) return goal
  if (/^podium/.test(raw)) return podium
  if (/대결 결과|함께하기 결과/.test(title)) return duel
  if (/^휴식 칸 도착/.test(raw)) return restStop
  if (/펀드 [+-]\d/.test(raw)) return once(/펀드 \+/.test(raw) ? 'fundUp' : 'fundDown', () => fund(/펀드 \+/.test(raw)))
  return null
}
export const moodScene = (stage: string, bad: boolean) => once(`mood:${stage}:${bad}`, () => mood(stage, bad))
