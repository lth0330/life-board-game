// 장면: TV 속보 (12-11 사용자: "다른 사건 영상처럼"). 한 바퀴가 끝날 때 큰 주식 뉴스·집값 급등·폭락을 9초 장면으로
// ① 뉴스 스튜디오: 앵커가 "속보입니다" → 뒤 큰 화면에 분야 그림·그래프 ② 현장 4가지 (주식 오름·내림 = 증권가 거리 전광판,
// 집값 급등 = 견본주택 앞 긴 줄, 집값 폭락 = 부동산 창문에 '급매' 종이) ③ 결과 카드 'IT 주식 ▲ 42%'
// 나오는 사람은 플레이어가 아니라 이름 없는 시민 (세상에 일어난 일)
// 12-12 B안: 제목 36개마다 다른 현장 (tvFields1~3.tsx, 제목으로 고름). 목록에 없는 제목이면 위의 4가지
import { Actor, FrontActor, GROUND, H, W, type Cast, type SceneDef } from './Stage'
import { Bubble, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { INK, ease, keys, pick, seg } from './kit'
import { CLAP, HOLD_HEAD, STAND, gaitOf } from './poses'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { TvNews } from '../engine/types'
import type { Expr } from '../art/Character'
import { FIELDS1 } from './tvFields1'
import { FIELDS2 } from './tvFields2'
import { FIELDS3 } from './tvFields3'


const CUT = 3.2 // 스튜디오 → 현장
const CARD = 7.8 // 결과 카드 (현장 4.6초)
const DUR = 10.2
const RED = '#E04848', BLUE = '#3B7BE0'

// 앵커와 시민들 (기본 모습)
const ANCHOR: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bob', hairColor: '#2A1E17', top: 'shirt', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#2E4A7A', bottomColor: '#2E4A7A', shoes: 'loafers', shoesColor: '#2A2118' }, age: 34 }
const CITIZENS: Cast[] = [
  { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#2A1E17', top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#3A3A44', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 42 },
  { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'long', hairColor: '#5A3A22', top: 'shirt', topColor: '#F4EBD6', outer: 'coat', outerColor: '#C9A27A', bottom: 'skirt', bottomColor: '#5A4A6A', shoes: 'boots', shoesColor: '#5A3A21' }, age: 31 },
  { outfit: { ...DEFAULT_OUTFIT, hair: 'curly', hairColor: '#3A2A1A', top: 'hoodie', topColor: '#7FCB8A', bottom: 'jeans', bottomColor: '#3E5F9A' }, age: 27 },
  { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bun', hairColor: '#CFCAC2', top: 'shirt', topColor: '#C77FA8', outer: 'cardigan', outerColor: '#8A6AA8', bottom: 'longskirt', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#7A4A2A' }, age: 58 },
  { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#2A1E17', top: 'stripe', topColor: '#F2C230', bottom: 'pants', bottomColor: '#2A2A3A', acc: 'glasses' }, age: 36 },
  { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'pony', hairColor: '#2A1E17', top: 'sport', topColor: '#E0533F', bottom: 'jeans', bottomColor: '#2E4A7A' }, age: 24 },
]

const label = (n: TvNews) => (n.kind === 'stock' ? `${n.sector} 주식` : '집값')

/** 분야 그림 (스튜디오 큰 화면): 생명 = DNA, IT = 반도체 칩, 화학 = 플라스크, 의료 = 알약·십자, 엔터 = 마이크·별, 집값 = 아파트 */
function SectorIcon({ n }: { n: TvNews }) {
  const s = n.kind === 'house' ? '집' : n.sector
  if (s === '생명') return (
    <g strokeLinecap="round">
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-10 + Math.sin(i * 1.05) * 0} ${-24 + i * 9} H10`} stroke="#ffffff88" strokeWidth="2" transform={`scale(${Math.cos(i * 1.05)} 1)`} />)}
      <path d="M-10 -26 C14 -16 14 -6 -10 4 C-34 14 -34 24 -10 34" fill="none" stroke="#7FE0A8" strokeWidth="3.4" transform="translate(10 -4) scale(1 0.9)" />
      <path d="M10 -26 C-14 -16 -14 -6 10 4 C34 14 34 24 10 34" fill="none" stroke="#F5B5D0" strokeWidth="3.4" transform="translate(-10 -4) scale(1 0.9)" />
    </g>
  )
  if (s === 'IT') return (
    <g>
      {[-14, -5, 4, 13].map((v) => <path key={v} d={`M${v} -26 V-18 M${v} 18 V26 M-26 ${v} H-18 M18 ${v} H26`} stroke="#D8DCE4" strokeWidth="3" strokeLinecap="round" />)}
      <rect x="-19" y="-19" width="38" height="38" rx="4" fill="#3A3F4C" stroke={INK} strokeWidth="2" />
      <rect x="-11" y="-11" width="22" height="22" rx="2" fill="#5ED0E8" stroke={INK} strokeWidth="1.4" />
      <path d="M-11 0 H-4 L0 -5 H11 M-3 11 V4 H5" stroke="#1E6A88" strokeWidth="1.4" fill="none" />
    </g>
  )
  if (s === '화학') return (
    <g strokeLinejoin="round">
      <path d="M-7 -26 H7 M-5 -26 V-8 L-20 18 Q-22 24 -15 24 H15 Q22 24 20 18 L5 -8 V-26" fill="#EAF6FF" stroke={INK} strokeWidth="2.2" />
      <path d="M-14 8 H14 L19 18 Q21 22 15 22 H-15 Q-21 22 -19 18Z" fill="#9BE07A" />
      <circle cx="-4" cy="14" r="2.4" fill="#fff" /><circle cx="6" cy="10" r="1.6" fill="#fff" /><circle cx="2" cy="-2" r="1.8" fill="#9BE07A" stroke={INK} strokeWidth=".8" />
    </g>
  )
  if (s === '의료') return (
    <g>
      <g transform="rotate(-35)"><rect x="-22" y="-9" width="44" height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="2" /><path d="M0 -9 V9" stroke={INK} strokeWidth="1.6" /><path d="M0 -8 H13 A8 8 0 0 1 13 8 H0Z" fill="#F07A6A" /></g>
      <g transform="translate(18 -16)"><rect x="-8" y="-3" width="16" height="6" fill="#E0533F" /><rect x="-3" y="-8" width="6" height="16" fill="#E0533F" /></g>
    </g>
  )
  if (s === '엔터') return (
    <g>
      <rect x="-3" y="2" width="6" height="22" rx="2" fill="#3A3F4C" stroke={INK} strokeWidth="1.6" />
      <rect x="-9" y="-24" width="18" height="28" rx="9" fill="#C9CED8" stroke={INK} strokeWidth="2" />
      {[-18, -12, -6, 0].map((y) => <path key={y} d={`M-8 ${y} H8`} stroke="#8A90A0" strokeWidth="1" />)}
      {[[-22, -16], [22, -6], [18, 18]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${i === 0 ? 1 : 0.7})`} d="M0 -7 L2 -2 L7 -2 L3 1 L5 7 L0 3 L-5 7 L-3 1 L-7 -2 L-2 -2Z" fill="#FFE27A" stroke={INK} strokeWidth="1" />)}
    </g>
  )
  return ( // 집값: 아파트 두 동
    <g>
      <rect x="-24" y="-20" width="22" height="44" fill="#E8E2D6" stroke={INK} strokeWidth="1.8" />
      <rect x="2" y="-28" width="22" height="52" fill="#F2EDE2" stroke={INK} strokeWidth="1.8" />
      {[0, 1, 2, 3, 4].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={-21 + c * 9} y={-15 + r * 8} width="6" height="4.5" fill="#8EC5E8" />))}
      {[0, 1, 2, 3, 4, 5].map((r) => [0, 1].map((c) => <rect key={`b${r}${c}`} x={5 + c * 9} y={-23 + r * 8} width="6" height="4.5" fill="#8EC5E8" />))}
    </g>
  )
}

