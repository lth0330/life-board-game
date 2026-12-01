// 장면: 집에서 푹 쉬기 (좋은 일 10초, 어른, 11-28 · 11-30 다시: 새 자취방 배경, TV는 소파 쪽을 보게 옆에서, 담요 없이 TV 보다가 잠듦)
// 소파에 털썩 "오늘은 푹 쉬어야지~" → 리모컨으로 TV 켜고 과자 냠냠 → 하품 → 꾸벅꾸벅 → 고개가 뒤로, 눈 감고 쿨쿨 (TV는 켜진 채, 창밖이 저녁으로)
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { SideTV, Studio } from './Backdrops6'
import { SideSofa, SideTable } from './Props2'
import { SnackPlate } from './Props4'
import { Bubble} from './Fx'
import { Zzz } from './Fx3'
import { ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const SOFA = 80, SIT = 1.4, TVON = 1.9, YAWN = 5.2, NOD = 6.4, SLEEP = 7.6

export const rest: SceneDef = {
  id: 'rest',
  dur: 10,
  still: 3.6,
  draw: (t, cast) => {
    const me = cast[0]
    const g = gaitOf(me)
    const lift = sitLift(me, 30)
    const seated = t > SIT
    const x = seated ? SOFA + 6 : keys(t, [[0, 210], [SIT, SOFA + 6]], ease.linear)
    const y = seated ? GROUND - lift * ease.out(seg(t, SIT, SIT + 0.25)) : GROUND
    // 리모컨 누르기 → 과자 집어 먹기 반복 → 기지개 → 꾸벅 → 잠
    const remote: SidePose = { ...SIT_LEGS, lean: 4, armN: [84, 20], armF: [30, 50] }
    const snack = (tt: number): SidePose => { const k = Math.max(0, Math.sin(tt * 4)); return { ...SIT_LEGS, lean: 6 - 4 * k, head: -2, armN: [60 - 20 * k, 40 + 80 * k], armF: [26, 54] } }
    const yawn = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -10, head: -14, armN: [170 + 6 * Math.sin(tt * 3), 6], armF: [165, 6] })
    const nod = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -6, head: 8 + 14 * Math.max(0, Math.sin(tt * 3.4)), armN: [20, 40], armF: [16, 40] })
    const sleep: SidePose = { ...SIT_LEGS, lean: -16, head: -12, armN: [16, 70], armF: [12, 70] }
    const pose = seated ? poseAt(t, [[SIT, { ...SIT_LEGS, armN: [20, 30], armF: [16, 30] }], [TVON - 0.2, remote], [TVON + 0.4, remote], [TVON + 0.8, snack], [YAWN - 0.2, snack], [YAWN, yawn], [NOD - 0.3, yawn], [NOD, nod], [SLEEP - 0.2, nod], [SLEEP, sleep]]) : g.pose(t)
    const expr = pick<Expr>(t, [[0, 'happy'], [TVON + 1, 'happy'], [YAWN, 'surprised'], [NOD, 'normal'], [NOD + 0.6, 'sleep'], [NOD + 1.0, 'normal'], [SLEEP - 0.4, 'sleep']])
    const dusk = seg(t, 5, 9)
    const top = y - (seated ? headH(me) - 22 : headH(me))
    return (
      <g>
        <Studio night={dusk} />
        <SideSofa x={SOFA} y={GROUND} />
        <Actor c={me} x={x} y={y} pose={pose} expr={expr} flip={!seated} caneLean={seated} noCane={seated} />
        <SideTable x={SOFA + 62} y={GROUND} />
        <g transform={`translate(${SOFA + 62} ${GROUND - 31})`}><SnackPlate kind="chips" /></g>
        <SideTV x={252} y={GROUND} t={t} on={t > TVON} />
        <Zzz t={t} t0={SLEEP + 0.3} x={x + 16} y={top + 6} />
        <Bubble t={t} t0={SIT + 0.1} t1={TVON + 1.4} at={x + 2} y={top - 12} text="오늘은 푹 쉬어야지~" size={12} />
        <Bubble t={t} t0={YAWN} t1={NOD} at={x + 2} y={top - 12} text="하암~" />
      </g>
    )
  },
}
