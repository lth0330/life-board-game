// 장면: 수학여행 (학생, 11.5초, 11-30 다시). 관광버스가 왼쪽에서 앞을 보고 들어와 멈춤 → 앞문이 열리고 친구들과 차례로 내림 "와, 도착!"
// → 버스는 앞으로(오른쪽) 떠나고 석탑 쪽으로 걸어감 → 석탑을 뒤에 두고 셋이 앞을 보고 나란히 섬
// → 오른쪽에서 선생님이 카메라를 눈에 대고 "자, 하나 둘 셋!" → 찰칵(번쩍) "김치~!" → 석탑과 셋이 찍힌 사진
import { Actor, FrontActor, GROUND, headH, type SceneDef } from './Stage'
import { TripSite } from './Backdrops4'
import { Pagoda, TourBus } from './Props4'
import { Bang, Bubble } from './Fx'
import { Flash } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, STAND } from './poses'
import { pal, TEACHER, withBag } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const BUS_IN = 1.8, DOOR = 2.0, OFF = 2.4, BUS_OUT = 3.6, PAN = 3.8, LINE = 5.8, CAM_UP = 6.0, SNAP = 7.6
const PAN_TO = 60 // 석탑 쪽으로 화면이 흐르는 양
const SPOT = [134, 166, 198] // 석탑 앞 자리 (화면 기준)

/** 카메라 (손에 듦, 렌즈가 왼쪽 = 찍히는 사람 쪽) */
function Camera() {
  return <g strokeLinejoin="round"><rect x="-9" y="-12" width="18" height="12" rx="2" fill="#3A3434" stroke={INK} strokeWidth="1.2" /><rect x="-4" y="-15" width="7" height="3" rx="1" fill="#3A3434" stroke={INK} strokeWidth="0.8" /><circle cx="-9" cy="-6" r="4" fill="#5A5F68" stroke="#C9CED6" strokeWidth="1.2" /><circle cx="-9" cy="-6" r="1.6" fill="#9ED3F0" /></g>
}