/** 그래프 선: k = 그려진 정도 (0~1) */
function ChartLine({ up, k, w, h, sw = 3 }: { up: boolean; k: number; w: number; h: number; sw?: number }) {
  const ys = up ? [0.85, 0.72, 0.78, 0.5, 0.58, 0.12] : [0.15, 0.25, 0.2, 0.52, 0.45, 0.88]
  const pts = ys.map((y, i) => `${(i / (ys.length - 1)) * w} ${y * h}`)
  const c = up ? RED : BLUE
  return (
    <g>
      <path d={`M${pts.join(' L')}`} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
      {k > 0.98 && <path d={up ? `M${w} ${0.12 * h} l-6 1 M${w} ${0.12 * h} l-1 6` : `M${w} ${0.88 * h} l-6 -1 M${w} ${0.88 * h} l-1 -6`} stroke={c} strokeWidth={sw} strokeLinecap="round" />}
    </g>
  )
}

/** 뉴스 스튜디오: 조명 · 밤 도시 창 · 큰 화면 · 둥근 앵커 책상 */
function NewsStudio({ t, n }: { t: number; n: TvNews }) {
  const k = seg(t, 1.0, 2.6)
  const talk = t > 0.3 && t < 2.9 && Math.sin(t * 22) > 0
  return (
    <g>
      <defs>
        <linearGradient id="tvs-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#16264A" /><stop offset="1" stopColor="#24427A" /></linearGradient>
        <linearGradient id="tvs-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4F6FA" /><stop offset="1" stopColor="#B8C4D8" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#tvs-wall)" />
      {/* 밤 도시 창 (왼쪽 뒤) */}
      <g>
        <rect x="8" y="22" width="150" height="86" fill="#0C1630" stroke="#3A5A9A" strokeWidth="2" />
        {[[12, 60, 18], [32, 44, 16], [50, 70, 14], [66, 36, 20], [88, 56, 16], [106, 48, 18], [126, 66, 14], [142, 40, 14]].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={108 - y} fill={i % 2 ? '#1D2D52' : '#22365F'} />
            {Array.from({ length: Math.floor((104 - y) / 8) }, (_, r) => [0, 1].map((c) => ((r * 3 + c + i) % 4 !== 0) && <rect key={`${r}${c}`} x={x + 3 + c * (w / 2 - 1)} y={y + 4 + r * 8} width={w / 2 - 5} height="3" fill="#F7D774" opacity={0.75} />))}
          </g>
        ))}
        <path d="M58 22 V108 M108 22 V108" stroke="#3A5A9A" strokeWidth="2" />
      </g>
      {/* 큰 화면 (오른쪽 뒤): 분야 그림 + 그래프 */}
      <g transform="translate(172 30)">
        <rect x="-4" y="-4" width="144" height="96" rx="4" fill="#0E1626" stroke={INK} strokeWidth="2.4" />
        <rect width="136" height="88" fill="#1F3E72" />
        {/* 제목 띠는 화면 아래에 (위는 방송사 로고·말풍선에 가림) */}
        <rect y="72" width="136" height="16" fill={n.up ? RED : BLUE} />
        <text x="68" y="84" textAnchor="middle" fontSize="10" fill="#fff">{label(n)} {n.up ? '급등' : '급락'}</text>
        <g transform="translate(36 38)">
          <circle r="27" fill="#ffffff18" />
          <SectorIcon n={n} />
        </g>
        <g transform="translate(74 10)">
          <path d="M0 0 V54 H56" stroke="#ffffff55" strokeWidth="1" fill="none" />
          <ChartLine up={n.up} k={k} w={54} h={50} />
        </g>
      </g>
      {/* 천장 조명 */}
      <path d="M0 6 H320" stroke="#5A6A8A" strokeWidth="3" />
      {[60, 160, 260].map((x) => <g key={x} transform={`translate(${x} 6)`}><rect x="-7" y="0" width="14" height="9" rx="2" fill="#3A3F4C" stroke={INK} strokeWidth="1.2" /><path d="M-6 9 L-16 40 H16 L6 9Z" fill="#FFF6D0" opacity="0.08" /></g>)}
      {/* 바닥 */}
      <rect y="132" width={W} height={H - 132} fill="#1A2440" />
      <path d="M0 132 H320" stroke="#3A5A9A" strokeWidth="1.5" />
      {/* 앵커 (책상 뒤, 허리 아래는 책상에 가림) */}
      <FrontActor c={ANCHOR} x={92} y={160} size={60} expr={talk ? 'surprised' : 'normal'} />
      {/* 둥근 앵커 책상: 위판 · 앞판(데굴 뉴스 로고) · 원고 · 머그잔 */}
      <path d="M22 114 Q92 106 162 114 L156 120 Q92 113 28 120Z" fill="#E8ECF4" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M28 120 Q92 113 156 120 L150 160 Q92 154 34 160Z" fill="url(#tvs-desk)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M38 132 Q92 126 146 132" stroke="#D93A32" strokeWidth="3" fill="none" />
      <g transform="translate(92 144)">
        <circle r="7" fill="#2E6FD8" stroke={INK} strokeWidth="1.2" />
        <path d="M-7 0 H7 M0 -7 Q-4 0 0 7 Q4 0 0 -7" stroke="#fff" strokeWidth="1" fill="none" />
        <text x="10" y="3.5" fontSize="9" fill="#2A2118">데굴 뉴스</text>
      </g>
      <g transform="translate(70 112) rotate(-4)"><rect x="-12" y="-3" width="24" height="5" fill="#fff" stroke={INK} strokeWidth="1" /><rect x="-10" y="-5" width="24" height="5" fill="#fff" stroke={INK} strokeWidth="1" /></g>
      <g transform="translate(132 108)"><rect x="-5" y="-8" width="10" height="11" rx="2" fill="#E0533F" stroke={INK} strokeWidth="1.2" /><path d="M5 -5 q5 0 5 4 q0 3 -5 3" fill="none" stroke={INK} strokeWidth="1.2" /></g>
    </g>
  )
}

