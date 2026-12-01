// 10차: 마당 흙바닥이 툇마루를 덮어 허공에 앉은 듯 보였음 → Yard 그리는 순서 고침, 처마 아래엔 비가 안 들이침
// 장면: 관절이 쑤신다 (안 좋은 일, 노인, 10초, 11-30). 마당 툇마루에 걸터앉아 무릎을 주무름 "아이고 무릎이야…"
// → 하늘을 올려다봄, 먹구름이 몰려옴 "비가 오려나…" → 정말 비가 쏴아 → 허허 웃으며 "역시 내 무릎이 맞혔네!" (쑤심 표시는 계속)
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Yard } from './Backdrops7'
import { Bubble } from './Fx'
import { Storm, Zap } from './Fx3'
import { INK, keys, pick, poseAt, seg } from './kit'
import { SIT_LEGS, sitLift } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const LOOK = 3.2, CLOUD = 3.6, RAIN = 5.8, LAUGH = 7.2
const ME_X = 110, SEAT = 22

export const jointPain: SceneDef = {
  id: 'jointPain',
  dur: 10,
  still: 1.6,
  draw: (t, cast) => {
    const me = cast[0]
    const lift = sitLift(me, SEAT)
    const rub = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 30, head: 18, armN: [64 + 6 * Math.sin(tt * 9), 20], armF: [58, 26 + 6 * Math.sin(tt * 9 + 1)] })
    const look: SidePose = { ...SIT_LEGS, lean: -2, head: -24, armN: [50, 30], armF: [44, 34] }
    const laugh = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -6 + 3 * Math.sin(tt * 10), head: -10, armN: [64, 24], armF: [40, 100] })
    const pose = poseAt(t, [[0, rub], [LOOK - 0.2, rub], [LOOK, look], [LAUGH - 0.2, look], [LAUGH, laugh]])
    const expr = pick<Expr>(t, [[0, 'sad'], [LOOK, 'normal'], [RAIN, 'surprised'], [LAUGH, 'happy']])
    const dark = seg(t, CLOUD, RAIN)
    const top = GROUND - lift - (headH(me) - 22)
    const cx = keys(t, [[CLOUD - 0.4, -120], [RAIN, 120]])
    return (
      <g>
        <Yard />
        <rect width="320" height="180" fill="#3E4A5C" opacity={0.3 * dark} />
        {/* 몰려오는 먹구름 두 덩어리 */}
        {[0, 1].map((i) => <g key={i} transform={`translate(${cx + i * 120} ${26 + i * 6}) scale(${1 - i * 0.2})`}>{[[-24, 0, 14], [-6, -8, 18], [14, -4, 16], [30, 2, 11]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r + 1.4} fill={INK} />)}{[[-24, 0, 14], [-6, -8, 18], [14, -4, 16], [30, 2, 11]].map(([x, y, r], k) => <circle key={`f${k}`} cx={x} cy={y} r={r} fill={k % 2 ? '#7A8498' : '#6A7488'} />)}<rect x="-38" y="2" width="80" height="10" rx="5" fill="#5A6478" /></g>)}
        <Actor c={me} x={ME_X} y={GROUND - lift} pose={pose} expr={expr} noCane caneLean />
        {/* 무릎 쑤심 표시 */}
        <Zap t={t} t0={0.3} t1={LOOK} x={ME_X + 26} y={GROUND - 30} />
        <Zap t={t} t0={LAUGH + 0.6} t1={9.9} x={ME_X + 26} y={GROUND - 30} />
        {/* 10차: 처마 아래(툇마루·집 앞)엔 비가 들이치지 않게 */}
        <mask id="jp-eave"><rect width="320" height="180" fill="#fff" /><rect x="-10" y="60" width="162" height={GROUND - 58} fill="#000" /></mask>
        {t > RAIN && <g opacity={seg(t, RAIN, RAIN + 0.6)} mask="url(#jp-eave)"><Storm t={t} power={0.55} /></g>}
        <Bubble t={t} t0={0.5} t1={LOOK} at={ME_X} y={top - 12} text="아이고 무릎이야…" size={12} />
        <Bubble t={t} t0={CLOUD + 0.4} t1={RAIN} at={ME_X} y={top - 12} text="비가 오려나…" />
        <Bubble t={t} t0={LAUGH + 0.2} t1={9.9} at={ME_X} y={top - 12} text="역시 내 무릎이 맞혔네!" size={11} />
      </g>
    )
  },
}
