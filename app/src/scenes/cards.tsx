// 장면: 찬스 카드 · 방해 카드 받기 (11-30, 10차 다시 10초 → 12-14 사용자: "너무 대충" → 새로 만듦)
// 12-14: 게임 속 도시 판 거리(가게 줄·인도·가로등·가로수·찻길 위 둥근 네모 칸)에서 칸을 폴짝폴짝 건너 보라색 '랜덤이벤트' 칸에 섬
// → 칸이 빛나며 큰 카드가 빙글 솟아오름 → 두 손으로 잡아 뒤집음 → 찬스: 번쩍 들어 "찬스 카드! ○○!" / 방해: 씩 웃음 "후후… ○○"
// → 큰 생각 구름에 카드를 쓰는 모습(주사위·방패·부적·쿠폰 / 소곤소곤·주가 폭락·하트 금·소송) → 허리 가방 덮개를 열고 쏙 → 닫음
// → 찬스는 신나게 다음 칸으로 폴짝, 방해는 살금살금
import { Actor, GROUND, H, W, headH, type SceneDef } from './Stage'
import { ThinkCloud } from './Backdrops14'
import { Tree, Lamp } from './Nature'
import { Bubble, Sparkle } from './Fx'
import { INK, ease, keys, mixPose, pick, poseAt, seg } from './kit'
import { aimArm, bodyAt, gaitOf, handAt, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const ARRIVE = 1.55, POP = 2.0, CATCH = 3.0, FLIP = 3.3, SHOW = 3.9, THINK = 5.0, THINK_END = 7.4, BAG = 7.7, BAG_IN = 8.3, GO = 8.7
const STEP = 48, CARD_I = 2
const tileX = (i: number) => 24 + i * STEP
const ME_X = tileX(CARD_I)
// 칸 건너기 (게임처럼 칸마다 폴짝): [시작, 끝, 칸, 다음 칸]
const HOPS_IN: [number, number, number, number][] = [[0.3, 0.85, 0, 1], [1.0, 1.55, 1, 2]]
const HOPS_OUT: [number, number, number, number][] = [[8.85, 9.3, 2, 3], [9.45, 9.9, 3, 4]]

// 게임 칸 색 (ui/Board.tsx TILE_STYLE과 같게)
const TILES: { bg: string; fg: string; label: string; icon: string }[] = [
  { bg: '#2F8F5B', fg: '#fff', label: '돈', icon: 'coin' },
  { bg: '#F2C230', fg: '#2A2118', label: '행복', icon: 'smile' },
  { bg: '#6F45BD', fg: '#fff', label: '랜덤이벤트', icon: 'card' },
  { bg: '#1E9E8C', fg: '#fff', label: '좋은 일', icon: 'star' },
  { bg: '#C2452D', fg: '#fff', label: '위기', icon: 'bolt' },
  { bg: '#F3A3C0', fg: '#3A1020', label: '연애', icon: 'heart' },
  { bg: '#2E6FD8', fg: '#fff', label: '성장', icon: 'book' },
  { bg: '#E8742C', fg: '#fff', label: '게임', icon: 'pad' },
]
const darker = (hex: string, k = 0.72) => { const n = parseInt(hex.slice(1), 16); const c = (s: number) => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0'); return `#${c(16)}${c(8)}${c(0)}` }

function TileIcon({ kind, c }: { kind: string; c: string }) {
  switch (kind) {
    case 'coin': return <g><circle r="3.6" fill="#F2C230" stroke={INK} strokeWidth="0.7" /><circle r="2.4" fill="none" stroke="#C99A1E" strokeWidth="0.5" /><text y="1.5" textAnchor="middle" fontSize="3.6" fill={INK}>₩</text></g>
    case 'smile': return <g><circle r="3.6" fill="#FFF3B8" stroke={INK} strokeWidth="0.7" /><circle cx="-1.3" cy="-0.8" r="0.5" fill={INK} /><circle cx="1.3" cy="-0.8" r="0.5" fill={INK} /><path d="M-1.8 1 Q0 2.6 1.8 1" stroke={INK} strokeWidth="0.6" fill="none" /></g>
    case 'card': return <g><rect x="-4.4" y="-3.2" width="5.4" height="7" rx="0.8" fill="#C9A8FF" stroke={INK} strokeWidth="0.6" transform="rotate(-14)" /><rect x="-1.2" y="-3.6" width="5.4" height="7" rx="0.8" fill="#FFF6DC" stroke={INK} strokeWidth="0.6" transform="rotate(10)" /><text x="1.8" y="1.6" textAnchor="middle" fontSize="4" fill="#6F45BD" transform="rotate(10)">?</text></g>
    case 'star': return <path d="M0 -3.8 L1.1 -1.1 L3.8 -1.1 L1.7 0.6 L2.4 3.4 L0 1.8 L-2.4 3.4 L-1.7 0.6 L-3.8 -1.1 L-1.1 -1.1Z" fill="#FFE27A" stroke={INK} strokeWidth="0.6" />
    case 'bolt': return <path d="M1 -4 L-2.6 0.6 H0 L-1 4 L2.6 -0.8 H0Z" fill="#FFE27A" stroke={INK} strokeWidth="0.6" strokeLinejoin="round" />
    case 'heart': return <path d="M0 3.2 L-3.4 -0.2 Q-4.6 -3.4 -1.7 -3.5 Q-0.3 -3.5 0 -1.8 Q0.3 -3.5 1.7 -3.5 Q4.6 -3.4 3.4 -0.2Z" fill="#E0405E" stroke={INK} strokeWidth="0.6" />
    case 'book': return <g><path d="M0 -2.6 Q-2 -3.6 -4 -3 V3 Q-2 2.4 0 3.4 Q2 2.4 4 3 V-3 Q2 -3.6 0 -2.6Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><path d="M0 -2.6 V3.4" stroke={INK} strokeWidth="0.5" /></g>
    default: return <g><rect x="-4" y="-2.4" width="8" height="4.8" rx="2.2" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><path d="M-2.4 0 h1.8 M-1.5 -0.9 v1.8" stroke={c} strokeWidth="0.6" /><circle cx="2" cy="-0.4" r="0.6" fill={c} /></g>
  }
}

/** 길 위 칸 하나 (옆에서 조금 내려다본 둥근 네모 판, 아래 옆면 두께) */
function BoardTile({ x, i, glow, dark }: { x: number; i: number; glow: number; dark: boolean }) {
  const s = TILES[i % TILES.length]
  const card = i === CARD_I
  const top = GROUND - 7
  return (
    <g>
      {card && glow > 0.01 && <ellipse cx={x} cy={GROUND + 1} rx={28 + glow * 8} ry={9 + glow * 3} fill={dark ? '#C9A8FF' : '#FFE27A'} opacity={0.45 * glow} />}
      <ellipse cx={x} cy={GROUND + 6} rx="22" ry="2.6" fill="rgba(0,0,0,0.25)" />
      <rect x={x - 20} y={top + 2} width="40" height="15" rx="5" fill={darker(s.bg, 0.62)} stroke={INK} strokeWidth="1.3" />
      <rect x={x - 20} y={top} width="40" height="14" rx="5" fill={s.bg} stroke={card && glow > 0.3 ? (dark ? '#E6D4FF' : '#FFE27A') : INK} strokeWidth={card && glow > 0.3 ? 2 : 1.3} />
      <rect x={x - 17.4} y={top + 2} width="34.8" height="10" rx="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.85" />
      <g transform={`translate(${x - (card ? 11 : 7)} ${top + 7})`}><TileIcon kind={s.icon} c={s.bg} /></g>
      <text x={x + (card ? 4 : 3)} y={top + 9} textAnchor="middle" fontSize={card ? 4.4 : 5} fill={s.fg}>{s.label}</text>
    </g>
  )
}

/** 가게 한 칸 (2층 창 + 1층 가게 앞: 차양·유리창·문·간판) */
function Shop({ x, w, h, wall, sign, awn, dark, kind }: { x: number; w: number; h: number; wall: string; sign: string; awn: string; dark: boolean; kind: 'cafe' | 'mart' | 'flower' | 'book' }) {
  const y0 = 118 - h
  const lit = dark ? '#FFE8A0' : '#CFE8F6'
  const floors = Math.max(1, Math.floor((h - 44) / 22))
  return (
    <g>
      <rect x={x} y={y0} width={w} height={h} fill={dark ? darker(wall, 0.7) : wall} stroke={INK} strokeWidth="1.4" />
      <rect x={x - 2} y={y0 - 4} width={w + 4} height="5" rx="1" fill={dark ? '#5A4A6A' : darker(wall, 0.8)} stroke={INK} strokeWidth="1.2" />
      {/* 위층 창: 창틀·가운데 살·창턱 */}
      {Array.from({ length: floors }, (_, r) => Array.from({ length: Math.floor((w - 6) / 20) }, (_, c) => {
        const wx = x + 6 + c * 20, wy = y0 + 6 + r * 22
        return <g key={`${r}-${c}`}><rect x={wx} y={wy} width="14" height="14" fill={(r + c + x) % 3 === 0 && dark ? '#FFD86A' : lit} stroke={INK} strokeWidth="1" /><path d={`M${wx + 7} ${wy} V${wy + 14} M${wx} ${wy + 7} H${wx + 14}`} stroke={INK} strokeWidth="0.6" /><rect x={wx - 1.5} y={wy + 14} width="17" height="2" fill={darker(wall, 0.75)} stroke={INK} strokeWidth="0.6" /></g>
      }))}
      {/* 간판 */}
      <rect x={x + 6} y={118 - 40} width={w - 12} height="10" rx="2" fill={dark ? '#3A2E4A' : '#FFFDF5'} stroke={INK} strokeWidth="1" />
      <text x={x + w / 2} y={118 - 32.4} textAnchor="middle" fontSize="7" fill={dark ? '#FFE27A' : awn}>{sign}</text>
      {/* 차양 (줄무늬 + 물결 끝) */}
      <path d={`M${x + 3} ${118 - 29} H${x + w - 3} L${x + w} ${118 - 21} H${x}Z`} fill={awn} stroke={INK} strokeWidth="1" />
      {Array.from({ length: Math.floor(w / 10) }, (_, i) => <path key={i} d={`M${x + 6 + i * 10} ${118 - 29} L${x + 4 + i * 10} ${118 - 21} H${x + 9 + i * 10} L${x + 10 + i * 10} ${118 - 29}Z`} fill="#FFFFFF" opacity="0.8" />)}
      <path d={Array.from({ length: Math.floor(w / 8) }, (_, i) => `M${x + i * 8} ${118 - 21} q4 4 8 0`).join(' ')} stroke={INK} strokeWidth="0.8" fill={awn} />
      {/* 유리창 + 물건, 문 */}
      <rect x={x + 4} y={118 - 18} width={w - 24} height="17" fill={dark ? '#FFE8A0' : '#BFE0F0'} stroke={INK} strokeWidth="1" />
      <path d={`M${x + 4 + (w - 24) / 2} ${118 - 18} V117`} stroke={INK} strokeWidth="0.7" />
      {kind === 'cafe' && <g>{[0, 1].map((i) => <g key={i} transform={`translate(${x + 10 + i * 14} 112)`}><path d="M-3 0 h6 l-1 4 h-4z" fill="#FFFFFF" stroke={INK} strokeWidth="0.5" /><path d="M-1 -2 q1 -2 0 -3" stroke="#B0A090" strokeWidth="0.5" fill="none" /></g>)}</g>}
      {kind === 'mart' && <g>{[0, 1, 2].map((r) => <path key={r} d={`M${x + 6} ${104 + r * 5} H${x + w - 22}`} stroke="#8A8F98" strokeWidth="0.8" />)}{Array.from({ length: 6 }, (_, i) => <rect key={i} x={x + 7 + i * 6} y={101 + (i % 3) * 5} width="3.6" height="3.4" fill={['#E0533F', '#5E8FC9', '#F2C230'][i % 3]} />)}</g>}
      {kind === 'flower' && <g>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${x + 12 + i * 12} 115)`}><path d="M-3 0 h6 l-1 3 h-4z" fill="#C98B55" stroke={INK} strokeWidth="0.5" /><circle cy="-3" r="2.6" fill={['#F2708A', '#FFE27A', '#C77FD0'][i]} stroke={INK} strokeWidth="0.4" /><circle cx="-2.2" cy="-1.6" r="1.6" fill="#6FAF5E" /></g>)}</g>}
      {kind === 'book' && <g>{Array.from({ length: 9 }, (_, i) => <rect key={i} x={x + 7 + i * 4} y={106 + (i % 2)} width="3.2" height={10 - (i % 2)} fill={['#C2452D', '#2E6FD8', '#F2C230', '#2F8F5B'][i % 4]} stroke={INK} strokeWidth="0.3" />)}</g>}
      <rect x={x + w - 18} y={118 - 19} width="13" height="19" fill={dark ? '#6A5A3A' : '#8A5A34'} stroke={INK} strokeWidth="1" />
      <rect x={x + w - 16} y={118 - 17} width="9" height="9" fill={dark ? '#FFE8A0' : '#BFE0F0'} stroke={INK} strokeWidth="0.6" />
      <circle cx={x + w - 7.4} cy={118 - 8} r="0.9" fill="#F2C230" />
    </g>
  )
}

/** 도시 판 거리 (게임 판과 같은 모습). dark = 방해 카드 (저녁 보랏빛) */
function CardStreet({ dark, glow }: { dark: boolean; glow: number }) {
  const sky = dark ? ['#2E2452', '#B86E95'] : ['#93CFF2', '#E8F6FB']
  const far = dark ? '#4E4272' : '#B7CCDD'
  return (
    <g>
      <defs><linearGradient id={`cs-sky-${dark ? 'd' : 'l'}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#cs-sky-${dark ? 'd' : 'l'})`} />
      {dark ? <g><circle cx="286" cy="22" r="9" fill="#FFF3B8" /><circle cx="282" cy="19" r="8" fill="#3A2E5E" />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 71 + 13) % W} cy={6 + (i * 23) % 34} r={0.6 + (i % 3) * 0.3} fill="#F2E8FF" />)}</g>
        : <g fill="#FFFFFF" stroke="rgba(42,33,24,0.35)" strokeWidth="0.8"><path d="M34 26 q2 -7 10 -5 q5 -7 13 -1 q8 -1 7 6Z" /><path d="M214 16 q2 -6 9 -4 q4 -6 11 0 q7 -1 6 5Z" /></g>}
      {/* 먼 빌딩 (안개처럼 흐리게) */}
      {[[0, 38], [26, 58], [52, 30], [70, 66], [100, 44], [128, 72], [160, 40], [184, 60], [214, 34], [236, 76], [268, 50], [294, 64]].map(([x, h], i) => (
        <g key={i}><rect x={x} y={84 - h} width={i % 2 ? 24 : 20} height={h} fill={far} />{Array.from({ length: Math.floor(h / 10) }, (_, r) => <rect key={r} x={x + 4} y={84 - h + 4 + r * 10} width={i % 2 ? 16 : 12} height="2" fill={dark ? (r % 2 ? '#8A76B8' : '#E8C878') : '#CFDDEA'} opacity="0.8" />)}</g>
      ))}
      {/* 가게 줄 */}
      <Shop x={-12} w={74} h={72} wall="#E8C9A0" sign="데굴 카페" awn="#2F8F5B" dark={dark} kind="cafe" />
      <Shop x={66} w={70} h={86} wall="#C9D6E4" sign="편의점" awn="#2E6FD8" dark={dark} kind="mart" />
      <Shop x={140} w={68} h={66} wall="#F1D7DD" sign="꽃집" awn="#E0405E" dark={dark} kind="flower" />
      <Shop x={212} w={72} h={80} wall="#E6DDC4" sign="책방" awn="#8A5A34" dark={dark} kind="book" />
      <Shop x={288} w={70} h={70} wall="#D8E6CF" sign="빵집" awn="#E8742C" dark={dark} kind="cafe" />
      {/* 인도 (보도블록) + 연석 */}
      <rect y="118" width={W} height="17" fill={dark ? '#8C8296' : '#D9CFBF'} />
      {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${i * 16 + (i % 2) * 4} 118 l-3 17`} stroke={dark ? '#766C80' : '#BFB3A1'} strokeWidth="0.8" />)}
      <path d={`M0 126 H${W}`} stroke={dark ? '#766C80' : '#BFB3A1'} strokeWidth="0.8" />
      <path d={`M0 118 H${W}`} stroke={INK} strokeWidth="1.2" />
      <Tree x={182} y={124} s={0.5} c={dark ? '#4A6A5A' : '#6FAF5E'} />
      <rect x="174" y="122" width="16" height="4" rx="1" fill="#6A6E76" stroke={INK} strokeWidth="0.6" />
      <Lamp x={44} y={128} on={dark} />
      <Lamp x={276} y={128} on={dark} />
      {dark && [44, 276].map((lx) => <ellipse key={lx} cx={lx + 10} cy="132" rx="16" ry="3" fill="#FFF3A6" opacity="0.35" />)}
      <rect y="135" width={W} height="4" fill={dark ? '#A49AAE' : '#E8E2D6'} stroke={INK} strokeWidth="1" />
      {/* 찻길 + 칸 */}
      <rect y="139" width={W} height={H - 139} fill={dark ? '#4A4658' : '#70747C'} />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 47) % W} cy={142 + (i * 13) % 36} r="0.7" fill={dark ? '#5E5A6E' : '#868A92'} />)}
      <path d={`M0 176 H${W}`} stroke="#F2C230" strokeWidth="1.6" strokeDasharray="14 10" opacity="0.85" />
      {Array.from({ length: 8 }, (_, i) => <BoardTile key={i} x={tileX(i)} i={i} glow={glow} dark={dark} />)}
    </g>
  )
}

/** 큰 카드: 찬스 = 크림색 + 금테·별 / 방해 = 보랏빛 + 뿔 난 얼굴. 원점 = 가운데, 30×42 */
function GameCard2({ name, bad, flip = 0 }: { name: string; bad: boolean; flip?: number }) {
  const sx = Math.cos(flip * Math.PI)
  const face = sx > 0
  const gold = bad ? '#C9A8FF' : '#E0B040'
  return (
    <g transform={`scale(${Math.max(0.08, Math.abs(sx))} 1)`} strokeLinejoin="round">
      <rect x="-15" y="-21" width="30" height="42" rx="3.4" fill={bad ? '#4A2E6A' : '#FFF6DC'} stroke={INK} strokeWidth="1.6" />
      <rect x="-12.6" y="-18.6" width="25.2" height="37.2" rx="2.4" fill="none" stroke={gold} strokeWidth="1.4" />
      <rect x="-11.2" y="-17.2" width="22.4" height="34.4" rx="2" fill="none" stroke={gold} strokeWidth="0.5" />
      {face ? <g>
        <rect x="-10" y="-17" width="20" height="6.4" rx="1.6" fill={bad ? '#8A3A5A' : '#E0533F'} stroke={INK} strokeWidth="0.6" />
        <text y="-12.2" textAnchor="middle" fontSize="4.6" fill="#FFFFFF">{bad ? '방해 카드' : '찬스 카드'}</text>
        {bad ? <g transform="translate(0 0)">
          <circle r="8" fill="#9A5ABA" stroke={INK} strokeWidth="0.8" />
          <path d="M-6 -5 L-8.4 -11 L-3 -7 M6 -5 L8.4 -11 L3 -7" fill="#E0533F" stroke={INK} strokeWidth="0.6" />
          <path d="M-4.4 -2 l3 1.4 M4.4 -2 l-3 1.4" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M-4 2.6 q4 3.4 8 0" stroke="#FFFFFF" strokeWidth="0.9" fill="none" /><path d="M-1.6 3.6 l0.8 1.4 l0.8 -1.2 M0.8 3.6 l0.8 1.2 l0.8 -1.4" fill="#FFFFFF" />
        </g> : <g>
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -8 L0 -11" stroke="#F2C230" strokeWidth="1" transform={`rotate(${i * 45 + 22})`} />)}
          <path d="M0 -8.6 L2.4 -2.8 L8.6 -2.6 L3.8 1.2 L5.4 7.4 L0 4 L-5.4 7.4 L-3.8 1.2 L-8.6 -2.6 L-2.4 -2.8Z" fill="#F2C230" stroke={INK} strokeWidth="0.8" />
          <path d="M-1.6 -3 L0 -6.4" stroke="#FFFFFF" strokeWidth="1" opacity="0.8" strokeLinecap="round" />
        </g>}
        <rect x="-11" y="10" width="22" height="7" rx="1.4" fill={bad ? '#2E1E44' : '#FFFFFF'} stroke={gold} strokeWidth="0.6" />
        <text y="15.2" textAnchor="middle" fontSize={name.length > 4 ? 4.2 : 5} fill={bad ? '#FFFFFF' : INK}>{name}</text>
      </g> : <g>
        <path d="M-10 -14 L10 14 M10 -14 L-10 14 M0 -17 V17 M-11 0 H11" stroke={gold} strokeWidth="0.6" opacity="0.7" />
        <circle r="7.4" fill={bad ? '#2E1E44' : '#6F45BD'} stroke={gold} strokeWidth="1.2" />
        <text y="3.6" textAnchor="middle" fontSize="10" fill={bad ? '#C9A8FF' : '#FFE27A'}>?</text>
      </g>}
    </g>
  )
}

/** 허리 가방 (옆모습, 원점 = 가방 위 가운데). open = 덮개 열린 정도 */
function HipBagBack({ bad }: { bad: boolean }) {
  return <path d="M-8 0 H8 V11 Q8 14 5 14 H-5 Q-8 14 -8 11Z" fill={bad ? '#3E2A3A' : '#7A4A2A'} stroke={INK} strokeWidth="1" />
}
function HipBagFront({ open, bad }: { open: number; bad: boolean }) {
  const c = bad ? '#5A3A52' : '#A0643A'
  return (
    <g>
      <path d="M-8 3 H8 V11 Q8 14 5 14 H-5 Q-8 14 -8 11Z" fill={c} stroke={INK} strokeWidth="1" />
      <path d="M-6 6 H6" stroke={darker(c, 0.7)} strokeWidth="0.6" strokeDasharray="1.2 1" />
      <g transform={`rotate(${-150 * open} -8 0)`}>
        <path d="M-8.6 -0.6 H8.6 V6 Q0 9 -8.6 6Z" fill={darker(c, 0.85)} stroke={INK} strokeWidth="1" />
        <rect x="-1.6" y="4.6" width="3.2" height="2.6" rx="0.6" fill="#E0B040" stroke={INK} strokeWidth="0.5" />
      </g>
    </g>
  )
}

/** 생각 구름 안: 카드를 쓰는 모습 (u = 생각 시작 뒤 지난 시간). 구름 안 약 ±36 × ±18 */
function CardEffect({ name, u }: { name: string; u: number }) {
  if (/다시 굴리기/.test(name)) {
    // 주사위 두 개: 1·2 → (데굴데굴) 6·6 → "또 굴려!"
    const rolling = u > 0.5 && u < 1.5
    const faces = (k: number) => (u < 0.5 ? [1, 2][k] : rolling ? 1 + (Math.floor(u * 11) + k * 3) % 6 : 6)
    const pips: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-3.4, -3.4], [3.4, 3.4]], 3: [[-3.4, -3.4], [0, 0], [3.4, 3.4]], 4: [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]], 5: [[-3.4, -3.4], [3.4, -3.4], [0, 0], [-3.4, 3.4], [3.4, 3.4]], 6: [[-3.4, -4], [3.4, -4], [-3.4, 0], [3.4, 0], [-3.4, 4], [3.4, 4]] }
    const die = (k: number) => {
      const n = faces(k)
      const dx = (k ? 10 : -14) + (rolling ? Math.sin(u * 14 + k) * 5 : 0), dy = rolling ? -Math.abs(Math.sin(u * 9 + k * 2)) * 7 : 0
      return <g key={k} transform={`translate(${dx} ${dy + 2}) rotate(${rolling ? u * 360 * (k ? -1 : 1) : k ? 8 : -8})`}>
        <path d="M-8 -8 L-4 -11 H11 L8 -8Z" fill="#E8E2D6" stroke={INK} strokeWidth="1" /><path d="M8 -8 L11 -11 V5 L8 8Z" fill="#D6CFC2" stroke={INK} strokeWidth="1" />
        <rect x="-8" y="-8" width="16" height="16" rx="2.4" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />
        {pips[n].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill={n === 1 ? '#E0533F' : INK} />)}
      </g>
    }
    return <g>{die(0)}{die(1)}{u > 1.6 && <text x="0" y="-12" textAnchor="middle" fontSize="7" fill="#E0533F">또 굴려!</text>}{rolling && <path d="M-30 10 q6 -3 10 0 M22 10 q6 -3 10 0" stroke="#B0A898" strokeWidth="0.8" fill="none" />}</g>
  }
  if (/방해 막기/.test(name)) {
    const hit = seg(u, 0.3, 0.9), bounce = seg(u, 0.9, 1.6)
    return <g>
      <g transform="translate(-10 0)">
        <path d="M-13 -14 Q-4 -16 0 -19 Q4 -16 13 -14 V-1 Q13 11 0 18 Q-13 11 -13 -1Z" fill="#5E8FC9" stroke={INK} strokeWidth="1.4" />
        <path d="M-9.6 -11 Q-3 -12.6 0 -15 Q3 -12.6 9.6 -11 V-1 Q9.6 8.6 0 14 Q-9.6 8.6 -9.6 -1Z" fill="#7FB0E0" stroke="#FFFFFF" strokeWidth="0.8" />
        <path d="M0 -13 V12 M-8 -2 H8" stroke="#FFE27A" strokeWidth="2.2" />
        <circle cx="-5" cy="-8" r="1.6" fill="#FFFFFF" opacity="0.7" />
      </g>
      {u < 1.7 && <g opacity={1 - bounce} transform={`translate(${30 - hit * 22 + bounce * 14} ${-6 - bounce * 8}) rotate(${-20 + bounce * 200}) scale(0.42)`}><GameCard2 name="" bad flip={1} /></g>}
      {u > 0.85 && u < 1.4 && <g transform="translate(5 -6)"><path d="M0 -7 L2 -2 L7 -3 L3 1 L6 6 L0 3 L-5 6 L-3 1 L-7 -3 L-2 -2Z" fill="#FFE27A" stroke={INK} strokeWidth="0.6" /><text x="10" y="-6" fontSize="7" fill="#E0533F">팅!</text></g>}
    </g>
  }
  if (/부적/.test(name)) {
    const glow = 0.5 + 0.5 * Math.sin(u * 6)
    const up = seg(u, 0.8, 1.4)
    return <g>
      <circle cx="-8" r="19" fill="#FFE27A" opacity={0.28 * glow} />
      <g transform={`translate(-8 0) rotate(${Math.sin(u * 3) * 4})`}>
        <rect x="-8" y="-16" width="16" height="32" fill="#F6D24A" stroke={INK} strokeWidth="1.2" />
        <rect x="-6" y="-14" width="12" height="28" fill="none" stroke="#C2452D" strokeWidth="0.7" />
        <path d="M-3.4 -10 h6.8 M0 -10 V-2 M-3.6 -5 h7.2 M-3.4 1 L0 5 L3.4 1 M-3 9 h6 M0 5 V12" stroke="#C2452D" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <circle cy="-15" r="1.4" fill="#C2452D" />
      </g>
      {[[-30, -8], [12, -12], [-28, 10], [14, 12]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${0.7 + 0.4 * Math.sin(u * 5 + i)})`} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#FFE27A" stroke={INK} strokeWidth="0.4" />)}
      {up > 0 && <g transform={`translate(22 ${9 - up * 5})`} opacity={up}><path d="M0 -8 L6 0 H2.4 V8 H-2.4 V0 H-6Z" fill="#2F8F5B" stroke={INK} strokeWidth="0.7" /><text y="-10" textAnchor="middle" fontSize="5.4" fill="#2F8F5B">운세↑</text></g>}
    </g>
  }
  if (/쿠폰/.test(name)) {
    const stamp = seg(u, 0.6, 0.85), half = seg(u, 1.0, 1.3)
    return <g transform="translate(-4 0)">
      <path d="M-30 -13 H26 V-5 A4 4 0 0 0 26 3 V13 H-30 V3 A4 4 0 0 0 -30 -5Z" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" />
      <path d="M-14 -12 V12" stroke={INK} strokeWidth="0.7" strokeDasharray="1.6 1.4" />
      <text x="-22" y="-2" textAnchor="middle" fontSize="5" fill="#E0533F">할인</text><text x="-22" y="5" textAnchor="middle" fontSize="5" fill="#E0533F">쿠폰</text>
      <text x="6" y="-5" textAnchor="middle" fontSize="5" fill="#7A6A58">상점 물건</text>
      <text x={6 - half * 10} y="7" textAnchor="middle" fontSize="8" fill={stamp > 0.5 ? '#9A8A78' : INK}>10만</text>
      {stamp > 0.5 && <path d={`M${-3 - half * 10} 4.4 H${15 - half * 10}`} stroke="#E0533F" strokeWidth="1.2" />}
      {half > 0 && <text x="14" y="7" textAnchor="middle" fontSize="8" fill="#E0533F" opacity={half}>5만</text>}
      {stamp > 0.01 && <g transform={`translate(19 -8) rotate(14) scale(${1.5 - 0.6 * stamp})`} opacity={stamp}><circle r="7.4" fill="#FFFFFF" stroke="#E0533F" strokeWidth="1.4" /><text y="2.4" textAnchor="middle" fontSize="6" fill="#E0533F">반값</text></g>}
    </g>
  }
  if (/소문/.test(name)) {
    // 두 사람이 손을 입에 대고 소곤소곤 → 말이 세 번째 사람에게 퍼짐
    const head = (x: number, c: string, f = 1) => <g transform={`translate(${x} 9) scale(${f} 1)`}><path d="M-8 18 Q-8 9 0 9 Q8 9 8 18Z" fill={c} stroke={INK} strokeWidth="0.8" /><circle r="7.4" fill="#F4D9A8" stroke={INK} strokeWidth="1" /><path d="M-7.4 -1 Q-7 -9.4 0 -8.6 Q7 -9.4 7.4 -1 Q4 -5.4 -1 -5 Q-5 -4.6 -7.4 -1Z" fill="#3A2A1A" stroke={INK} strokeWidth="0.7" /><circle cx="3" cy="-1" r="0.9" fill={INK} /><path d="M6 3 q1.6 0 2 -1.4" stroke={INK} strokeWidth="0.6" fill="none" /></g>
    return <g>
      {head(-22, '#C2452D')}{head(-4, '#5E8FC9', -1)}
      <path d="M-16 9 q3 -2 4 1" stroke="#F4D9A8" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {head(26, '#7FCB8A', -1)}
      {[0, 1, 2].map((i) => { const k = ((u * 0.7 + i * 0.33) % 1); return <text key={i} x={-12 + k * 34} y={-2 - Math.sin(k * Math.PI) * 3} fontSize="5.4" fill="#8A5AAA" opacity={1 - k * 0.7}>소곤</text> })}
      {u > 1.2 && <text x="26" y="-3" textAnchor="middle" fontSize="8" fill="#E0533F">?!</text>}
    </g>
  }
  if (/주가/.test(name)) {
    const k = seg(u, 0.3, 1.4)
    const pts: [number, number][] = [[-24, -2], [-17, -6], [-10, -3], [-3, -9], [4, -6]]
    const end: [number, number] = [4 + 18 * k, -6 + 18 * k]
    return <g transform="translate(0 -1) scale(0.86)">
      <rect x="-30" y="-17" width="60" height="32" rx="3" fill="#2A2E3A" stroke={INK} strokeWidth="1.2" />
      <rect x="-27" y="-14" width="54" height="26" rx="1" fill="#1A1E28" />
      {[-8, 0, 8].map((gy) => <path key={gy} d={`M-27 ${gy} H27`} stroke="#3A4050" strokeWidth="0.5" />)}
      <path d={`M${pts.map((p) => p.join(' ')).join(' L')} L${end[0]} ${end[1]}`} stroke={k > 0.15 ? '#4E8FE0' : '#E0533F'} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
      <text x="-25" y="-8" fontSize="5" fill="#B8C0D0">데굴주</text>
      {k > 0.5 && <text x="16" y="-6" textAnchor="middle" fontSize="7" fill="#4E8FE0">▼ 폭락</text>}
      <path d="M-6 15 L-8 21 H8 L6 15" fill="#4A4E58" stroke={INK} strokeWidth="0.8" />
    </g>
  }
  if (/연애/.test(name)) {
    const crack = seg(u, 0.4, 0.9), split = seg(u, 1.0, 1.6) * 6
    const whole = 'M0 15 L-15 0 Q-21 -13 -8.6 -14 Q-2 -14 0 -7 Q2 -14 8.6 -14 Q21 -13 15 0Z'
    const half = (s: number) => <path transform={`translate(${s * split} ${split * 0.7}) rotate(${s * split * 3})`} d={s < 0 ? 'M0 15 L-15 0 Q-21 -13 -8.6 -14 Q-2 -14 0 -7 L-3 0 L2 6Z' : 'M0 15 L15 0 Q21 -13 8.6 -14 Q2 -14 0 -7 L-3 0 L2 6Z'} fill="#F2708A" stroke={INK} strokeWidth="1.2" />
    return <g>
      {crack < 1 ? <g><path d={whole} fill="#F2708A" stroke={INK} strokeWidth="1.2" /><path d="M-8 -9 q-4 1 -5 6" stroke="#FFFFFF" strokeWidth="1.4" fill="none" opacity="0.7" /><path d={`M0 -7 L${-3 * crack} ${7 * crack - 7} L${2 * crack} ${13 * crack - 7}`} stroke={INK} strokeWidth="1.1" fill="none" /></g> : <g>{half(-1)}{half(1)}</g>}
      {u > 1.3 && [[-26, -10], [26, -8]].map(([x, y], i) => <text key={i} x={x} y={y} textAnchor="middle" fontSize="7" fill="#8A5AAA">쩍</text>)}
    </g>
  }
  if (/소송/.test(name)) {
    // 망치 손잡이 끝을 잡고(오른쪽) 머리가 받침을 땅! 내려침
    const bang = Math.max(0, Math.sin(u * 6))
    return <g>
      <ellipse cx="-14" cy="14" rx="11" ry="2.6" fill="#5A3A22" stroke={INK} strokeWidth="0.9" /><rect x="-23" y="10" width="18" height="4" rx="1" fill="#8A5A34" stroke={INK} strokeWidth="0.9" />
      <g transform={`translate(6 2) rotate(${36 * (1 - bang)})`}>
        <rect x="-22" y="-1.6" width="24" height="3.2" rx="1.2" fill="#A86B3C" stroke={INK} strokeWidth="0.7" />
        <rect x="-26" y="-6" width="9" height="13" rx="2.4" fill="#6A4428" stroke={INK} strokeWidth="0.9" />
        <path d="M-26 -2.6 H-17 M-26 3.6 H-17" stroke="#E0B040" strokeWidth="1" />
      </g>
      {bang > 0.85 && <g><text x="-30" y="-4" fontSize="7" fill="#E0533F">땅!</text><path d="M-27 6 l-4 -2 M-25 3 l-3 -4 M-3 6 l4 -2" stroke="#E0533F" strokeWidth="0.8" /></g>}
      <g transform="translate(20 -1) rotate(6)"><rect x="-10" y="-13" width="20" height="25" fill="#FFFDF5" stroke={INK} strokeWidth="0.9" /><text y="-5" textAnchor="middle" fontSize="6" fill="#C2452D">소 장</text>{[0, 1, 2, 3].map((i) => <path key={i} d={`M-6 ${-1 + i * 3.2} H6`} stroke="#B0A898" strokeWidth="0.7" />)}<circle cx="5" cy="8.6" r="2.4" fill="none" stroke="#E0533F" strokeWidth="0.8" /></g>
    </g>
  }
  return <g transform="scale(0.8)"><GameCard2 name={name} bad={false} flip={0} /></g>
}

