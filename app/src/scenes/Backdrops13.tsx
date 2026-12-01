// 배경 13 (11-30 8차, 장면 다시 만들기): 혼자 사는 방(밤, 책장) · 옷 가게(부티크) · 기차 안
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { WallClock, Window } from './Backdrops4'
import { WallArt } from './Decor'

/** 혼자 사는 방 (밤): 창(도시 야경) · 벽 책장(빽빽한 책) · 포스터 · 벽시계 · 러그. 침대·협탁은 장면에서. night 0~1 */
export function ReadingRoom({ night = 1 }: { night?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#E6E0D2" />
      {/* 세로 줄무늬 벽지 */}
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 20} y="0" width="8" height={GROUND - 30} fill="#DDD5C4" />)}
      <rect width={W} height="8" fill="#F0EBE0" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <Window x={110} y={22} w={66} h={50} id="rr-win" night={night > 0.5} view="city" curtain="#8FA8C9" />
      <WallArt x={22} y={26} w={36} h={44} kind="city" frame="#5A4A3A" id="rr-a1" />
      <WallClock x={200} y={30} r={9} />
      {/* 코르크 메모판 (오른쪽 벽): 메모·사진 */}
      <g transform="translate(240 26)"><rect width="62" height="44" rx="2" fill="#C9A27A" stroke={INK} strokeWidth="1.6" />{[[6, 6, '#FFF3A6', -4], [24, 4, '#BFE4F7', 3], [42, 8, '#F7D3E2', -2], [10, 24, '#FFFFFF', 4], [32, 24, '#C8E8C0', -3]].map(([x, y, c, r], i) => <g key={i} transform={`rotate(${r} ${(x as number) + 7} ${(y as number) + 6})`}><rect x={x as number} y={y as number} width="14" height="12" fill={c as string} stroke={INK} strokeWidth="0.5" /><circle cx={(x as number) + 7} cy={(y as number) + 1.6} r="1.2" fill="#E0533F" /></g>)}</g>
      <rect y={GROUND - 30} width={W} height="26" fill="#D2C8B4" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#A88A6A" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 34} ${GROUND - 4} V${H}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
      <rect width={W} height={H} fill="#1E1E3A" opacity={0.42 * night} />
    </g>
  )
}

