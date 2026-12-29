// 배경 6 (11-30 사용자: 처음 25개 장면의 배경을 너무 돌려 씀 → 장면마다 새로): 거실·도서관·부엌·서재·안방·현관·회의실·사장실·복지관 교실·시험장·고깃집·한정식집
// 기준: 처음부터 자세히 (창틀·창밖, 가구는 진짜처럼, 빈 곳 채우기), 벽 그림은 Decor의 WallArt로 장면마다 다르게
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'
import { WallArt } from './Decor'

/** 벽 + 걸레받이 + 바닥 (공통 틀). floor: 'wood' 마루 · 'tile' 타일 · 'carpet' 카펫 · 'jangpan' 노란 장판 */
function Room({ wall, floor, trim = '#F7F1E4', children, stripe }: { wall: string; floor: 'wood' | 'tile' | 'carpet' | 'jangpan'; trim?: string; children?: ReactNode; stripe?: string }) {
  const fc = { wood: '#C99B6B', tile: '#D9D6CE', carpet: '#8E9BB0', jangpan: '#E8C877' }[floor]
  return (
    <g>
      <rect width={W} height={H} fill={wall} />
      {stripe && Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 16} y="0" width="8" height={GROUND} fill={stripe} />)}
      <rect width={W} height="8" fill={trim} /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.45)" strokeWidth="1.2" />
      {children}
      <rect y={GROUND - 5} width={W} height="5" fill={trim} stroke="rgba(42,33,24,0.5)" strokeWidth="1" />
      <rect y={GROUND} width={W} height={H - GROUND} fill={fc} />
      {floor === 'wood' && [GROUND + 7, GROUND + 15].map((fy, r) => <g key={fy}><path d={`M0 ${fy} H${W}`} stroke="rgba(42,33,24,0.16)" strokeWidth="1" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 58 + (r % 2) * 29 + 10} ${fy - 7} V${fy}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}</g>)}
      {floor === 'tile' && Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      {floor === 'carpet' && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 37) % W} cy={GROUND + 4 + (i * 7) % 18} r="0.8" fill="rgba(255,255,255,0.25)" />)}
      {floor === 'jangpan' && Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 60 - 4} y={GROUND} width="60" height={H - GROUND} fill="none" stroke="rgba(150,110,40,0.3)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 화분 (큰 잎 식물). (x, y) = 바닥 */
export function Plant({ x, y, s = 1, pot = '#C2884F' }: { x: number; y: number; s?: number; pot?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-10 0 L-12 -18 H12 L10 0Z" fill={pot} stroke={INK} strokeWidth="1.6" /><rect x="-13" y="-21" width="26" height="4" rx="1.5" fill={pot} stroke={INK} strokeWidth="1.2" />
      {[[-14, -44, -35], [6, -52, 15], [16, -36, 45], [-6, -32, -60], [2, -40, 5]].map(([lx, ly, r], i) => <g key={i}><path d={`M0 -20 Q${lx / 2} ${(ly - 20) / 2} ${lx} ${ly}`} stroke="#4E8A3A" strokeWidth="1.4" fill="none" /><ellipse cx={lx} cy={ly} rx="9" ry="4.5" fill={i % 2 ? '#7FBF6A' : '#5E9A50'} stroke={INK} strokeWidth="1.1" transform={`rotate(${r} ${lx} ${ly})`} /><path d={`M${lx - 6} ${ly} H${lx + 6}`} stroke="#3E7A3A" strokeWidth="0.6" transform={`rotate(${r} ${lx} ${ly})`} /></g>)}
    </g>
  )
}

/** 책장 (칸마다 책·소품). (x, y) = 바닥 왼쪽 */
export function Bookshelf({ x, y, w = 60, h = 90, c = '#8A5A34' }: { x: number; y: number; w?: number; h?: number; c?: string }) {
  const rows = Math.floor(h / 24)
  const cs = ['#E0533F', '#5E8FC9', '#F2C230', '#7FCB8A', '#C77FD0', '#F2A33A', '#2E4A7A', '#A86B3C']
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <rect width={w} height={h} fill={c} stroke={INK} strokeWidth="1.8" />
      {Array.from({ length: rows }, (_, r) => <g key={r}>
        <rect x="3" y={3 + r * 24} width={w - 6} height="20" fill="#5A3A22" />
        {Array.from({ length: Math.floor((w - 8) / 5) }, (_, i) => (i + r) % 7 === 3 ? null : <rect key={i} x={4 + i * 5} y={3 + r * 24 + ((i * 3 + r) % 4)} width="4.4" height={20 - ((i * 3 + r) % 4)} fill={cs[(i * 3 + r * 5) % 8]} stroke={INK} strokeWidth="0.5" />)}
        <rect x="0" y={23 + r * 24} width={w} height="3" fill={c} stroke={INK} strokeWidth="0.8" />
      </g>)}
    </g>
  )
}

