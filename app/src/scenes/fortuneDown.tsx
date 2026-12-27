// 장면: 운세가 나빠지는 일 (안 좋은 일, 모든 나이, 9초, 11-30). 밤 침실, 사건 문장의 이유에 따라 셋 중 하나
// 검은 고양이: 창밖 난간을 검은 고양이가 천천히 지나가며 눈이 번쩍 "야옹…" → 소름 · 덜덜 "으… 불길해"
// 거울: 거울 앞에서 머리를 만지다 팔꿈치로 툭 → 거울에 금 "쨍!" → "7년 동안 재수 없다던데…"
// 불길한 꿈: 침대에 누워 자는데 머리 위 먹구름 꿈(떨어지는 꿈) → 벌떡 일어나 앉음 "헉!" 땀 → "꿈이 이상해…"
// 공통 끝: 머리 위에 '운세 ↓' 표시가 쑥 내려감
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Bedroom, FullMirror } from './Backdrops8'
import { Bed } from './Backdrops5'
import { Window } from './Backdrops4'
import { Bang, Bubble, Sweat } from './Fx'
import { Exclaim, Shiver } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, STAND } from './poses'
import { atHome } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const DOWN = 6.4 // '운세 ↓'

/** 머리 위 운세 게이지가 내려감 (보라 화살표 + 글씨) */
function FortuneArrow({ t, x, y }: { t: number; x: number; y: number }) {
  if (t < DOWN) return null
  const k = ease.out(seg(t, DOWN, DOWN + 0.6))
  return <g transform={`translate(${x} ${y + k * 10})`} opacity={Math.min(1, seg(t, DOWN, DOWN + 0.3))}><rect x="-22" y="-10" width="44" height="18" rx="9" fill="#5A3A7A" stroke={INK} strokeWidth="1.4" /><text x="-4" y="3.6" textAnchor="middle" fontSize="9" fill="#FFFFFF">운세</text><path d="M12 -5 V4 M8 0 L12 5 L16 0" stroke="#C9A8FF" strokeWidth="2" fill="none" strokeLinecap="round" /></g>
}

/** 검은 고양이 (옆모습, 난간 위를 걸음). eyes = 눈 빛남 */
function BlackCat({ t, eyes }: { t: number; eyes: number }) {
  const s = Math.sin(t * 8)
  return (
    <g strokeLinejoin="round">
      <path d={`M14 -10 Q24 -20 ${22 + 3 * Math.sin(t * 2)} -30`} stroke="#1A1A22" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-10" rx="14" ry="7" fill="#1A1A22" stroke="#9AA8D0" strokeWidth="0.9" />
      {[-9, -4, 5, 10].map((lx, i) => <path key={i} d={`M${lx} -5 L${lx + (i % 2 ? s : -s) * 2} 0`} stroke="#1A1A22" strokeWidth="2.6" strokeLinecap="round" />)}
      <circle cx="-14" cy="-16" r="7" fill="#1A1A22" stroke="#9AA8D0" strokeWidth="0.9" />
      <path d="M-19 -21 L-20 -28 L-15 -22 M-11 -22 L-8 -28 L-9 -20" fill="#1A1A22" stroke="#9AA8D0" strokeWidth="0.9" />
      <ellipse cx="-17" cy="-16" rx="1.6" ry={1.6 * (0.4 + eyes)} fill={eyes > 0.5 ? '#FFE27A' : '#C9C2B4'} />
      {eyes > 0.5 && <circle cx="-17" cy="-16" r="4" fill="#FFE27A" opacity="0.3" />}
    </g>
  )
}

