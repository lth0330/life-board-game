// 장면: 지각해서 벌을 섰다 (안 좋은 일, 학생, 11초, 11-30). 벽시계 9시 넘은 복도를 헐레벌떡 뛰어옴 "늦었다!!"
// → 교실 문 앞에서 숨 헉헉 → 문이 드르륵 열리고 선생님 "또 지각이야?" → "죄송합니다…" 꾸벅
// → 선생님이 벽 쪽을 가리킴 "복도에서 손 들고 서 있어!" → 두 팔 들고 벌 섬 → 팔이 점점 내려가며 덜덜 "팔 아파…"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Hallway } from './Backdrops5'
import { Bubble, Sweat } from './Fx'
import { Anger, Exclaim, Gloom, Shiver } from './Fx2'
import { ease, keys, pick, poseAt, seg } from './kit'
import { BOW, gaitOf, run, STAND } from './poses'
import { TEACHER, withBag } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const ARRIVE = 2.0, OPEN = 2.8, SORRY = 4.6, POINT = 5.8, PUNISH = 7.2
const DOOR_X = 168 // 열린 문 자리 (미닫이 왼쪽 칸)
const WALL_X = 78 // 벌 서는 곳

export const late: SceneDef = {
  id: 'late',
  dur: 11,
  still: OPEN + 1,
  draw: (t, cast) => {
    const me = withBag(cast[0]) // 학교 오는 길이라 책가방
    const door = ease.out(seg(t, OPEN, OPEN + 0.4)) * (1 - ease.inOut(seg(t, PUNISH + 0.8, PUNISH + 1.2)))
    // 나: 왼쪽에서 뛰어와 문 앞(132) → 사과 → 벽 쪽으로 몇 걸음 (뒤로, 왼쪽) → 손 들고 섬
    const g = gaitOf(me)
    const meX = t < ARRIVE ? keys(t, [[0, -30], [ARRIVE, 112]], ease.linear) : t < POINT + 0.6 ? 112 : keys(t, [[POINT + 0.6, 112], [PUNISH, WALL_X]], ease.linear)
    const walkBack = t > POINT + 0.6 && t < PUNISH
    const pant = (tt: number): SidePose => ({ ...STAND, lean: 30, head: -10, legN: [22, 28, 0], legF: [-4, 8, 0], armN: [40, 4], armF: [30, 6], bob: 1.5 * Math.sin(tt * 14) })
    const armsUp = (tt: number): SidePose => {
      const tired = seg(tt, PUNISH + 1.4, 10.4) // 시간이 갈수록 팔이 내려감
      const s = 2.5 * tired * Math.sin(tt * 30) // 덜덜
      return { ...STAND, head: -4, armN: [156 - 34 * tired + s, 4], armF: [150 - 34 * tired - s, 4] }
    }
    const mePose = t < ARRIVE ? run(t) : walkBack ? g.pose(t) : poseAt(t, [[ARRIVE, pant], [OPEN + 0.4, pant], [OPEN + 0.7, STAND], [SORRY, STAND], [SORRY + 0.3, BOW(1)], [SORRY + 1.1, BOW(1)], [SORRY + 1.5, STAND], [PUNISH, STAND], [PUNISH + 0.4, armsUp]])
    const meExpr = pick<Expr>(t, [[0, 'surprised'], [ARRIVE, 'sad'], [OPEN + 0.3, 'surprised'], [SORRY, 'sad']])
    // 선생님: 문에서 나와 한 걸음 → 꾸중 → 가리킴 → 다시 교실로 (오른쪽 문 안)
    const tg = gaitOf(TEACHER)
    const tX = t < POINT + 1.6 ? keys(t, [[OPEN + 0.3, DOOR_X + 10], [OPEN + 0.9, DOOR_X - 4]]) : keys(t, [[POINT + 1.6, DOOR_X - 4], [PUNISH + 0.8, DOOR_X + 14]])
    const point: SidePose = { ...STAND, head: -4, armN: [96, 4], armF: [-4, 10] }
    const hipHands: SidePose = { ...STAND, armN: [30, 120], armF: [26, 120] }
    const tPose = t > POINT + 1.6 && t < PUNISH + 0.8 ? tg.pose(t) : poseAt(t, [[OPEN, STAND], [OPEN + 0.8, hipHands], [POINT - 0.2, hipHands], [POINT, point], [POINT + 1.4, point], [POINT + 1.6, STAND]])
    const teacherIn = t > OPEN + 0.25 && t < PUNISH + 0.9
    const top = GROUND - headH(me), ttop = GROUND - headH(TEACHER)
    return (
      <g>
        <Hallway door={door} />
        {teacherIn && <Actor c={TEACHER} x={tX} flip={!(t > POINT + 1.6)} pose={tPose} expr={t < PUNISH ? 'angry' : 'normal'} />}
        <Actor c={me} x={meX} flip={walkBack} pose={mePose} expr={meExpr} noCane />
        {t < ARRIVE + 1.8 && <Sweat t={t} t0={0.3} x={meX + 18} y={top + 14} dur={1.6} />}
        <Exclaim t={t} t0={OPEN + 0.3} x={meX + 4} y={top - 6} />
        <Anger t={t} t0={OPEN + 0.6} t1={POINT + 1.4} x={tX + 16} y={ttop + 6} />
        {t > PUNISH + 2 && <Shiver t={t} x={meX - 20} y={top - 6} h={30} />}
        <Gloom t={t} t0={9.0} x={meX} y={top - 30} />
        <Bubble t={t} t0={0.2} t1={ARRIVE + 0.2} at={Math.max(30, meX)} y={top - 12} text="늦었다!!" />
        <Bubble t={t} t0={OPEN + 0.8} t1={SORRY} at={tX} tail="right" y={ttop - 12} text="또 지각이야?" />
        <Bubble t={t} t0={SORRY + 0.3} t1={POINT - 0.1} at={meX + 2} y={top - 12} text="죄송합니다…" />
        <Bubble t={t} t0={POINT} t1={PUNISH + 0.4} at={tX} tail="right" y={ttop - 12} text="복도에서 손 들고 서 있어!" size={12} />
        <Bubble t={t} t0={9.2} t1={10.9} at={meX + 2} y={top - 62} text="팔 아파…" />
      </g>
    )
  },
}