/** 아파트 거실: 연한 벽지(세로 줄) · 큰 창(도시) · 플로어 스탠드 · 화분 · 그림. TV·소파는 장면에서 */
export function LivingRoom({ night = 0 }: { night?: number }) {
  return (
    <g>
      <Room wall="#EDE6F2" stripe="rgba(200,190,220,0.25)" floor="wood" trim="#FBF8FF">
        <Window x={118} y={24} w={84} h={62} id="lv-win" view="city" curtain="#9DB7E8" night={night > 0.5} />
        <WallArt x={22} y={30} w={44} h={32} kind="sea" id="lv-a1" />
        <WallArt x={232} y={34} w={30} h={30} kind="abstract" frame="#2A2A2A" id="lv-a2" />
        {/* 플로어 스탠드 */}
        <g transform={`translate(296 ${GROUND})`}><path d="M-8 0 H8" stroke={INK} strokeWidth="2.4" /><path d="M0 0 V-70" stroke="#3A3434" strokeWidth="2.2" /><path d="M-10 -70 L-6 -86 H6 L10 -70Z" fill="#FFF3C0" stroke={INK} strokeWidth="1.4" />{night > 0.3 && <path d="M-10 -70 L-26 -10 H26 L10 -70Z" fill="#FFF3A6" opacity={0.25 * night} />}</g>
      </Room>
      <rect width={W} height={H} fill="#1E2244" opacity={0.35 * night} />
    </g>
  )
}

/** TV 받침장 + 옆에서 본 벽걸이 TV (화면은 왼쪽 = 소파 쪽). (x, y) = 받침장 바닥 가운데. on = 켜짐 */
export function SideTV({ x, y, on = false, t = 0 }: { x: number; y: number; on?: boolean; t?: number }) {
  const c = ['#7FCBE8', '#F7B8C8', '#A6D98F'][Math.floor(t * 0.8) % 3]
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {/* 받침장 (서랍) */}
      <rect x="-22" y="-22" width="44" height="22" rx="1.5" fill="#E9DDC8" stroke={INK} strokeWidth="1.6" />
      <path d="M0 -22 V0" stroke={INK} strokeWidth="1" /><rect x="-12" y="-13" width="6" height="1.6" rx="0.8" fill={INK} /><rect x="6" y="-13" width="6" height="1.6" rx="0.8" fill={INK} />
      {/* TV: 소파 쪽(왼쪽)으로 비스듬히 돌려 놓아 화면이 보이게 (11-30 사용자: TV가 사람 기준으로 놓여야 함) */}
      <path d="M2 -22 V-30 M-8 -30 H12" stroke="#2A2A2A" strokeWidth="2.6" />
      <path d="M-18 -86 L14 -94 V-30 L-18 -34Z" fill="#2A2A2A" stroke={INK} strokeWidth="1.6" />
      <path d="M14 -94 L18 -92 V-31 L14 -30Z" fill="#1A1A1E" stroke={INK} strokeWidth="1" />
      <path d="M-15 -83 L11 -89.6 V-33.6 L-15 -36.4Z" fill={on ? c : '#3A4250'} />
      {on && <g opacity="0.9"><path d="M-10 -50 L-2 -62 L4 -54 L10 -66" stroke="#FFFFFF" strokeWidth="1.2" fill="none" opacity="0.7" /><circle cx="2" cy="-74" r="4" fill="#FFF3A6" opacity="0.8" /></g>}
      {!on && <path d="M-13 -80 L-4 -82 L-13 -70Z" fill="#fff" opacity="0.15" />}
      {on && <path d="M-18 -86 L-70 -100 V-20 L-18 -34Z" fill={c} opacity="0.12" />}
      {/* 장식: 화분 · 스피커 */}
      <g transform="translate(14 -22)"><rect x="-3" y="-8" width="6" height="8" fill="#C2884F" stroke={INK} strokeWidth="0.8" /><circle cy="-11" r="4" fill="#7FBF6A" stroke={INK} strokeWidth="0.8" /></g>
    </g>
  )
}

/** 도서관 열람실: 높은 책장 줄 · 아치 창 · '조용히' 팻말 · 긴 책상 (앞 책상은 장면에서) */
export function Library() {
  return (
    <Room wall="#E9E0CC" floor="carpet" trim="#D8C9A8">
      {[0, 1, 3, 4].map((i) => <Bookshelf key={i} x={i * 66 - 4} y={GROUND - 5} w={56} h={118} />)}
      {/* 가운데 아치 창 */}
      <g transform="translate(130 18)">
        <path d="M0 80 V26 Q0 0 26 0 Q52 0 52 26 V80Z" fill="#BFE4F7" stroke={INK} strokeWidth="2" />
        <path d="M26 0 V80 M0 40 H52" stroke="#FFFDF5" strokeWidth="2.4" />
        <path d="M6 70 Q20 60 46 68 V80 H6Z" fill="#A9D98F" />
        <rect x="-4" y="80" width="60" height="5" rx="1.5" fill="#D8C9A8" stroke={INK} strokeWidth="1.2" />
      </g>
      <g transform="translate(140 108)"><rect width="32" height="12" rx="2" fill="#2E4A7A" stroke={INK} strokeWidth="1" /><text x="16" y="8.6" textAnchor="middle" fontSize="6" fill="#fff">조용히</text></g>
    </Room>
  )
}