/** 증권가 거리: 빌딩 벽에 큰 시세 전광판, 앞은 인도 (오름 = 빨강 ▲, 내림 = 파랑 ▼) */
function StockStreet({ u, n }: { u: number; n: TvNews }) {
  const c = n.up ? RED : BLUE
  // 이번 뉴스 분야를 맨 위 줄에 (사람 머리에 가리지 않게)
  const rows = (['생명', 'IT', '화학', '의료', '엔터'] as const).slice().sort((a, b) => Number(b === n.sector) - Number(a === n.sector))
  const blink = Math.sin(u * 12) > 0
  return (
    <g>
      <rect width={W} height={H} fill={n.up ? '#BFE4F7' : '#C9D2DC'} />
      {/* 뒤 빌딩들 */}
      {[[0, 30, 44], [260, 20, 60], [296, 40, 30]].map(([x, y, w], i) => (
        <g key={i}><rect x={x} y={y} width={w} height={GROUND - y} fill="#9AA8BA" stroke={INK} strokeWidth="1.4" />
          {Array.from({ length: 9 }, (_, r) => <rect key={r} x={x + 6} y={y + 8 + r * 13} width={w - 12} height="5" fill="#D6E4F0" />)}</g>
      ))}
      {/* 가운데 증권사 빌딩 + 전광판 */}
      <rect x="40" y="6" width="222" height={GROUND - 6} fill="#D8D2C6" stroke={INK} strokeWidth="2" />
      <g transform="translate(52 10)">
        <rect width="198" height="74" rx="3" fill="#141826" stroke={INK} strokeWidth="2.4" />
        <rect x="2" y="2" width="194" height="12" fill="#232A40" />
        <text x="8" y="11" fontSize="7.5" fill="#FFE27A">데굴증권 실시간 시세</text>
        <text x="190" y="11" textAnchor="end" fontSize="7" fill="#9AA8C8">{`15:${String(20 + Math.floor(u * 3) % 40).padStart(2, '0')}`}</text>
        {rows.map((r, i) => {
          const hot = n.kind === 'stock' && r === n.sector
          const pct = hot ? Math.round(n.pct * ease.out(seg(u, 0.2, 2.2))) : ((i * 37) % 9 - 4) * 0.3
          const cc = hot ? c : pct >= 0 ? '#FF8A7A' : '#7FB0FF'
          const y = 26 + i * 10.6
          return (
            <g key={r} opacity={hot && !blink && u > 2.2 ? 0.55 : 1}>
              {hot && <rect x="3" y={y - 8.6} width="192" height="11" fill={c} opacity="0.22" />}
              <text x="10" y={y} fontSize="8" fill="#fff">{r}</text>
              <text x="118" y={y} textAnchor="end" fontSize="8" fill={cc}>{Math.round(30000 + i * 7300 + (hot ? (n.up ? 1 : -1) * pct * 300 : pct * 200)).toLocaleString()}</text>
              <text x="188" y={y} textAnchor="end" fontSize="8" fill={cc}>{(hot ? n.up : pct >= 0) ? '▲' : '▼'} {hot ? pct : Math.abs(pct).toFixed(1)}%</text>
            </g>
          )
        })}
      </g>
      {/* 1층: 유리문 · 간판 */}
      <rect x="40" y="104" width="222" height="10" fill="#2E4A7A" stroke={INK} strokeWidth="1.6" />
      <text x="151" y="112" textAnchor="middle" fontSize="7.5" fill="#fff">데굴증권 본점</text>
      {[60, 110, 160, 210].map((x) => <rect key={x} x={x} y="118" width="36" height={GROUND - 118} fill="#A9CBE0" stroke={INK} strokeWidth="1.4" />)}
      {[60, 110, 160, 210].map((x) => <path key={`g${x}`} d={`M${x + 18} 118 V${GROUND} M${x + 4} 124 l8 -4`} stroke="#ffffffaa" strokeWidth="1.2" />)}
      {/* 인도 */}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#C8BFB2" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 30} ${GROUND} L${i * 30 - 12} ${H}`} stroke="rgba(42,33,24,0.14)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 견본주택: 큰 유리 건물 · '데굴타운 견본주택' 간판 · '청약 접수 중' 현수막 · 깃발 · 풍선 */
export function ModelHouse({ u, empty }: { u: number; empty?: boolean }) {
  return (
    <g>
      <rect width={W} height={H} fill="#BFE4F7" />
      <ellipse cx="60" cy="26" rx="22" ry="8" fill="#fff" /><ellipse cx="250" cy="20" rx="26" ry="8" fill="#fff" />
      {/* 뒤 공사 중 아파트 + 크레인 */}
      <rect x="226" y="30" width="40" height="90" fill="#E6E0D4" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 9 }, (_, r) => <path key={r} d={`M226 ${38 + r * 9} H266`} stroke="#B8AE9E" strokeWidth="1" />)}
      <path d="M280 120 V14 M280 18 H236 M280 18 H300 M250 18 V40" stroke="#E8A93A" strokeWidth="3" /><rect x="294" y="18" width="10" height="8" fill="#3A3F4C" />
      {/* 견본주택 건물 */}
      <rect x="20" y="38" width="200" height={GROUND - 38} fill="#F4F0E8" stroke={INK} strokeWidth="2" />
      <path d="M14 38 H226 L220 30 H20Z" fill="#2E4A7A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <rect x="44" y="44" width="152" height="20" rx="2" fill="#fff" stroke={INK} strokeWidth="1.6" />
      <text x="120" y="58" textAnchor="middle" fontSize="12" fill="#2E4A7A">데굴타운 견본주택</text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={36 + i * 24} cy="72" r="2.4" fill={Math.sin(u * 6 + i) > 0 ? '#FFE27A' : '#E8C25A'} stroke={INK} strokeWidth=".6" />)}{/* 전구 줄 */}
      {/* 큰 유리창 (안에 모형 집 조명) · 입구 */}
      {[30, 76, 164].map((x) => <rect key={x} x={x} y="92" width={x === 76 ? 30 : 46} height="40" fill="#A9CBE0" stroke={INK} strokeWidth="1.4" />)}
      <rect x="112" y="92" width="46" height={GROUND - 92} fill="#5A4636" stroke={INK} strokeWidth="1.6" />
      <rect x="116" y="96" width="18" height={GROUND - 96} fill="#FFE9A8" /><rect x="136" y="96" width="18" height={GROUND - 96} fill="#FFE9A8" />
      <text x="135" y="90" textAnchor="middle" fontSize="6.5" fill={INK}>입구</text>
      {/* 현수막 */}
      <g transform={`translate(32 136) rotate(${Math.sin(u * 3) * 0.6})`}>
        <rect width="74" height="14" fill="#E0533F" stroke={INK} strokeWidth="1.4" />
        <text x="37" y="10.5" textAnchor="middle" fontSize="8.5" fill="#fff">청약 접수 중</text>
      </g>
      {/* 깃발 */}
      {[232, 300].map((x, i) => <g key={x}><path d={`M${x} ${GROUND} V100`} stroke={INK} strokeWidth="2" /><path d={`M${x} 102 Q${x + 10} ${104 + Math.sin(u * 5 + i) * 3} ${x + 20} 102 V116 Q${x + 10} ${118 + Math.sin(u * 5 + i) * 3} ${x} 116Z`} fill={i ? '#F2C230' : '#E0533F'} stroke={INK} strokeWidth="1.2" /></g>)}
      {/* 풍선 (끈은 입구 옆 기둥에 묶음) */}
      {/* empty = 손님 없음: 풍선이 바람 빠져 축 처짐 */}
      {[['#E0533F', -8], ['#F2C230', 0], ['#5E8FC9', 8]].map(([c, dx], i) => empty
        ? <g key={i}><path d={`M208 120 Q${208 + Number(dx) * 2} 118 ${208 + Number(dx) * 2.4} 126`} stroke={INK} strokeWidth=".8" fill="none" /><ellipse cx={208 + Number(dx) * 2.4} cy={130} rx="4" ry="5" fill={String(c)} stroke={INK} strokeWidth="1.2" opacity=".8" /></g>
        : <g key={i}><path d={`M208 120 Q${208 + Number(dx)} 104 ${208 + Number(dx) * 1.4} ${90 + Math.sin(u * 2 + i) * 2}`} stroke={INK} strokeWidth=".8" fill="none" /><ellipse cx={208 + Number(dx) * 1.4} cy={84 + Math.sin(u * 2 + i) * 2} rx="6" ry="7.5" fill={String(c)} stroke={INK} strokeWidth="1.2" /></g>)}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#C8BFB2" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 아파트 단지 앞 부동산: 흐린 하늘 · 뒤 아파트 동 · 창문에 '급매' 종이가 줄줄이 · 바람에 낙엽 */
