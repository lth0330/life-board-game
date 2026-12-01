// 2차 콘티 묶음 B — 청년 장면 9개 (11-30, docs/17-scene-plan.md)
// 책을 한 권도 안 읽음 · 첫 월급으로 옷 · 자취방 돈 문제(보증금/월세) · 야근 · 혼자 여행 · 친구 결혼식 축의금 · 단기 알바 · 장학금(받음/놓침) · 대출 끝(배너)
// 11-30 8차: 자취방·장학금 말고 7개를 다시 만듦 — 폰은 가슴 앞(얼굴에 붙이지 않음), 물건은 손에서 손으로 주고받기, 새 배경(혼자 사는 방·옷 가게·기차)
import { Actor, FrontActor, GROUND, H, W, headH, partnerOf, type Cast, type SceneDef } from './Stage'
import { AptCorridor, Bank, GiftDesk, NightOffice, WeddingLobby } from './Backdrops10'
import { OneRoom, ScholarHall } from './Backdrops12'
import { Boutique, OldTownStreet, ReadingRoom, StandMirror, TrainCar, TrainSeat } from './Backdrops13'
import { Bed } from './Backdrops5'
import { BookStack, Contract, PhoneZoom } from './Props5'
import { Envelope } from './Props4'
import { CardBox } from './Props3'
import { Phone } from './Props2'
import { Bang, Bubble, Sparkle, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { Confetti, Flash, Zzz } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { aimArm, BOW, CHEER, gaitOf, handAt, HOLD_HEAD, mouthAt, rotPt, SIT_LEGS, sitLift, SLUMP, STAND } from './poses'
import { pal } from './people'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const LANDLADY: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'curly', hairColor: '#5A3A21', top: 'shirt', topColor: '#F7D3A0', outer: 'cardigan', outerColor: '#8A5A7A', bottom: 'pants', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 58 }
const CLERK: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bun', hairColor: '#2A1E17', top: 'tie', topColor: '#FFFFFF', outer: 'vest', outerColor: '#2E6FD8', bottomColor: '#2A2A3A' }, age: 30 }
const SHOP_CLERK: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'pony', hairColor: '#3A2A1A', top: 'shirt', topColor: '#2A2A3A', bottom: 'skirt', bottomColor: '#2A2A3A', shoes: 'loafers', shoesColor: '#2A2118' }, age: 28 }
const COWORKER: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#2A1E17', top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#5A5A6A', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 44 }
const RECEPTION: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#2A1E17', top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#2A2A3A', bottomColor: '#2A2A3A', shoes: 'loafers', shoesColor: '#2A2118' }, age: 30 }
const CUSTOMER_HOME: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bun', hairColor: '#5A3A21', top: 'hoodie', topColor: '#C9B8E8', bottom: 'track', bottomColor: '#5A5A6A', shoes: 'sneakers', shoesColor: '#FFFFFF' }, age: 33 }

/** 폰을 가슴 앞에 들고 고개를 숙여 화면을 봄 (7차 기준). 두 손 다 폰 쪽 */
function phoneLook(c: Cast, base: SidePose, x: number, y: number, flip = false): SidePose {
  const hh = headH(c), d = flip ? -1 : 1
  const m = mouthAt(c, { ...base, head: 20 }, x, y, flip)
  const tgt: [number, number] = [m[0] + d * hh * 0.1, m[1] + hh * 0.26]
  return aimArm(c, aimArm(c, { ...base, head: 20 }, x, y, flip, tgt), x, y, flip, [tgt[0] - d * 2, tgt[1] + 2], true)
}
/** 머리 꼭대기 y (앉거나 기댄 자세도): 입 위치에서 머리 높이만큼 */
const headTop = (c: Cast, pose: SidePose, x: number, y: number, flip = false) => mouthAt(c, pose, x, y, flip)[1] - headH(c) * 0.36
const PHONE = <g transform="translate(0 4) rotate(-8)"><Phone /></g>
/** 쇼핑백 (손잡이 = 원점) */
function ShopBag({ c, label }: { c: string; label: string }) {
  return <g strokeLinejoin="round"><path d="M-5 0 V3 M5 0 V3 M-5 0 Q0 -5 5 0" stroke={INK} strokeWidth="0.9" fill="none" /><path d="M-9 3 H9 L10 22 H-10Z" fill={c} stroke={INK} strokeWidth="1" /><text y="15" textAnchor="middle" fontSize="4" fill="#fff">{label}</text></g>
}
/** 책 (닫힘 / 펼침) — 손에 듦 */
function Book({ open = false, c = '#5E8FC9' }: { open?: boolean; c?: string }) {
  return open
    ? <g strokeLinejoin="round"><path d="M-12 -10 Q-6 -12 0 -9 Q6 -12 12 -10 V2 Q6 0 0 3 Q-6 0 -12 2Z" fill="#FFFDF5" stroke={INK} strokeWidth="1" /><path d="M0 -9 V3" stroke={INK} strokeWidth="0.6" />{[-7, -4, -1].map((ly) => <path key={ly} d={`M-10 ${ly} h8 M2 ${ly} h8`} stroke="#B8B2AA" strokeWidth="0.5" />)}<path d="M-12 2 Q-6 0 0 3 Q6 0 12 2 V4 Q6 2 0 5 Q-6 2 -12 4Z" fill={c} stroke={INK} strokeWidth="0.8" /></g>
    : <g strokeLinejoin="round"><rect x="-10" y="-13" width="20" height="14" rx="1" fill={c} stroke={INK} strokeWidth="1" /><rect x="-10" y="-13" width="3" height="14" fill="rgba(0,0,0,0.15)" /><rect x="-4" y="-9" width="10" height="3" fill="#FFFDF5" opacity="0.8" /></g>
}