/** 부엌·식탁: 상부장·하부장 · 개수대 · 냉장고(자석 메모) · 펜던트 조명 · 창. 식탁은 장면에서 */
export function Kitchen() {
  return (
    <Room wall="#F4F0E2" floor="tile" trim="#FFFFFF">
      {/* 타일 벽 (조리대 뒤) */}
      <rect x="150" y="62" width="170" height="38" fill="#DDEFE8" />
      {Array.from({ length: 22 }, (_, i) => Array.from({ length: 5 }, (_, r) => <rect key={`${i}-${r}`} x={150 + i * 8} y={62 + r * 8} width="8" height="8" fill="none" stroke="rgba(120,160,150,0.35)" strokeWidth="0.6" />))}
      {/* 상부장 */}
      <rect x="150" y="14" width="170" height="44" fill="#FFFDF7" stroke={INK} strokeWidth="1.6" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={153 + i * 42} y="17" width="38" height="38" rx="1.5" fill="none" stroke="#C9C2B4" strokeWidth="1" /><rect x={i % 2 ? 156 + i * 42 : 186 + i * 42} y="46" width="2" height="7" rx="1" fill="#9AA4AE" /></g>)}
      {/* 하부장 + 조리대 + 개수대 + 수전 */}
      <rect x="150" y="104" width="170" height={GROUND - 109} fill="#FFFDF7" stroke={INK} strokeWidth="1.6" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={153 + i * 42} y="108" width="38" height={GROUND - 116} rx="1.5" fill="none" stroke="#C9C2B4" strokeWidth="1" /><rect x={168 + i * 42} y="112" width="8" height="2" rx="1" fill="#9AA4AE" /></g>)}
      <rect x="146" y="100" width="178" height="5" fill="#B9B4AA" stroke={INK} strokeWidth="1.4" />
      <path d="M232 100 V88 Q232 84 238 84 H244" stroke="#9AA4AE" strokeWidth="2.4" fill="none" /><rect x="226" y="98" width="30" height="3" fill="#8A95A3" />
      {/* 도마 · 냄비 */}
      <g transform="translate(176 100)"><rect x="-12" y="-3" width="24" height="3" rx="1" fill="#D9B080" stroke={INK} strokeWidth="0.8" /></g>
      <g transform="translate(290 100)"><path d="M-12 0 V-10 H12 V0Z" fill="#C9CED6" stroke={INK} strokeWidth="1.2" /><path d="M-14 -10 H14 M-16 -6 H-12 M12 -6 H16" stroke={INK} strokeWidth="1.4" /><path d="M-4 -12 q0 -3 4 -3 q4 0 4 3" fill="none" stroke={INK} strokeWidth="1.2" /></g>
      {/* 냉장고 (왼쪽) */}
      <g transform="translate(8 20)">
        <rect width="46" height={GROUND - 25} rx="3" fill="#E8EEF2" stroke={INK} strokeWidth="1.8" />
        <path d={`M0 48 H46`} stroke={INK} strokeWidth="1.2" />
        <rect x="38" y="16" width="3" height="20" rx="1.5" fill="#9AA4AE" /><rect x="38" y="58" width="3" height="24" rx="1.5" fill="#9AA4AE" />
        <rect x="8" y="10" width="12" height="14" fill="#FFF3C0" stroke={INK} strokeWidth="0.6" transform="rotate(-4 14 17)" /><circle cx="14" cy="10" r="1.6" fill="#E0533F" />
        <rect x="22" y="60" width="12" height="10" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><circle cx="28" cy="60" r="1.6" fill="#5E8FC9" />
      </g>
      {/* 창 + 달력 */}
      <Window x={66} y={26} w={60} h={46} id="kt-win" view="trees" curtain="#F7D36A" />
      <g transform="translate(78 84)"><rect width="34" height="30" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect width="34" height="7" fill="#E0533F" /><text x="17" y="5.6" textAnchor="middle" fontSize="4.6" fill="#fff">5월</text>{Array.from({ length: 15 }, (_, i) => <rect key={i} x={3 + (i % 5) * 6} y={10 + Math.floor(i / 5) * 6} width="4" height="4" fill={i === 7 ? '#F7A3C0' : '#E8E2D6'} />)}</g>
      {/* 펜던트 조명 */}
      <g transform="translate(110 8)"><path d="M0 0 V22" stroke={INK} strokeWidth="1" /><path d="M-10 32 Q-10 22 0 22 Q10 22 10 32Z" fill="#F2C230" stroke={INK} strokeWidth="1.4" /><circle cy="33" r="2.4" fill="#FFF3A6" /></g>
    </Room>
  )
}

