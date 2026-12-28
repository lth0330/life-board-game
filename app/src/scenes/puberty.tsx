// 장면: 사춘기라 괜히 다 싫다 (안 좋은 일, 학생, 11초, 11-30 · 사용자 피드백: 노크 없이 들어온 엄마에게 짜증). 내 방 침대에 걸터앉아 휴대폰
// → 엄마(아빠)가 노크 없이 문을 벌컥 열고 "숙제는 다 했니? 밥 먹자~" → 팔짱 끼고 홱 "왜 노크도 안 하고 들어와!!" → 엄마는 머쓱 "…알았어" 문을 닫고 나감
// → 혼자 남아 베개를 끌어안고 얼굴 파묻음 · 먹구름 "괜히 다 짜증 나…" → 발을 동동 "으아아"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Bed, TeenRoom } from './Backdrops5'
import { RoomDoor } from './Props5'
import { Phone } from './Props2'
import { Bang, Bubble, Sweat } from './Fx'
import { Anger, Gloom } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { CROSS, gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import { atHome, parentOf } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const OPEN = 1.4, SHOUT = 4.4, LEAVE = 6.0, SHUT = 7.0, HUG = 7.6, KICK = 9.4
const DOOR_X = 132, BED0 = 186, BED1 = 304, TOP = GROUND - 30, ME_X = 240

/** 베개 (두 팔로 안음, 원점 = 손) */
function Pillow() {
  return <rect x="-16" y="-16" width="30" height="16" rx="7" fill="#FFF3C0" stroke={INK} strokeWidth="1.6" />
}

export const puberty: SceneDef = {
  id: 'puberty',
  dur: 11,
  still: SHOUT + 0.6,
  draw: (t, cast) => {
    const me = atHome(cast[0]), mom = parentOf(me) // 내 방이라 교복·가방 없이
    const open = ease.out(seg(t, OPEN, OPEN + 0.4)) * (1 - ease.in(seg(t, SHUT - 0.3, SHUT)))
    const lift = sitLift(me, 30)
    const sit: SidePose = { ...SIT_LEGS, lean: 6, head: 16, armN: [50, 70], armF: [44, 74] } // 휴대폰 보기
    const crossS: SidePose = { ...SIT_LEGS, ...CROSS, legN: SIT_LEGS.legN, legF: SIT_LEGS.legF, head: -10 }
    const hug: SidePose = { ...SIT_LEGS, lean: 22, head: 24, armN: [70, 80], armF: [66, 84] }
    const kick = (tt: number): SidePose => ({ ...hug, legN: [88 - 30 * Math.max(0, Math.sin(tt * 14)), 92 - 50 * Math.max(0, Math.sin(tt * 14)), 0], legF: [84 - 30 * Math.max(0, -Math.sin(tt * 14)), 88 - 50 * Math.max(0, -Math.sin(tt * 14)), 0] })
    const mePose = poseAt(t, [[0, sit], [OPEN + 0.2, sit], [OPEN + 0.5, { ...sit, head: -4 }], [SHOUT - 0.2, { ...sit, head: -4 }], [SHOUT, crossS], [HUG - 0.3, crossS], [HUG, hug], [KICK, hug], [KICK + 0.2, kick], [10.6, kick], [10.8, hug]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [OPEN + 0.3, 'surprised'], [SHOUT - 0.2, 'angry'], [HUG, 'sad'], [KICK, 'angry'], [10.6, 'sad']])
    // 엄마: 문에서 한 걸음 들어옴 → 머쓱 → 돌아서 나감
    const mg = gaitOf(mom)
    const mX = t < LEAVE ? keys(t, [[OPEN + 0.3, DOOR_X], [OPEN + 1.0, DOOR_X + 26]], ease.out) : keys(t, [[LEAVE, DOOR_X + 26], [SHUT - 0.4, DOOR_X]], ease.linear)
    const mWalk = (t > OPEN + 0.3 && t < OPEN + 1.0) || (t > LEAVE && t < SHUT - 0.4)
    const awkward: SidePose = { ...STAND, head: 6, armN: [40, 110], armF: [-4, 10] }
    const mPose = mWalk ? mg.pose(t) : poseAt(t, [[OPEN + 1.0, STAND], [SHOUT + 0.2, STAND], [SHOUT + 0.5, awkward]])
    const momIn = t > OPEN + 0.2 && t < SHUT - 0.3
    const holding = t < HUG - 0.3 ? (t < SHOUT ? <g transform="rotate(-20)"><Phone /></g> : undefined) : <Pillow />
    const meY = GROUND - lift
    const top = meY - (headH(me) - 22), mtop = GROUND - headH(mom)
    return (
      <g>
        <TeenRoom dusk={0.3} variant="a" />
        {/* 7차: 문이 사람보다 작았음 → 키 큰 문 */}
        <g transform={`translate(${DOOR_X} ${GROUND}) scale(1.22 1.4) translate(${-DOOR_X} ${-GROUND})`}><RoomDoor x={DOOR_X} y={GROUND} open={open} out="#F6EAD2" /></g>
        {momIn && <Actor c={mom} x={mX} flip={t > LEAVE} pose={mPose} expr={t > SHOUT ? 'surprised' : 'happy'} />}
        <Bed x0={BED0} x1={BED1} top={TOP} quilt="#9DB7E8" pillow={t < HUG - 0.3} />
        {/* 휴대폰은 소리치면서 침대에 툭 */}
        {t > SHOUT && <g transform={`translate(${keys(t, [[SHOUT, ME_X - 14], [SHOUT + 0.3, ME_X + 30]])} ${TOP + 2}) rotate(-90)`}><Phone lit={false} /></g>}
        <Actor c={me} x={ME_X} y={meY} flip pose={mePose} expr={meExpr} noCane holding={holding} />
        <Bang t={t} t0={OPEN} x={DOOR_X + 6} y={GROUND - 104} text="벌컥" size={13} color="#8A5A34" dur={0.6} />
        <Anger t={t} t0={SHOUT} t1={HUG} x={ME_X - 16} y={top + 4} />
        <Sweat t={t} t0={SHOUT + 0.6} x={mX + 18} y={mtop + 16} />
        <Gloom t={t} t0={HUG + 0.3} x={ME_X} y={top - 24} />
        <Bubble t={t} t0={OPEN + 0.9} t1={SHOUT} at={mX} y={mtop - 12} text="숙제는 다 했니? 밥 먹자~" size={12} />
        <Bubble t={t} t0={SHOUT} t1={LEAVE} at={ME_X} tail="right" y={mtop - 26} text="왜 노크도 안 하고 들어와!!" size={12} />
        <Bubble t={t} t0={LEAVE} t1={SHUT} at={mX} y={mtop - 12} text="…알았어, 알았어" size={12} />
        <Bubble t={t} t0={HUG + 0.4} t1={KICK} at={ME_X} tail="right" y={top - 60} text="괜히 다 짜증 나…" size={12} />
        <Bubble t={t} t0={KICK + 0.2} t1={10.9} at={ME_X} tail="right" y={top - 60} text="으아아…" />
      </g>
    )
  },
}