// ── 책을 한 권도 안 읽었다 ──
// 9차(사용자): 처음부터 침대에 누워 폰을 얼굴 위로 들고 봄 → 협탁 위 '올해 읽을 책' 탑이 눈에 들어옴 「책 좀 읽어 볼까…」 → 폰을 이불 위에 내려놓고 옆에 둔 큰 책을 집어
// 얼굴 위로 펼쳐 듦 (책은 이불 위에 놓여 있던 것) → 꾸벅꾸벅 (Zzz), 팔이 스르르 → 책이 손에서 떨어져 얼굴에 툭 → 깜짝 「…내일 읽자」
export const noBook: SceneDef = {
  id: 'noBook', dur: 10.5, still: 5.4,
  draw: (t, cast) => {
    const me = cast[0]
    const SEE = 2.6, DOWN = 3.8, PICK = 4.4, READ = 5.0, NOD = 6.0, DROP = 7.4, WAKE = 7.9
    const BX0 = 50, BX1 = 250, MT = GROUND - 30
    const hh = headH(me), FX = BX0 + 16 + hh, FY = MT - 11, ROT = -90
    const W2 = (p: [number, number]) => rotPt(p, FX, FY, ROT) // 몸 기준 → 장면
    const B2 = (p: [number, number]) => rotPt(p, FX, FY, -ROT) // 장면 → 몸 기준
    const base: SidePose = { ...STAND, head: -4 }
    const face0 = W2(mouthAt(me, base, FX, FY))
    const above: [number, number] = [face0[0] + 10, face0[1] - hh * 0.36] // 얼굴 위로 든 손
    const hold = aimArm(me, aimArm(me, base, FX, FY, false, B2(above)), FX, FY, false, B2([above[0] + 4, above[1] + 1]), true)
    const STAND_X = BX0 - 22
    const BOOK_AT: [number, number] = [face0[0] + hh * 0.62, MT - 25] // 이불 위에 놓인 책
    const reach = aimArm(me, base, FX, FY, false, B2([BOOK_AT[0], BOOK_AT[1] - 2]))
    const down = aimArm(me, base, FX, FY, false, B2([face0[0] + 30, MT - 6]))
    const slump: SidePose = { ...base, armN: [30, 20], armF: [24, 20] }
    const pose: SidePose = poseAt(t, [[0, hold], [DOWN - 0.3, hold], [DOWN, down], [DOWN + 0.3, down], [PICK - 0.1, reach], [PICK + 0.2, reach], [READ, hold], [NOD + 0.6, hold], [DROP - 0.2, { ...hold, armN: [70, 20], armF: [66, 24] }], [DROP, slump], [WAKE, slump], [WAKE + 0.4, down]])
    const expr = pick<Expr>(t, [[0, 'happy'], [SEE, 'surprised'], [SEE + 0.6, 'normal'], [NOD + 0.4, 'sleep'], [DROP + 0.1, 'surprised'], [WAKE + 0.8, 'tease']])
    const hand = W2(handAt(me, pose, FX, FY))
    const face = W2(mouthAt(me, pose, FX, FY))
    const top = face[1] - hh * 0.5
    const holdPhone = t < DOWN
    const holdBook = t > PICK && t < DROP
    const fall = seg(t, DROP, DROP + 0.25)
    const bookPos: [number, number] = t < DROP ? hand : t < WAKE + 0.3 ? [hand[0] + (face[0] - 4 - hand[0]) * fall, hand[1] + (face[1] - 8 - hand[1]) * ease.in(fall)] : [face[0] + 34, MT - 6]
    const nod = t > NOD && t < DROP ? 2.4 * Math.sin(t * 3) : 0
    const BIG = 1.7
    return (
      <g>
        <ReadingRoom night={1} />
        {/* 침대 맞은편 책상 위 '올해 읽을 책' 탑 — 먼지·거미줄 */}
        <g transform={`translate(282 ${GROUND - 4})`}>
          <rect x="-22" y="-34" width="44" height="34" fill="#C98B55" stroke={INK} strokeWidth="1.4" /><rect x="-18" y="-26" width="36" height="10" rx="1" fill="#B07A44" stroke={INK} strokeWidth="0.8" /><circle cy="-21" r="1.4" fill="#5A3A22" />
          <g transform="translate(0 -34)"><BookStack n={7} /></g>
          <rect x="-20" y="-84" width="40" height="11" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text y="-76.4" textAnchor="middle" fontSize="5.4" fill={INK}>올해 읽을 책</text>
          <path d="M14 -73 L24 -62 M14 -73 L26 -70 M14 -73 L18 -60 M17 -66 Q21 -68 24 -63 M19 -70 Q22 -68 25 -69" stroke="#8A8A96" strokeWidth="0.6" fill="none" />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-14 + i * 4} cy={-72 + (i % 2)} r="0.9" fill="#B8B2AA" />)}
        </g>
        <Exclaim t={t} t0={SEE} x={282} y={GROUND - 100} />
        {/* 머리맡 협탁 + 스탠드 + 읽을 책 한 권 */}
        <g transform={`translate(${STAND_X} ${GROUND - 4})`}><rect x="-16" y="-36" width="32" height="36" fill="#B07A44" stroke={INK} strokeWidth="1.4" /><path d="M-16 -18 H16" stroke={INK} strokeWidth="1" /><circle cy="-27" r="1.4" fill="#5A3A22" /><path d="M-8 -36 V-56 M-14 -56 L-11 -66 H-5 L-2 -56Z" stroke="#5A4A3A" strokeWidth="1.4" fill="#FFF3D6" /></g>
        <Bed x0={BX0} x1={BX1} top={MT} quilt="#C9B8E8" />
        <Actor c={me} x={FX} y={FY} rot={ROT} pose={pose} expr={expr} noCane />
        {/* 이불: 가슴 아래부터 발끝까지 */}
        <path d={`M${face0[0] + hh * 0.36} ${MT + 2} Q${face0[0] + hh * 0.34} ${MT - 22} ${face0[0] + hh * 0.46} ${MT - 23} H${BX1 - 14} Q${BX1 + 2} ${MT - 22} ${BX1} ${MT + 2} L${BX1 - 2} ${MT + 16} H${face0[0] + hh * 0.38}Z`} fill="#C9B8E8" stroke={INK} strokeWidth="1.8" />
        <path d={`M${face0[0] + hh * 0.36} ${MT + 2} Q${face0[0] + hh * 0.34} ${MT - 22} ${face0[0] + hh * 0.46} ${MT - 23} L${face0[0] + hh * 0.5} ${MT - 18} Q${face0[0] + hh * 0.4} ${MT - 16} ${face0[0] + hh * 0.4} ${MT + 2}Z`} fill="#F4EEFA" stroke={INK} strokeWidth="1.2" />
        {t < PICK && <g transform={`translate(${BOOK_AT[0]} ${BOOK_AT[1] + 2}) scale(1.4 0.5)`}><Book c="#C2452D" /></g>}
        {/* 폰 (얼굴 위, 화면이 아래로) + 불빛 */}
        {holdPhone && <g><path d={`M${hand[0] - 9} ${hand[1] + 3} L${face[0] - 10} ${face[1] - 2} H${face[0] + 14} L${hand[0] + 9} ${hand[1] + 3}Z`} fill="#BFE6F7" opacity={0.18 + 0.06 * Math.sin(t * 9)} /><rect x={hand[0] - 10} y={hand[1] - 1} width="20" height="4" rx="1.6" fill="#2E2A2C" stroke={INK} strokeWidth="1" /><rect x={hand[0] - 8} y={hand[1] + 2.4} width="16" height="1.2" fill="#BFE6F7" /></g>}
        {t >= DOWN && <g transform={`translate(${face0[0] + 34} ${MT - 22})`}><rect x="-8" y="-1" width="16" height="3" rx="1.2" fill="#2E2A2C" stroke={INK} strokeWidth="0.8" /></g>}
        {/* 큰 책: 펼쳐서 얼굴 위로 → 떨어져 얼굴에 */}
        {(holdBook || (t >= DROP)) && <g transform={`translate(${bookPos[0]} ${bookPos[1] + nod}) rotate(${t < DROP ? 180 : 180 + 20 * fall}) scale(${BIG})`}><Book open c="#C2452D" /></g>}
        {t > NOD + 0.4 && t < DROP && <Zzz t={t} t0={NOD + 0.4} x={face[0] - 10} y={top - 6} />}
        <Bang t={t} t0={DROP + 0.25} x={face[0] + 22} y={face[1] - 26} text="툭" size={13} dur={0.6} />
        <Bubble t={t} t0={0.4} t1={SEE} at={face[0]} y={top - 30} text="하하, 이 영상 웃기다" size={12} />
        <Bubble t={t} t0={SEE + 0.3} t1={DOWN + 0.4} at={face[0]} y={top - 30} text="책 좀 읽어 볼까…" size={12} />
        <Bubble t={t} t0={WAKE + 0.6} t1={10.4} at={face[0]} y={top - 30} text="…내일 읽자" />
      </g>
    )
  },
}