export const fortuneDown: SceneDef = {
  id: 'fortuneDown',
  dur: 9,
  still: 3.4,
  draw: (t, cast, text) => {
    const me = atHome(cast[0])
    const kind = /고양이/.test(text) ? 'cat' : /거울/.test(text) ? 'mirror' : 'dream'
    const top = GROUND - 4 - headH(me)
    if (kind === 'dream') {
      // ── 불길한 꿈 ──
      const BX0 = 60, BX1 = 230, MT = GROUND - 34
      const hh = headH(me), feetX = BX0 + 12 + hh, bodyY = MT - 12
      const UP = 4.0
      const sit = t > UP
      const sitPose: SidePose = { lean: 8, head: -6, armN: [40, 40], armF: [34, 40], legN: [88, 0, 0], legF: [86, 0, 0] }
      const dreamK = ease.back(seg(t, 1.0, 1.4)) * (1 - seg(t, UP - 0.2, UP))
      return (
        <g>
          <Bedroom night={1}><Window x={232} y={26} w={56} h={46} id="fd-win" night view="trees" curtain="#5E5A8A" /></Bedroom>
          <Bed x0={BX0} x1={BX1} top={MT} quilt="#7A8AC9" />
          {sit
            ? <Actor c={me} x={BX0 + 40} y={MT + 2} pose={sitPose} expr={t < 5.6 ? 'surprised' : 'sad'} noCane />
            : <Actor c={me} x={feetX} y={bodyY} rot={-90} pose={{ ...STAND, head: -4, armN: [4, 6], armF: [-2, 6] }} expr={t > 2.6 ? 'sad' : 'sleep'} noCane />}
          {/* 이불 (누워 있을 땐 몸을 덮음) */}
          {!sit && <path d={`M${feetX - hh * 0.55} ${MT + 3} V${MT - 16} Q${feetX - hh * 0.5} ${MT - 22} ${feetX - hh * 0.4} ${MT - 21} H${feetX - 6} Q${feetX + 12} ${MT - 22} ${feetX + 14} ${MT - 6} L${feetX + 16} ${MT + 8} H${feetX - hh * 0.55}Z`} fill="#7A8AC9" stroke={INK} strokeWidth="2" />}
          {/* 꿈 풍선: 먹구름 속에서 아래로 떨어지는 나 */}
          {dreamK > 0.01 && <g transform={`translate(${BX0 + 60} 52) scale(${dreamK})`}>
            <ellipse rx="40" ry="26" fill="#4A4E66" stroke={INK} strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx="-36" cy="26" r="3" fill="#4A4E66" stroke={INK} strokeWidth="1.2" /><circle cx="-44" cy="34" r="2" fill="#4A4E66" stroke={INK} strokeWidth="1.2" />
            <path d="M-26 -14 L-14 6 M-20 -18 L-6 2" stroke="#8A8EA6" strokeWidth="1.4" />
            <g transform={`translate(${8} ${-14 + ((t * 30) % 30)})`}><circle r="5" fill="#F4D9A8" stroke={INK} strokeWidth="0.8" /><path d="M-6 6 L0 4 L6 6 M-5 2 L-10 -4 M5 2 L10 -4" stroke="#F4D9A8" strokeWidth="2.4" strokeLinecap="round" /></g>
            <text x="20" y="18" fontSize="8" fill="#FFFFFF">으악~</text>
          </g>}
          <Bang t={t} t0={UP} x={BX0 + 70} y={top + 30} text="헉!" size={16} dur={0.8} />
          {sit && <Sweat t={t} t0={UP} x={BX0 + 22} y={MT - headH(me) + 40} dur={2.4} />}
          <FortuneArrow t={t} x={BX0 + 90} y={MT - headH(me) + 30} />
          <Bubble t={t} t0={5.4} t1={8.9} at={BX0 + 40} y={MT - headH(me) - 4} text="꿈이 이상해…" />
        </g>
      )
    }
    if (kind === 'mirror') {
      // ── 거울 ──
      const MX = 150, MIR = 196, BUMP = 2.6
      const comb = (tt: number): SidePose => ({ ...STAND, head: -6, armN: [150, 100 + 8 * Math.sin(tt * 8)], armF: [-4, 10] })
      const elbow: SidePose = { ...STAND, lean: -4, head: -10, armN: [100, 130], armF: [-4, 10] }
      const pose = poseAt(t, [[0, comb], [BUMP - 0.3, comb], [BUMP, elbow], [BUMP + 0.4, { ...STAND, lean: -8, head: -4, armN: [40, 100], armF: [36, 100] }]])
      const expr = pick<Expr>(t, [[0, 'happy'], [BUMP, 'surprised'], [BUMP + 1.4, 'sad']])
      const crack = seg(t, BUMP, BUMP + 0.3)
      return (
        <g>
          <Bedroom night={0.6}><Window x={30} y={74} w={50} h={40} id="fd-win2" night view="trees" curtain="#5E5A8A" /></Bedroom>
          <FullMirror x={MIR} y={GROUND - 4} crack={crack}>
            <g transform="translate(2 -8) scale(-0.62 0.62)"><Actor c={me} x={0} y={0} pose={pose} expr={expr} noCane /></g>
          </FullMirror>
          <Actor c={me} x={MX} y={GROUND - 4} pose={pose} expr={expr} noCane caneLean />
          <Bang t={t} t0={BUMP} x={MIR} y={GROUND - 80} text="쨍!" size={16} color="#5E8FC9" dur={0.8} />
          <Exclaim t={t} t0={BUMP + 0.1} x={MX - 6} y={top - 6} />
          <FortuneArrow t={t} x={MX + 44} y={top + 16} />
          <Bubble t={t} t0={0.4} t1={BUMP} at={MX} y={top - 12} text="오늘 머리 잘 됐네~" size={12} />
          <Bubble t={t} t0={BUMP + 1.2} t1={8.9} at={MX} y={top - 12} text="7년 동안 재수 없다던데…" size={11} />
        </g>
      )
    }
    // ── 검은 고양이 ── (10차: 방이 텅 비고 고양이가 작아 무슨 일인지 몰랐음 → 침대·협탁 스탠드·옷장·러그, 고양이 크게)
    // 자기 전 커튼을 치러 창가로 → 창밖 난간에 큰 검은 고양이가 걸어와 멈춰 이쪽을 보며 눈이 번쩍 "야옹…" → 깜짝 뒷걸음
    // → 고양이가 지나가고, 오들오들 커튼을 확 닫음 → "으… 불길해" · 운세 ↓
    const WX = 168, WY = 18, WW = 128, WH = 86
    const MX0 = 70, MX = 142
    const walkIn = t > 0.2 && t < 1.6
    const mx = keys(t, [[0.2, MX0], [1.6, MX], [2.9, MX], [3.2, MX - 12], [4.8, MX - 12], [5.2, MX]], ease.inOut)
    const catX = keys(t, [[0.6, WX + WW + 40], [2.4, WX + 74], [4.4, WX + 74], [6.6, WX - 50]], ease.inOut)
    const catWalk = (t > 0.6 && t < 2.4) || t > 4.4
    const eyes = seg(t, 2.6, 2.8) * (1 - seg(t, 4.0, 4.3))
    const close = ease.inOut(seg(t, 5.2, 5.9))
    const reach: SidePose = { ...STAND, head: -6, armN: [120, 20], armF: [-4, 10] }
    const look: SidePose = { ...STAND, head: -12, armN: [60, 30], armF: [-4, 10] }
    const shiver: SidePose = { ...STAND, head: 8, armN: [50, 120], armF: [46, 124] } // 팔짱 끼듯 오들오들
    const pull: SidePose = { ...STAND, lean: -6, head: 4, armN: [110, 10], armF: [46, 124] }
    const cold = (t > 3.3 && t < 4.9) || t > 6.2
    const g = gaitOf(me)
    const pose = walkIn ? g.pose(t) : poseAt(t, [[1.6, reach], [2.4, reach], [2.7, look], [2.9, look], [3.2, shiver], [4.8, shiver], [5.1, pull], [5.9, pull], [6.2, shiver]])
    const expr = pick<Expr>(t, [[0, 'normal'], [2.6, 'surprised'], [3.6, 'sad']])
    // top: 위에서 구함 (GROUND - 4 - 키)
    const panel = (side: 0 | 1) => {
      const w = 16 + close * (WW / 2 - 14)
      const x = side === 0 ? WX - 4 : WX + WW + 4 - w
      return <g key={side}><rect x={x} y={WY - 4} width={w} height={WH + 10} fill="#5E5A8A" stroke={INK} strokeWidth="1.6" />{Array.from({ length: Math.max(2, Math.round(w / 8)) }, (_, i) => <path key={i} d={`M${x + 4 + i * 8} ${WY} V${WY + WH + 4}`} stroke="#4A4672" strokeWidth="1.2" />)}</g>
    }
    return (
      <g>
        <Bedroom night={1}>
          {/* 큰 창 + 바깥 난간 (고양이가 걷는 곳) */}
          <g transform={`translate(${WX} ${WY})`}><rect width={WW} height={WH} rx="3" fill="#4A5C8E" stroke={INK} strokeWidth="2.2" /><circle cx="104" cy="18" r="10" fill="#FFF3A6" /><circle cx="99" cy="15" r="9" fill="#4A5C8E" />{[[20, 14], [50, 26], [70, 10], [86, 34]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r="1" fill="#fff" />)}{/* 먼 지붕들 */}<path d="M0 60 L14 50 L28 60 L40 52 L56 60 L74 48 L92 60 L108 52 L128 60 V70 H0Z" fill="#141C30" /><rect y="68" width={WW} height="4" fill="#5A5A6A" /><path d={`M0 72 H${WW} M10 72 V${WH} M40 72 V${WH} M70 72 V${WH} M100 72 V${WH}`} stroke="#4A4A5A" strokeWidth="2" /></g>
          <clipPath id="fd-catclip"><rect x={WX} y={WY} width={WW} height={WH} rx="3" /></clipPath>
          <g clipPath="url(#fd-catclip)"><g transform={`translate(${catX} ${WY + 70}) scale(1.6)`}><BlackCat t={catWalk ? t : 0} eyes={eyes} /></g></g>
          <g transform={`translate(${WX} ${WY})`}><path d={`M${WW / 2} 0 V${WH} M0 ${WH / 2} H${WW}`} stroke="#E8E2D6" strokeWidth="2.6" /><rect width={WW} height={WH} rx="3" fill="none" stroke={INK} strokeWidth="2.2" /><rect x="-4" y={WH} width={WW + 8} height="5" rx="1.5" fill="#E9E2D2" stroke={INK} strokeWidth="1.2" /></g>
          {/* 커튼 봉 + 커튼 (끝에 닫힘) */}
          <rect x={WX - 8} y={WY - 7} width={WW + 16} height="4" rx="2" fill="#8A6A4A" stroke={INK} strokeWidth="1" />
          {panel(0)}{panel(1)}
        </Bedroom>
        {/* 러그 · 침대 · 협탁 스탠드 */}
        <ellipse cx="120" cy={GROUND + 6} rx="70" ry="7" fill="#8A7AB0" stroke={INK} strokeWidth="1.2" opacity="0.9" />
        <Bed x0={14} x1={92} top={GROUND - 32} quilt="#7A8AC9" />
        <g transform={`translate(110 ${GROUND - 4})`}><rect x="-12" y="-26" width="24" height="26" fill="#B07A44" stroke={INK} strokeWidth="1.6" /><path d="M-12 -14 H12" stroke={INK} strokeWidth="1" /><circle cx="0" cy="-8" r="1.4" fill={INK} /><circle cx="0" cy="-20" r="1.4" fill={INK} /><path d="M-2 -26 V-38" stroke={INK} strokeWidth="1.6" /><path d="M-9 -38 L-6 -50 H6 L9 -38Z" fill="#FFE9A8" stroke={INK} strokeWidth="1.4" /></g>
        {/* 12-27 사용자: 몸은 옮겨 갔는데 떨림 선은 제자리에 남아 보임 → 선을 몸 양옆에 맞추고 몸도 같이 떨게 */}
        <Actor c={me} x={mx + (cold ? Math.sin(t * 34) * 1.1 : 0)} y={GROUND - 4} pose={pose} expr={expr} noCane caneLean />
        {cold && <Shiver t={t} x={mx} y={top + 14} h={30} />}
        <Exclaim t={t} t0={2.7} x={mx + 2} y={top - 6} />
        <FortuneArrow t={t} x={mx + 44} y={top + 16} />
        <Bubble t={t} t0={2.7} t1={4.2} at={catX - 22} tail="right" y={WY + 22} text="야옹…" />
        <Bubble t={t} t0={6.0} t1={8.9} at={mx} y={top - 12} text="으… 불길해" />
      </g>
    )
  },
}
