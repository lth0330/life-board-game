// 장면: 소풍 날 비가 왔다 (안 좋은 일, 아이, 10.5초, 11-30). 맑은 공원 돗자리에 친구와 앉아 도시락을 엶 "와, 문어 소시지다!"
// → 먹구름이 몰려와 하늘이 어두워짐 "어? 하늘이…" → 코에 빗방울 톡 → 쏴아 비 → 도시락 뚜껑을 닫고 머리 위로 들고 큰 나무 밑으로 뛰어감
// → 나무 밑에서 젖은 채 비 맞는 돗자리를 바라봄 · 고개 푹 "소풍 망했다…"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Meadow } from './Backdrops7'
import { Lunchbox, PicnicMat } from './Props5'
import { Bubble, Sweat } from './Fx'
import { Drop, Exclaim } from './Fx2'
import { Storm } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { run, SLUMP, STAND } from './poses'
import { pal, withBag } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const OPEN = 0.8, CLOUD = 2.6, DROP = 3.8, RAIN = 4.4, RUN = 5.2, UNDER = 6.6, SAD = 7.4
const MAT_X = 196, ME_X = 176, FR_X = 226, TREE_X = 58

/** 먹구름 (11-30 다시: 구름이 이상했음) — 뒤쪽 어두운 덩어리 + 앞쪽 밝은 덩어리, 평평한 아랫면과 그늘, 윗면 빛. (x, y) = 아랫면 가운데 */
function RainCloud({ x, y, s = 1, id }: { x: number; y: number; s?: number; id: string }) {
  const back: [number, number, number][] = [[-30, -10, 13], [-12, -22, 17], [10, -26, 19], [30, -14, 14], [44, -6, 9], [-42, -4, 9]]
  const front: [number, number, number][] = [[-22, -8, 11], [-4, -16, 14], [18, -14, 13], [34, -6, 9]]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E98AC" /><stop offset="1" stopColor="#5E6880" /></linearGradient></defs>
      {/* 테두리 한 겹 (덩어리 바깥선) */}
      {back.map(([cx, cy, r], i) => <circle key={`o${i}`} cx={cx} cy={cy} r={r + 1.4} fill={INK} />)}
      <rect x="-50" y="-6" width="102" height="8" rx="4" fill={INK} />
      {back.map(([cx, cy, r], i) => <circle key={`b${i}`} cx={cx} cy={cy} r={r} fill="#6A7488" />)}
      <rect x="-48.6" y="-5" width="99" height="5.6" rx="2.8" fill="#5A6478" />
      {front.map(([cx, cy, r], i) => <circle key={`f${i}`} cx={cx} cy={cy} r={r} fill={`url(#${id})`} />)}
      {/* 윗면 빛 · 아랫면 그늘 줄 */}
      <path d="M-14 -30 q8 -6 16 -2 M14 -38 q8 -3 14 2 M-34 -18 q5 -4 10 -2" stroke="#B9C2D2" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M-44 0 H48" stroke="#4A5468" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

export const picnicRain: SceneDef = {
  id: 'picnicRain',
  dur: 10.5,
  still: RAIN + 0.4,
  draw: (t, cast) => {
    const me = withBag(cast[0]), fr = withBag(pal(cast, 1)) // 소풍이라 가방
    const sitF: SidePose = { lean: 8, head: 2, armN: [50, 80], armF: [44, 80], legN: [80, 150, 0], legF: [76, 150, 0] }
    const lookUp: SidePose = { ...sitF, head: -24, lean: -4 }
    const cover: SidePose = { ...STAND, head: 4, armN: [160, 40], armF: [150, 40] } // 도시락을 머리 위로
    const running = t > RUN && t < UNDER
    const meX = t < RUN ? ME_X : keys(t, [[RUN, ME_X], [UNDER, TREE_X + 12]], ease.inOut)
    const frX = t < RUN ? FR_X : keys(t, [[RUN + 0.2, FR_X], [UNDER + 0.2, TREE_X + 46]], ease.inOut)
    const standing = t > RUN - 0.3
    const runCover = (tt: number): SidePose => ({ ...run(tt), armN: [160, 40], armF: [150, 40] })
    const mePose = running ? runCover(t) : standing ? poseAt(t, [[RUN - 0.3, cover], [UNDER, cover], [UNDER + 0.4, STAND], [SAD, STAND], [SAD + 0.4, SLUMP]]) : poseAt(t, [[0, sitF], [CLOUD, sitF], [CLOUD + 0.4, lookUp], [RUN - 0.3, lookUp]])
    const frPose = t > RUN + 0.2 && t < UNDER + 0.2 ? runCover(t + 0.2) : standing ? (t > SAD ? SLUMP : cover) : t > CLOUD + 0.2 ? lookUp : sitF
    const meExpr = pick<Expr>(t, [[0, 'happy'], [CLOUD + 0.2, 'normal'], [DROP, 'surprised'], [UNDER, 'sad']])
    const sitY = GROUND - 4
    const meY = standing ? GROUND : sitY
    const dark = seg(t, CLOUD, RAIN)
    const rain = seg(t, RAIN - 0.2, RAIN + 0.6)
    const cloudX = keys(t, [[CLOUD - 0.6, -210], [RAIN, 130]], ease.out)
    const lunchOpen = seg(t, OPEN, OPEN + 0.5) * (1 - seg(t, RUN - 0.6, RUN - 0.3))
    const box = (o: number) => <g transform="translate(0 2)"><Lunchbox open={o} /></g>
    const top = meY - headH(me) + (standing ? 0 : 20)
    return (
      <g>
        <Meadow dark={dark} />
        {/* 몰려오는 먹구름 */}
        <RainCloud x={cloudX} y={44} s={1.05} id="pr-c1" />
        <RainCloud x={cloudX + 130} y={34} s={0.85} id="pr-c2" />
        <RainCloud x={cloudX - 120} y={38} s={0.75} id="pr-c3" />
        <PicnicMat x={MAT_X} y={GROUND + 4} w={120} wet={seg(t, RAIN, RAIN + 3)} />
        {/* 돗자리 위 도시락 (앉아 있을 때는 무릎 앞에) */}
        {!standing && <g transform={`translate(${ME_X + 22} ${GROUND})`}>{box(lunchOpen)}</g>}
        {!standing && <g transform={`translate(${FR_X - 22} ${GROUND})`}>{box(lunchOpen)}</g>}
        <Actor c={fr} x={frX} y={t > RUN - 0.3 ? GROUND : sitY} flip={t < UNDER + 0.2} pose={frPose} expr={t > DROP ? 'sad' : 'happy'} noCane holding={standing ? box(0) : undefined} />
        <Actor c={me} x={meX} y={meY} flip={running} pose={mePose} expr={meExpr} noCane holding={standing ? box(0) : undefined} />
        <Drop t={t} t0={DROP - 0.45} x={ME_X + 12} y0={0} y1={top + 18} />
        {rain > 0 && <g opacity={rain}><Storm t={t} power={0.6} /></g>}
        <Exclaim t={t} t0={DROP} x={ME_X + 4} y={top - 6} />
        {t > UNDER && <Sweat t={t} t0={UNDER + 0.2} x={meX - 16} y={top + 14} dur={2} />}
        <Bubble t={t} t0={OPEN + 0.4} t1={CLOUD + 0.2} at={ME_X} y={top - 12} text="와, 문어 소시지다!" size={12} />
        <Bubble t={t} t0={CLOUD + 0.5} t1={DROP} at={ME_X} y={top - 12} text="어? 하늘이…" />
        <Bubble t={t} t0={RAIN} t1={UNDER} at={frX} tail="right" y={GROUND - headH(fr) - 12} text="비다! 뛰어!" />
        <Bubble t={t} t0={SAD + 0.4} t1={10.4} at={meX} tail="right" y={GROUND - headH(me) - 12} text="소풍 망했다…" />
      </g>
    )
  },
}