export function AgencyStreet({ u, count = 8 }: { u: number; count?: number }) {
  const papers = [['급매', 0], ['급매', 1], ['가격 인하', 0], ['급매', 1], ['급매', 0], ['반값', 1], ['급매', 0], ['가격 인하', 1]] as const
  return (
    <g>
      <rect width={W} height={H} fill="#BCC4CC" />
      <ellipse cx="80" cy="18" rx="40" ry="10" fill="#A6AEB8" /><ellipse cx="230" cy="24" rx="50" ry="11" fill="#A6AEB8" />
      {/* 아파트 동 */}
      {[[6, 36], [70, 22], [236, 30]].map(([x, y], i) => (
        <g key={i}><rect x={x} y={y} width="56" height={GROUND - y} fill="#E4DED2" stroke={INK} strokeWidth="1.4" />
          <text x={x + 28} y={y + 10} textAnchor="middle" fontSize="7" fill="#7A7468">{101 + i}동</text>
          {Array.from({ length: Math.floor((GROUND - y - 60) / 9) }, (_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x + 6 + c * 17} y={y + 16 + r * 9} width="12" height="5" fill={(r + c + i) % 5 === 0 ? '#E8E2D6' : '#9EB6C8'} />))}</g>
      ))}
      {/* 부동산 가게 */}
      <rect x="56" y="82" width="196" height={GROUND - 82} fill="#EDE6D8" stroke={INK} strokeWidth="2" />
      <rect x="52" y="76" width="204" height="18" rx="2" fill="#2E6A4A" stroke={INK} strokeWidth="1.8" />
      <text x="154" y="89" textAnchor="middle" fontSize="10" fill="#fff">데굴 공인중개사</text>
      <rect x="66" y="100" width="130" height="46" fill="#B9D3E2" stroke={INK} strokeWidth="1.6" />
      <path d="M131 100 V146" stroke={INK} strokeWidth="1.4" />
      {papers.slice(0, count).map(([s, red], i) => {
        const x = 70 + (i % 4) * 31, y = 104 + Math.floor(i / 4) * 21
        return <g key={i} transform={`translate(${x} ${y}) rotate(${((i * 7) % 5) - 2})`}><rect width="27" height="18" fill="#fff" stroke={INK} strokeWidth=".9" /><text x="13.5" y="12" textAnchor="middle" fontSize={s.length > 2 ? 6 : 8} fill={red ? '#D2362F' : '#2A2118'}>{s}</text></g>
      })}
      <rect x="204" y="100" width="38" height={GROUND - 100} fill="#8A6A4A" stroke={INK} strokeWidth="1.6" />
      <rect x="208" y="104" width="30" height="24" fill="#B9D3E2" stroke={INK} strokeWidth="1" />
      <circle cx="234" cy="134" r="1.6" fill="#F2C230" />
      {/* 인도 + 낙엽 */}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#B5AEA2" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => {
        const p = (u * 0.35 + i * 0.27) % 1
        return <path key={i} transform={`translate(${330 - p * 360} ${120 + i * 9 + Math.sin(p * 12 + i) * 8}) rotate(${p * 540})`} d="M0 -4 Q4 0 0 4 Q-4 0 0 -4Z" fill={i % 2 ? '#C98B3A' : '#A8642E'} stroke={INK} strokeWidth=".6" />
      })}
    </g>
  )
}

