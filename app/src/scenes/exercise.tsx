// 장면: 운동을 시작했다 (좋은 일, 아이·학생·어른, 9.5초, 11-30). 공원 트랙, 몸풀기 (팔 돌리기·옆구리) "오늘부터 운동 시작!"
// → 트랙을 달림 (화면이 흐름, 땀) → 멈춰 무릎 짚고 헉헉 → 허리 펴고 팔에 알통 자랑 (반짝) "몸이 가벼워졌다!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { SportsTrack } from './Backdrops8'
import { Gym, Treadmill } from './Backdrops10'
import { INK } from './kit'
import { Bubble, Sparkle, Sweat } from './Fx'
import { pick, poseAt } from './kit'
import { mouthAt, RUN_V, run, STAND } from './poses'
import { atHome } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const RUN = 2.2, STOP = 6.4, FLEX = 7.8
const ME_X = 150

const Drip = ({ x, y, rot = 0, op = 1 }: { x: number; y: number; rot?: number; op?: number }) => <path transform={`translate(${x} ${y}) rotate(${rot}) scale(0.5)`} opacity={op} d="M0 -7 Q6 1 0 5 Q-6 1 0 -7Z" fill="#8FD3F4" stroke={INK} strokeWidth="1.8" />

export const exercise: SceneDef = {
  id: 'exercise',
  dur: 9.5,
  still: 4,
  draw: (t, cast, text) => {
    const me = atHome(cast[0]) // 운동할 땐 교복 말고 자기 옷
    if (/헬스장/.test(text)) {
      // 헬스장 1년 등록 (11-30 2차 콘티): 회원증을 들어 보이고 → 러닝머신 달리기 (벨트가 흐름, 땀) → 내려와 아령 들기 → 「1년 끊었으니 꾸준히!」
      const RUN_T = 1.6, OFF = 5.0, LIFT = 5.6
      const card: SidePose = { ...STAND, head: -6, armN: [130, 20], armF: [-4, 10] }
      const curl = (tt: number): SidePose => ({ ...STAND, armN: [20, 20 + 110 * Math.max(0, Math.sin(tt * 4))], armF: [14, 20 + 110 * Math.max(0, Math.sin(tt * 4 + 1))] })
      const onMill = t > RUN_T && t < OFF
      const pose = onMill ? run(t) : poseAt(t, [[0, card], [RUN_T - 0.2, card], [OFF, STAND], [LIFT, curl]])
      const ex = pick<Expr>(t, [[0, 'happy'], [RUN_T + 1.4, 'normal'], [LIFT + 1, 'happy']])
      const x = onMill ? 150 : t < RUN_T ? 150 : 110
      const y = onMill ? GROUND - 10 : GROUND
      const tp = y - headH(me)
      return (
        <g>
          <Gym />
          <Treadmill x={150} y={GROUND} belt={onMill ? t * 120 : 0} />
          <Actor c={me} x={x} y={y} pose={pose} expr={ex} noCane holding={t < RUN_T ? <g transform="translate(0 -2)"><rect x="-8" y="-6" width="16" height="10" rx="1.5" fill="#2E8A5A" stroke={INK} strokeWidth="0.8" /><text y="0.8" textAnchor="middle" fontSize="3.4" fill="#fff">1년권</text></g> : t > LIFT ? <g><rect x="-1" y="-1.5" width="10" height="3" fill="#9AA4AE" /><rect x="-3" y="-4" width="3" height="8" rx="1" fill="#2A2A2A" /><rect x="8" y="-4" width="3" height="8" rx="1" fill="#2A2A2A" /></g> : undefined} />
          {onMill && t > RUN_T + 1.2 && <Sweat t={t} t0={RUN_T + 1.2} x={x - 18} y={tp + 14} dur={2.4} />}
          <Bubble t={t} t0={0.3} t1={RUN_T} at={150} y={tp - 12} text="헬스장 1년 등록!" size={12} />
          <Bubble t={t} t0={LIFT + 0.6} t1={9.4} at={110} y={GROUND - headH(me) - 12} text="1년 끊었으니 꾸준히!" size={12} />
        </g>
      )
    }
    const cam = Math.max(0, Math.min(t, STOP) - RUN) * RUN_V * 0.45
    const warm = (tt: number): SidePose => ({ ...STAND, lean: 6 * Math.sin(tt * 3), armN: [90 + 70 * Math.sin(tt * 5), 6], armF: [90 + 70 * Math.sin(tt * 5 + Math.PI), 6] })
    const pant = (tt: number): SidePose => ({ ...STAND, lean: 32, head: -12, legN: [22, 28, 0], legF: [-4, 8, 0], armN: [42, 4], armF: [30, 6], bob: 1.4 * Math.sin(tt * 14) })
    const flex: SidePose = { ...STAND, head: -8, armN: [152, 14], armF: [146, 14] } // 12-28: 알통 자세가 손으로 얼굴을 가려 우는 것처럼 보임 → 두 팔 번쩍
    const pose = t > RUN && t < STOP ? run(t) : poseAt(t, [[0, warm], [RUN - 0.1, warm], [STOP, pant], [FLEX - 0.3, pant], [FLEX, flex]])
    const expr = pick<Expr>(t, [[0, 'happy'], [RUN, 'normal'], [STOP, 'tired'], [FLEX, 'happy']])
    const top = GROUND - headH(me)
    return (
      <g>
        <SportsTrack cam={cam} />
        <Actor c={me} x={ME_X} pose={pose} expr={expr} noCane />
        {/* 12-28 사용자: 땀 위치가 이상함 → 달릴 땐 뒤통수에서 작은 땀이 뒤로 튀고, 멈추면 턱에서 뚝뚝 떨어짐 */}
        {t > RUN + 1 && t < STOP && [0, 1, 2].map((i) => { const k = (t * 1.5 + i / 3) % 1; return <Drip key={i} x={ME_X - 13 - k * 24} y={top + 9 + i * 6 + k * k * 12} rot={70 - k * 40} op={1 - k} /> })}
        {t > STOP + 0.3 && t < FLEX - 0.3 && [0, 1].map((i) => { const k = (t * 1.3 + i / 2) % 1, [mx, my] = mouthAt(me, pant(t), ME_X, GROUND); return <Drip key={i} x={mx - 5 + i * 5} y={my + 5 + k * k * (GROUND - my - 8)} op={1 - k * k} /> })}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={FLEX + 0.2 + d} x={ME_X + 22 + i * 6} y={top + 24 - i * 8} />)}
        <Bubble t={t} t0={0.3} t1={RUN} at={ME_X} y={top - 12} text="오늘부터 운동 시작!" size={12} />
        <Bubble t={t} t0={STOP + 0.2} t1={FLEX - 0.2} at={ME_X} y={top - 12} text="헉헉…" />
        <Bubble t={t} t0={FLEX + 0.2} t1={9.4} at={ME_X} y={top - 12} text="몸이 가벼워졌다!" size={12} />
      </g>
    )
  },
}
