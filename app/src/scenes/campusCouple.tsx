// 장면: 캠퍼스 커플 (청년, 11초, 11-30 다시: 이어폰 대신 우산). 비 오는 캠퍼스, 본관 앞에서 비를 올려다보는 그 사람 "우산이 없네…"
// → 내가 빨간 우산을 쓰고 다가감 "같이 쓸래?" → 놀랐다가 웃으며 "응!" → 한 우산을 나눠 쓰고 걸음 (우산은 그 사람 쪽으로 기울여 내 어깨만 젖음)
// → 멈춰서 마주 봄 "어깨 다 젖었잖아…" → "너만 안 젖으면 돼" · 하트
import { Actor, GROUND, headH, partnerOf, type SceneDef } from './Stage'
import { Campus } from './Backdrops4'
import { Umbrella } from './Props3'
import { Bubble, Hearts } from './Fx'
import { Exclaim } from './Fx2'
import { Storm } from './Fx3'
import { ease, keys, pick, poseAt } from './kit'
import { gaitOf, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const ARRIVE = 2.2, ASK = 2.4, YES = 4.0, WALK = 5.0, STOP = 8.2, WET = 8.3, SWEET = 9.6
const PX = 168, GAP = 41

export const campusCouple: SceneDef = {
  id: 'campusCouple',
  dur: 11,
  still: WALK + 1,
  draw: (t, cast) => {
    const me = cast[0], pa = partnerOf(me)
    const g = gaitOf(me)
    const walking = (t < ARRIVE) || (t > WALK && t < STOP)
    // 나: 왼쪽에서 걸어와 그 사람 옆(PX - GAP)에 섬 → 같이 걸을 땐 화면(캠퍼스)이 흐름
    const meX = t < ARRIVE ? keys(t, [[0, -20], [ARRIVE, PX - GAP]], ease.linear) : PX - GAP
    const cam = t < WALK ? 0 : (Math.min(t, STOP) - WALK) * g.v * 0.7
    const hold = (tt: number): SidePose => ({ ...(walking ? g.pose(tt) : STAND), armN: [38, 80], armF: [-4, 10] }) // 우산대를 가슴 앞에서 세워 쥠 (7차: 팔을 높이 뻗으면 어색, 12-29: 손이 입을 가리지 않게 낮춤)
    const mePose = poseAt(t, [[0, hold], [STOP, hold], [SWEET, hold]])
    const lookUp: SidePose = { ...STAND, head: -18, armN: [150, 110], armF: [-4, 10] } // 손을 이마에 대고 하늘 봄
    const paPose = t > WALK && t < STOP ? g.pose(t + 0.3) : poseAt(t, [[0, lookUp], [ASK, lookUp], [ASK + 0.3, STAND], [YES, STAND], [YES + 0.2, { ...STAND, armN: [40, 100] }], [WALK, STAND]])
    const paFlip = t < WALK || t > STOP // 처음엔 나를 봄 (왼쪽), 걸을 땐 같은 쪽, 멈추면 다시 나를 봄
    const meExpr = pick<Expr>(t, [[0, 'happy'], [STOP, 'happy'], [SWEET, 'love']])
    const paExpr = pick<Expr>(t, [[0, 'sad'], [ASK + 0.2, 'surprised'], [YES, 'happy'], [SWEET, 'love']])
    const tilt = t > YES ? keys(t, [[YES, 0], [YES + 0.5, 4], [WALK, 4], [WALK + 0.5, 14], [STOP, 14], [STOP + 0.4, 4]]) : 0 // 그 사람 쪽으로 기울임 (마주 볼 땐 대가 얼굴에 닿지 않게 조금만)
    const top = GROUND - headH(me), ptop = GROUND - headH(pa)
    // 내 등 쪽 어깨에 떨어지는 빗방울 (우산 밖)
    const drips = t > WALK ? Array.from({ length: 3 }, (_, i) => { const q = (t * 1.6 + i / 3) % 1; return <path key={i} transform={`translate(${meX - 14 - i * 3} ${top + 4 + q * 40})`} d="M0 -3 Q2 0 0 2 Q-2 0 0 -3Z" fill="#6FC3EE" stroke="#2A5A8A" strokeWidth="0.6" opacity={1 - q} /> }) : null
    return (
      <g>
        <Campus cam={cam} rain />
        <Storm t={t} power={0.35} />
        <Actor c={pa} x={PX} flip={paFlip} pose={paPose} expr={paExpr} />
        <Actor c={me} x={meX} pose={mePose} expr={meExpr} holding={<g transform={`rotate(${tilt})`}><Umbrella hem={97} rx={54} skin={me.outfit.skin} /></g>} />
        {drips}
        <Exclaim t={t} t0={ASK + 0.2} x={PX + 6} y={ptop - 4} />
        <Hearts t={t} t0={SWEET + 0.3} x={(meX + PX) / 2} y={top - 6} n={3} />
        <Bubble t={t} t0={0.3} t1={ASK} at={PX} tail="right" y={ptop - 12} text="우산이 없네…" />
        <Bubble t={t} t0={ASK + 0.1} t1={YES} at={meX} y={top - 40} text="같이 쓸래?" />
        <Bubble t={t} t0={YES + 0.1} t1={WALK + 0.4} at={PX} tail="right" y={ptop - 40} text="응!" />
        <Bubble t={t} t0={WET} t1={SWEET} at={PX} tail="right" y={ptop - 40} text="어깨 다 젖었잖아…" size={12} />
        <Bubble t={t} t0={SWEET + 0.1} t1={10.9} at={meX} y={top - 40} text="너만 안 젖으면 돼" size={12} />
      </g>
    )
  },
}
