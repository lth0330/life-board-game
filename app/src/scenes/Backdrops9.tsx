// 배경 9 (11-30 2차 콘티 묶음 A): 설날 한옥 거실 · 아이 방 · 초등 교실 · 강당 무대
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'
import { WallArt } from './Decor'

/** 설날 한옥 거실: 창호 미닫이 · 병풍(학·소나무) · 장판 · 떡국 상 자리 · 복주머니 장식 */
export function HanokRoom() {
  return (
    <g>
      <rect width={W} height={H} fill="#F2E6CC" />
      <rect width={W} height="10" fill="#8A5A34" /><path d={`M0 10 H${W}`} stroke={INK} strokeWidth="1.6" />
      {/* 병풍 여섯 폭 (소나무·학) */}
      <g transform="translate(150 22)">
        {Array.from({ length: 6 }, (_, i) => <g key={i}><rect x={i * 26} y="0" width="26" height="100" fill="#FBF3E0" stroke="#8A5A34" strokeWidth="1.6" /><rect x={i * 26 + 3} y="4" width="20" height="92" fill="none" stroke="#C9A24A" strokeWidth="0.8" /></g>)}
        <path d="M10 92 Q30 60 24 30 M24 50 Q40 44 50 36 M24 40 Q12 34 6 30" stroke="#5A3A22" strokeWidth="2.4" fill="none" />
        {[[6, 30], [50, 36], [24, 30], [36, 44]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="9" ry="4" fill="#4E8A3A" stroke={INK} strokeWidth="0.6" />)}
        <g transform="translate(98 40)"><path d="M0 0 q10 -8 22 -2 q-8 2 -10 8 q-6 -2 -12 -6z" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /><path d="M10 6 v12 M14 6 v12" stroke={INK} strokeWidth="0.8" /><circle cx="20" cy="-2" r="1.6" fill="#E0533F" /></g>
        <g transform="translate(118 70)"><path d="M0 0 q8 -6 18 -1 q-6 2 -8 6 q-5 -2 -10 -5z" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /></g>
        <circle cx="130" cy="16" r="7" fill="#E0533F" opacity="0.85" />
      </g>
      {/* 창호 미닫이 (왼쪽) */}
      <g transform="translate(14 24)">
        <rect width="100" height="80" fill="#FFF8E6" stroke="#8A5A34" strokeWidth="2.4" />
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${i * 25 + 25} 0 V80`} stroke="#A86B3C" strokeWidth="1" />)}
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${i * 13.3 + 13.3} H100`} stroke="#A86B3C" strokeWidth="1" />)}
        <path d="M50 0 V80" stroke="#8A5A34" strokeWidth="2" />
      </g>
      {/* 복주머니 장식 줄 */}
      <path d="M14 14 Q70 22 126 14" stroke="#C2452D" strokeWidth="1" fill="none" />
      {[30, 62, 94].map((px, i) => <g key={i} transform={`translate(${px} 18)`}><path d="M-5 2 Q-7 10 0 11 Q7 10 5 2Z" fill={['#E0533F', '#2E6FD8', '#F2C230'][i]} stroke={INK} strokeWidth="0.7" /><path d="M-4 2 Q0 -1 4 2" stroke="#C9A24A" strokeWidth="1" fill="none" /></g>)}
      <rect y={GROUND - 14} width={W} height="9" fill="#C98B55" stroke={INK} strokeWidth="1.2" />
      <rect y={GROUND - 5} width={W} height={H - GROUND + 5} fill="#E8C877" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 60 - 4} y={GROUND - 5} width="60" height={H - GROUND + 5} fill="none" stroke="rgba(150,110,40,0.3)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 5} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 아이 방: 하늘색 벽 별 스티커 · 창(밤이면 별·달) · 장난감 선반 · 아이 그림 · 작은 침대는 장면에서. night 0~1 */
