// 장면: 패션 감각이 늘었다 (좋은 일, 학생·어른, 10.5초, 11-30 · 10차 다시)
// 10차: 고른 옷을 갈아입지 않고 반짝이와 함께 옷이 손에서 사라졌음, 옷이 너무 작았음, 가게가 단순했음
// → 거울 앞에서 큰 옷을 몸에 대 봄 "음…" (고개 저음) → 다른 옷 "이거다!" → 탈의실에 들어가 커튼을 닫고 갈아입음
// → 새 옷(색이 확 다른 윗옷 + 밝은 바지)으로 나와 거울 앞에서 포즈 "오, 괜찮은데?" (거울 속 모습도 새 옷)
import { Actor, GROUND, headH, type Cast, type SceneDef } from './Stage'
import { ClothesShop, FullMirror } from './Backdrops8'
import { Bubble, Sparkle } from './Fx'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, STAND } from './poses'
import { atHome } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const TRY1 = 0.6, NO = 1.8, TRY2 = 2.8, YES = 3.6, GO = 4.6, IN = 5.6, CLOSED = 5.9, OPEN = 7.0, OUT = 7.3, BACK = 8.2, POSE = 8.4
const ME_X = 200, MIRROR_X = 264, BOOTH = 100 // 간판·마네킹을 가리지 않게

/** 옷걸이에 걸린 셔츠 (몸 앞에 댐, 원점 = 손). 10차: 몸통을 가릴 만큼 크게 */
function HangerShirt({ c }: { c: string }) {
  return <g strokeLinejoin="round" transform="scale(1.45)"><path d="M0 -4 V0 M-9 4 L0 0 L9 4" stroke={INK} strokeWidth="1" fill="none" /><path d="M-9 4 L-15 10 L-12 14 L-9 11 V34 H9 V11 L12 14 L15 10 L9 4 Q0 8 -9 4Z" fill={c} stroke={INK} strokeWidth="1.2" /><path d="M-3 6 L0 10 L3 6" stroke={INK} strokeWidth="0.8" fill="none" /><path d="M-6 18 h5 M-6 22 h5" stroke="rgba(42,33,24,0.25)" strokeWidth="0.8" /><rect x="5" y="12" width="5" height="7" rx="1" fill="#FFFFFF" stroke={INK} strokeWidth="0.5" /></g>
}

/** 개어 둔 옷 진열대 (원점 = 바닥 가운데) */
function FoldTable() {
  const cs = ['#F2C230', '#5E8FC9', '#F2708A', '#7FCB8A', '#FFFFFF', '#C77FD0']
  return (
    <g strokeLinejoin="round">
      <rect x="-30" y="-30" width="60" height="5" rx="1.5" fill="#C98B55" stroke={INK} strokeWidth="1.4" />
      <path d="M-26 -25 V0 M26 -25 V0" stroke="#8A5A34" strokeWidth="3" />
      {[-18, 0, 18].map((sx, j) => [0, 1, 2].map((i) => <rect key={`${j}${i}`} x={sx - 8} y={-36 - i * 5} width="16" height="5" rx="1.2" fill={cs[(j * 2 + i) % 6]} stroke={INK} strokeWidth="0.8" />))}
      <g transform="translate(20 -56)"><path d="M0 0 V8" stroke={INK} strokeWidth="0.8" /><rect x="-12" y="-8" width="24" height="10" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="1" /><text y="-0.8" textAnchor="middle" fontSize="5.6" fill="#fff">SALE</text></g>
    </g>
  )
}

