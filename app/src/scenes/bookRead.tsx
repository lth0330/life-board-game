// 장면: 책을 많이 읽었다 (좋은 일, 아이·학생·어른, 10초, 11-30). 도서관 책장 앞에서 발돋움해 책을 꺼냄 → 책상에 앉아 읽음 (책장이 넘어감)
// → 다 읽은 책이 옆에 한 권씩 쌓임 (창밖 해가 기움) → 머리 위 전구 "아하!" 반짝 → 기지개 "책 읽는 거 재밌다!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Library } from './Backdrops6'
import { SideChair } from './Props4'
import { BookStack } from './Props5'
import { Bubble, Sparkle } from './Fx'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const PICK = 0.8, WALK = 1.6, SIT = 2.6, IDEA = 6.6, STRETCH = 8.0
const SHELF_X = 40, ME_X = 120, DESK_X = 170

/** 펼친 책 (두 손에 듦): page = 넘어가는 쪽 0~1 */
function OpenBook({ page = 0, c = '#5E8FC9' }: { page?: number; c?: string }) {
  const p = Math.sin(page * Math.PI)
  return <g strokeLinejoin="round"><path d="M-12 0 L-11 -10 Q-5 -12 0 -9 Q5 -12 11 -10 L12 0 Q5 -2 0 1 Q-5 -2 -12 0Z" fill={c} stroke={INK} strokeWidth="1" /><path d="M-10 -1 L-9.5 -9 Q-5 -10.5 0 -8 V0 Q-5 -2 -10 -1Z M10 -1 L9.5 -9 Q5 -10.5 0 -8 V0 Q5 -2 10 -1Z" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" />{[-5, -3].map((ly) => <path key={ly} d={`M-8 ${ly} h6 M2 ${ly} h6`} stroke="#B8B2AA" strokeWidth="0.5" />)}{page > 0 && page < 1 && <path d={`M0 -8 Q${8 - 16 * page} ${-12 - 4 * p} ${10 - 20 * page} -9 L${10 - 20 * page} -1 Q${6 - 12 * page} ${-3 - 2 * p} 0 0Z`} fill="#FFFFFF" stroke={INK} strokeWidth="0.6" />}</g>
}

export const bookRead: SceneDef = {
  id: 'bookRead',
  dur: 10,
  still: 4.4,
  draw: (t, cast) => {
    const me = cast[0]
    const g = gaitOf(me)
    const lift = sitLift(me, 30)
    const seated = t > SIT
    const x = t < PICK ? SHELF_X + 26 : t < SIT ? keys(t, [[WALK - 0.4, SHELF_X + 26], [SIT - 0.1, ME_X]], ease.linear) : ME_X
    const tiptoe: SidePose = { ...STAND, head: -20, armN: [150, 10], armF: [-4, 10], legN: [0, 0, -20], legF: [0, 0, -20], bob: -3 }
    const read: SidePose = { ...SIT_LEGS, lean: 10, head: 14, armN: [62, 54], armF: [58, 58] }
    const stretch = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -6, head: -12, armN: [165 + 5 * Math.sin(tt * 4), 6], armF: [160, 6] })
    const pose = seated ? poseAt(t, [[SIT, read], [STRETCH - 0.2, read], [STRETCH, stretch]]) : t > WALK - 0.4 ? g.pose(t) : poseAt(t, [[0, STAND], [0.4, tiptoe], [PICK + 0.4, tiptoe], [PICK + 0.6, { ...STAND, armN: [60, 50] }]])
    const expr = pick<Expr>(t, [[0, 'normal'], [PICK, 'happy'], [SIT, 'normal'], [IDEA, 'surprised'], [IDEA + 0.6, 'happy']])
    const done = Math.min(4, Math.floor(seg(t, SIT + 0.6, IDEA) * 4.4))
    const page = ((t - SIT) * 0.9) % 1
    const top = seated ? GROUND - lift - (headH(me) - 22) : GROUND - headH(me)
    const glow = seg(t, IDEA, IDEA + 0.4) * (1 - seg(t, STRETCH + 1, STRETCH + 1.6))
    return (
      <g>
        <Library />
        {/* 창으로 드는 해 (오후 → 노을) */}
        <rect x="130" y="18" width="52" height="80" fill="#FFB27A" opacity={0.3 * seg(t, SIT, IDEA)} />
        <SideChair x={ME_X - 4} y={GROUND} h={30} color="#7A5232" />
        <rect x={DESK_X - 30} y={GROUND - 40} width="80" height="5" rx="1.5" fill="#B07A44" stroke={INK} strokeWidth="1.8" />
        <path d={`M${DESK_X - 26} ${GROUND - 35} V${GROUND} M${DESK_X + 46} ${GROUND - 35} V${GROUND}`} stroke={INK} strokeWidth="3" />
        {/* 다 읽은 책 더미 */}
        {done > 0 && <g transform={`translate(${DESK_X + 26} ${GROUND - 40})`}><BookStack n={done} /></g>}
        <Actor c={me} x={x} y={seated ? GROUND - lift : GROUND} flip={!seated && t < WALK - 0.4} pose={pose} expr={expr} noCane caneLean
          holding={t > PICK + 0.4 && t < STRETCH - 0.2 ? <g transform={seated ? 'translate(4 -2)' : 'scale(0.9)'}><OpenBook page={seated ? page : 0} c={['#5E8FC9', '#E0533F', '#7FCB8A', '#C77FD0', '#F2C230'][done]} /></g> : undefined} />
        {/* 전구 '아하!' */}
        {glow > 0 && <g transform={`translate(${ME_X + 4} ${top - 22}) scale(${glow})`}><circle r="14" fill="#FFF3A6" opacity="0.5" /><path d="M-6 2 Q-9 -4 -6 -9 Q0 -14 6 -9 Q9 -4 6 2 V5 H-6Z" fill="#FFE27A" stroke={INK} strokeWidth="1.2" /><rect x="-5" y="5" width="10" height="5" rx="1.5" fill="#C9CED6" stroke={INK} strokeWidth="1" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 -18 V-22" stroke="#F2C230" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${-60 + i * 30})`} />)}</g>}
        {[0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={IDEA + 0.2 + d} x={ME_X - 18 + i * 40} y={top - 20} />)}
        <Bubble t={t} t0={0.3} t1={WALK} at={SHELF_X + 26} y={GROUND - headH(me) - 12} text="이거 읽어 볼까?" size={12} />
        <Bubble t={t} t0={IDEA + 0.2} t1={STRETCH} at={ME_X} y={top - 46} text="아하!" />
        <Bubble t={t} t0={STRETCH + 0.2} t1={9.9} at={ME_X} y={top - 12} text="책 읽는 거 재밌다!" size={12} />
      </g>
    )
  },
}