/** 서재 (노년): 책장 · 원목 벽판 · 창(밤/새벽) · 족자 */
export function Study({ night = 0 }: { night?: number }) {
  return (
    <g>
      <Room wall="#E6D8C0" floor="wood" trim="#C9A87A">
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 20} y={GROUND - 44} width="20" height="39" fill={i % 2 ? '#B9875A' : '#AE7D52'} />)}
        <rect y={GROUND - 47} width={W} height="4" fill="#C9A87A" stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
        <Bookshelf x={6} y={GROUND - 5} w={64} h={110} c="#6A4428" />
        <Window x={200} y={24} w={64} h={50} id="st-win" view="trees" night={night > 0.5} curtain="#8A6A9A" />
        <WallArt x={96} y={20} w={40} h={46} kind="calligraphy" id="st-a1" />
        <WallClock x={290} y={34} r={9} />
      </Room>
      <rect width={W} height={H} fill="#1E2034" opacity={0.3 * night} />
    </g>
  )
}

/** 안방 (할머니·할아버지 방): 자개장 · 장판 · 창호 미닫이 · 가족사진 액자 여러 개 · 족자 */
export function GrandRoom() {
  return (
    <Room wall="#F2E8D2" floor="jangpan" trim="#E0CFA8">
      {/* 자개장 (검은 옻칠 + 자개 무늬) */}
      <g transform={`translate(8 ${GROUND - 104})`}>
        <rect width="92" height="99" rx="2" fill="#2A2220" stroke={INK} strokeWidth="1.8" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={4 + i * 29.4} y="4" width="26" height="60" fill="#3A302C" stroke="#6A5A4A" strokeWidth="0.8" />
          <path d={`M${10 + i * 29.4} 20 q6 -8 12 0 q-6 8 -12 0Z`} fill="#BFE4F7" opacity="0.8" /><circle cx={17 + i * 29.4} cy="38" r="4" fill="none" stroke="#F7D3E2" strokeWidth="1" /><path d={`M${8 + i * 29.4} 52 h18`} stroke="#A6D9C8" strokeWidth="0.8" />
          <circle cx={i % 2 ? 6 + i * 29.4 : 26 + i * 29.4} cy="34" r="1.4" fill="#C9A24A" /></g>)}
        <rect x="4" y="68" width="84" height="26" fill="#3A302C" stroke="#6A5A4A" strokeWidth="0.8" />
        <path d="M20 81 q14 -8 26 0 q12 8 26 0" stroke="#BFE4F7" strokeWidth="1" fill="none" opacity="0.8" />
      </g>
      {/* 창호 미닫이 */}
      <g transform="translate(206 24)">
        <rect width="80" height="70" fill="#FFF8E6" stroke="#8A5A34" strokeWidth="2.4" />
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${i * 20 + 20} 0 V70`} stroke="#A86B3C" strokeWidth="1" />)}
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${i * 11.6 + 11.6} H80`} stroke="#A86B3C" strokeWidth="1" />)}
        <path d="M40 0 V70" stroke="#8A5A34" strokeWidth="2" />
      </g>
      {/* 가족사진 액자 줄 (위쪽) */}
      <WallArt x={110} y={22} w={36} h={28} kind="wedding" frame="#8A5A34" id="gr-a1" />
      <WallArt x={154} y={22} w={36} h={28} kind="family" frame="#C9A24A" id="gr-a2" />
      <WallArt x={126} y={60} w={50} h={30} kind="calligraphy" id="gr-a3" />
    </Room>
  )
}