export const fashion: SceneDef = {
  id: 'fashion',
  dur: 10.5,
  still: POSE + 0.5,
  draw: (t, cast) => {
    const base = atHome(cast[0])
    // 새 옷: 원래 윗옷 색과 확 다르게
    const warm = /^#(E|F|C)/i.test(base.outfit.topColor)
    const newColor = warm ? '#2E8A5A' : '#E0533F'
    const changed = t > OPEN
    const me: Cast = changed ? { ...base, outfit: { ...base.outfit, top: 'shirt', topColor: newColor, outer: 'none', bottom: 'pants', bottomColor: '#E8DCC0' } } : base
    const g = gaitOf(me)
    const meX = keys(t, [[GO, ME_X], [IN, BOOTH], [OUT, BOOTH], [BACK, ME_X]], ease.linear)
    const walking = (t > GO && t < IN) || (t > OUT && t < BACK)
    const flip = t > GO && t < IN
    const holdUp: SidePose = { ...STAND, head: 8, armN: [80, 70], armF: [-4, 10] }
    const shake = (tt: number): SidePose => ({ ...holdUp, head: 8 * Math.sin(tt * 12) })
    const nod = (tt: number): SidePose => ({ ...holdUp, head: 8 + 8 * Math.max(0, Math.sin(tt * 10)) })
    const carry: SidePose = { ...STAND, armN: [60, 40], armF: [-4, 10] }
    const model: SidePose = { ...STAND, lean: -4, head: -8, armN: [30, 120], armF: [-20, 20], legN: [10, 4, 0] }
    const pose = walking ? g.pose(t) : poseAt(t, [[0, STAND], [TRY1, holdUp], [NO, holdUp], [NO + 0.1, shake], [TRY2 - 0.3, shake], [TRY2, holdUp], [YES, holdUp], [YES + 0.1, nod], [GO - 0.2, nod], [GO, carry], [OUT, STAND], [BACK, STAND], [POSE, model]])
    const expr = pick<Expr>(t, [[0, 'normal'], [NO, 'normal'], [YES, 'happy'], [OUT, 'happy'], [POSE, 'tease']])
    const shirtC = t < TRY2 - 0.2 ? '#F2C230' : newColor
    const shirt = t > TRY1 - 0.2 && t < CLOSED ? <g transform="translate(-4 -10)"><HangerShirt c={shirtC} /></g> : undefined
    const top = GROUND - headH(me)
    // 탈의실 커튼
    const shut = seg(t, IN - 0.1, CLOSED) * (1 - seg(t, OPEN - 0.2, OPEN + 0.2))
    const inside = t > IN - 0.1 && t < OPEN + 0.2
    const sway = t > CLOSED && t < OPEN - 0.2 ? Math.sin(t * 9) * 2 : 0
    const BW = 46, BH = 128
    const showMe = !inside || shut < 0.95
    return (
      <g>
        <ClothesShop>
          {/* 탈의실 (뒤 벽 · 거울 · 고리 · 'FITTING') */}
          <g transform={`translate(${BOOTH} ${GROUND})`}>
            <rect x={-BW / 2} y={-BH} width={BW} height={BH} fill="#E8D8C8" stroke={INK} strokeWidth="1.6" />
            <rect x={-BW / 2 + 6} y={-BH + 18} width="12" height="40" rx="2" fill="#DDEBF2" stroke={INK} strokeWidth="0.9" />
            <circle cx={BW / 2 - 8} cy={-BH + 24} r="1.6" fill="#8A8F99" />
            <rect x="-24" y={-BH - 10} width="48" height="10" rx="2" fill="#2A2A3A" stroke={INK} strokeWidth="1.2" /><text y={-BH - 2.6} textAnchor="middle" fontSize="6" fill="#F7D3A0">FITTING</text>
          </g>
          {/* 거울: 비친 모습 (좌우를 뒤집어 나를 마주 봄) */}
          <FullMirror x={MIRROR_X} y={GROUND}>
            {Math.abs(meX - ME_X) < 4 && <g transform="translate(2 -8) scale(-0.62 0.62)"><Actor c={me} x={0} y={0} pose={pose} expr={expr} noCane holding={shirt} /></g>}
          </FullMirror>
        </ClothesShop>
        <g transform={`translate(34 ${GROUND})`}><FoldTable /></g>
        {showMe && <Actor c={me} x={meX} flip={flip} pose={pose} expr={expr} noCane holding={shirt} />}
        {/* 커튼 레일 + 커튼 (닫히면 사람을 가림) */}
        <g transform={`translate(${BOOTH} ${GROUND})`}>
          <path d={`M${-BW / 2 - 2} ${-BH + 2} H${BW / 2 + 2}`} stroke="#5A5A64" strokeWidth="2.4" />
          {(() => { const w = 8 + (BW - 8) * shut; return <path d={`M${-BW / 2} ${-BH + 3} H${-BW / 2 + w} ${Array.from({ length: 5 }, (_, i) => `Q${-BW / 2 + w + 3 + sway} ${-BH + 3 + (i + 0.5) * (BH - 6) / 5} ${-BW / 2 + w + sway * (i % 2)} ${-BH + 3 + (i + 1) * (BH - 6) / 5}`).join(' ')} H${-BW / 2}Z`} fill="#5E8FC9" stroke={INK} strokeWidth="1.4" /> })()}
          {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${-BW / 2 + 6 + i * (6 + 30 * shut) / 4 * 1.6} ${-BH + 6} V-4`} stroke="#3E6FA9" strokeWidth="1" opacity={0.6} />)}
        </g>
        {t > CLOSED + 0.3 && t < OPEN - 0.2 && <text x={BOOTH} y={GROUND - BH - 18} textAnchor="middle" fontSize="9" fill={INK} opacity={0.7}>부스럭부스럭</text>}
        {[0, 0.15, 0.3, 0.45].map((d, i) => <Sparkle key={i} t={t} t0={POSE + d} x={ME_X - 16 + i * 12} y={top + 10 + (i % 2) * 30} />)}
        <Bubble t={t} t0={NO} t1={TRY2} at={ME_X} y={top - 12} text="음…" />
        <Bubble t={t} t0={YES} t1={GO + 0.2} at={ME_X} y={top - 12} text="이거다!" />
        <Bubble t={t} t0={POSE + 0.2} t1={10.4} at={ME_X} y={top - 12} text="오, 괜찮은데?" />
      </g>
    )
  },
}