/** 화면 아래 자막 띠 (속보 깜빡임 + 제목) · 오른쪽 위 방송사 로고 · 현장이면 '현장 LIVE' */
function Overlay({ t, n }: { t: number; n: TvNews }) {
  const field = t >= CUT
  return (
    <g>
      <g transform="translate(250 6)"><rect width="64" height="15" rx="3" fill="#ffffffdd" stroke={INK} strokeWidth="1" /><circle cx="9" cy="7.5" r="4.5" fill="#2E6FD8" /><text x="16" y="11" fontSize="8" fill={INK}>데굴 뉴스</text></g>
      {field && <g transform="translate(6 6)"><rect width="54" height="15" rx="3" fill="#0E1626cc" /><circle cx="9" cy="7.5" r="3.2" fill="#FF4A3A" opacity={Math.sin(t * 8) > 0 ? 1 : 0.3} /><text x="16" y="11" fontSize="8" fill="#fff">현장 LIVE</text></g>}
      <rect y="160" width={W} height="20" fill="#0E1E3E" />
      <path d="M0 160 H320" stroke="#F7C531" strokeWidth="1.6" />
      <rect y="160" width="44" height="20" fill="#D93A32" />
      <text x="22" y="174" textAnchor="middle" fontSize="10.5" fill="#fff" opacity={Math.sin(t * 6) > -0.4 ? 1 : 0.45}>속보</text>
      <text x="52" y="174" fontSize="10.5" fill="#fff">{n.headline}</text>
    </g>
  )
}

