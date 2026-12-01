// 장면: 체육복을 놓고 와서 벌점 (안 좋은 일, 학생, 11.5초, 11-30 · 7차 다시: 운동장에 나와서야 알아채면 이상함 → 교실에서 먼저 알아챔)
// ① 교실, 체육 시간 전: 친구들은 벌써 체육복 "체육이다! 빨리 나가자~" → 나는 책상 서랍을 뒤적 → 텅 빔 "어…?"
//    → 생각 풍선: 집 빨래 건조대에 널린 체육복 → 머리 감쌈 "집에 두고 왔다…"
// ② 운동장: 체육복 줄에 나만 교복 → 호루라기 "삑!" "체육복 안 입은 사람?" → 쭈뼛 손 듦 → 선생님이 수첩에 "벌점 1점!"
//    → 친구들은 뛰러 가고 혼자 고개 푹 "다음엔 꼭 챙겨야지…"
import { Actor, GROUND, H, headH, W, type Cast, type SceneDef } from './Stage'
import { Classroom, SchoolDesk, SchoolYard } from './Backdrops4'
import { Notebook, Whistle } from './Props5'
import { Bang, Bubble, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, HAND_MOUTH, HOLD_HEAD, run, SLUMP, STAND } from './poses'
import { GYM_TEACHER, pal } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const DIG = 1.2, EMPTY = 2.2, THINK = 2.8, OOPS = 4.0, CUT = 5.0
const ASK = CUT + 1.0, HAND = CUT + 2.0, COME = CUT + 2.6, WRITE = CUT + 3.6, JOG = CUT + 4.6
const ME_X = 256, T0_X = 60

/** 친구에게 학교 체육복 */
const gym = (c: Cast): Cast => ({ ...c, outfit: { ...c.outfit, wear: 'gym' } })

/** 생각 풍선: 집 베란다 빨래 건조대에 널린 체육복 (물방울이 똑똑) */
function LaundryThought({ x, y, k, t }: { x: number; y: number; k: number; t: number }) {
  if (k <= 0.01) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse rx="40" ry="26" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="-36" cy="22" r="3" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" /><circle cx="-46" cy="28" r="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" />
      <path d="M-28 -12 H28 M-24 -12 L-14 18 M-14 -12 L-24 18 M24 -12 L14 18 M14 -12 L24 18" stroke="#9AA4AE" strokeWidth="1.6" />
      <path d="M-16 -12 L-20 -6 L-18 -4 L-16 -6 V8 H-2 V-6 L0 -4 L2 -6 L-2 -12Z" fill="#2E8A5A" stroke={INK} strokeWidth="1" />
      <path d="M-9 -12 V8" stroke="#fff" strokeWidth="0.8" />
      <path d="M6 -12 H16 L17 12 H12 L11 -2 L10 12 H5Z" fill="#2E8A5A" stroke={INK} strokeWidth="1" />
      <path d="M8 -10 V10 M14 -10 V10" stroke="#fff" strokeWidth="0.7" />
      {[[-12, 12], [10, 16]].map(([dx, dy], i) => <path key={i} transform={`translate(${dx} ${dy + ((t * 20 + i * 5) % 6)})`} d="M0 -2 Q1.4 0 0 1.4 Q-1.4 0 0 -2Z" fill="#6FC3EE" />)}
    </g>
  )
}