export const schoolTrip: SceneDef = {
  id: 'schoolTrip',
  dur: 11.5,
  still: SNAP + 0.3,
  draw: (t, cast) => {
    const me = withBag(cast[0]), a = withBag(pal(cast, 1)), b = withBag(pal(cast, 2)) // 수학여행이라 가방
    const cam = keys(t, [[PAN, 0], [LINE - 0.2, PAN_TO]])
    // 버스: 왼쪽에서 앞(오른쪽)을 보고 들어와 멈춤 → 다 내리면 앞으로 떠남
    const busX = t < BUS_OUT ? keys(t, [[0, -140], [BUS_IN, 96]], ease.out) : keys(t, [[BUS_OUT, 96], [BUS_OUT + 1.8, 460]], ease.in)
    const door = seg(t, DOOR, DOOR + 0.3) * (1 - seg(t, BUS_OUT - 0.3, BUS_OUT))
    const doorX = 96 + 57 // 앞문 (버스가 멈춘 자리 기준)
    const meTop = (p: { fy: number; size: number }) => p.fy - headH(me, p.size)
    const g = gaitOf(me)
    const people = [me, a, b]
    const front = t > LINE
    // 학생: 차례로 문에서 내림 → 석탑 앞 자리로 걸어감 (화면이 흐르는 만큼 빼서 그림)
    const stu = (i: number) => {
      const outT = OFF + i * 0.35
      const goal = SPOT[2 - i] + PAN_TO // 세상 좌표 (먼저 내린 사람이 맨 오른쪽)
      const x = keys(t, [[outT, doorX], [LINE - 0.2, goal]], ease.linear) - cam
      // 7차: 버스 문 크기에 맞게 작게 내려서 앞으로 걸어 나오며 점점 커짐 (멀리 → 가까이)
      const size = keys(t, [[outT, 20], [LINE - 0.2, 58]], ease.inOut)
      const fy = keys(t, [[outT, GROUND - 9], [LINE - 0.2, GROUND + 8]], ease.inOut)
      return { x, size, fy, show: t > outT, walk: t > outT && t < LINE - 0.2 }
    }
    // 선생님: 오른쪽에서 걸어와 카메라를 눈에 댐
    const tg = gaitOf(TEACHER)
    const tX = keys(t, [[LINE - 1.4, 350], [CAM_UP, 282]], ease.out)
    const shoot: SidePose = { ...STAND, head: 2, armN: [98, 108], armF: [92, 112] }
    const tPose = t < CAM_UP ? tg.pose(t) : poseAt(t, [[CAM_UP, STAND], [CAM_UP + 0.4, shoot], [SNAP + 1.2, shoot], [SNAP + 1.6, STAND]])
    const expr = pick<Expr>(t, [[0, 'happy'], [SNAP - 0.4, 'tease'], [SNAP + 0.4, 'happy']])
    const shot = ease.back(seg(t, SNAP + 0.8, SNAP + 1.2))
    const meNow = stu(0)
    return (
      <g>
        <TripSite cam={cam} />
        {t < BUS_OUT + 1.8 && <TourBus x={busX - cam} y={GROUND} door={door} />}
        {people.map((c, i) => {
          const p = stu(i)
          if (!p.show) return null
          if (front) return <FrontActor key={i} c={c} x={SPOT[2 - i]} size={58} expr={expr} pose={t > SNAP - 1 && t < SNAP + 1 ? 'up' : 'idle'} />
          return <Actor key={i} c={c} x={p.x} y={p.fy} size={p.size} pose={p.walk ? g.pose(t + i * 0.3) : STAND} expr={expr} noCane />
        })}
        {t > LINE - 1.4 && <Actor c={TEACHER} x={tX} flip pose={tPose} expr={t > SNAP ? 'happy' : 'normal'} holding={t > CAM_UP + 0.2 ? <Camera /> : undefined} />}
        <Bang t={t} t0={SNAP} x={tX - 26} y={GROUND - headH(TEACHER) - 4} text="찰칵!" size={13} color="#5E8FC9" dur={0.8} />
        <Flash t={t} t0={SNAP} power={0.7} />
        {/* 찍힌 사진: 석탑 앞에 선 셋 */}
        {shot > 0 && <g transform={`translate(70 56) scale(${shot}) rotate(-5)`}>
          <rect x="-40" y="-32" width="80" height="66" rx="2" fill="#FFFDF7" stroke={INK} strokeWidth="1.6" />
          <rect x="-35" y="-27" width="70" height="48" fill="#BFE4F7" />
          <path d="M-35 4 Q-10 -6 10 2 T35 0 V21 H-35Z" fill="#A7C8B0" />
          <rect x="-35" y="12" width="70" height="9" fill="#E3D6B8" />
          <g transform="translate(0 12) scale(0.28)"><Pagoda x={0} y={0} /></g>
          {[-14, 0, 14].map((fx, i) => <g key={i} transform={`translate(${fx} 20)`}><path d="M-4 0 Q-4 -7 0 -7 Q4 -7 4 0Z" fill={['#1E2A44', '#1E2A44', '#1E2A44'][i]} /><circle cy="-9.6" r="3.2" fill="#F4D9A8" stroke={INK} strokeWidth="0.5" /><path d="M-3 -11 Q0 -14 3 -11" fill="#3A2A1A" /></g>)}
          <text y="30" textAnchor="middle" fontSize="6" fill={INK}>2026 수학여행</text>
        </g>}
        <Bubble t={t} t0={OFF + 0.6} t1={PAN + 0.6} at={meNow.x} y={meTop(meNow) - 12} text="와, 도착!" />
        <Bubble t={t} t0={CAM_UP + 0.3} t1={SNAP} at={tX} tail="right" y={GROUND - headH(TEACHER) - 12} text="자, 하나 둘 셋!" />
        <Bubble t={t} t0={SNAP + 0.1} t1={SNAP + 1.4} at={SPOT[2]} y={40} text="김치~!" />
      </g>
    )
  },
}