/** 결과 카드: 'IT 주식 ▲ 42%' + 그래프 */
function ResultCard({ t, n }: { t: number; n: TvNews }) {
  if (t < CARD) return null
  const k = ease.back(seg(t, CARD, CARD + 0.35))
  const c = n.up ? RED : BLUE
  return (
    <g>
      <rect width={W} height="160" fill="#0E1626" opacity={0.45 * seg(t, CARD, CARD + 0.3)} />
      <g transform={`translate(160 82) scale(${k})`}>
        <rect x="-112" y="-38" width="224" height="76" rx="14" fill="#fff" stroke={INK} strokeWidth="2.6" />
        <rect x="-112" y="-38" width="224" height="20" rx="10" fill={c} />
        <rect x="-112" y="-26" width="224" height="8" fill={c} />
        <text y="-24" textAnchor="middle" fontSize="11" fill="#fff">{n.kind === 'stock' ? '이번 바퀴 주가' : '이번 바퀴 집 시세'}</text>
        <g transform="translate(-96 -8)"><path d="M0 0 V36 H48" stroke="#ccc" strokeWidth="1" fill="none" /><ChartLine up={n.up} k={seg(t, CARD + 0.2, CARD + 1.1)} w={46} h={34} sw={3.4} /></g>
        <text x="34" y="19" textAnchor="middle" fontSize="19" fill={c}>{label(n)} {n.up ? '▲' : '▼'} {n.pct}%</text>
      </g>
    </g>
  )
}

