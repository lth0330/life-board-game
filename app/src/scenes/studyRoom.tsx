// 장면: 독서실 등록 (좋은 일, 학생, 10.5초, 11-30). 조용한 독서실 → 접수대로 가서 "한 달 등록이요!" 돈 내기
// → 총무가 좌석 카드 "17번 자리예요~" → 내 칸막이 자리에 앉아 스탠드 켜고 공부 (시간이 흘러 어두워짐) "집중…!"
// → 다 하고 기지개 "오늘 할 거 끝!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Carrel, StudyHall } from './Backdrops5'
import { BookStack, SeatCard } from './Props5'
import { SideChair } from './Props4'
import { Bubble, Sparkle } from './Fx'
import { MoneyFly } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import { DESK_STAFF } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const AT_DESK = 1.6, PAY = 2.6, CARD = 3.4, BACK = 4.6, SIT_T = 5.8, STUDY = 6.2, DONE = 9.0
const ME_DESK = 238, SEAT_X = 96, CARREL_X = 150, STAFF_X = 290

export const studyRoom: SceneDef = {
  id: 'studyRoom',
  dur: 10.5,
  still: 7.2,
  draw: (t, cast) => {
    const me = cast[0]
    const g = gaitOf(me)
    const lift = sitLift(me, 28)
    const seated = t > SIT_T
    const meX = t < AT_DESK ? keys(t, [[0, -30], [AT_DESK, ME_DESK]], ease.linear) : t < BACK ? ME_DESK : keys(t, [[BACK, ME_DESK], [SIT_T - 0.1, SEAT_X]], ease.linear)
    const walking = t < AT_DESK || (t > BACK && t < SIT_T - 0.1)
    const ask: SidePose = { ...STAND, armN: [60, 30], armF: [-4, 10] }
    const write = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 18, head: 18, armN: [70 + 4 * Math.sin(tt * 11), 46 + 6 * Math.sin(tt * 15)], armF: [66, 44] })
    const stretch = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -6, head: -12, armN: [165 + 5 * Math.sin(tt * 4), 6], armF: [160, 6] })
    const mePose = walking ? g.pose(t) : seated ? poseAt(t, [[SIT_T, { ...SIT_LEGS, lean: 4, armN: [40, 40], armF: [34, 40] }], [STUDY, write], [DONE, write], [DONE + 0.3, stretch]]) : poseAt(t, [[AT_DESK, STAND], [AT_DESK + 0.2, ask], [PAY + 0.4, ask], [PAY + 0.6, STAND], [CARD, STAND], [CARD + 0.2, { ...STAND, armN: [80, 10] }], [CARD + 0.8, { ...STAND, armN: [40, 50] }]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [AT_DESK, 'happy'], [STUDY, 'normal'], [DONE + 0.3, 'happy']])
    const staffPose: SidePose = t > CARD - 0.2 && t < CARD + 0.4 ? { ...STAND, lean: 8, armN: [84, 6] } : STAND
    const late = seg(t, STUDY, DONE)
    const lamp = seated ? ease.out(seg(t, SIT_T + 0.1, SIT_T + 0.4)) : 0
    const card = t > CARD + 0.2 && t < SIT_T ? <g transform="scale(1.3)"><SeatCard seat={17} /></g> : undefined
    const top = seated ? GROUND - lift - (headH(me) - 22) : GROUND - headH(me)
    // 12-28: 자리로 오갈 때 책상과 겹쳐 지나갔음 → 책상·칸막이 뒤로 지나가고, 자리에 앉으면 앞에
    const behind = walking
    const meEl = <Actor c={me} x={meX} y={seated ? GROUND - lift : GROUND - (walking ? 6 * Math.min(1, seg(meX, 238, 210) * 2) : 0)} flip={t > BACK && t < SIT_T - 0.1} pose={mePose} expr={meExpr} noCane holding={card} />
    return (
      <g>
        <StudyHall late={late} />
        {/* 접수대 (오른쪽 입구): 총무 + 카운터 + 안내판 */}
        <Actor c={DESK_STAFF} x={STAFF_X} flip pose={staffPose} expr="happy" />
        <g transform={`translate(${STAFF_X - 16} ${GROUND})`} strokeLinejoin="round">
          <rect x="-20" y="-40" width="40" height="40" fill="#C9A273" stroke={INK} strokeWidth="1.8" />
          <rect x="-23" y="-44" width="46" height="5" rx="1.5" fill="#E9DDBE" stroke={INK} strokeWidth="1.4" />
          <rect x="-14" y="-32" width="28" height="12" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="1" />
          <text y="-23.4" textAnchor="middle" fontSize="6" fill={INK}>접수</text>
          <g transform="translate(-10 -44)"><rect x="-5" y="-9" width="10" height="9" rx="1" fill="#3A3A44" stroke={INK} strokeWidth="0.9" /><rect x="-4" y="-8" width="8" height="5" fill="#BFE6F7" /></g>
        </g>
        <g transform={`translate(${STAFF_X - 36} 30)`}><rect width="38" height="26" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" /><text x="19" y="9" textAnchor="middle" fontSize="5" fill={INK}>이용 요금</text><text x="19" y="17" textAnchor="middle" fontSize="4.4" fill={INK}>한 달 15만</text><text x="19" y="23" textAnchor="middle" fontSize="4.4" fill="#E0533F">학생 할인</text></g>
        {/* 내 자리 */}
        {behind && meEl}
        <SideChair x={SEAT_X - 4} y={GROUND} h={28} color="#5E6A86" />
        <Carrel x={CARREL_X} y={GROUND} lit={lamp} />
        <g transform={`translate(${CARREL_X - 22} ${GROUND - 44})`}><BookStack n={4} /></g>
        {seated && <g transform={`translate(${CARREL_X - 2} ${GROUND - 44})`}><rect x="-12" y="-1.6" width="22" height="1.6" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" />{[-8, -4, 0].map((lx) => <path key={lx} d={`M${lx} -1 h3`} stroke="#9A8A78" strokeWidth="0.4" />)}</g>}
        {!behind && meEl}
        <MoneyFly t={t} t0={PAY} x={ME_DESK + 18} y={GROUND - 70} n={2} />
        {[0, 0.3, 0.6].map((d, i) => <Sparkle key={i} t={t} t0={7.8 + d} x={SEAT_X + 30 + i * 8} y={top - 2 + i * 4} />)}
        <Bubble t={t} t0={AT_DESK + 0.2} t1={PAY + 0.6} at={ME_DESK} y={top - 12} text="한 달 등록이요!" />
        <Bubble t={t} t0={CARD - 0.2} t1={BACK + 0.4} at={STAFF_X} tail="right" y={GROUND - headH(DESK_STAFF) - 12} text="17번 자리예요~" size={12} />
        <Bubble t={t} t0={STUDY + 0.4} t1={8.2} at={SEAT_X} y={top - 12} text="집중…!" />
        <Bubble t={t} t0={DONE + 0.4} t1={10.4} at={SEAT_X} y={top - 12} text="오늘 할 거 끝!" />
      </g>
    )
  },
}
