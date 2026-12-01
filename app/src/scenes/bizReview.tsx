// 장면: 사업 평가 좋음 (좋은 일, 어른, 10초, 11-30). 회의실, 이젤 위 그래프 앞에서 발표 "이번 분기 실적입니다!"
// → 막대가 하나씩 자라고 마지막 빨간 막대가 쑥 (반짝) "작년보다 두 배!" → 투자자 둘이 놀람 → 박수
// → 한 사람이 '보너스' 봉투를 들고 와서 건넴 "훌륭합니다!" → 허리 숙여 받고 만세 "더 키워 보겠습니다!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { MeetingRoom } from './Backdrops6'
import { ChartBoard } from './Props5'
import { Envelope } from './Props4'
import { Bubble, Sparkle } from './Fx'
import { Exclaim } from './Fx2'
import { Confetti } from './Fx3'
import { ease, keys, pick, poseAt, seg } from './kit'
import { BOW, CHEER, CLAP, gaitOf, STAND } from './poses'
import { SUIT } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const GROW = 1.0, PEAK = 3.0, CLAP_T = 4.0, WALK = 5.6, GIVE = 6.8, YAY = 7.8
const ME_X = 66, BOARD_X = 140, A_X = 232, B_X = 282

export const bizReview: SceneDef = {
  id: 'bizReview',
  dur: 10,
  still: PEAK + 0.4,
  draw: (t, cast) => {
    const me = cast[0]
    const [a, b] = SUIT
    const k = ease.out(seg(t, GROW, PEAK + 0.3))
    const point: SidePose = { ...STAND, head: -4, armN: [96, 6], armF: [-4, 10] }
    const present = (tt: number): SidePose => ({ ...STAND, armN: [70 + 10 * Math.sin(tt * 4), 40], armF: [30, 40] })
    const take: SidePose = { ...BOW(0.5), armN: [80, 10], armF: [74, 14] }
    const mePose = poseAt(t, [[0, present], [GROW, present], [GROW + 0.3, point], [PEAK + 0.6, point], [PEAK + 0.9, STAND], [GIVE, STAND], [GIVE + 0.3, take], [YAY - 0.2, take], [YAY, CHEER]])
    const meExpr = pick<Expr>(t, [[0, 'happy'], [GIVE, 'surprised'], [GIVE + 0.4, 'happy'], [YAY, 'happy']])
    // 투자자 A: 놀람 → 박수 → 봉투 들고 걸어와 건넴 / B: 놀람 → 박수
    const ag = gaitOf(a)
    const aX = keys(t, [[WALK, A_X], [GIVE, ME_X + 50]], ease.linear)
    const aWalk = t > WALK && t < GIVE
    const wow: SidePose = { ...STAND, lean: -6, armN: [40, 120], armF: [-4, 10] }
    const offer: SidePose = { ...STAND, lean: 10, armN: [84, 6], armF: [-4, 10] }
    const aPose = aWalk ? ag.pose(t) : poseAt(t, [[0, STAND], [PEAK, STAND], [PEAK + 0.2, wow], [CLAP_T, wow], [CLAP_T + 0.2, CLAP], [WALK, CLAP], [GIVE, offer], [GIVE + 0.6, offer], [GIVE + 0.9, STAND], [YAY + 0.2, CLAP]])
    const bPose = poseAt(t, [[0, STAND], [PEAK + 0.1, STAND], [PEAK + 0.3, wow], [CLAP_T, wow], [CLAP_T + 0.2, CLAP]])
    const envMine = t > GIVE + 0.5
    const top = GROUND - headH(me)
    return (
      <g>
        <MeetingRoom />
        <ChartBoard x={BOARD_X} y={GROUND} k={k} title="이번 분기 수익" />
        <Actor c={b} x={B_X} flip pose={bPose} expr={t > PEAK ? 'happy' : 'normal'} />
        <Actor c={me} x={ME_X} pose={mePose} expr={meExpr} noCane holding={envMine ? <g transform="scale(1.4)"><Envelope text="보너스" /></g> : undefined} />
        <Actor c={a} x={aX} flip pose={aPose} expr={t > PEAK ? 'happy' : 'normal'} holding={t > WALK - 0.3 && !envMine ? <g transform="scale(1.4)"><Envelope text="보너스" /></g> : undefined} />
        {[0, 0.15, 0.3].map((d, i) => <Sparkle key={i} t={t} t0={PEAK + d} x={BOARD_X + 16 + i * 6} y={GROUND - 104 + i * 6} />)}
        <Exclaim t={t} t0={PEAK + 0.2} x={A_X - 6} y={GROUND - headH(a) - 6} />
        <Exclaim t={t} t0={PEAK + 0.3} x={B_X - 6} y={GROUND - headH(b) - 6} />
        <Confetti t={t} t0={YAY} n={22} dur={2.2} />
        <Bubble t={t} t0={0.3} t1={GROW + 1.2} at={ME_X} y={top - 12} text="이번 분기 수익입니다!" size={12} />
        <Bubble t={t} t0={PEAK - 0.4} t1={CLAP_T + 0.4} at={ME_X} y={top - 12} text="작년보다 두 배!" />
        <Bubble t={t} t0={CLAP_T + 0.6} t1={GIVE + 0.6} at={aX} tail="right" y={GROUND - headH(a) - 12} text="훌륭합니다! 보너스예요" size={12} />
        <Bubble t={t} t0={YAY + 0.2} t1={9.9} at={ME_X} y={top - 12} text="더 키워 보겠습니다!" size={12} />
      </g>
    )
  },
}