/** 현장: 장면마다 시민들이 다르게 반응 (u = 현장 시작부터 초) */
function Field({ u, n }: { u: number; n: TvNews }) {
  const own = FIELDS1[n.headline] ?? FIELDS2[n.headline] ?? FIELDS3[n.headline] // 서로 가져오는 파일이라 함수 안에서 찾음
  if (own) return <>{own(u, n)}</>
  if (n.kind === 'stock') {
    // 시민들이 전광판을 올려다봄(뒷모습) → 오르면 만세·박수 / 내리면 돌아서서 놀람·머리 감싸기
    const turn = !n.up && u > 1.7
    const hop = (i: number) => (n.up && u > 1.0 ? -Math.abs(Math.sin(u * 8 + i)) * 5 : 0)
    return (
      <g>
        <StockStreet u={u} n={n} />
        {[0, 1, 2].map((i) => {
          const x = 92 + i * 52
          const expr: Expr = n.up ? 'happy' : pick<Expr>(u, [[0, 'normal'], [1.7, 'surprised'], [2.4, 'sad']])
          return <FrontActor key={i} c={CITIZENS[i]} x={x} y={GROUND + 2 + hop(i)} size={46} back={!turn} expr={expr} pose={n.up && u > 1.0 && i !== 1 ? 'up' : 'idle'} />
        })}
        {n.up && <Actor c={CITIZENS[3]} x={262} pose={CLAP(u)} expr="happy" flip size={54} />}
        {!n.up && <Actor c={CITIZENS[4]} x={40} pose={u > 1.2 ? HOLD_HEAD(u) : STAND} expr={u > 1.2 ? 'sad' : 'normal'} size={54} />}
        {n.up && <Exclaim t={u} t0={1.0} x={144} y={60} text="!!" />}
        {n.up && <Bubble t={u} t0={1.4} t1={4.4} at={92} y={60} text="올랐다!" size={12} />}
        {!n.up && <><Sweat t={u} t0={1.9} x={152} y={70} /><Sweat t={u} t0={2.2} x={204} y={72} /><Gloom t={u} t0={2.4} x={150} y={56} /></>}
        {!n.up && <Bubble t={u} t0={2.0} t1={4.4} at={40} y={46} text="다 파랗네…" size={12} />}
      </g>
    )
  }
  if (n.up) {
    // 견본주택 앞 긴 줄이 한 걸음씩 입구로
    const step = Math.floor(u / 0.9) + ease.inOut(seg(u % 0.9, 0, 0.5))
    return (
      <g>
        <ModelHouse u={u} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 150 + i * 30 - step * 6
          const moving = (u % 0.9) < 0.5
          const g = gaitOf(CITIZENS[i])
          return <Actor key={i} c={CITIZENS[i]} x={x} size={48} flip pose={moving ? g.pose(u + i * 0.3) : STAND} expr={i === 2 ? 'happy' : 'normal'} />
        })}
        <Bubble t={u} t0={1.0} t1={3.6} at={210} y={34} text="오늘 꼭 넣어야 해!" size={11} tail="right" />
      </g>
    )
  }
  // 집값 폭락: 한 사람이 걸어오다 부동산 창문 앞에서 멈춰 종이를 봄
  const walkEnd = 1.6
  const x = keys(u, [[0, 300], [walkEnd, 206]], ease.linear)
  const g = gaitOf(CITIZENS[0])
  return (
    <g>
      <AgencyStreet u={u} />
      <Actor c={CITIZENS[0]} x={x} size={56} flip pose={u < walkEnd ? g.pose(u) : { ...STAND, head: -6 }} expr={u > walkEnd + 0.4 ? 'sad' : 'normal'} />
      <Exclaim t={u} t0={walkEnd + 0.1} x={206} y={44} text="!" />
      <Sweat t={u} t0={walkEnd + 0.6} x={218} y={62} />
      <Bubble t={u} t0={walkEnd + 0.7} t1={4.4} at={206} y={42} text="또 내렸네…" size={12} tail="right" />
    </g>
  )
}