export function KidRoom({ night = 0 }: { night?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#DDEEFB" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} transform={`translate(${(i * 47) % W} ${16 + (i * 29) % 80})`} d="M0 -3 L1 -1 L3 0 L1 1 L0 3 L-1 1 L-3 0 L-1 -1Z" fill="#F2C230" opacity="0.7" />)}
      <rect width={W} height="8" fill="#C8E0F4" /><path d={`M0 8 H${W}`} stroke={INK} strokeWidth="1.4" />
      <Window x={206} y={24} w={64} h={50} id="kr-win" night={night > 0.5} view="trees" curtain="#F7D36A" />
      <WallArt x={30} y={26} w={40} h={30} kind="kids" id="kr-a1" />
      {/* 장난감 선반 (곰 인형 · 블록 · 로봇) */}
      <g transform="translate(96 54)"><rect width="70" height="4" fill="#B07A44" stroke={INK} strokeWidth="1" /><g transform="translate(12 0)"><circle cy="-8" r="6" fill="#C98B55" stroke={INK} strokeWidth="0.8" /><circle cx="-4" cy="-13" r="2" fill="#C98B55" stroke={INK} strokeWidth="0.6" /><circle cx="4" cy="-13" r="2" fill="#C98B55" stroke={INK} strokeWidth="0.6" /></g>{[0, 1, 2].map((i) => <rect key={i} x={28 + i * 7} y={-7 - (i % 2) * 6} width="6" height="6" fill={['#E0533F', '#5E8FC9', '#7FCB8A'][i]} stroke={INK} strokeWidth="0.6" />)}<g transform="translate(58 0)"><rect x="-4" y="-12" width="8" height="12" fill="#C9CED6" stroke={INK} strokeWidth="0.6" /><rect x="-3" y="-17" width="6" height="5" fill="#C9CED6" stroke={INK} strokeWidth="0.6" /></g></g>
      <rect y={GROUND - 26} width={W} height="22" fill="#C8E0F4" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#E3C79A" />
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
      <ellipse cx="170" cy={GROUND + 8} rx="70" ry="6" fill="#F7B8C8" opacity="0.6" />
      <rect width={W} height={H} fill="#1E2244" opacity={0.4 * night} />
    </g>
  )
}

