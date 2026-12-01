// 장면: 하루 종일 앉아만 있었다 (안 좋은 일, 학생, 9.5초, 11-30). 내 방 책상 앞 의자, 노트북 (자기 옷)
// 시계가 09:00 → 22:00 으로 빨리 감기 (창밖 아침 → 밤), 몸이 점점 구부정해지고 과자 봉지가 쌓임 → 일어나 허리를 펴자 '우두둑' 번개
// → 허리 짚고 "아이고 허리야… 하루 종일 앉아만 있었네"
import { Actor, GROUND, H, headH, W, type SceneDef } from './Stage'
import { TeenRoom } from './Backdrops5'
import { Desk, LaptopSide, SideChair } from './Props4'
import { Litter } from './Props5'
import { Bang, Bubble } from './Fx'
import { Zap } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { SIT_LEGS, sitLift, STAND } from './poses'
import { atHome } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const LATE = 5.4, UP = 6.0
const ME_X = 108, DESK_X = 160

export const sitAllDay: SceneDef = {
  id: 'sitAllDay',
  dur: 9.5,
  still: 3,
  draw: (t, cast) => {
    const me = atHome(cast[0])
    const lift = sitLift(me, 30)
    const k = seg(t, 0.4, LATE) // 하루가 흐름
    const hour = 9 + 13 * k
    const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`
    const type = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 8 + 26 * k, head: 4 + 16 * k, armN: [72 - 6 * k, 38 + 6 * Math.max(0, Math.sin(tt * 14))], armF: [68, 42] })
    const backHand: SidePose = { ...STAND, lean: -10, head: -14, armN: [-40, 100], armF: [-36, 104] } // 허리 짚고 젖힘
    const seated = t < UP
    const pose = seated ? type(t) : poseAt(t, [[UP, { ...STAND, lean: 30, head: 10 }], [UP + 0.5, backHand]])
    const expr = pick<Expr>(t, [[0, 'happy'], [2.4, 'normal'], [4.6, 'sad'], [UP + 0.4, 'surprised'], [UP + 1.2, 'sad']])
    const night = seg(t, 3, LATE)
    const top = seated ? GROUND - lift - (headH(me) - 22) : GROUND - headH(me)
    const wrappers = Math.floor(k * 5)
    return (
      <g>
        <TeenRoom variant="b" dusk={night} />
        <rect width={W} height={H} fill="#1E2034" opacity={0.3 * night} />
        <g transform="translate(150 40)"><rect x="-22" y="-10" width="44" height="18" rx="4" fill="#2A2A2A" stroke={INK} strokeWidth="1.6" /><text textAnchor="middle" y="4" fontSize="11" fill="#FF6A5A">{clock}</text></g>
        <Desk x={DESK_X} y={GROUND} w={70} h={42} lamp lampOn={night > 0.5} />
        <g transform={`translate(${DESK_X - 8} ${GROUND - 42}) scale(1.3)`}><LaptopSide x={0} y={0} glow={0.8} /></g>
        {Array.from({ length: wrappers }, (_, i) => <Litter key={i} x={DESK_X + 10 + (i % 3) * 7} y={GROUND - 42} kind="snack" rot={(i * 37) % 40 - 20} />)}
        <SideChair x={ME_X - 4} y={GROUND} h={30} />
        <Actor c={me} x={seated ? ME_X : keys(t, [[UP, ME_X], [UP + 0.4, ME_X - 16]], ease.out)} y={seated ? GROUND - lift : GROUND} pose={pose} expr={expr} noCane />
        <Bang t={t} t0={UP + 0.4} x={ME_X - 40} y={GROUND - 70} text="우두둑" size={13} color="#E0533F" dur={1} />
        <Zap t={t} t0={UP + 0.4} t1={9.4} x={ME_X - 26} y={GROUND - 60} />
        <Bubble t={t} t0={0.4} t1={2.4} at={ME_X} y={top - 12} text="딱 한 편만 더 보고…" size={12} />
        <Bubble t={t} t0={UP + 1.2} t1={9.4} at={ME_X - 16} y={GROUND - headH(me) - 12} text="아이고 허리야…" />
      </g>
    )
  },
}