/** 뉴스 한 개 → 장면 (같은 뉴스면 같은 장면 객체: 다시 그려도 처음부터 다시 돌지 않게) */
const cache = new Map<string, SceneDef>()
export function tvScene(n: TvNews): SceneDef {
  const key = `${n.kind}|${n.sector ?? ''}|${n.up}|${n.pct}|${n.headline}`
  let s = cache.get(key)
  if (!s) {
    const sec = n.kind === 'stock' ? `${n.sector} 주식이` : '집값이'
    s = {
      id: 'tvNews',
      dur: DUR,
      still: CARD + 1,
      draw: (t) => {
        // 스튜디오 → (하얗게 번쩍) → 현장
        const flash = 1 - Math.abs(seg(t, CUT - 0.18, CUT + 0.18) * 2 - 1)
        return (
          <g>
            {t < CUT ? <NewsStudio t={t} n={n} /> : <Field u={t - CUT} n={n} />}
            {t < CUT && <Bubble t={t} t0={0.3} t1={1.4} at={92} y={30} text="속보입니다!" size={12} />}
            {t < CUT && <Bubble t={t} t0={1.5} t1={CUT - 0.1} at={92} y={30} text={`${sec} 크게 ${n.up ? '올랐어요' : '내렸어요'}`} size={11} />}
            <ResultCard t={t} n={n} />
            <Overlay t={t} n={n} />
            {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash} />}
          </g>
        )
      },
    }
    cache.set(key, s)
  }
  return s
}