/** 옷 가게 (부티크): 'NEW ARRIVAL' 간판 · 옷걸이 봉(셔츠·코트) · 개어 둔 옷 선반 · 전신 거울(장면에서) · 계산대(장면에서) · 레일 조명 */
export function Boutique() {
  const hang = (x: number, c: string, coat: boolean) => (
    <g transform={`translate(${x} 34)`} strokeLinejoin="round">
      <path d="M0 0 V3 M-6 7 L0 3 L6 7" stroke="#8A8F99" strokeWidth="1" fill="none" />
      {coat
        ? <path d="M-8 7 L8 7 L10 46 H-10Z" fill={c} stroke={INK} strokeWidth="1" />
        : <path d="M-8 7 L8 7 L9 30 H-9Z" fill={c} stroke={INK} strokeWidth="1" />}
      <path d="M-8 7 L-12 18 L-9 20 M8 7 L12 18 L9 20" fill={c} stroke={INK} strokeWidth="0.9" />
      <path d="M-2 7 L0 12 L2 7" stroke={INK} strokeWidth="0.7" fill="#FFFFFF" />
    </g>
  )
  return (
    <g>
      <rect width={W} height={H} fill="#F7EDE6" />
      <rect width={W} height="10" fill="#EADDD2" /><path d={`M0 10 H${W}`} stroke={INK} strokeWidth="1.2" />
      {/* 레일 조명 */}
      <path d="M20 14 H300" stroke="#5A5A64" strokeWidth="2" />
      {[50, 120, 190, 260].map((lx) => <g key={lx}><path d={`M${lx} 14 v4`} stroke="#5A5A64" strokeWidth="1.4" /><path d={`M${lx - 4} 18 h8 l-2 6 h-4z`} fill="#3A3A44" /><path d={`M${lx - 2} 24 L${lx - 22} 110 H${lx + 22} L${lx + 2} 24Z`} fill="#FFF3D6" opacity="0.3" /></g>)}
      {/* 간판 */}
      <g transform="translate(160 24)"><rect x="-38" y="-8" width="76" height="14" rx="2" fill="#2A2A3A" stroke={INK} strokeWidth="1.2" /><text y="2.6" textAnchor="middle" fontSize="7.4" fill="#F7D3A0">NEW ARRIVAL</text></g>
      {/* 옷걸이 봉 (왼쪽): 셔츠·코트 */}
      <g><path d="M10 34 H130" stroke="#8A8F99" strokeWidth="2.6" /><path d="M14 34 V96 M126 34 V96" stroke="#8A8F99" strokeWidth="2" /><path d="M8 96 H20 M120 96 H132" stroke="#5A5E66" strokeWidth="2.4" />
        {[[24, '#C9A27A', true], [40, '#2E4A7A', true], [56, '#F7D3E2', false], [70, '#FFFFFF', false], [84, '#7FBF6A', false], [100, '#5A3A22', true], [116, '#E0533F', false]].map(([x, c, coat], i) => <g key={i}>{hang(x as number, c as string, coat as boolean)}</g>)}
      </g>
      {/* 개어 둔 옷 선반 (오른쪽 벽) */}
      <g transform="translate(206 44)"><rect width="104" height="62" rx="2" fill="#E8D8C8" stroke={INK} strokeWidth="1.4" />{[0, 1].map((r) => <g key={r}><rect x="0" y={30 + r * 30} width="104" height="3" fill="#C9A27A" stroke={INK} strokeWidth="0.8" />{Array.from({ length: 5 }, (_, k) => Array.from({ length: 3 }, (_, s) => <rect key={`${k}${s}`} x={6 + k * 20} y={24 + r * 30 - s * 5} width="16" height="5" rx="1" fill={['#BFE4F7', '#F7D3E2', '#F2C230', '#C8E8C0', '#D9D3EA'][(k + s + r) % 5]} stroke={INK} strokeWidth="0.5" />))}</g>)}</g>
      <rect y={GROUND - 26} width={W} height="22" fill="#EADDD2" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#D9C2A8" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${i * 44} ${GROUND - 4} L${i * 44 - 12} ${H}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 전신 거울 (발 달린 타원 거울): (x, y) = 바닥 가운데. children = 비친 모습 (거울 안으로 잘림) */
export function StandMirror({ x, y, children }: { x: number; y: number; children?: ReactNode }) {
  return (
    <g>
      <clipPath id="sm-clip"><ellipse cx={x} cy={y - 62} rx="19" ry="52" /></clipPath>
      <path d={`M${x - 14} ${y} L${x - 6} ${y - 14} M${x + 14} ${y} L${x + 6} ${y - 14}`} stroke="#8A5A34" strokeWidth="2.6" />
      <ellipse cx={x} cy={y - 62} rx="22" ry="55" fill="#B07A44" stroke={INK} strokeWidth="1.8" />
      <ellipse cx={x} cy={y - 62} rx="19" ry="52" fill="#DDEBF2" />
      <g clipPath="url(#sm-clip)">{children}<path d={`M${x - 12} ${y - 96} L${x - 4} ${y - 104} M${x - 14} ${y - 84} L${x} ${y - 98}`} stroke="#FFFFFF" strokeWidth="2" opacity="0.6" /></g>
    </g>
  )
}

/** 기차 안 (9차: 퀄리티 ↑): 큰 창 둘(밖 풍경 흐름 cam, sea 0~1 = 들판 → 바다) · 블라인드 · 짐칸(가방들) · 안내 전광판 · 천장 조명 · 카펫 바닥. 좌석은 장면에서 */
export function TrainCar({ cam = 0, sea = 0, t = 0 }: { cam?: number; sea?: number; t?: number }) {
  const o = -(cam % 320)
  return (
    <g>
      <rect width={W} height={H} fill="#ECE8DE" />
      <rect width={W} height="10" fill="#F7F4EC" /><path d={`M0 10 H${W}`} stroke="rgba(42,33,24,0.35)" strokeWidth="1" />
      {[60, 160, 260].map((lx) => <rect key={lx} x={lx - 30} y="3" width="60" height="4" rx="2" fill="#FFFBE6" stroke="#D8D2C0" strokeWidth="0.8" />)}
      {/* 짐칸 (선반 + 가방들) */}
      <rect x="0" y="20" width={W} height="4" fill="#C9CED6" stroke={INK} strokeWidth="1" />
      {([[30, '#5E8FC9', 22, 10], [96, '#7FBF6A', 16, 12], [120, '#F2C230', 24, 9], [214, '#C77FA8', 24, 9], [276, '#3A3A44', 18, 11]] as [number, string, number, number][]).map(([bx, c, w, h], i) => <g key={i}><rect x={bx} y={20 - h} width={w} height={h} rx="3" fill={c} stroke={INK} strokeWidth="1" /><path d={`M${bx + 4} ${20 - h} q${w / 2 - 4} -5 ${w - 8} 0`} stroke={INK} strokeWidth="0.9" fill="none" /></g>)}
      {/* 안내 전광판 */}
      <g transform="translate(160 33)"><rect x="-42" y="-6" width="84" height="11" rx="2" fill="#1A1E2A" stroke={INK} strokeWidth="1" /><text y="2.6" textAnchor="middle" fontSize="6.4" fill="#FFB84A">{Math.floor(t * 0.8) % 2 ? '다음 역: 바다마을' : '즐거운 여행 되세요'}</text></g>
      <rect y="40" width={W} height="68" fill="#DCD6C8" />
      {/* 창 둘 (풍경은 창 안으로만) */}
      <clipPath id="tc-win"><rect x="34" y="44" width="116" height="58" rx="10" /><rect x="176" y="44" width="116" height="58" rx="10" /></clipPath>
      <g clipPath="url(#tc-win)">
        <rect y="40" width={W} height="70" fill="#A9DCF5" />
        <path d="M40 60 q6 -6 12 -3 q5 -5 11 0 q6 0 5 4 H40Z M200 58 q6 -6 12 -3 q5 -5 11 0 q6 0 5 4 H200Z" fill="#fff" />
        {[0, 320].map((dx) => <g key={dx} transform={`translate(${o * 0.4 + dx} 0)`}><path d="M0 88 L40 66 L80 84 L130 62 L180 82 L230 68 L280 84 L320 72 V110 H0Z" fill="#8FB7A0" /><path d="M40 66 L48 72 L56 68 M130 62 L138 68 L146 64" stroke="#FFFFFF" strokeWidth="1.2" fill="none" /></g>)}
        {[0, 320].map((dx) => <g key={dx} transform={`translate(${o + dx} 0)`}>
          <rect y="88" width="320" height="22" fill="#A9D98F" opacity={1 - sea} />
          {[20, 90, 160, 230, 290].map((tx) => <g key={tx} opacity={1 - sea}><path d={`M${tx} 96 V84`} stroke="#7A5232" strokeWidth="2" /><circle cx={tx} cy="80" r="7" fill="#6FAF5E" /><circle cx={tx + 4} cy="76" r="4" fill="#8CC377" /></g>)}
          {[60, 200].map((px) => <g key={px} opacity={1 - sea}><path d={`M${px} 104 V82 M${px - 6} 84 H${px + 6}`} stroke="#7A6A5A" strokeWidth="1.4" /><path d={`M${px} 84 Q${px + 70} 92 ${px + 140} 84`} stroke="#5A5A64" strokeWidth="0.6" fill="none" /></g>)}
        </g>)}
        <rect y="86" width={W} height="24" fill="#4E9AD6" opacity={sea} />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${((i * 37 + o * 0.6) % 340 + 340) % 340 - 10} ${92 + (i % 3) * 5} q4 -2 8 0`} stroke="#FFFFFF" strokeWidth="1" fill="none" opacity={sea} />)}
        <path d="M34 44 L70 44 L34 80Z M176 44 L212 44 L176 80Z" fill="#FFFFFF" opacity="0.18" />
      </g>
      {[34, 176].map((wx) => <g key={wx}><rect x={wx} y="44" width="116" height="58" rx="10" fill="none" stroke="#B8BEC6" strokeWidth="5" /><rect x={wx} y="44" width="116" height="58" rx="10" fill="none" stroke={INK} strokeWidth="1.4" />
        {/* 반쯤 내린 블라인드 */}
        <rect x={wx + 3} y="47" width="110" height="9" fill="#E8E2D0" stroke="#B8B2A0" strokeWidth="0.8" />{[0, 1, 2].map((k) => <path key={k} d={`M${wx + 3} ${50 + k * 2.6} h110`} stroke="#C9C2AE" strokeWidth="0.5" />)}<path d={`M${wx + 58} 56 v4`} stroke="#8A8F99" strokeWidth="1" /><circle cx={wx + 58} cy="61" r="1.4" fill="#8A8F99" />
        <rect x={wx + 4} y="102" width="108" height="4" rx="1.5" fill="#C9C2AE" stroke={INK} strokeWidth="0.8" /></g>)}
      <rect y={GROUND - 50} width={W} height="46" fill="#D2CCBC" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#5A6A8A" />
      {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${i * 18} ${GROUND + 2} l6 4 l-6 4`} stroke="#4A5A7A" strokeWidth="1" fill="none" />)}
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 기차 좌석 (옆에서, 왼쪽이 앞): (x, y) = 바닥 가운데, h = 앉는 면 높이. 등받이(오른쪽) · 흰 머리 덮개 · 팔걸이 · 다리, tray = 등 뒤 접이식 탁자 */
export function TrainSeat({ x, y, h = 28, tray = false }: { x: number; y: number; h?: number; tray?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d={`M-8 0 L-6 ${-h + 4} M14 0 L12 ${-h + 4} M-12 0 H18`} stroke="#5A5E66" strokeWidth="2.6" />
      <rect x="-18" y={-h - 3} width="38" height="9" rx="4" fill="#2E5A9A" stroke={INK} strokeWidth="1.6" />
      <path d={`M-16 ${-h - 1} H16`} stroke="#4A7AC0" strokeWidth="1.2" />
      <path d={`M14 ${-h - 3} L17 ${-h - 52} Q19 ${-h - 60} 26 ${-h - 58} L28 ${-h + 4} Z`} fill="#2E5A9A" stroke={INK} strokeWidth="1.6" />
      <path d={`M16 ${-h - 52} Q19 ${-h - 58} 25 ${-h - 57} L26 ${-h - 42} L16 ${-h - 42}Z`} fill="#FFFFFF" stroke={INK} strokeWidth="0.8" />
      <rect x="-6" y={-h - 14} width="22" height="4" rx="2" fill="#3A4A6A" stroke={INK} strokeWidth="1" />
      {tray && <g><path d={`M27 ${-h - 30} L33 ${-h - 22}`} stroke="#8A8F99" strokeWidth="2" /><rect x="28" y={-h - 24} width="26" height="4" rx="1.4" fill="#C9CED6" stroke={INK} strokeWidth="1" /></g>}
    </g>
  )
}

/** 유럽풍 옛 거리 (9차: 사람이 건물만 했음 → 건물을 크게, 1층 가게 문이 사람보다 높게). 건물은 화면 위로 이어짐 */
export function OldTownStreet() {
  const bld = (x: number, w: number, c: string, roof: string, shop: string, awn: string) => (
    <g key={x}>
      <rect x={x} y="-10" width={w} height={GROUND - 10} fill={c} stroke={INK} strokeWidth="1.6" />
      {[0, 1].map((k) => { const wx = x + 12 + k * (w / 2); return <g key={k}><rect x={wx} y="4" width="18" height="24" rx="8" fill="#BFE4F7" stroke={INK} strokeWidth="1" /><path d={`M${wx + 9} 4 V28`} stroke={INK} strokeWidth="0.6" /><rect x={wx - 5} y="4" width="5" height="24" fill={roof} stroke={INK} strokeWidth="0.6" /><rect x={wx + 18} y="4" width="5" height="24" fill={roof} stroke={INK} strokeWidth="0.6" /><rect x={wx - 2} y="28" width="22" height="5" fill="#8A5A34" stroke={INK} strokeWidth="0.6" />{[3, 9, 15].map((fx, i) => <circle key={fx} cx={wx + fx} cy="26.5" r="2.2" fill={['#E0533F', '#F2C230', '#F7A3C0'][i]} />)}</g> })}
      <rect x={x - 2} y="38" width={w + 4} height="5" fill={roof} stroke={INK} strokeWidth="1" />
      <rect x={x + 6} y="46" width={w - 12} height="10" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text x={x + w / 2} y="53.6" textAnchor="middle" fontSize="6" fill={INK}>{shop}</text>
      <path d={`M${x} 58 H${x + w} L${x + w - 4} 70 H${x + 4}Z`} fill={awn} stroke={INK} strokeWidth="1" />
      {Array.from({ length: Math.floor(w / 10) }, (_, k) => <path key={k} d={`M${x + 6 + k * 10} 58 L${x + 4 + k * 10} 70`} stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />)}
      <rect x={x + w / 2 - 14} y="74" width="28" height={GROUND - 20 - 74} fill="#7A4A2A" stroke={INK} strokeWidth="1.4" /><rect x={x + w / 2 - 10} y="78" width="9" height="30" fill="#BFE4F7" opacity="0.7" /><rect x={x + w / 2 + 1} y="78" width="9" height="30" fill="#BFE4F7" opacity="0.7" /><circle cx={x + w / 2 + 3} cy="114" r="1.4" fill="#F2C230" />
      <rect x={x + 6} y="78" width={w / 2 - 22} height="40" fill="#BFE4F7" stroke={INK} strokeWidth="1" /><rect x={x + w / 2 + 16} y="78" width={w / 2 - 22} height="40" fill="#BFE4F7" stroke={INK} strokeWidth="1" />
    </g>
  )
  return (
    <g>
      <rect width={W} height={H} fill="#9FD3F0" />
      {bld(-10, 104, '#F2C88A', '#C2452D', 'CAFE', '#2E6FD8')}
      {bld(94, 112, '#F7B8A8', '#2E6FD8', 'BAKERY', '#E0533F')}
      {bld(206, 124, '#C8E8C0', '#8A5A34', 'BOOKS', '#F2A33A')}
      <g transform={`translate(204 ${GROUND - 20})`}><path d="M0 0 V-96" stroke="#2A2A3A" strokeWidth="2.6" /><path d="M0 -96 q8 0 8 6" stroke="#2A2A3A" strokeWidth="2" fill="none" /><path d="M3 -90 h10 l-2 8 h-6z" fill="#FFF3A6" stroke={INK} strokeWidth="1" /></g>
      <g transform={`translate(90 ${GROUND - 20})`}><path d="M-8 0 L-6 -12 H6 L8 0Z" fill="#B5452F" stroke={INK} strokeWidth="1" /><circle cy="-18" r="9" fill="#6FAF5E" stroke={INK} strokeWidth="1" />{[-4, 3, 0].map((fx, i) => <circle key={i} cx={fx} cy={-20 + i * 3} r="1.8" fill="#F7A3C0" />)}</g>
      <rect y={GROUND - 20} width={W} height={H - GROUND + 20} fill="#C9B89A" />
      {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={(i * 23) % W} cy={GROUND - 14 + (i % 4) * 9} rx="9" ry="3" fill="none" stroke="rgba(42,33,24,0.2)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 20} H${W}`} stroke={INK} strokeWidth="1.6" />
      <g transform={`translate(290 ${GROUND - 4})`}><ellipse rx="5" ry="3.4" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" /><circle cx="5" cy="-3" r="2.4" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" /><path d="M7 -3 l2 0.6" stroke="#F2A33A" strokeWidth="1" /></g>
    </g>
  )
}

/** 부모님 집 거실 (자녀 대성공): 꽃무늬 벽지 띠 · 가족사진 액자 · 창(커튼) · 스탠드 · 화분. 소파·TV장은 장면에서 */
export function FamilyLiving() {
  return (
    <g>
      <rect width={W} height={H} fill="#F4E8D6" />
      <rect y="0" width={W} height="10" fill="#E8D6BC" /><path d={`M0 10 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`translate(${i * 20 + 10} 18)`}><circle r="2.4" fill="#E8B8A8" /><circle r="1" fill="#F7E3A0" /></g>)}
      <Window x={24} y={34} w={60} h={50} id="fl-win" view="trees" curtain="#C98B8B" />
      <WallArt x={110} y={30} w={56} h={40} kind="family" frame="#8A5A34" id="fl-a1" />
      {/* 스탠드 */}
      <g transform={`translate(178 ${GROUND - 4})`}><path d="M0 0 V-74 M-8 0 H8" stroke="#5A4A3A" strokeWidth="2" /><path d="M-10 -74 L-6 -92 H6 L10 -74Z" fill="#FFF3D6" stroke={INK} strokeWidth="1.2" /></g>
      <rect y={GROUND - 30} width={W} height="26" fill="#E8D6BC" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#B98A5E" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 34} ${GROUND - 4} V${H}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}