export const gymClothes: SceneDef = {
  id: 'gymClothes',
  dur: 11.5,
  still: THINK + 0.6,
  draw: (t, cast) => {
    const me = cast[0]
    const f1 = gym(pal(cast, 1)), f2 = gym(pal(cast, 2))
    if (t < CUT) {
      // ── ① 교실 ──
      const white = seg(t, CUT - 0.35, CUT)
      const DESK = 150, MX = 178
      const dig = (tt: number): SidePose => ({ ...STAND, lean: 34, head: 20, armN: [60 + 8 * Math.sin(tt * 12), 30], armF: [54, 34 + 8 * Math.sin(tt * 12 + 1)] })
      const think: SidePose = { ...STAND, head: -14, armN: [70, 120], armF: [-4, 10] }
      const mePose = poseAt(t, [[0, STAND], [DIG - 0.2, STAND], [DIG, dig], [EMPTY, dig], [EMPTY + 0.3, { ...STAND, head: 10 }], [THINK, think], [OOPS - 0.2, think], [OOPS, HOLD_HEAD]])
      const meExpr = pick<Expr>(t, [[0, 'normal'], [EMPTY, 'surprised'], [THINK, 'normal'], [OOPS, 'sad']])
      const fX = (x0: number, d: number) => keys(t, [[1.6 + d, x0], [3.6 + d, x0 + 240]], ease.in)
      const fWalk = (d: number) => t > 1.6 + d && t < 3.6 + d
      const top = GROUND - headH(me)
      return (
        <g>
          <Classroom board={<g fontSize="8" fill="#FFFFFF"><text x="70" y="18" textAnchor="middle">5교시 체육 (운동장)</text><text x="70" y="36" textAnchor="middle" fontSize="6.4">체육복 꼭 입고 나오기!</text></g>} boardX={60} />
          {/* 친구들: 체육복 차림으로 문 쪽(오른쪽)으로 뛰어 나감 */}
          <Actor c={f1} x={fX(64, 0)} pose={fWalk(0) ? run(t) : STAND} expr="happy" />
          <Actor c={f2} x={fX(96, 0.3)} pose={fWalk(0.3) ? run(t + 0.3) : STAND} expr="happy" />
          <SchoolDesk x={DESK} y={GROUND} />
          {/* 책상 서랍 속 (뒤지면 교과서만) */}
          {t > DIG && t < EMPTY + 0.3 && <g transform={`translate(${DESK - 8} ${GROUND - 31})`}>{[0, 1, 2].map((i) => <rect key={i} x={i * 5 - 4} y="-1" width="4" height="6" fill={['#E0533F', '#5E8FC9', '#F2C230'][i]} stroke={INK} strokeWidth="0.5" />)}</g>}
          <Actor c={me} x={MX} flip pose={mePose} expr={meExpr} noCane />
          <Exclaim t={t} t0={EMPTY} x={MX - 8} y={top - 6} text="?" />
          {t > OOPS && <Sweat t={t} t0={OOPS} x={MX - 20} y={top + 14} />}
          <LaundryThought x={MX + 70} y={52} t={t} k={ease.back(seg(t, THINK, THINK + 0.35)) * (1 - seg(t, CUT - 0.5, CUT - 0.2))} />
          <Bubble t={t} t0={0.2} t1={1.8} at={96} y={GROUND - headH(f2) - 12} text="체육이다! 빨리 나가자~" size={11} />
          <Bubble t={t} t0={EMPTY + 0.1} t1={THINK} at={MX} tail="right" y={top - 12} text="어…?" />
          <Bubble t={t} t0={OOPS} t1={CUT} at={MX} tail="right" y={top - 12} text="집에 두고 왔다…" size={12} />
          <rect width={W} height={H} fill="#fff" opacity={white} />
        </g>
      )
    }
    // ── ② 운동장 ──
    const white = 1 - seg(t, CUT, CUT + 0.35)
    const tg = gaitOf(GYM_TEACHER)
    const tX = t < WRITE + 0.9 ? keys(t, [[COME, T0_X], [WRITE - 0.2, ME_X - 30]], ease.linear) : keys(t, [[WRITE + 0.9, ME_X - 30], [11.2, T0_X + 20]], ease.linear)
    const tWalk = (t > COME && t < WRITE - 0.2) || (t > WRITE + 0.9 && t < 11.2)
    const write: SidePose = { ...STAND, head: 10, armN: [60, 60], armF: [56, 80] }
    const tPose = tWalk ? tg.pose(t) : poseAt(t, [[CUT, HAND_MOUTH], [CUT + 0.8, HAND_MOUTH], [CUT + 1.0, STAND], [WRITE - 0.2, STAND], [WRITE, write]])
    const whistle = t < CUT + 0.9
    const fX = (x0: number, k: number) => keys(t, [[JOG + k, x0], [JOG + k + 2.2, x0 - 280]], ease.in)
    const fPose = (k: number) => (t > JOG + k ? run(t + k) : STAND)
    const shy: SidePose = { ...STAND, head: 10, armN: [140, 30], armF: [-4, 10] } // 쭈뼛 손 들기
    const mePose = poseAt(t, [[CUT, STAND], [HAND - 0.2, STAND], [HAND, shy], [WRITE, shy], [WRITE + 0.3, STAND], [JOG + 0.6, STAND], [JOG + 1.0, SLUMP]])
    const meExpr = pick<Expr>(t, [[CUT, 'sad'], [WRITE, 'sad']])
    const top = GROUND - headH(me), ttop = GROUND - headH(GYM_TEACHER)
    return (
      <g>
        <SchoolYard dusk={0} />
        <path d={`M0 ${GROUND + 8} H320`} stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
        <Actor c={f1} x={fX(136, 0)} flip pose={fPose(0)} expr="normal" />
        <Actor c={f2} x={fX(182, 0.2)} flip pose={fPose(0.2)} expr="normal" />
        <Actor c={me} x={ME_X} flip pose={mePose} expr={meExpr} noCane />
        <Actor c={GYM_TEACHER} x={tX} flip={t > WRITE + 0.9 && t < 11.2} pose={tPose} expr={t > ASK ? 'angry' : 'normal'} holding={whistle ? <Whistle /> : t > COME ? <g transform="scale(1.3)"><Notebook mark={seg(t, WRITE, WRITE + 0.8)} /></g> : undefined} />
        <Bang t={t} t0={CUT + 0.3} x={T0_X + 30} y={ttop - 4} text="삑!" size={16} color="#5E8FC9" dur={0.8} />
        {t > HAND && t < WRITE + 1 && <Sweat t={t} t0={HAND} x={ME_X - 20} y={top + 14} />}
        <Gloom t={t} t0={JOG + 1.2} x={ME_X} y={top - 26} />
        <Bubble t={t} t0={ASK} t1={COME + 0.2} at={T0_X} y={ttop - 12} text="체육복 안 입은 사람?" size={12} />
        <Bubble t={t} t0={HAND + 0.1} t1={WRITE - 0.2} at={ME_X} tail="right" y={top - 12} text="저요…" />
        <Bubble t={t} t0={WRITE} t1={JOG + 0.8} at={tX} y={ttop - 12} text="벌점 1점!" />
        <Bubble t={t} t0={JOG + 1.4} t1={11.4} at={ME_X} tail="right" y={top - 60} text="다음엔 꼭 챙겨야지…" size={12} />
        <rect width={W} height={H} fill="#fff" opacity={white} />
      </g>
    )
  },
}