// ── 첫 월급으로 옷을 샀다 ──
// 옷 가게, 가슴 앞 폰에 '급여 입금' 「첫 월급이다!」 → 옷걸이에서 코트를 꺼냄 → 탈의실에 들어가 커튼을 닫고 갈아입음 (9차 사용자: 원피스 위에 코트를 입으면 원래 옷이 삐져나와 이상함)
// → 셔츠·바지·코트로 싹 갈아입고 나옴 → 거울 앞 「잘 어울린다!」 → 계산대에서 카드 '결제 완료' → 쇼핑백 들고 「나한테 주는 선물!」
export const firstPayClothes: SceneDef = {
  id: 'firstPayClothes', dur: 11.5, still: 6.6,
  draw: (t, cast) => {
    const base = cast[0]
    const RING = 0.5, TAKE = 2.6, TO_BOOTH = 3.1, IN = 3.8, CLOSED = 4.0, OPEN = 5.4, OUT = 5.7, ADMIRE = 6.2, TO_PAY = 7.4, PAY = 8.3, BAGS = 9.0
    const changed = t > OPEN
    const me: Cast = changed ? { ...base, outfit: { ...base.outfit, top: 'shirt', topColor: '#FFFFFF', outer: 'coat', outerColor: '#C9A27A', bottom: 'pants', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#5A3A22' } } : base
    const Y = GROUND - 4, RACK_X = 56, BOOTH = 126, MIR_X = 200, MIR_STAND = 170, PAY_X = 238, CLERK_X = 298
    const g = gaitOf(me)
    const meX = t < TO_BOOTH ? RACK_X : t < IN ? keys(t, [[TO_BOOTH, RACK_X], [IN, BOOTH]], ease.linear) : t < OUT ? BOOTH : t < ADMIRE ? keys(t, [[OUT, BOOTH], [ADMIRE, MIR_STAND]], ease.linear) : t < TO_PAY ? MIR_STAND : keys(t, [[TO_PAY, MIR_STAND], [PAY - 0.3, PAY_X]], ease.linear)
    const walking = (t > TO_BOOTH && t < IN) || (t > OUT && t < ADMIRE) || (t > TO_PAY && t < PAY - 0.3)
    const phone = phoneLook(me, STAND, RACK_X, Y)
    const reach = aimArm(me, { ...STAND, head: -14 }, RACK_X, Y, true, [RACK_X - 14, 46])
    const hold: SidePose = { ...STAND, armN: [60, 30], armF: [-4, 10] }
    const admire: SidePose = { ...STAND, head: -6, armN: [40, 110], armF: [30, 100] }
    const pose: SidePose = walking ? g.pose(t) : poseAt(t, [[0, phone], [TAKE - 0.4, phone], [TAKE, reach], [TAKE + 0.3, reach], [TAKE + 0.5, hold], [OUT, STAND], [ADMIRE, STAND], [ADMIRE + 0.3, admire], [TO_PAY, STAND], [PAY - 0.3, STAND], [PAY, aimArm(me, { ...STAND, lean: 8 }, PAY_X, Y, false, [PAY_X + 22, Y - 52])], [PAY + 0.4, STAND], [BAGS, { ...STAND, armN: [10, 20], armF: [-8, 20] }], [BAGS + 0.5, { ...STAND, head: -8, armN: [24, 20], armF: [-8, 20] }]])
    const flip = t > TAKE - 0.4 && t < TAKE + 0.5
    const expr = pick<Expr>(t, [[0, 'normal'], [RING + 0.6, 'surprised'], [RING + 1.2, 'happy'], [ADMIRE + 0.3, 'tease'], [TO_PAY, 'happy']])
    const zoom = ease.back(seg(t, RING + 0.4, RING + 0.75)) * (1 - seg(t, TAKE - 0.6, TAKE - 0.3))
    const top = Y - headH(me)
    const coatHeld = <g transform="translate(0 2) scale(1.3)"><path d="M0 -4 V-1 M-6 3 L0 -1 L6 3" stroke="#8A8F99" strokeWidth="1" fill="none" /><path d="M-8 3 L8 3 L10 40 H-10Z" fill="#C9A27A" stroke={INK} strokeWidth="1" /><path d="M-2 3 L0 9 L2 3" stroke={INK} strokeWidth="0.7" /></g>
    const holding = t < TAKE - 0.2 ? PHONE : t > TAKE + 0.2 && t < CLOSED ? coatHeld : t > PAY - 0.2 && t < PAY + 0.4 ? <rect x="-5" y="-4" width="10" height="7" rx="1" fill="#2E6FD8" stroke={INK} strokeWidth="0.8" /> : t > BAGS ? <ShopBag c="#2A2A3A" label="NEW" /> : undefined
    const clerkPose = t > PAY && t < PAY + 1.4 ? BOW(0.4) : STAND
    // 탈의실 커튼: 들어가면 닫히고(살짝 흔들림), 다 갈아입으면 열림
    const shut = seg(t, IN - 0.1, CLOSED) * (1 - seg(t, OPEN - 0.2, OPEN + 0.2))
    const inside = t > IN - 0.1 && t < OPEN + 0.2
    const sway = t > CLOSED && t < OPEN - 0.2 ? Math.sin(t * 9) * 2 : 0
    const BW = 46, BH = 128
    return (
      <g>
        <Boutique />
        {/* 탈의실 (뒤 벽 · 거울 · 옷걸이 고리 · 의자) */}
        <g transform={`translate(${BOOTH} ${Y})`}>
          <rect x={-BW / 2} y={-BH} width={BW} height={BH} fill="#E8D8C8" stroke={INK} strokeWidth="1.6" />
          <rect x={-BW / 2 + 6} y={-BH + 18} width="12" height="40" rx="2" fill="#DDEBF2" stroke={INK} strokeWidth="0.9" />
          <circle cx={BW / 2 - 8} cy={-BH + 24} r="1.6" fill="#8A8F99" />
          <rect x="-24" y={-BH - 10} width="48" height="10" rx="2" fill="#2A2A3A" stroke={INK} strokeWidth="1.2" /><text y={-BH - 2.6} textAnchor="middle" fontSize="6" fill="#F7D3A0">FITTING</text>
        </g>
        {/* 거울 (나와서 비춰 봄) */}
        <StandMirror x={MIR_X} y={Y}>{t > ADMIRE - 0.2 && t < TO_PAY + 0.4 && <Actor c={me} x={MIR_X + 2} y={Y - 8} size={50} flip pose={pose} expr={expr} noCane />}</StandMirror>
        {/* 계산대 (카드 단말기) */}
        <g transform={`translate(${PAY_X + 40} ${Y})`}><rect x="-26" y="-50" width="52" height="50" fill="#F2E6D8" stroke={INK} strokeWidth="1.6" /><rect x="-28" y="-54" width="56" height="5" rx="1.5" fill="#B07A44" stroke={INK} strokeWidth="1.2" /><rect x="-18" y="-64" width="12" height="10" rx="1.5" fill="#3A3A44" stroke={INK} strokeWidth="0.9" /><rect x="-16" y="-62" width="8" height="4" fill={t > PAY ? '#7FCB8A' : '#9AA4AE'} /><g transform="translate(12 -54)"><ShopBag c="#2A2A3A" label="NEW" /></g></g>
        <Actor c={SHOP_CLERK} x={CLERK_X} y={Y} flip pose={clerkPose} expr="happy" />
        {t > BAGS && <g transform={`translate(${meX - 18} ${Y - 48})`}><ShopBag c="#C2452D" label="입던 옷" /></g>}
        {!inside || shut < 0.95 ? <Actor c={me} x={meX} y={Y} flip={flip} pose={pose} expr={expr} noCane holding={holding} /> : null}
        {/* 커튼 레일 + 커튼 (닫히면 사람을 가림) */}
        <g transform={`translate(${BOOTH} ${Y})`}>
          <path d={`M${-BW / 2 - 2} ${-BH + 2} H${BW / 2 + 2}`} stroke="#5A5A64" strokeWidth="2.4" />
          {(() => { const w = 8 + (BW - 8) * shut; return <path d={`M${-BW / 2} ${-BH + 3} H${-BW / 2 + w} ${Array.from({ length: 5 }, (_, i) => `Q${-BW / 2 + w + 3 + sway} ${-BH + 3 + (i + 0.5) * (BH - 6) / 5} ${-BW / 2 + w + sway * (i % 2)} ${-BH + 3 + (i + 1) * (BH - 6) / 5}`).join(' ')} H${-BW / 2}Z`} fill="#C2452D" stroke={INK} strokeWidth="1.4" /> })()}
          {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${-BW / 2 + 6 + i * (6 + 30 * shut) / 4 * 1.6} ${-BH + 6} V-4`} stroke="#9A2E22" strokeWidth="1" opacity={0.6} />)}
        </g>
        <Bang t={t} t0={CLOSED + 0.3} x={BOOTH + 30} y={Y - 90} text="슥슥" size={11} color="#5E8FC9" dur={0.8} />
        <Bang t={t} t0={CLOSED + 1.0} x={BOOTH - 30} y={Y - 70} text="부스럭" size={11} color="#5E8FC9" dur={0.8} />
        <PhoneZoom x={244} y={70} k={zoom} app="데굴은행" title="급여 입금" big="+월급" sub="첫 월급 축하해요" color="#2E8A5A" />
        <Bang t={t} t0={RING} x={RACK_X + 30} y={top + 4} text="띠링" size={12} color="#5E8FC9" dur={0.7} />
        <Bang t={t} t0={PAY + 0.1} x={PAY_X + 30} y={Y - 84} text="결제 완료" size={11} color="#2E8A5A" dur={0.9} />
        {[0, 0.15, 0.3].map((d, i) => <Sparkle key={i} t={t} t0={OUT + d} x={BOOTH - 14 + i * 14} y={top + 24 + (i % 2) * 20} />)}
        <Bubble t={t} t0={RING + 0.8} t1={TAKE - 0.2} at={RACK_X} y={top - 12} text="첫 월급이다!" />
        <Bubble t={t} t0={ADMIRE + 0.3} t1={TO_PAY} at={MIR_STAND} y={top - 12} text="잘 어울린다!" />
        <Bubble t={t} t0={PAY + 0.3} t1={BAGS} at={CLERK_X} tail="right" y={Y - headH(SHOP_CLERK) - 12} text="감사합니다~" size={12} />
        <Bubble t={t} t0={BAGS + 0.4} t1={11.4} at={meX} y={top - 12} text="나한테 주는 선물!" size={12} />
      </g>
    )
  },
}

// ── 자취방 돈 문제 (보증금 / 월세) ──
export const landlord: SceneDef = {
  id: 'landlord', dur: 9.5, still: 4.6,
  draw: (t, cast, text) => {
    const me = cast[0]
    const rent = /월세/.test(text)
    const BELL = 0.4, OPEN = 1.0, SAY = 2.2, OUCH = 4.6, ZOOM = 5.6
    const ME_X = 152 // 원룸: 나는 싱크대 앞, 집주인은 현관 바닥(문 바로 안)
    const open = ease.out(seg(t, OPEN, OPEN + 0.4))
    const llX = keys(t, [[OPEN + 0.2, 236], [OPEN + 0.9, 216]], ease.out)
    const g = gaitOf(me)
    const meX = keys(t, [[BELL, 104], [OPEN, ME_X]], ease.linear)
    const pose = t > BELL && t < OPEN ? g.pose(t) : poseAt(t, [[OPEN, STAND], [OUCH - 0.2, STAND], [OUCH, HOLD_HEAD], [ZOOM - 0.2, HOLD_HEAD], [ZOOM, { ...STAND, head: 14, armN: [60, 60], armF: [54, 64] }]])
    const expr = pick<Expr>(t, [[0, 'normal'], [SAY + 0.6, 'surprised'], [OUCH, 'sad']])
    const zoom = ease.back(seg(t, ZOOM, ZOOM + 0.35))
    const top = GROUND - 5 - headH(me)
    return (
      <g>
        <OneRoom open={open} />
        {t > OPEN + 0.2 && <Actor c={LANDLADY} x={llX} y={GROUND - 5} flip pose={t > SAY ? { ...STAND, armN: [80, 20], armF: [-4, 10] } : STAND} expr="normal" holding={<g transform="scale(0.9 1.2)"><Contract title={rent ? '월세 안내' : '보증금 안내'} /></g>} />}
        <Actor c={me} x={meX} y={GROUND - 5} pose={pose} expr={expr} noCane holding={t > ZOOM ? <g transform="rotate(-25)"><Phone /></g> : undefined} />
        <Bang t={t} t0={BELL} x={228} y={30} text="딩동~" size={13} color="#5E8FC9" dur={0.8} />
        <PhoneZoom x={60} y={74} k={zoom} app="내 통장" title="잔액" big={rent ? '-120만' : '-200만'} sub={rent ? '다음 달부터 월세 인상' : '보증금 추가'} color="#C2452D" />
        {t > OUCH && <Sweat t={t} t0={OUCH} x={ME_X + 18} y={top + 14} dur={2} />}
        <Gloom t={t} t0={ZOOM + 0.6} x={ME_X} y={top - 22} />
        <Bubble t={t} t0={SAY} t1={OUCH} at={llX} tail="right" y={GROUND - 5 - headH(LANDLADY) - 12} text={rent ? '다음 달부터 월세 올려요~' : '보증금 좀 더 올려야겠어'} size={11} />
        <Bubble t={t} t0={ZOOM + 0.6} t1={9.4} at={ME_X} y={top - 54} text="아… 내 통장…" />
      </g>
    )
  },
}

// ── 야근 ──
// 밤 사무실, 나만 남아 타자 (모니터 화면에 표, 손은 키보드) → 부장님이 퇴근하며 서류철을 책상에 툭 「이것도 내일까지~」 「네…」
// → 하품·기지개 → 가슴 앞 폰에 '헬스장 이번 달 출석 0일' → 「오늘도 운동은 못 가겠네…」
export const overtime: SceneDef = {
  id: 'overtime', dur: 10, still: 3.4,
  draw: (t, cast) => {
    const me = cast[0]
    const IN = 0.8, DROP = 2.4, LEAVE = 3.6, YAWN = 4.8, PHONE_T = 6.4
    const Y = GROUND, ME_X = 92, DESK = 150
    const lift = sitLift(me, 30)
    const MY = Y - lift
    const kb: [number, number] = [DESK - 14, Y - 42]
    const typeP = (tt: number): SidePose => { const p = aimArm(me, { ...SIT_LEGS, lean: 12, head: 4 }, ME_X, MY, false, [kb[0] + 2 * Math.sin(tt * 13), kb[1] - 1.5 * Math.max(0, Math.sin(tt * 17))]); return aimArm(me, p, ME_X, MY, false, [kb[0] - 6, kb[1]], true) }
    const yawn: SidePose = { ...SIT_LEGS, lean: -12, head: -16, armN: [165, 10], armF: [160, 10] }
    const phone = phoneLook(me, { ...SIT_LEGS, lean: 4 }, ME_X, MY)
    const pose = poseAt(t, [[0, typeP], [DROP + 0.2, typeP], [DROP + 0.5, { ...SIT_LEGS, lean: 6, head: -6, armN: [40, 50], armF: [34, 50] }], [YAWN - 0.2, { ...SIT_LEGS, lean: 6, armN: [40, 50], armF: [34, 50] }], [YAWN + 0.2, yawn], [YAWN + 1.2, yawn], [PHONE_T - 0.3, typeP], [PHONE_T, phone]])
    const expr = pick<Expr>(t, [[0, 'normal'], [DROP, 'surprised'], [DROP + 0.8, 'sad'], [YAWN, 'surprised'], [YAWN + 1.4, 'normal'], [PHONE_T + 0.6, 'sad']])
    const top = headTop(me, { ...SIT_LEGS }, ME_X, MY)
    // 부장님: 오른쪽에서 걸어와 서류철을 책상에 놓고 → 가방 들고 오른쪽으로 퇴근
    const cg = gaitOf(COWORKER)
    const cX = t < DROP ? keys(t, [[IN, 340], [DROP - 0.3, DESK + 52]], ease.linear) : keys(t, [[LEAVE, DESK + 52], [LEAVE + 1.4, 360]], ease.linear)
    const cWalk = (t > IN && t < DROP - 0.3) || (t > LEAVE && t < LEAVE + 1.4)
    const put = aimArm(COWORKER, { ...STAND, lean: 22, head: 14 }, DESK + 52, Y, true, [DESK + 30, Y - 50])
    const cPose = cWalk ? cg.pose(t) : poseAt(t, [[DROP - 0.3, STAND], [DROP, put], [DROP + 0.3, put], [DROP + 0.6, STAND]])
    const stack = 4 + (t > DROP ? 4 : 0)
    const zoom = ease.back(seg(t, PHONE_T + 0.3, PHONE_T + 0.65))
    const clock = `23:${String(38 + Math.floor(t * 1.6)).padStart(2, '0')}`
    return (
      <g>
        <NightOffice clock={clock} />
        {/* 내 책상: 상판 · 다리 · 서랍 */}
        <rect x={DESK - 34} y={Y - 40} width="92" height="5" rx="1.5" fill="#8A6A4A" stroke={INK} strokeWidth="1.6" />
        <path d={`M${DESK - 30} ${Y - 35} V${Y} M${DESK + 54} ${Y - 35} V${Y}`} stroke={INK} strokeWidth="3" />
        <rect x={DESK + 28} y={Y - 35} width="24" height="22" fill="#7A5A3A" stroke={INK} strokeWidth="1" /><path d={`M${DESK + 36} ${Y - 25} h8`} stroke="#C9A27A" strokeWidth="1.6" />
        {/* 모니터: 나를 향해 비스듬히 (화면에 표) */}
        <g transform={`translate(${DESK + 2} ${Y - 40})`}>
          <path d="M8 0 V-8 M2 0 H16" stroke="#2A2A2A" strokeWidth="2.6" />
          <path d="M-4 -52 L26 -58 V-12 L-4 -8Z" fill="#2A2A2A" stroke={INK} strokeWidth="1.4" />
          <path d="M-1 -49 L23 -54 V-15 L-1 -11.4Z" fill="#E8F4FA" />
          {Array.from({ length: 6 }, (_, r) => <path key={r} d={`M0 ${-45 + r * 5.6} L22 ${-49.6 + r * 5.6}`} stroke="#9AB8CC" strokeWidth="0.5" />)}
          {[6, 13, 20].map((cx) => <path key={cx} d={`M${cx} ${-50 - cx * 0.2} V${-14 - cx * 0.16}`} stroke="#9AB8CC" strokeWidth="0.5" />)}
          <path d="M0 -45.6 L22 -50" stroke="#2E8A5A" strokeWidth="1.6" />
        </g>
        <ellipse cx={DESK - 10} cy={Y - 70} rx="44" ry="34" fill="#BFE6F7" opacity="0.1" />
        {/* 키보드 · 머그컵 · 서류 더미 */}
        <g transform={`translate(${kb[0]} ${Y - 40})`}><path d="M-10 0 L-8 -2.6 H10 L12 0Z" fill="#3A3A44" stroke={INK} strokeWidth="1" /></g>
        <g transform={`translate(${DESK - 26} ${Y - 40})`}><rect x="-4" y="-9" width="8" height="9" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="0.9" /><path d="M4 -7 q3 0 3 3 q0 2 -3 2" stroke={INK} strokeWidth="0.9" fill="none" /></g>
        <g transform={`translate(${DESK + 40} ${Y - 40})`}>{Array.from({ length: stack }, (_, i) => <rect key={i} x={-11 + (i % 2) * 1.4} y={-4.4 * (i + 1)} width="22" height="4" fill={i >= 4 ? '#F7E3A0' : '#FFFDF5'} stroke={INK} strokeWidth="0.7" />)}</g>
        <path d={`M${DESK - 12} 0 L${DESK - 60} ${Y} H${DESK + 40}Z`} fill="#FFF3A6" opacity="0.08" />
        <SideChairLike x={ME_X - 4} y={Y} />
        <Actor c={me} x={ME_X} y={MY} pose={pose} expr={expr} noCane holding={t > PHONE_T ? PHONE : undefined} />
        {t > IN && t < LEAVE + 1.4 && <Actor c={COWORKER} x={cX} y={Y} flip={t < DROP + 0.6} pose={cPose} expr="happy" holding={t < DROP ? <g transform="translate(0 2)"><rect x="-9" y="-6" width="18" height="12" rx="1" fill="#F7E3A0" stroke={INK} strokeWidth="1" /><rect x="-9" y="-6" width="18" height="3" fill="#E0A040" /></g> : <g transform="translate(0 6)"><rect x="-8" y="-4" width="16" height="11" rx="2" fill="#3A2A1A" stroke={INK} strokeWidth="1" /><path d="M-4 -4 Q0 -8 4 -4" stroke={INK} strokeWidth="1" fill="none" /></g>} />}
        <Bang t={t} t0={DROP} x={DESK + 42} y={Y - 84} text="툭" size={12} dur={0.6} />
        <PhoneZoom x={250} y={72} k={zoom} app="헬스장" title="이번 달 출석" big="0일" sub="회원권 남은 날 12일" color="#C2452D" />
        <Gloom t={t} t0={PHONE_T + 0.8} x={ME_X} y={top - 22} />
        <Bubble t={t} t0={DROP - 0.1} t1={LEAVE} at={cX} tail="right" y={Y - headH(COWORKER) - 12} text="이것도 내일까지~" size={12} />
        <Bubble t={t} t0={LEAVE} t1={YAWN - 0.1} at={ME_X} y={top - 12} text="네…" />
        <Bubble t={t} t0={YAWN + 0.2} t1={YAWN + 1.4} at={ME_X} y={top - 12} text="하암~" />
        <Bubble t={t} t0={PHONE_T + 0.9} t1={9.9} at={ME_X} y={top - 12} text="오늘도 운동은 못 가겠네…" size={11} />
      </g>
    )
  },
}
/** 사무실 의자 (바퀴 달린 의자, 옆에서. 등받이 왼쪽): (x, y) = 바닥 가운데 */
function SideChairLike({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M0 -26 V-6 M-12 -2 H12" stroke="#2A2A2A" strokeWidth="2.6" />
      {[-12, 12].map((wx) => <circle key={wx} cx={wx} cy="-1.6" r="2" fill="#2A2A2A" />)}
      <rect x="-14" y="-31" width="28" height="6" rx="2.5" fill="#3A4058" stroke={INK} strokeWidth="1.4" />
      <path d="M-14 -30 L-18 -66 Q-18 -70 -14 -70 L-8 -70 L-6 -30Z" fill="#3A4058" stroke={INK} strokeWidth="1.4" />
    </g>
  )
}

// ── 혼자 여행 ──
// 기차 창가 자리: 창밖 들판 → 바다가 흐름, 짐칸 위 캐리어 「드디어 출발~」 → (도착) 유럽풍 거리, 캐리어 손잡이를 잡고 끌며 등장
// → 두리번 「와… 진짜 왔다!」 → 폰을 앞으로 뻗어 셀카 '찰칵' → 기지개 「혼자도 좋다~」
export const soloTrip: SceneDef = {
  id: 'soloTrip', dur: 10.5, still: 6.6,
  draw: (t, cast) => {
    const me = cast[0]
    const CUT = 3.8
    if (t < CUT + 0.3) {
      const Y = GROUND - 4, SEAT_X = 150
      const lift = sitLift(me, 28)
      const pose: SidePose = poseAt(t, [[0, { ...SIT_LEGS, lean: 2, head: -6, armN: [40, 60], armF: [34, 60] }], [1.6, { ...SIT_LEGS, lean: -4, head: -14, armN: [40, 60], armF: [34, 60] }]])
      const top = headTop(me, pose, SEAT_X, Y - lift, true)
      const white = seg(t, CUT - 0.3, CUT) * (1 - seg(t, CUT + 0.05, CUT + 0.3))
      const cup = <g><path d="M-3 -7 L-2.4 0 H2.4 L3 -7Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /><rect x="-3.4" y="-8.4" width="6.8" height="2" rx="0.8" fill="#8A5A34" /></g>
      return (
        <g>
          <TrainCar cam={t * 90} sea={seg(t, 1.6, 2.6)} t={t} />
          {/* 앞좌석 (등받이 + 다른 승객 뒷머리) */}
          <TrainSeat x={SEAT_X - 66} y={Y} h={28} tray />
          <circle cx={SEAT_X - 46} cy={Y - 84} r="9" fill="#3A2A1A" stroke={INK} strokeWidth="1.2" />
          {/* 내 좌석 + 내 앞 좌석 등 뒤 접이식 탁자 위 커피 */}
          <TrainSeat x={SEAT_X + 6} y={Y} h={28} />
          <TrainSeat x={SEAT_X + 74} y={Y} h={28} />
          <g transform={`translate(${SEAT_X - 26} ${Y - 52})`}>{cup}<path d="M-1 -11 q2 -3 0 -6 M1.6 -11 q2 -3 0 -6" stroke="#B8B2AA" strokeWidth="0.8" fill="none" opacity={0.5 + 0.4 * Math.sin(t * 4)} /></g>
          <Actor c={me} x={SEAT_X} y={Y - lift} flip pose={pose} expr={t > 1.8 ? 'happy' : 'normal'} noCane />
          <Bubble t={t} t0={0.4} t1={1.9} at={SEAT_X} tail="right" y={top - 12} text="드디어 출발~" />
          <Bubble t={t} t0={2.2} t1={CUT - 0.3} at={SEAT_X} tail="right" y={top - 12} text="바다다!" />
          <rect width={W} height={H} fill="#FFFFFF" opacity={white} />
        </g>
      )
    }
    const STOP = CUT + 2.0, LOOK = STOP + 0.4, SELFIE = STOP + 2.0, SNAP = SELFIE + 0.7, STRETCH = SELFIE + 2.0
    const Y = GROUND - 10, SZ = 44 // 건물·문보다 작게 (9차)
    const g = gaitOf(me, 0.75)
    const meX = keys(t, [[CUT, -24], [STOP, 132]], ease.linear)
    const walking = t < STOP
    const pull = (tt: number): SidePose => ({ ...g.pose(tt), armF: [-34, 8] })
    const look: SidePose = { ...STAND, head: -20, armF: [-34, 8] }
    const selfieP = aimArm(me, { ...STAND, head: -16, armF: [-34, 8] }, meX, Y, false, [meX + headH(me, SZ) * 0.4, Y - headH(me, SZ) * 1.02], false, SZ) // 팔을 앞 위로 쭉 뻗어 셀카
    const stretch = (tt: number): SidePose => ({ ...STAND, head: -14, armN: [165 + 5 * Math.sin(tt * 3), 6], armF: [160, 6] })
    const pose: SidePose = walking ? pull(t) : poseAt(t, [[STOP, { ...STAND, armF: [-34, 8] }], [LOOK, look], [SELFIE - 0.3, look], [SELFIE, selfieP], [SNAP + 0.9, selfieP], [STRETCH - 0.3, STAND], [STRETCH, stretch]])
    const expr = pick<Expr>(t, [[CUT, 'happy'], [LOOK, 'surprised'], [LOOK + 0.6, 'happy'], [SNAP - 0.3, 'tease'], [STRETCH, 'happy']])
    const top = Y - headH(me, SZ)
    const white = 1 - seg(t, CUT + 0.3, CUT + 0.6)
    // 캐리어: 끄는 동안은 먼 손(뒤)에 손잡이, 서면 옆에 세움
    const fh = handAt(me, pose, meX, Y, false, true, SZ)
    const suitcase = (x: number, yy: number, tilt: number) => <g transform={`translate(${x} ${yy}) rotate(${tilt}) scale(0.72)`}><path d="M-2 0 V12 M2 0 V12" stroke="#5A5E66" strokeWidth="1.4" /><rect x="-4" y="-1" width="8" height="2.4" rx="1" fill="#3A3A44" /><rect x="-9" y="12" width="18" height="24" rx="3" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><rect x="-7" y="20" width="14" height="3" fill="#2E6FD8" /><circle cx="-5" cy="37" r="1.8" fill={INK} /><circle cx="5" cy="37" r="1.8" fill={INK} /></g>
    const standing = t > STOP + 0.2 && t < STRETCH - 0.3
    return (
      <g>
        <OldTownStreet />
        {walking || !standing ? suitcase(fh[0], fh[1], walking ? -24 : -8) : suitcase(meX - 18, Y - 27, 0)}
        <Actor c={me} x={meX} y={Y} size={SZ} pose={pose} expr={expr} noCane holding={t > SELFIE - 0.1 && t < STRETCH - 0.3 ? <g transform="rotate(180) translate(0 -4)"><Phone /></g> : undefined} />
        <Flash t={t} t0={SNAP} power={0.5} />
        <Bang t={t} t0={SNAP} x={meX + 40} y={top - 6} text="찰칵" size={12} color="#5E8FC9" dur={0.7} />
        <Bubble t={t} t0={LOOK + 0.2} t1={SELFIE} at={meX} y={top - 12} text="와… 진짜 왔다!" />
        <Bubble t={t} t0={SNAP + 0.3} t1={STRETCH} at={meX} y={top - 12} text="여기 배경 좋다~" size={12} />
        <Bubble t={t} t0={STRETCH + 0.3} t1={10.4} at={meX} y={top - 12} text="혼자도 좋다~" />
        <rect width={W} height={H} fill="#FFFFFF" opacity={white} />
      </g>
    )
  },
}

// ── 친구 결혼식 축의금 ──
// 접수대에서 봉투에 이름을 씀(책상 위) → 접수하는 사람에게 두 손으로 건넴 「결혼 축하해!」 → 식권을 받음
// → 신랑·신부와 사진 '찰칵' → 폰 달력 '이번 달 결혼식 3번' → 빈 지갑 「이번 달만 세 번째…」
export const weddingGift: SceneDef = {
  id: 'weddingGift', dur: 10, still: 2.8,
  draw: (t, cast) => {
    const me = cast[0]
    const friend = pal(cast, 1)
    const bride: Cast = partnerOf(friend)
    const GIVE = 2.0, TICKET = 3.0, PHOTO = 4.2, SNAP = 5.4, CAL = 6.4
    const Y = GROUND, ME_X = 140, DESK_X = 196, REC_X = 238
    const deskTop = Y - 40
    // 9차: 봉투는 책상 위에 눕혀 두고 펜으로 이름을 씀 → 다 쓰면 펜을 내려놓고 봉투를 집어 건넴
    const PICKUP = GIVE - 0.6
    const ENV_X = DESK_X - 22
    const write = (tt: number): SidePose => aimArm(me, { ...STAND, lean: 22, head: 22 }, ME_X, Y, false, [ENV_X - 4 + 3 * Math.sin(tt * 12), deskTop - 3])
    const grab = aimArm(me, { ...STAND, lean: 26, head: 20 }, ME_X, Y, false, [ENV_X, deskTop - 2])
    const meet: [number, number] = [(ME_X + REC_X) / 2 + 4, Y - headH(me) * 0.6]
    const give = aimArm(me, { ...BOW(0.3) }, ME_X, Y, false, meet)
    const recv = aimArm(RECEPTION, { ...BOW(0.3) }, REC_X, Y, true, [meet[0] + 4, meet[1]])
    const phone = phoneLook(me, STAND, ME_X, Y)
    const front = t > PHOTO && t < CAL
    const pose = poseAt(t, [[0, write], [PICKUP - 0.3, write], [PICKUP, grab], [PICKUP + 0.2, grab], [GIVE, give], [TICKET + 0.2, give], [TICKET + 0.6, STAND], [CAL - 0.1, STAND], [CAL + 0.2, phone]])
    const recPose = poseAt(t, [[0, STAND], [GIVE - 0.2, STAND], [GIVE, recv], [TICKET + 0.2, recv], [TICKET + 0.6, BOW(0.4)], [TICKET + 1, STAND]])
    const expr = pick<Expr>(t, [[0, 'normal'], [GIVE, 'happy'], [CAL + 0.8, 'sad']])
    const top = Y - headH(me)
    const envMine = t > PICKUP + 0.1 && t < GIVE + 0.4
    const envOnDesk = t <= PICKUP + 0.1
    const ticketMine = t > TICKET && t < PHOTO
    const zoom = ease.back(seg(t, CAL + 0.3, CAL + 0.65))
    return (
      <g>
        <WeddingLobby />
        {!front && <>
          <Actor c={RECEPTION} x={REC_X} y={Y} flip pose={recPose} expr="happy" holding={!envMine && t < TICKET ? <g transform="scale(1.2)"><Envelope text="축하해" kind="gift" /></g> : t < TICKET ? <g><rect x="-6" y="-4" width="12" height="7" rx="1" fill="#FFF3C0" stroke={INK} strokeWidth="0.8" /><text y="1.6" textAnchor="middle" fontSize="3.4" fill="#C2452D">식권</text></g> : undefined} />
          <GiftDesk x={DESK_X} y={Y} />
          <Actor c={me} x={ME_X} y={Y} pose={pose} expr={expr} noCane holding={envMine ? <g transform="scale(1.2)"><Envelope text="축하해" kind="gift" /></g> : ticketMine ? <g><rect x="-6" y="-4" width="12" height="7" rx="1" fill="#FFF3C0" stroke={INK} strokeWidth="0.8" /><text y="1.6" textAnchor="middle" fontSize="3.4" fill="#C2452D">식권</text></g> : t > CAL ? PHONE : undefined} />
          {envOnDesk && <g transform={`translate(${ENV_X} ${deskTop}) scale(1.2 0.42)`}><Envelope text="축하해" kind="gift" /></g>}
          {envOnDesk && <path d={`M${ENV_X - 9} ${deskTop - 3} h${12 * seg(t, 0.3, PICKUP - 0.4)}`} stroke="#2A2A3A" strokeWidth="0.8" />}
          {t < PICKUP - 0.2 ? <g transform={`translate(${ENV_X - 4 + 3 * Math.sin(t * 12)} ${deskTop - 3}) rotate(24)`}><rect x="-1" y="-12" width="2" height="12" fill="#2A2A3A" /><path d="M-1 0 L0 2 L1 0Z" fill="#C9CED6" /></g> : <g transform={`translate(${DESK_X - 2} ${deskTop - 1}) rotate(84)`}><rect x="-1" y="-12" width="2" height="12" fill="#2A2A3A" /></g>}
        </>}
        {front && <g>
          <FrontActor c={friend} x={150} size={58} expr="happy" />
          <FrontActor c={bride} x={184} size={58} expr="happy" />
          <FrontActor c={me} x={114} size={60} expr="happy" pose={t > SNAP - 0.6 && t < SNAP + 0.6 ? 'left' : 'idle'} />
        </g>}
        <Flash t={t} t0={SNAP} power={0.7} />
        <Bang t={t} t0={SNAP} x={262} y={30} text="찰칵!" size={14} color="#5E8FC9" dur={0.8} />
        <PhoneZoom x={252} y={72} k={zoom} app="달력" title="이번 달 결혼식" big="3번" sub="축의금 -60만" color="#C2452D" />
        <Gloom t={t} t0={CAL + 0.9} x={ME_X} y={top - 22} />
        <Bubble t={t} t0={GIVE} t1={TICKET} at={ME_X} y={top - 12} text="결혼 축하해!" />
        <Bubble t={t} t0={TICKET} t1={PHOTO} at={REC_X} tail="right" y={Y - headH(RECEPTION) - 12} text="감사합니다~ 식권이요" size={11} />
        <Bubble t={t} t0={PHOTO + 0.2} t1={SNAP} at={150} y={Y - headH(friend, 58) - 12} text="와 줘서 고마워!" size={12} />
        <Bubble t={t} t0={CAL + 1} t1={9.9} at={ME_X} y={top - 12} text="이번 달만 세 번째…" size={12} />
      </g>
    )
  },
}

// ── 단기 알바 (배달) ──
// 배달 상자를 두 손에 들고 복도를 걸어옴 → 702호 '딩동~' → 문이 열리고 손님이 상자를 받음 「감사합니다~」 「배달 왔습니다~」
// → 문 닫힘, 가슴 앞 폰에 '+일당' → 땀 닦으며 「오늘도 벌었다!」
export const shortJob: SceneDef = {
  id: 'shortJob', dur: 10, still: 3.6,
  draw: (t, cast) => {
    const me = { ...cast[0], outfit: { ...cast[0].outfit, hat: 'cap' as const, hatColor: '#F2A33A' } }
    const ARRIVE = 1.8, BELL = 2.2, OPEN = 2.8, GIVE = 3.6, CLOSE = 5.0, PAY = 5.6, WIPE = 7.4
    const Y = GROUND, DOOR = 210, ME_X = 160, CUS_X = DOOR + 6
    const g = gaitOf(me, 1.3)
    const meX = keys(t, [[0, -20], [ARRIVE, ME_X]], ease.out)
    const carry = (p: SidePose) => aimArm(me, aimArm(me, p, meX, Y, false, [meX + 16, Y - headH(me) * 0.48]), meX, Y, false, [meX + 14, Y - headH(me) * 0.5], true)
    const meet: [number, number] = [(ME_X + CUS_X) / 2, Y - headH(me) * 0.5]
    const give = aimArm(me, aimArm(me, { ...STAND, lean: 10 }, ME_X, Y, false, meet), ME_X, Y, false, [meet[0] - 2, meet[1] + 1], true)
    const cusTake = aimArm(CUSTOMER_HOME, aimArm(CUSTOMER_HOME, STAND, CUS_X, Y, true, [meet[0] + 2, meet[1]]), CUS_X, Y, true, [meet[0] + 4, meet[1] + 1], true)
    const phone = phoneLook(me, STAND, ME_X, Y)
    const pose = t < ARRIVE ? carry(g.pose(t)) : poseAt(t, [[ARRIVE, carry(STAND)], [GIVE - 0.4, carry(STAND)], [GIVE, give], [GIVE + 0.3, give], [GIVE + 0.7, BOW(0.4)], [CLOSE, STAND], [PAY, phone], [WIPE - 0.2, phone], [WIPE + 0.2, { ...STAND, head: -6, armN: [150, 120] }]])
    const cusPose = poseAt(t, [[OPEN, STAND], [GIVE - 0.2, STAND], [GIVE, cusTake], [GIVE + 0.5, cusTake], [GIVE + 0.9, aimArm(CUSTOMER_HOME, STAND, CUS_X, Y, true, [CUS_X - 10, Y - headH(CUSTOMER_HOME) * 0.5])]])
    const door = ease.out(seg(t, OPEN, OPEN + 0.4)) * (1 - seg(t, CLOSE - 0.4, CLOSE))
    const expr = pick<Expr>(t, [[0, 'normal'], [GIVE, 'happy'], [PAY + 0.4, 'happy']])
    const zoom = ease.back(seg(t, PAY + 0.2, PAY + 0.55)) * (1 - seg(t, WIPE + 1.2, WIPE + 1.6))
    const top = Y - headH(me)
    const box = <g transform="translate(-2 9)"><CardBox w={22} h={16} /></g>
    const mineBox = t < GIVE + 0.15
    return (
      <g>
        <AptCorridor door={door} />
        {door > 0.3 && <Actor c={CUSTOMER_HOME} x={CUS_X} y={Y} flip pose={cusPose} expr="happy" holding={!mineBox ? box : undefined} />}
        {/* 열린 문짝을 사람 앞에 다시 (문틀 안쪽) */}
        <Actor c={me} x={meX} y={Y} pose={pose} expr={expr} noCane holding={mineBox ? box : t > PAY && t < WIPE ? PHONE : undefined} />
        <Bang t={t} t0={BELL} x={DOOR} y={34} text="딩동~" size={13} color="#5E8FC9" dur={0.8} />
        <PhoneZoom x={62} y={74} k={zoom} app="배달 앱" title="오늘 일당" big="+일당" sub="배달 12건 완료" color="#F2A33A" />
        {t > WIPE && <Sweat t={t} t0={WIPE} x={ME_X - 18} y={top + 14} />}
        <Bubble t={t} t0={OPEN + 0.2} t1={GIVE + 0.4} at={ME_X} y={top - 12} text="배달 왔습니다~" size={12} />
        <Bubble t={t} t0={GIVE + 0.4} t1={CLOSE} at={CUS_X} tail="right" y={Y - headH(CUSTOMER_HOME) - 12} text="감사합니다~" size={12} />
        <Bubble t={t} t0={WIPE + 0.4} t1={9.9} at={ME_X} y={top - 12} text="오늘도 벌었다!" />
      </g>
    )
  },
}

// ── 장학금 (받음 / 놓침) ──
export const scholarship: SceneDef = {
  id: 'scholarship', dur: 9, still: 4.6,
  draw: (t, cast, text) => {
    const me = cast[0]
    const got = !/놓쳤/.test(text)
    const FIND = 1.6, SEE = 3.4, REACT = 4.4
    const ME_X = 138
    const scan = (tt: number): SidePose => ({ ...STAND, head: -6 + 10 * Math.sin(tt * 2), armN: [100, 30], armF: [-4, 10] })
    const pose = poseAt(t, [[0, STAND], [FIND, scan], [SEE, scan], [SEE + 0.2, { ...STAND, armN: [110, 10] }], [REACT, got ? CHEER : SLUMP]])
    const expr = pick<Expr>(t, [[0, 'normal'], [SEE, 'surprised'], [REACT, got ? 'happy' : 'sad']])
    const top = GROUND - 8 - headH(me)
    const zk = ease.back(seg(t, SEE, SEE + 0.35))
    const names = ['김○○', '이○○', '나', '박○○', '최○○']
    return (
      <g>
        <ScholarHall list={<g><rect x="-14" y="6" width="38" height="70" fill="#FFFDF5" stroke={INK} strokeWidth="0.9" /><circle cx="5" cy="8" r="1.5" fill="#E0533F" /><text x="5" y="16" textAnchor="middle" fontSize="4.6" fill={INK}>2학기</text><text x="5" y="22" textAnchor="middle" fontSize="4.6" fill={INK}>장학생 명단</text>{names.map((n, i) => <text key={i} x="-10" y={32 + i * 7.4} fontSize="4.4" fill={INK}>{i + 1}. {n === '나' ? (got ? '나' : '…') : n}</text>)}{got ? <ellipse cx="-3" cy={30.5 + 2 * 7.4} rx="8" ry="3.4" fill="none" stroke="#E0533F" strokeWidth="0.9" /> : <text x="-10" y="70" fontSize="4.4" fill="#C2452D">(예비) 나</text>}</g>} />
        {/* 크게: 명단에서 내 이름 */}
        {zk > 0.01 && <g transform={`translate(70 60) scale(${zk})`}><rect x="-44" y="-26" width="88" height="52" rx="3" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" /><text y="-12" textAnchor="middle" fontSize="7" fill={INK}>장학생 명단</text>{got ? <g><text y="8" textAnchor="middle" fontSize="12" fill={INK}>3. 나</text><ellipse cx="0" cy="4" rx="26" ry="11" fill="none" stroke="#E0533F" strokeWidth="1.8" /></g> : <g><text y="4" textAnchor="middle" fontSize="8" fill={INK}>5. 최○○</text><text y="18" textAnchor="middle" fontSize="8" fill="#C2452D">(예비) 나</text></g>}</g>}
        <Actor c={me} x={ME_X} y={GROUND - 8} pose={pose} expr={expr} noCane />
        {got && <Confetti t={t} t0={REACT} n={20} dur={2.6} />}
        {!got && <Gloom t={t} t0={REACT + 0.3} x={ME_X} y={top - 22} />}
        <Bubble t={t} t0={0.4} t1={FIND} at={ME_X} y={top - 12} text="내 이름 있으려나…" size={12} />
        <Bubble t={t} t0={REACT + 0.2} t1={8.9} at={ME_X} y={top - (got ? 12 : 56)} text={got ? '장학금이다!' : '아깝다… 지력 조금만 더'} size={12} />
      </g>
    )
  },
}

// ── 대출 끝! (배너) — 주택담보대출을 다 갚음 ──
// 은행 창구, 통장을 창구 너머 직원 손에 → 직원이 서류에 '완납' 도장 쾅 → 서류 크게 (주택담보대출 · 완납 · 근저당 말소, 집 그림)
// → 직원이 서류를 건넴 → 높이 들고 「드디어 끝!」 꽃가루 → 꼭 껴안고 「이제 진짜 내 집!」 (8차: 은행에서 열쇠를 드는 건 이상함 → 열쇠 대신 완납 서류)
export const loanDone: SceneDef = {
  id: 'loanDone', dur: 10, still: 4,
  draw: (t, cast) => {
    const me = cast[0]
    const PAY = 0.6, STAMP = 2.2, ZOOM = 2.8, GIVE = 4.6, UP = 5.4, HUG = 7.4
    const Y = GROUND, ME_X = 136, CL_X = 236, CL_Y = GROUND - 20
    const counter: [number, number] = [176, 98]
    const pay = aimArm(me, { ...STAND, lean: 12 }, ME_X, Y, false, [counter[0] + 4, counter[1] - 6])
    const take = aimArm(me, { ...STAND, lean: 12 }, ME_X, Y, false, [counter[0] + 8, counter[1] - 10])
    const up: SidePose = { ...STAND, head: -12, armN: [120, 30], armF: [-4, 10] }
    const hug = aimArm(me, aimArm(me, { ...STAND, head: 12 }, ME_X, Y, false, [ME_X + 10, Y - headH(me) * 0.55]), ME_X, Y, false, [ME_X + 8, Y - headH(me) * 0.52], true)
    const pose = poseAt(t, [[0, STAND], [PAY, pay], [PAY + 0.8, pay], [PAY + 1.2, STAND], [GIVE - 0.3, STAND], [GIVE, take], [GIVE + 0.3, take], [UP, up], [HUG - 0.2, up], [HUG, hug]])
    const expr = pick<Expr>(t, [[0, 'normal'], [STAMP + 0.2, 'surprised'], [ZOOM + 0.4, 'happy'], [HUG, 'love']])
    const top = Y - headH(me)
    // 직원: 통장 받기 → 도장 쾅 → 서류 건넴
    const clRecv = aimArm(CLERK, STAND, CL_X, CL_Y, true, [counter[0] + 12, counter[1] - 8], false, 54)
    const stampK = Math.max(0, Math.sin(seg(t, STAMP - 0.35, STAMP + 0.1) * Math.PI))
    const clStamp = aimArm(CLERK, { ...STAND, lean: 10 }, CL_X, CL_Y, true, [212, 92 - 14 * stampK], false, 54)
    const clGive = aimArm(CLERK, { ...STAND, lean: 14 }, CL_X, CL_Y, true, [counter[0] + 12, counter[1] - 10], false, 54)
    const clPose = poseAt(t, [[0, STAND], [PAY + 0.2, clRecv], [PAY + 0.8, clRecv], [PAY + 1.2, STAND], [STAMP - 0.4, clStamp], [STAMP + 0.3, clStamp], [STAMP + 0.6, STAND], [GIVE - 0.3, clGive], [GIVE + 0.3, clGive], [GIVE + 0.6, { ...STAND, armN: [55, 50 + 18 * Math.max(0, Math.sin(t * 16))], armF: [55, 40] }]])
    const bankbook = <g><rect x="-6" y="-8" width="12" height="9" rx="1" fill="#2E6FD8" stroke={INK} strokeWidth="0.8" /><text y="-2" textAnchor="middle" fontSize="3" fill="#fff">통장</text></g>
    const paper = <g transform="scale(1.3)"><Contract title="대출 완납" stamp signed={1} /></g>
    const mineBook = t < PAY + 0.5
    const mineDoc = t > GIVE + 0.15
    const zoom = ease.back(seg(t, ZOOM, ZOOM + 0.35)) * (1 - seg(t, GIVE - 0.4, GIVE - 0.1))
    return (
      <g>
        <Bank num={128} />
        <Actor c={CLERK} x={CL_X} y={CL_Y} flip pose={clPose} expr="happy" size={54} holding={!mineBook && t < PAY + 1.2 ? bankbook : t > STAMP - 0.4 && t < STAMP + 0.3 ? <g><rect x="-2" y="-8" width="4" height="7" fill="#8A5A34" /><rect x="-3.4" y="-1" width="6.8" height="3" fill="#E0533F" /></g> : t > GIVE - 0.3 && !mineDoc ? paper : undefined} />
        {/* 창구 앞판 (직원 다리 가림) + 창구 위 서류 */}
        <rect x="150" y="106" width="170" height={GROUND - 106} fill="#E9DDC8" stroke={INK} strokeWidth="1.4" />
        <rect x="146" y="98" width="178" height="8" fill="#C9B08A" stroke={INK} strokeWidth="1.4" />
        {t > PAY + 1 && t < GIVE - 0.3 && <g transform="translate(212 98) scale(1.2 0.45)"><Contract title="대출 완납" stamp={t > STAMP} /></g>}
        <Actor c={me} x={ME_X} y={Y} pose={pose} expr={expr} noCane holding={mineBook ? bankbook : mineDoc ? paper : undefined} />
        <Bang t={t} t0={STAMP} x={212} y={70} text="쾅! 완납" size={13} color="#E0533F" dur={0.9} />
        {/* 서류 크게 */}
        {zoom > 0.01 && <g transform={`translate(70 70) scale(${zoom}) rotate(-3)`}>
          <rect x="-46" y="-46" width="92" height="96" rx="2" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" />
          <text y="-32" textAnchor="middle" fontSize="8" fill={INK}>대출 완납 확인서</text>
          <path d="M-38 -26 H38" stroke={INK} strokeWidth="1" />
          {[['대출', '주택담보대출'], ['남은 돈', '0원'], ['근저당', '말소']].map(([a, b], i) => <g key={i}><text x="-36" y={-12 + i * 13} fontSize="6.6" fill={INK}>{a}</text><text x="36" y={-12 + i * 13} textAnchor="end" fontSize="6.6" fill={i === 1 ? '#2E6FD8' : INK}>{b}</text><path d={`M-38 ${-8 + i * 13} H38`} stroke="#D8D2C8" strokeWidth="0.7" /></g>)}
          <g transform="translate(-18 36)"><path d="M-12 0 V-12 L0 -22 L12 -12 V0Z" fill="#F2D6A0" stroke={INK} strokeWidth="1" /><path d="M-15 -11 L0 -24 L15 -11" stroke="#C2452D" strokeWidth="2.4" fill="none" /><rect x="-3" y="-9" width="6" height="9" fill="#8A5A34" /></g>
          <g transform="translate(22 32) rotate(-12)"><rect x="-16" y="-9" width="32" height="18" rx="3" fill="none" stroke="#E0533F" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="10" fill="#E0533F">완납</text></g>
        </g>}
        <Confetti t={t} t0={UP} n={22} dur={2.6} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={HUG + 0.2 + d} x={ME_X + 10 + i * 10} y={top + 20 - i * 6} />)}
        <Bubble t={t} t0={PAY + 0.2} t1={STAMP - 0.2} at={ME_X} y={top - 12} text="마지막 상환이요!" size={12} />
        <Bubble t={t} t0={UP + 0.1} t1={HUG} at={ME_X} y={top - 12} text="드디어 끝!" />
        <Bubble t={t} t0={HUG + 0.3} t1={9.9} at={ME_X} y={top - 12} text="이제 진짜 내 집!" />
      </g>
    )
  },
}