/** 초등 교실 (아이용): 색깔 칠판 테두리 · 받침 · 알록달록 게시판(그림·칭찬판) · 시간표 · 작은 책상 줄은 장면에서 */
export function KidClass({ board, praise = 0 }: { board?: ReactNode; praise?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#FFF4DC" />
      <rect width={W} height="8" fill="#FFE7B0" /><path d={`M0 8 H${W}`} stroke={INK} strokeWidth="1.4" />
      {/* 칠판 (초록 + 노란 테두리) */}
      <g transform="translate(40 20)">
        <rect x="-4" y="-4" width="148" height="70" rx="4" fill="#F2C230" stroke={INK} strokeWidth="2" />
        <rect width="140" height="62" rx="2" fill="#3E7A5A" />
        {board}
        <rect x="-2" y="64" width="144" height="5" rx="1.5" fill="#E0A040" stroke={INK} strokeWidth="1.2" />
      </g>
      {/* 칭찬 스티커 판: 이름 줄 + 별. 아이 손이 닿게 낮게 (11-30 8차), praise = 맨 아랫줄('나')에 붙은 새 별 */}
      <g transform="translate(200 30)">
        <rect width="100" height="52" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
        <rect width="100" height="10" rx="3" fill="#F28CB1" /><text x="50" y="8" textAnchor="middle" fontSize="6.4" fill="#fff">칭찬 스티커</text>
        {[0, 1, 2].map((r) => <g key={r}><rect x="4" y={14 + r * 12} width="16" height="9" fill="#FFF3C0" stroke={INK} strokeWidth="0.5" /><text x="12" y={20.6 + r * 12} textAnchor="middle" fontSize="5" fill={INK}>{['지우', '하준', '나'][r]}</text>{Array.from({ length: (r === 2 ? 4 : [6, 3][r]) + (r === 2 ? Math.floor(praise) : 0) }, (_, i) => <path key={i} transform={`translate(${26 + i * 9} ${18.5 + r * 12}) scale(0.9)`} d="M0 -4 L1.2 -1.2 L4 -1.2 L1.8 0.6 L2.6 3.6 L0 1.8 L-2.6 3.6 L-1.8 0.6 L-4 -1.2 L-1.2 -1.2Z" fill={['#F2C230', '#E0533F', '#5E8FC9'][r]} stroke={INK} strokeWidth="0.4" />)}</g>)}
      </g>
      <WallArt x={206} y={90} w={30} h={24} kind="kids" id="kc-a1" />
      <WallArt x={250} y={88} w={30} h={24} kind="kids" id="kc-a2" />
      <WallClock x={300} y={100} r={8} />
      <rect y={GROUND - 30} width={W} height="26" fill="#F7E2B8" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#D9B080" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40 + 10} ${GROUND - 4} L${i * 40 - 6} ${H}`} stroke="rgba(120,80,40,0.3)" strokeWidth="1.1" />)}
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 아이 책상 + 의자 (옆에서, 작게): (x, y) = 바닥 가운데. 의자는 왼쪽(책상이 사람 앞 = 오른쪽) */
export function KidDesk({ x, y, h = 30 }: { x: number; y: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-14 0 V${-h + 4} M14 0 V${-h + 4}`} stroke={INK} strokeWidth="3" /><path d={`M-14 0 V${-h + 4} M14 0 V${-h + 4}`} stroke="#F2C230" strokeWidth="1.6" />
      <rect x="-18" y={-h} width="36" height="5" rx="1.5" fill="#F7D3A0" stroke={INK} strokeWidth="1.4" />
    </g>
  )
}

/** 강당 무대: 붉은 커튼 · 현수막(대회 이름) · 무대 조명 · 관객석 뒤통수 줄 · 무대 바닥 */
export function Auditorium({ title, t = 0 }: { title: string; t?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#3A2A3A" />
      {/* 커튼 */}
      {[0, 1].map((s) => <path key={s} d={s ? `M${W} 0 H${W - 60} Q${W - 50} 60 ${W - 66} 130 H${W}Z` : 'M0 0 H60 Q50 60 66 130 H0Z'} fill="#B5302A" stroke={INK} strokeWidth="1.6" />)}
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${10 + i * 12} 0 Q${16 + i * 12} 60 ${12 + i * 14} 130 M${W - 10 - i * 12} 0 Q${W - 16 - i * 12} 60 ${W - 12 - i * 14} 130`} stroke="#8A2020" strokeWidth="1.4" fill="none" />)}
      <path d={`M0 0 H${W} V14 Q${W / 2} 26 0 14Z`} fill="#C9402F" stroke={INK} strokeWidth="1.6" />
      {/* 무대 뒷벽 + 현수막 */}
      <rect x="66" y="22" width={W - 132} height="108" fill="#4A3A5A" />
      <g transform={`translate(${W / 2} 40)`}><rect x="-70" y="-12" width="140" height="22" rx="3" fill="#FFF3C0" stroke={INK} strokeWidth="1.4" /><text y="4" textAnchor="middle" fontSize="10" fill="#C2452D">{title}</text></g>
      {/* 무대 조명 */}
      {[100, 220].map((lx, i) => <path key={i} d={`M${lx} 14 L${lx - 30 + 8 * Math.sin(t * 2 + i)} 130 H${lx + 30 + 8 * Math.sin(t * 2 + i)}Z`} fill="#FFF3A6" opacity="0.18" />)}
      {/* 무대 바닥 */}
      <rect y="126" width={W} height={GROUND - 120} fill="#C98B55" stroke={INK} strokeWidth="1.6" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 34} 126 V${GROUND + 6}`} stroke="rgba(90,58,34,0.35)" strokeWidth="1" />)}
      <rect y={GROUND + 6} width={W} height={H - GROUND - 6} fill="#2A1E2A" />
      {/* 관객 뒤통수 줄 */}
      {Array.from({ length: 11 }, (_, i) => <g key={i} transform={`translate(${i * 30 + 6} ${H + 2})`}><circle cy="-10" r="8" fill={['#2A1E17', '#5A3A21', '#3A2A1A'][i % 3]} /><path d="M-12 0 Q0 -10 12 0Z" fill="#3A3A5A" /></g>)}
    </g>
  )
}
