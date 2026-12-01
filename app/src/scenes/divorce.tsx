// 장면: 이혼 (안 좋은 일, 어른, 11초, 11-30, 큰 사건 배너 '이혼'). 가정법원 상담실, 탁자를 사이에 두고 마주 앉아 말이 없음 (땀)
// → 배우자 "…우리, 여기까지인가 봐" → 탁자 위 '이혼 협의서'에 내가 먼저 서명 → 배우자도 서명 → 배우자가 반지를 빼서 탁자에 놓음
// → 일어나 문 쪽(오른쪽)으로 걸어 나감 "잘 지내" → 혼자 남아 반지를 바라봄 · 먹구름 "…너도"
import { Actor, GROUND, headH, partnerOf, type SceneDef } from './Stage'
import { CourtOffice } from './Backdrops8'
import { SideChair, Pen } from './Props4'
import { Contract } from './Props5'
import { Table } from './Props'
import { Bubble, Sweat } from './Fx'
import { Gloom } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const TALK = 1.2, ME_SIGN = 3.2, PA_SIGN = 4.8, RING = 6.2, LEAVE = 7.2, ALONE = 9.0
const ME_X = 104, PA_X = 216, TBL_X = 160

export const divorce: SceneDef = {
  id: 'divorce',
  dur: 11,
  still: RING + 0.4,
  draw: (t, cast) => {
    const me = cast[0], pa = partnerOf(me)
    const lm = sitLift(me, 30), lp = sitLift(pa, 30)
    const down: SidePose = { ...SIT_LEGS, lean: 10, head: 22, armN: [50, 60], armF: [44, 64] }
    const sign = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 22, head: 24, armN: [74 + 3 * Math.sin(tt * 12), 30 + 5 * Math.sin(tt * 16)], armF: [44, 64] })
    const ringOff: SidePose = { ...SIT_LEGS, lean: 18, head: 18, armN: [76, 20], armF: [70, 40] }
    const mePose = poseAt(t, [[0, down], [ME_SIGN, down], [ME_SIGN + 0.2, sign], [ME_SIGN + 1.2, sign], [ME_SIGN + 1.4, down]])
    const g = gaitOf(pa)
    const walking = t > LEAVE
    const paX = walking ? keys(t, [[LEAVE + 0.3, PA_X + 6], [ALONE, 360]], ease.in) : PA_X
    const paPose = walking ? (t < LEAVE + 0.3 ? STAND : g.pose(t)) : poseAt(t, [[0, down], [PA_SIGN, down], [PA_SIGN + 0.2, sign], [PA_SIGN + 1.0, sign], [PA_SIGN + 1.2, down], [RING, down], [RING + 0.3, ringOff], [RING + 0.8, ringOff], [RING + 1.0, down]])
    const meExpr = pick<Expr>(t, [[0, 'sad'], [TALK + 0.2, 'sad'], [ALONE, 'sad']])
    const paExpr = pick<Expr>(t, [[0, 'sad'], [LEAVE, 'normal']])
    const signed = seg(t, ME_SIGN + 0.2, ME_SIGN + 1.2) * 0.5 + seg(t, PA_SIGN + 0.2, PA_SIGN + 1.0) * 0.5
    const meTop = GROUND - lm - (headH(me) - 22), paTop = walking ? GROUND - headH(pa) : GROUND - lp - (headH(pa) - 22)
    const tblY = GROUND - 40
    return (
      <g>
        <CourtOffice />
        <SideChair x={ME_X - 4} y={GROUND} h={30} color="#7A6A5A" />
        <SideChair x={PA_X + 4} y={GROUND} h={30} color="#7A6A5A" back="right" />
        <Table x={TBL_X} y={GROUND} w={84} h={40} color="#A86B3C" />
        {/* 이혼 협의서 (탁자에 눕혀) + 반지 */}
        <g transform={`translate(${TBL_X} ${tblY}) scale(1.2 0.36)`}><Contract signed={signed} title="이혼 협의서" /></g>
        {t > RING + 0.6 && <g transform={`translate(${TBL_X + 22} ${tblY - 2})`}><ellipse rx="3.2" ry="1.6" fill="none" stroke="#C9A24A" strokeWidth="1.4" /><circle cx="0" cy="-1.6" r="1" fill="#DDEFF8" stroke={INK} strokeWidth="0.4" /></g>}
        <Actor c={me} x={ME_X} y={GROUND - lm} pose={mePose} expr={meExpr} noCane caneLean holding={t > ME_SIGN && t < ME_SIGN + 1.3 ? <g transform="rotate(30)"><Pen /></g> : undefined} />
        <Actor c={pa} x={paX} y={walking ? GROUND : GROUND - lp} flip={!walking} pose={paPose} expr={paExpr} holding={t > PA_SIGN && t < PA_SIGN + 1.1 ? <g transform="rotate(30)"><Pen /></g> : undefined} />
        {t < TALK + 2 && <Sweat t={t} t0={0.2} x={ME_X + 18} y={meTop + 14} dur={2} />}
        <Gloom t={t} t0={ALONE} x={ME_X} y={meTop - 22} />
        <Bubble t={t} t0={TALK} t1={ME_SIGN} at={PA_X} tail="right" y={paTop - 12} text="…우리, 여기까지인가 봐" size={12} />
        <Bubble t={t} t0={LEAVE + 0.2} t1={ALONE - 0.4} at={Math.min(paX, 300)} tail="right" y={paTop - 12} text="잘 지내" />
        <Bubble t={t} t0={ALONE + 0.4} t1={10.9} at={ME_X} y={meTop - 58} text="…너도" />
      </g>
    )
  },
}