/** 칸 건너기: 지금 x, 떠오른 높이, 공중 정도(0~1) */
function hopAt(t: number, hops: [number, number, number, number][], x0: number): [number, number, number] {
  let x = x0
  for (const [a, b, i0, i1] of hops) {
    if (t < a) return [x, 0, 0]
    const k = seg(t, a, b)
    x = tileX(i0) + (tileX(i1) - tileX(i0)) * ease.inOut(k)
    if (t < b) return [x, Math.sin(k * Math.PI) * 13, Math.sin(k * Math.PI)]
  }
  return [x, 0, 0]
}

function cardScene(id: string, bad: boolean) {
  return {
    id,
    dur: 10,
    still: SHOW + 0.6,
    draw: (t: number, cast: Parameters<SceneDefDraw>[1], text: string) => {
      const me = cast[0]
      const name = (text.match(/카드: (.+?) 획득/) ?? [])[1] ?? (bad ? '방해 카드' : '찬스 카드')
      const Y = GROUND - 2
      const top = Y - headH(me)
      const g = gaitOf(me)
      // 걷기: 들어올 땐 칸마다 폴짝, 나갈 땐 찬스는 폴짝·방해는 살금살금
      const sneakK = seg(t, GO, 10)
      const [hx, lift, air] = t < GO ? hopAt(t, HOPS_IN, tileX(0)) : bad ? [ME_X + sneakK * 70, 0, 0] : hopAt(t, HOPS_OUT, ME_X)
      const meX = hx
      const sneaking = bad && t > GO
      const HOP: SidePose = { ...STAND, head: -6, armN: [40, 50], armF: [-36, 40], legN: [40, 70, 0], legF: [-14, 40, 0] }
      // 카드: 칸에서 빙글빙글 솟아올라 손에 (손 위치를 계산해서 정확히)
      const P: [number, number] = [ME_X + 24, top + headH(me) * 0.2]
      const reach = aimArm(me, { ...STAND, head: -18 }, ME_X, Y, false, P)
      const hold: SidePose = { ...STAND, head: 8, armN: [72, 48], armF: [66, 52] }
      const showUp: SidePose = { ...STAND, head: -4, armN: [112, 4], armF: [-4, 10] } // 말풍선에 가리지 않게 앞으로 쭉 내밀어 보여 줌
      const hide: SidePose = { ...STAND, head: -4, armN: [-30, 50], armF: [-26, 50] } // 등 뒤로 숨김
      const think: SidePose = bad ? { ...hide, head: -14 } : { ...STAND, head: -16, armN: [60, 110], armF: [-4, 10] } // 찬스: 턱에 손
      // 허리 가방 (몸 옆, 엉덩이 높이)
      const bagAt = (pose: SidePose, x: number, y: number) => bodyAt(me, pose, 47, 116, x, y)
      const bag0 = bagAt(STAND, ME_X, Y)
      const put = aimArm(me, { ...STAND, head: 18, lean: 6 }, ME_X, Y, false, [bag0[0] + 2, bag0[1] - 6])
      const cheer: SidePose = { ...STAND, head: -10, armN: [160, 10], armF: [150, 10] }
      const pose: SidePose = t < GO && air > 0 ? mixPose(STAND, HOP, air)
        : sneaking ? { ...g.pose(t * 0.6), lean: 14, head: 10 }
        : t >= GO && !bad ? mixPose(cheer, HOP, air)
        : poseAt(t, [[ARRIVE, STAND], [POP, { ...STAND, head: 10 }], [CATCH - 0.4, { ...STAND, head: -14 }], [CATCH - 0.1, reach], [CATCH + 0.2, reach], [FLIP, hold], [SHOW, hold], [SHOW + 0.3, bad ? hide : showUp], [THINK - 0.2, bad ? hide : showUp], [THINK, think], [THINK_END, think], [BAG, put], [BAG_IN, put], [BAG_IN + 0.3, bad ? hide : cheer]])
      const jump = !bad && t > BAG_IN + 0.2 && t < GO ? Math.abs(Math.sin((t - BAG_IN - 0.2) * 9)) * 5 : 0
      const expr = pick<Expr>(t, [[0, 'happy'], [POP, 'surprised'], [CATCH, 'happy'], [SHOW, bad ? 'tease' : 'happy']])
      const y = Y - lift - jump
      // 카드 위치
      const k = seg(t, POP, CATCH)
      const cx = keys(t, [[POP, tileX(CARD_I)], [CATCH, P[0]]], ease.out) + Math.sin(k * 10) * 8 * (1 - k)
      const cy = keys(t, [[POP, GROUND - 6], [POP + 0.6, top - 14], [CATCH, P[1]]], ease.inOut)
      const inHand = t > CATCH && t < BAG
      const behind = bad && inHand && t > SHOW + 0.3 && t < BAG - 0.3
      const flip = seg(t, FLIP, FLIP + 0.5)
      // 가방으로: 덮개 열기 → 손에서 가방 속으로 → 덮개 닫기
      const bagNow = bagAt(pose, meX, y)
      const open = seg(t, BAG - 0.4, BAG) * (1 - seg(t, BAG_IN, BAG_IN + 0.3))
      const hand = handAt(me, put, ME_X, Y)
      const fly = seg(t, BAG, BAG_IN)
      const glow = seg(t, ARRIVE - 0.3, POP) * (1 - seg(t, CATCH, CATCH + 0.6))
      const thinkK = ease.back(seg(t, THINK, THINK + 0.4)) * (1 - seg(t, THINK_END - 0.3, THINK_END))
      const strapA = bodyAt(me, pose, 54, 80, meX, y)
      const bs = headH(me) / 113 // 가방 크기는 몸에 맞게 (아이는 작게)
      return (
        <g>
          <CardStreet dark={bad} glow={glow} />
          {/* 칸에서 솟는 빛기둥 */}
          {glow > 0.01 && <g opacity={glow}><path d={`M${ME_X - 18} ${GROUND} L${ME_X - 8} ${GROUND - 90} H${ME_X + 8} L${ME_X + 18} ${GROUND}Z`} fill={bad ? '#C9A8FF' : '#FFE27A'} opacity="0.35" /><path d={`M${ME_X - 8} ${GROUND} L${ME_X - 3} ${GROUND - 90} H${ME_X + 3} L${ME_X + 8} ${GROUND}Z`} fill="#FFFFFF" opacity="0.35" /></g>}
          {t > POP && t < CATCH && <g transform={`translate(${cx} ${cy}) rotate(${(1 - k) * 720}) scale(1.25)`}><GameCard2 name={name} bad={bad} flip={1} /></g>}
          {t > POP && t < CATCH && [0, 1, 2, 3].map((i) => <Sparkle key={i} t={t} t0={POP + i * 0.22} x={cx + (i - 1.5) * 12} y={cy - 12 + (i % 2) * 18} s={0.9} />)}
          {/* 방해: 등 뒤로 숨긴 카드는 몸 뒤에 */}
          {behind && (() => { const [bx, by] = handAt(me, pose, meX, y, false, true); return <g transform={`translate(${bx - 2} ${by - 6}) rotate(-12)`}><GameCard2 name="" bad flip={1} /></g> })()}
          <Actor c={me} x={meX} y={y} pose={pose} expr={expr} noCane caneLean holding={inHand && !behind ? <g transform="translate(0 -2) scale(1.45)"><GameCard2 name={name} bad={bad} flip={1 - flip} /></g> : undefined} />
          {/* 허리 가방: 어깨에서 내려오는 끈 + 가방 (덮개가 열리면 카드가 쏙) */}
          <path d={`M${strapA[0]} ${strapA[1]} L${bagNow[0] + 5 * bs} ${bagNow[1] + bs}`} stroke={bad ? '#3E2A3A' : '#6A3E22'} strokeWidth="1.8" strokeLinecap="round" />
          <g transform={`translate(${bagNow[0]} ${bagNow[1]}) scale(${bs})`}><HipBagBack bad={bad} /></g>
          {t > BAG && t < BAG_IN && <g transform={`translate(${hand[0] + (bag0[0] - hand[0]) * ease.inOut(fly)} ${hand[1] + (bag0[1] + 4 * bs - hand[1]) * ease.inOut(fly) - Math.sin(fly * Math.PI) * 6}) scale(${0.75 - ease.out(fly) * (0.75 - 0.32 * bs)})`}><GameCard2 name="" bad={bad} flip={1} /></g>}
          <g transform={`translate(${bagNow[0]} ${bagNow[1]}) scale(${bs})`}><HipBagFront open={open} bad={bad} /></g>
          {t > BAG_IN && t < BAG_IN + 0.8 && <Sparkle t={t} t0={BAG_IN} x={bag0[0]} y={bag0[1] - 4} s={1.1} />}
          {t > POP - 0.3 && t < CATCH && !bad && [0, 0.25, 0.5].map((d, i) => <Sparkle key={`p${i}`} t={t} t0={POP - 0.3 + d} x={ME_X - 16 + i * 16} y={GROUND - 10 - i * 8} />)}
          {t > SHOW && t < THINK && !bad && [0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={SHOW + 0.3 + d} x={ME_X + 12 + i * 12} y={top - 28 + i * 6} />)}
          {/* 생각 구름: 카드를 쓰는 모습 (크게) */}
          <g transform={`translate(${ME_X + 96} ${top + 4}) scale(1.35)`}><ThinkCloud k={thinkK} tail="left" dark={bad}><CardEffect name={name} u={t - THINK - 0.3} /></ThinkCloud></g>
          <Bubble t={t} t0={ARRIVE - 0.2} t1={POP + 0.5} at={meX} y={top - 12} text={bad ? '어라, 랜덤이벤트 칸…?' : '앗, 랜덤이벤트 칸이다!'} size={12} />
          <Bubble t={t} t0={SHOW + 0.2} t1={THINK - 0.1} at={ME_X} y={top - 12} text={bad ? `후후… ${name}` : `찬스 카드! ${name}!`} size={name.length > 4 ? 11 : 12} />
          <Bubble t={t} t0={BAG_IN + 0.1} t1={9.9} at={meX} y={top - 12} text={bad ? '아껴 둬야지~ 후후' : '가방에 쏙! 가자~'} size={12} />
        </g>
      )
    },
  } satisfies SceneDef
}
type SceneDefDraw = SceneDef['draw']

export const chanceCard: SceneDef = cardScene('chanceCard', false)
export const sabotageCard: SceneDef = cardScene('sabotageCard', true)
