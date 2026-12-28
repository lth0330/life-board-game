// 10차: 걸을 때만 지팡이가 나타나 친구 → 나에게로 옮겨 가는 듯 보였음 → 둘 다 지팡이 없이 (집 안, 친구는 두 손으로 상자)
// 장면: 옛 친구가 놀러 옴 (좋은 일, 노년, 10.5초, 11-30 · 다시: 거실 벽 문이 어색 → 아파트 현관 배경). "딩동~" → 현관문이 열리고 옛 친구가 귤 상자를 들고 "나 왔네!"
// → "아니 이게 누구야!" 반갑게 다가가 서로 끌어안음 · 하트 → 상자를 건넴 "자네 좋아하는 귤일세" → 받음
// → 머리 위에 옛 교복 단체 사진 (생각 풍선) "우리 학교 다닐 때 기억나?" → 둘이 크게 웃음 "하하하!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Entryway } from './Backdrops6'
import { CardBox } from './Props3'
import { Photo } from './Props4'
import { Bang, Bubble} from './Fx'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, STAND } from './poses'
import { pal } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const BELL = 0.4, OPEN = 1.2, WOW = 2.8, HUG = 4.2, GIFT = 5.8, MEMORY = 7.2, LAUGH = 9.2
const DOOR = 222, ME0 = 70, ME1 = 128, FR1 = 184

/** 귤 상자 (두 손으로 듦, 원점 = 손) */
function OrangeBox() {
  return <g transform="translate(4 10)"><CardBox w={24} h={14} />{[-7, -1, 5].map((ox) => <circle key={ox} cx={ox} cy="-15" r="3.4" fill="#F2A33A" stroke={INK} strokeWidth="0.8" />)}<path d="M-1 -18.4 l1.4 -1.4" stroke="#4E8A3A" strokeWidth="1" /></g>
}

export const oldFriend: SceneDef = {
  id: 'oldFriend',
  dur: 10.5,
  still: HUG + 0.6,
  draw: (t, cast) => {
    const me = cast[0], fr = pal(cast, 1)
    const open = ease.out(seg(t, OPEN, OPEN + 0.5)) * (1 - seg(t, HUG + 1, HUG + 1.5))
    // 친구: 문에서 들어와 한 걸음 → 마주 섬
    const fg = gaitOf(fr), mg = gaitOf(me)
    const frX = keys(t, [[OPEN + 0.3, DOOR], [WOW, FR1]], ease.linear)
    const frWalk = t > OPEN + 0.3 && t < WOW
    const meX = keys(t, [[WOW + 0.6, ME0], [HUG, ME1]], ease.linear)
    const meWalk = t > WOW + 0.6 && t < HUG
    const hug: SidePose = { ...STAND, lean: 4, armN: [82, 10], armF: [72, 14] } // 12-28: 얼굴이 겹쳐서 서로 팔을 붙잡고 반김
    const give: SidePose = { ...STAND, lean: 10, armN: [74, 30], armF: [70, 34] }
    const laugh = (tt: number): SidePose => ({ ...STAND, lean: -6, head: -10, armN: [40, 100 + 10 * Math.sin(tt * 12)], armF: [30, 40], bob: -Math.abs(Math.sin(tt * 10)) * 2 })
    const wave: SidePose = { ...STAND, armN: [150, 20] }
    const frHasBox = t < GIFT + 0.4
    const frPose = frWalk ? fg.pose(t) : poseAt(t, [[WOW, frHasBox ? give : STAND], [HUG, give], [HUG + 0.2, hug], [GIFT - 0.3, hug], [GIFT, give], [GIFT + 0.6, give], [GIFT + 0.9, STAND], [LAUGH, STAND], [LAUGH + 0.2, laugh]])
    const mePose = meWalk ? mg.pose(t) : poseAt(t, [[0, STAND], [OPEN + 0.4, STAND], [OPEN + 0.8, wave], [WOW + 0.4, wave], [WOW + 0.6, STAND], [HUG, STAND], [HUG + 0.2, hug], [GIFT - 0.3, hug], [GIFT + 0.3, give], [MEMORY, give], [LAUGH, give], [LAUGH + 0.2, laugh]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [OPEN + 0.5, 'surprised'], [WOW, 'happy'], [GIFT + 0.4, 'happy'], [MEMORY, 'happy'], [LAUGH, 'happy']])
    const mine = t > GIFT + 0.4
    const think = ease.back(seg(t, MEMORY, MEMORY + 0.4)) * (1 - seg(t, LAUGH + 0.4, LAUGH + 0.8))
    const top = GROUND - headH(me), ftop = GROUND - headH(fr)
    return (
      <g>
        <Entryway open={open} />
        {t > OPEN + 0.3 && <Actor c={fr} x={frX} flip pose={frPose} expr={t > LAUGH ? 'happy' : 'happy'} noCane holding={frHasBox ? <OrangeBox /> : undefined} />}
        <Actor c={me} x={meX} pose={mePose} expr={meExpr} noCane holding={mine ? <OrangeBox /> : undefined} />
        {/* 생각 풍선: 옛 교복 단체 사진 */}
        {think > 0.01 && <g transform={`translate(70 76) scale(${think})`}>
          <ellipse rx="34" ry="24" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" strokeDasharray="4 3" />
          <g transform="scale(2.4)"><Photo kind="school" old w={22} h={15} /></g>
          <circle cx="38" cy="22" r="3" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" /><circle cx="48" cy="28" r="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" />
        </g>}
        <Bang t={t} t0={BELL} x={DOOR} y={GROUND - 118} text="딩동~" size={14} color="#5E8FC9" dur={0.9} />
        <Bubble t={t} t0={OPEN + 0.6} t1={WOW} at={frX} tail="right" y={ftop - 12} text="나 왔네!" />
        <Bubble t={t} t0={WOW} t1={HUG + 0.2} at={meX} y={top - 12} text="아니 이게 누구야!" />
        <Bubble t={t} t0={GIFT - 0.2} t1={MEMORY - 0.1} at={FR1} tail="right" y={ftop - 12} text="자네 좋아하는 귤일세" size={12} />
        <Bubble t={t} t0={MEMORY + 0.3} t1={LAUGH} at={FR1} tail="right" y={ftop - 12} text="학교 다닐 때 기억나?" size={12} />
        <Bubble t={t} t0={LAUGH + 0.2} t1={10.4} at={ME1} y={top - 12} text="하하하! 그럼!" />
      </g>
    )
  },
}