/** 아파트 현관 (안에서 봄): 현관문(도어록·렌즈) · 중문(유리) · 신발장 · 거울 · 우산꽂이 · 한 칸 낮은 현관 바닥(신발). open = 현관문 열림 0~1 */
export function Entryway({ open = 0, out = '#BFD8E8' }: { open?: number; out?: string }) {
  const DX = 222 // 현관문 가운데
  return (
    <Room wall="#EFE9DC" floor="wood" trim="#FFFFFF">
      {/* 신발장 (키 큰 장 + 위 거울) */}
      <g transform={`translate(18 ${GROUND - 5})`}>
        <rect x="0" y="-100" width="62" height="100" rx="2" fill="#E9DDC8" stroke={INK} strokeWidth="1.6" />
        {[0, 1].map((i) => <g key={i}><rect x={3 + i * 29.5} y="-97" width="26.5" height="94" rx="1.5" fill="none" stroke="#C9B89A" strokeWidth="1" /><rect x={i ? 35.5 : 25} y="-56" width="2" height="12" rx="1" fill="#9AA4AE" /></g>)}
      </g>
      <g transform="translate(92 30)"><rect width="30" height="50" rx="15" fill="#DDEFF8" stroke="#C9A24A" strokeWidth="2.4" /><path d="M8 10 L16 6 L8 26Z" fill="#fff" opacity="0.6" /></g>
      {/* 우산꽂이 */}
      <g transform={`translate(134 ${GROUND - 5})`}><rect x="-7" y="-20" width="14" height="20" rx="2" fill="#5A6A7A" stroke={INK} strokeWidth="1.2" /><path d="M-3 -20 L-4.4 -34 M3 -20 L4.2 -31" stroke="#2E4A7A" strokeWidth="1.6" /><path d="M-4.4 -34 L-5.2 -42 M4.2 -31 L5 -39" stroke={INK} strokeWidth="3" strokeLinecap="round" /></g>
      {/* 현관문: 문틀 · 열리는 문짝 · 바깥 복도 */}
      <g transform={`translate(${DX} ${GROUND - 5})`}>
        <rect x="-26" y="-104" width="52" height="104" fill={out} />
        <path d="M-26 -30 H26 V0 H-26Z" fill="#C9CED6" opacity={open} />
        <path d={`M-26 0 V-104 H${-26 + 52 * (1 - open * 0.85)} V0Z`} fill="#6A7A8A" stroke={INK} strokeWidth="1.8" />
        {open < 0.4 && <g><rect x="12" y="-58" width="8" height="16" rx="2" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" /><rect x="13.5" y="-56" width="5" height="6" rx="1" fill="#7FCBE8" /><circle cy="-78" r="2" fill="#2A2A2A" /><path d="M-18 -96 H18 M-18 -12 H18" stroke="#5A6A7A" strokeWidth="1.2" /></g>}
        <rect x="-30" y="-108" width="60" height="108" fill="none" stroke={INK} strokeWidth="2.6" />
      </g>
      {/* 중문 (유리, 열려 있음) */}
      <g transform={`translate(270 ${GROUND - 5})`}><rect x="0" y="-106" width="40" height="106" fill="none" stroke="#3A3434" strokeWidth="2.4" /><rect x="3" y="-103" width="34" height="100" fill="#DDEFF8" opacity="0.5" />{[-80, -54, -28].map((gy) => <path key={gy} d={`M3 ${gy} H37`} stroke="#3A3434" strokeWidth="1.4" />)}</g>
      {/* 현관 바닥 (한 칸 낮음) + 신발 */}
      <rect x="180" y={GROUND - 5} width="86" height="5" fill="#B9B4AA" />
    </Room>
  )
}

/** 회의실: 긴 화이트보드 · 창(빌딩) · 회사 로고 · 화분 · 회의 탁자 뒤 의자 줄 */
export function MeetingRoom() {
  return (
    <Room wall="#E8ECF2" floor="carpet" trim="#F7F8FA">
      <Window x={14} y={22} w={96} h={64} id="mt-win" view="city" curtain={null} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M14 ${26 + i * 9} H110`} stroke="#C9D3DE" strokeWidth="1.4" opacity="0.7" />)}
      <g transform="translate(128 22)"><rect width="110" height="56" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" /><path d="M10 14 h40 M10 24 h60 M10 34 h30" stroke="#9AA4AE" strokeWidth="1.4" /><path d="M76 44 L84 32 L92 38 L102 18" stroke="#2E8A5A" strokeWidth="1.6" fill="none" /><rect x="0" y="56" width="110" height="4" fill="#B9C3CF" stroke={INK} strokeWidth="1" /></g>
      <g transform="translate(254 24)"><rect width="52" height="18" rx="3" fill="#2E6FD8" stroke={INK} strokeWidth="1.4" /><text x="26" y="12.4" textAnchor="middle" fontSize="8" fill="#fff">회의실 A</text></g>
      <WallClock x={280} y={60} r={9} />
      <Plant x={302} y={GROUND - 5} s={0.9} />
    </Room>
  )
}

/** 사장실: 큰 창(도시 전망) · 트로피 장식장 · 회사 액자 '창업 기념' · 가죽 소파 등 */
export function CeoOffice({ name = '데굴 주식회사' }: { name?: string }) {
  return (
    <Room wall="#E2D6C6" floor="carpet" trim="#C9B89A">
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 20} y={GROUND - 42} width="20" height="37" fill={i % 2 ? '#8A6A4A' : '#82624A'} />)}
      <Window x={110} y={18} w={120} h={74} id="ceo-win" view="city" curtain="#7A5A4A" />
      {/* 회사 이름 판 (나무 + 금 글씨) */}
      <g transform="translate(8 20)"><rect width="86" height="20" rx="2" fill="#5A3A22" stroke={INK} strokeWidth="1.6" /><text x="43" y="14" textAnchor="middle" fontSize="9" fill="#F2C230">{name}</text></g>
      {/* 트로피 장식장 */}
      <g transform={`translate(10 ${GROUND - 44})`}>
        <rect y="-56" width="76" height="56" fill="#6A4428" stroke={INK} strokeWidth="1.6" />
        {[0, 1].map((r) => <rect key={r} x="3" y={-53 + r * 27} width="70" height="24" fill="#DDEFF8" opacity="0.5" />)}
        {[10, 30, 50].map((tx, i) => <g key={i} transform={`translate(${tx + 4} -32)`}><path d="M-5 0 h10 M-2 0 v-4 h4 v4 M-6 -12 q0 8 6 8 q6 0 6 -8Z" fill="#F2C230" stroke={INK} strokeWidth="0.8" /></g>)}
        {[14, 46].map((px, i) => <rect key={i} x={px} y="-22" width="14" height="18" fill="#FFFDF5" stroke={INK} strokeWidth="0.7" />)}
      </g>
      <WallArt x={246} y={26} w={58} h={40} kind="mountain" frame="#C9A24A" id="ceo-a1" />
    </Room>
  )
}

/** 복지관 교실 (노인 대학): 화이트보드 · '○○복지관 노인대학' 현수막 · 긴 책상(뒤) · 창 · 화분 · 게시판(작품 사진) */
export function SeniorHall({ board }: { board?: ReactNode }) {
  return (
    <Room wall="#F2EEDF" floor="tile" trim="#FFFFFF">
      {/* 현수막 */}
      <g transform="translate(40 10)"><rect width="170" height="14" rx="2" fill="#2E8A5A" stroke={INK} strokeWidth="1.2" /><text x="85" y="10.4" textAnchor="middle" fontSize="8" fill="#FFFFFF">행복 복지관 노인대학 개강</text><path d="M0 7 l-6 -3 v6z M170 7 l6 -3 v6z" fill="#2E8A5A" /></g>
      {/* 화이트보드 */}
      <g transform="translate(46 30)"><rect x="-3" y="-3" width="156" height="66" rx="2" fill="#B9C3CF" stroke={INK} strokeWidth="1.8" /><rect width="150" height="60" fill="#FFFFFF" />{board}<rect x="10" y="60" width="130" height="4" rx="1" fill="#8A95A3" stroke={INK} strokeWidth="0.8" /></g>
      <Window x={226} y={28} w={50} h={44} id="sh-win" view="trees" curtain="#F7D36A" />
      {/* 게시판: 수강생 작품 (그림·서예) */}
      <g transform="translate(232 84)"><rect width="76" height="34" rx="2" fill="#C99A62" stroke={INK} strokeWidth="1.4" /><WallArt x={6} y={8} w={20} h={18} kind="flowers" id="sh-a1" /><WallArt x={30} y={8} w={18} h={20} kind="calligraphy" id="sh-a2" /><WallArt x={52} y={8} w={20} h={18} kind="orchard" id="sh-a3" /></g>
      <Plant x={14} y={GROUND - 5} s={0.8} />
    </Room>
  )
}

/** 자격증 시험장: '국가기술자격 시험장' 안내판 · 칠판(시험 시간) · 책상 줄(뒤) · 감독관 자리 · 벽시계 */
export function ExamHall({ board }: { board?: ReactNode }) {
  return (
    <Room wall="#E6EAE2" floor="tile" trim="#FFFFFF">
      <g transform="translate(12 14)"><rect width="104" height="16" rx="2" fill="#2E4A7A" stroke={INK} strokeWidth="1.2" /><text x="52" y="11.4" textAnchor="middle" fontSize="7.6" fill="#fff">국가기술자격 시험장</text></g>
      <g transform="translate(130 18)"><rect x="-3" y="-3" width="126" height="62" rx="2" fill="#7A5232" stroke={INK} strokeWidth="1.8" /><rect width="120" height="56" fill="#2F5A46" />{board}</g>
      <WallClock x={276} y={30} r={10} />
      <g transform="translate(262 50)"><rect width="46" height="22" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" /><text x="23" y="9" textAnchor="middle" fontSize="5.4" fill="#E0533F">휴대폰 제출</text><text x="23" y="17" textAnchor="middle" fontSize="5" fill={INK}>부정행위 금지</text></g>
      {/* 뒤 책상 줄 (수험 번호표) */}
      {[18, 70, 230, 282].map((dx, i) => <g key={i} transform={`translate(${dx} ${GROUND - 50})`}><rect x="-16" y="0" width="32" height="4" fill="#C9B08A" stroke={INK} strokeWidth="1" /><path d="M-13 4 V22 M13 4 V22" stroke={INK} strokeWidth="1.6" /><rect x="-6" y="-4" width="12" height="4" fill="#FFFDF5" stroke={INK} strokeWidth="0.5" /><text y="-0.8" textAnchor="middle" fontSize="3" fill={INK}>{`0${i + 11}`}</text></g>)}
    </Room>
  )
}

/** 고깃집: 원형 테이블 위 은색 환풍 덕트 · 벽 메뉴판(삼겹살·목살) · 소주 냉장고 · 나무 벽 */
export function BbqHouse() {
  return (
    <Room wall="#D9B98A" floor="tile" trim="#8A5A34">
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 28} y="8" width="26" height={GROUND - 50} fill="none" stroke="rgba(120,80,40,0.25)" strokeWidth="1.2" />)}
      {/* 메뉴판 (나무 판에 붓글씨 느낌) */}
      <g transform="translate(14 18)"><rect width="120" height="42" rx="2" fill="#5A3A22" stroke={INK} strokeWidth="1.6" />{[['삼겹살', '15,000'], ['목살', '16,000'], ['된장찌개', '3,000']].map(([m, p], i) => <g key={i}><text x="8" y={13 + i * 12} fontSize="8" fill="#FFF3C0">{m}</text><text x="112" y={13 + i * 12} textAnchor="end" fontSize="7" fill="#F2C230">{p}</text></g>)}</g>
      {/* 소주 냉장고 */}
      <g transform={`translate(270 ${GROUND - 5})`}><rect x="-22" y="-96" width="44" height="96" rx="2" fill="#E8EEF2" stroke={INK} strokeWidth="1.6" /><rect x="-18" y="-92" width="36" height="70" fill="#CFEFE2" />{[0, 1, 2].map((r) => Array.from({ length: 5 }, (_, i) => <rect key={`${r}${i}`} x={-16 + i * 7} y={-88 + r * 22} width="5" height="18" rx="1.6" fill="#7FCB8A" stroke={INK} strokeWidth="0.5" />))}<rect x="-14" y="-16" width="28" height="8" rx="1" fill="#2E8A5A" /><text y="-10" textAnchor="middle" fontSize="5" fill="#fff">시원한 음료</text></g>
      {/* 가게 이름 등 */}
      <g transform="translate(160 16)"><rect width="72" height="20" rx="10" fill="#E0533F" stroke={INK} strokeWidth="1.4" /><text x="36" y="13.6" textAnchor="middle" fontSize="8.4" fill="#fff">데굴 숯불구이</text></g>
      {[150, 250].map((lx) => <g key={lx} transform={`translate(${lx} 8)`}><path d="M0 0 V24" stroke={INK} strokeWidth="1" /><circle cy="30" r="7" fill="#F2A33A" stroke={INK} strokeWidth="1.2" /><circle cy="30" r="3" fill="#FFF3A6" /></g>)}
    </Room>
  )
}

/** 한정식집 (좌식): 창호 미닫이 · 병풍 그림 · 방석 줄 · 등잔 조명 · 매화 화병 */
export function HanRestaurant() {
  return (
    <Room wall="#F2E6CC" floor="jangpan" trim="#B07A44">
      <g transform="translate(14 22)">
        <rect width="120" height="74" fill="#FFF8E6" stroke="#8A5A34" strokeWidth="2.4" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${i * 24 + 24} 0 V74`} stroke="#A86B3C" strokeWidth="1" />)}
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${i * 12.3 + 12.3} H120`} stroke="#A86B3C" strokeWidth="1" />)}
        <path d="M60 0 V74" stroke="#8A5A34" strokeWidth="2" />
      </g>
      {/* 매화 그림 (가로 족자) */}
      <g transform="translate(152 24)"><rect width="110" height="44" fill="#F6EEDC" stroke="#8A5A34" strokeWidth="2" /><path d="M10 38 Q40 30 56 12 M40 24 Q60 30 80 22 M56 12 Q70 8 90 14" stroke="#5A3A22" strokeWidth="1.6" fill="none" />{[[56, 12], [80, 22], [40, 24], [90, 14], [66, 10], [30, 32]].map(([px, py], i) => <g key={i}>{Array.from({ length: 5 }, (_, j) => <circle key={j} cx={px + Math.cos(j * 1.26) * 2} cy={py + Math.sin(j * 1.26) * 2} r="1.4" fill="#F7A3C0" />)}</g>)}<rect x="96" y="32" width="6" height="6" fill="#E0533F" /></g>
      {/* 화병 + 등 */}
      <g transform={`translate(292 ${GROUND - 5})`}><path d="M-8 0 Q-12 -14 -5 -24 H5 Q12 -14 8 0Z" fill="#5E8FC9" stroke={INK} strokeWidth="1.2" /><path d="M0 -24 Q-6 -40 -12 -46 M0 -24 Q4 -42 10 -50" stroke="#5A3A22" strokeWidth="1.2" fill="none" />{[[-12, -46], [10, -50], [-4, -38], [5, -42]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r="2" fill="#F7A3C0" />)}</g>
      <g transform="translate(286 10)"><path d="M0 0 V12" stroke={INK} strokeWidth="1" /><rect x="-8" y="12" width="16" height="20" rx="3" fill="#FFF3C0" stroke="#8A5A34" strokeWidth="1.4" /><path d="M-8 18 H8 M-8 26 H8" stroke="#C9A24A" strokeWidth="0.8" /></g>
    </Room>
  )
}

/** 자취방 (원룸): 회색 벽돌 포인트 벽 · 블라인드 창 · 가운데 뒤 작은 주방(개수대·2구 레인지·미니 냉장고·컵 선반) · 행거(옷) · 줄 조명. night 0~1 */
export function Studio({ night = 0 }: { night?: number }) {
  return (
    <g>
      <Room wall="#EEEAE4" floor="wood" trim="#FFFFFF">
        {/* 벽돌 포인트 벽 (왼쪽) */}
        <rect x="0" y="8" width="96" height={GROUND - 13} fill="#D8CFC6" />
        {Array.from({ length: 13 }, (_, r) => Array.from({ length: 5 }, (_, i) => <rect key={`${r}${i}`} x={i * 20 + (r % 2) * 10 - 10} y={10 + r * 11} width="19" height="10" rx="1" fill="#E3DBD2" stroke="rgba(120,100,90,0.35)" strokeWidth="0.6" />))}
        {/* 블라인드 창 */}
        <g transform="translate(16 26)"><rect width="64" height="50" rx="2" fill={night > 0.5 ? '#2E3A66' : '#BFE4F7'} stroke={INK} strokeWidth="2" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x="1" y={2 + i * 5} width="62" height="3" fill="#F4F2EC" stroke="rgba(42,33,24,0.25)" strokeWidth="0.5" />)}<path d="M60 0 V44" stroke="#9AA4AE" strokeWidth="0.8" /><rect x="-3" y="50" width="70" height="4" rx="1.5" fill="#F7F1E4" stroke={INK} strokeWidth="1.2" /></g>
        {/* 작은 주방 (가운데 뒤) */}
        <g transform={`translate(118 ${GROUND - 5})`}>
          <rect x="0" y="-40" width="86" height="40" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          {[0, 1, 2].map((i) => <g key={i}><rect x={3 + i * 28} y="-36" width="24" height="32" rx="1" fill="none" stroke="#C9C2B4" strokeWidth="1" /><rect x={12 + i * 28} y="-33" width="6" height="1.6" rx="0.8" fill="#9AA4AE" /></g>)}
          <rect x="-3" y="-44" width="92" height="5" fill="#B9B4AA" stroke={INK} strokeWidth="1.2" />
          <path d="M20 -44 V-54 Q20 -58 26 -58" stroke="#9AA4AE" strokeWidth="2" fill="none" />
          <g transform="translate(62 -44)"><rect x="-14" y="-2" width="28" height="2" fill="#3A3434" />{[-7, 7].map((bx) => <circle key={bx} cx={bx} cy="-1" r="4" fill="none" stroke="#3A3434" strokeWidth="1.4" />)}</g>
          {/* 컵 선반 */}
          <rect x="6" y="-82" width="74" height="3" fill="#B07A44" stroke={INK} strokeWidth="1" />
          {[12, 24, 36].map((cx, i) => <g key={i}><path d={`M${cx - 4} -82 V-90 H${cx + 4} V-82`} fill={['#F7D3E2', '#BFE4F7', '#FFF3C0'][i]} stroke={INK} strokeWidth="0.8" /></g>)}
          <g transform="translate(62 -82)"><Plant x={0} y={0} s={0.35} /></g>
        </g>
        {/* 미니 냉장고 */}
        <g transform={`translate(212 ${GROUND - 5})`}><rect x="0" y="-46" width="26" height="46" rx="2" fill="#E8EEF2" stroke={INK} strokeWidth="1.6" /><path d="M0 -30 H26" stroke={INK} strokeWidth="1" /><rect x="20" y="-26" width="2" height="12" rx="1" fill="#9AA4AE" /><rect x="5" y="-42" width="8" height="8" fill="#F7D3E2" stroke={INK} strokeWidth="0.5" /></g>
        {/* 행거 (오른쪽 끝: 셔츠·후드) */}
        <g transform={`translate(296 ${GROUND - 5})`}><path d="M-16 0 V-104 H16 V0" stroke="#3A3434" strokeWidth="2" fill="none" />{[[-10, '#5E8FC9'], [0, '#F2C230'], [10, '#7FCB8A']].map(([hx, c], i) => <g key={i} transform={`translate(${hx} -100)`}><path d="M-6 6 L0 2 L6 6" stroke={INK} strokeWidth="1" fill="none" /><path d="M-6 6 H6 L7 34 H-7Z" fill={c as string} stroke={INK} strokeWidth="1" /></g>)}</g>
        {/* 줄 조명 */}
        <path d="M100 12 Q160 22 240 12" stroke={INK} strokeWidth="0.8" fill="none" />
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={106 + i * 21} cy={14 + Math.sin((i / 6) * Math.PI) * 6} r="2.2" fill={night > 0.3 ? '#FFE27A' : '#FFF8D8'} stroke={INK} strokeWidth="0.6" />)}
      </Room>
      <rect width={W} height={H} fill="#1E2244" opacity={0.32 * night} />
    </g>
  )
}
