// 배경 12 (11-30 사용자: 새 장면끼리도 배경을 같이 쓰지 않게): 원룸(자취방) · 대학 학생지원팀 앞 복도
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'

/** 원룸 자취방: 왼쪽 침대·창·빨래 건조대, 가운데 작은 싱크대, 오른쪽 현관문(열림)·낮은 현관 바닥·신발·인터폰. 현관문 가운데 x = 228 */
export function OneRoom({ open = 0, out = '#DDE2E8' }: { open?: number; out?: string }) {
  const DX = 228
  return (
    <g>
      <rect width={W} height={H} fill="#EEEDE6" />
      {Array.from({ length: 16 }, (_, i) => Array.from({ length: 7 }, (_, j) => <circle key={`${i}-${j}`} cx={10 + i * 20 + (j % 2) * 10} cy={20 + j * 19} r="0.9" fill="rgba(150,140,120,0.35)" />))}
      <rect width={W} height="7" fill="#FAF9F4" /><path d={`M0 7 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {/* 창 (옆 건물이 가까이 보임) + 창 위 커튼봉 */}
      <Window x={14} y={26} w={64} h={48} id="oneroom-win" view="city" curtain="#B8C9A8" />
      {/* 침대 (구석) */}
      <g transform={`translate(0 ${GROUND})`}>
        <rect x="-4" y="-32" width="78" height="20" rx="3" fill="#F7F4EC" stroke={INK} strokeWidth="1.4" />
        <path d="M-4 -26 H50 Q62 -26 66 -14 H-4Z" fill="#6E93C9" stroke={INK} strokeWidth="1.4" />
        <path d="M10 -22 l4 4 M26 -22 l4 4 M42 -22 l4 4" stroke="#9CB8E0" strokeWidth="1.4" />
        <rect x="-4" y="-12" width="78" height="12" fill="#B98A5A" stroke={INK} strokeWidth="1.4" />
        <rect x="70" y="-46" width="6" height="46" rx="1.5" fill="#9A6E44" stroke={INK} strokeWidth="1.2" />
      </g>
      {/* 빨래 건조대 + 걸린 옷 */}
      <g transform={`translate(98 ${GROUND})`}>
        <path d="M-16 0 L-6 -52 M16 0 L6 -52 M-12 -40 H12 M-14 -30 H14" stroke="#9AA4AE" strokeWidth="1.8" fill="none" />
        <path d="M-10 -40 h8 v12 h-8Z" fill="#F2C230" stroke={INK} strokeWidth="0.9" />
        <path d="M1 -40 l-2 4 h2 v14 h7 v-14 h2 l-2 -4Z" fill="#E08AA0" stroke={INK} strokeWidth="0.9" />
        <rect x="-11" y="-30" width="5" height="9" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /><rect x="4" y="-30" width="5" height="9" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" />
      </g>
      {/* 달력 */}
      <g transform="translate(116 30)"><rect width="24" height="28" fill="#fff" stroke={INK} strokeWidth="1" /><rect width="24" height="7" fill="#E0533F" /><text x="12" y="5.6" textAnchor="middle" fontSize="5" fill="#fff">12</text>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={2 + (i % 4) * 5.4} y={10 + Math.floor(i / 4) * 5.6} width="4" height="4" fill={i === 9 ? '#F7B3B3' : '#EEE'} />)}</g>
      {/* 작은 싱크대 (가스레인지 한 구) + 위 찬장 */}
      <g transform={`translate(150 ${GROUND})`}>
        <rect x="0" y="-120" width="46" height="28" rx="1.5" fill="#F4F1EA" stroke={INK} strokeWidth="1.4" /><path d="M23 -120 V-92" stroke="#C9C2B4" strokeWidth="1" /><rect x="19" y="-108" width="2" height="6" fill="#9AA4AE" /><rect x="25" y="-108" width="2" height="6" fill="#9AA4AE" />
        <rect x="0" y="-50" width="46" height="50" fill="#F4F1EA" stroke={INK} strokeWidth="1.4" /><path d="M23 -46 V-4" stroke="#C9C2B4" strokeWidth="1" />
        <rect x="-2" y="-54" width="50" height="5" fill="#B8BEC6" stroke={INK} strokeWidth="1.2" />
        <path d="M6 -54 V-58 H22 V-54" fill="#DDE2E8" stroke={INK} strokeWidth="1" /><path d="M14 -58 V-66 H18" stroke="#9AA4AE" strokeWidth="1.6" fill="none" />
        <circle cx="36" cy="-57" r="5" fill="#3A3434" stroke={INK} strokeWidth="1" /><circle cx="36" cy="-57" r="2" fill="none" stroke="#C2452D" strokeWidth="0.8" />
        <path d="M30 -60 h12 v-6 q0 -4 -6 -4 q-6 0 -6 4Z" fill="#E0533F" stroke={INK} strokeWidth="1" />
      </g>
      {/* 현관문: 문틀 · 열리는 문짝 · 바깥 복도(맞은편 집 문) */}
      <g transform={`translate(${DX} ${GROUND - 5})`}>
        <rect x="-26" y="-104" width="52" height="104" fill={out} />
        <rect x="-14" y="-94" width="22" height="70" fill="#8A7A6A" stroke="rgba(42,33,24,0.5)" strokeWidth="1" opacity={open} /><text x="-3" y="-84" textAnchor="middle" fontSize="5" fill="#fff" opacity={open}>203</text>
        <path d="M-26 -30 H26 V0 H-26Z" fill="#C9CED6" opacity={open} />
        <path d={`M-26 0 V-104 H${-26 + 52 * (1 - open * 0.85)} V0Z`} fill="#8C6A4E" stroke={INK} strokeWidth="1.8" />
        {open < 0.4 && <g><rect x="12" y="-58" width="8" height="16" rx="2" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" /><rect x="13.5" y="-56" width="5" height="6" rx="1" fill="#7FCBE8" /><circle cy="-80" r="2" fill="#2A2A2A" /><rect x="-6" y="-96" width="12" height="4" rx="1" fill="#C9A24A" /></g>}
        <rect x="-30" y="-108" width="60" height="108" fill="none" stroke={INK} strokeWidth="2.6" />
      </g>
      {/* 인터폰 · 스위치 */}
      <g transform="translate(266 70)"><rect width="14" height="20" rx="2" fill="#F4F1EA" stroke={INK} strokeWidth="1" /><rect x="3" y="3" width="8" height="7" rx="1" fill="#5A6A7A" /><circle cx="7" cy="15" r="1.6" fill="#9AA4AE" /></g>
      <rect x="268" y="96" width="8" height="12" rx="1" fill="#fff" stroke={INK} strokeWidth="0.8" />
      {/* 옷걸이 고리 + 걸린 가방 */}
      <g transform="translate(292 44)"><rect x="-14" width="28" height="4" rx="1" fill="#9A6E44" stroke={INK} strokeWidth="1" /><path d="M-8 4 v4 M8 4 v4" stroke="#5A4A3A" strokeWidth="1.4" /><path d="M2 8 q6 0 6 6 v10 h-12 v-10 q0 -6 6 -6Z" fill="#5E8FC9" stroke={INK} strokeWidth="1" /></g>
      {/* 낮은 신발장 */}
      <g transform={`translate(280 ${GROUND - 5})`}><rect x="0" y="-34" width="40" height="34" fill="#E9DDC8" stroke={INK} strokeWidth="1.4" /><path d="M20 -34 V0" stroke="#C9B89A" strokeWidth="1" /><rect x="14" y="-20" width="2" height="8" fill="#9AA4AE" /><rect x="24" y="-20" width="2" height="8" fill="#9AA4AE" /><rect x="6" y="-42" width="10" height="8" rx="2" fill="#7FCB8A" stroke={INK} strokeWidth="0.8" /></g>
      {/* 걸레받이 · 바닥 (현관만 한 칸 낮은 타일) */}
      <rect y={GROUND - 5} width={W} height="5" fill="#FAF9F4" stroke="rgba(42,33,24,0.5)" strokeWidth="1" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#D8B98E" />
      {[GROUND + 7, GROUND + 15].map((fy) => <path key={fy} d={`M0 ${fy} H${W}`} stroke="rgba(42,33,24,0.14)" strokeWidth="1" />)}
      <rect x="196" y={GROUND - 5} width="78" height="5" fill="#B9B4AA" />
      <path d="M204 155 q4 -4 10 -2 l2 2Z M218 155 q4 -4 10 -2 l2 2Z" fill="#3A3434" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 대학 학생지원팀 앞 복도: 유리문 사무실(팻말) · 창(캠퍼스 나무) · 큰 코르크 게시판(포스터들, 가운데 x 205를 비워 둠 → 장면이 명단을 붙임) · 정수기 · 소화기. list = 게시판 가운데 붙일 종이 */
export function ScholarHall({ list }: { list?: ReactNode }) {
  return (
    <g>
      <rect width={W} height={H} fill="#F2EEE4" />
      <rect y="112" width={W} height={GROUND - 112} fill="#C9D6E2" /><path d={`M0 112 H${W}`} stroke="#9AAAB8" strokeWidth="2" />
      <rect width={W} height="8" fill="#FBF8F0" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {[60, 160, 260].map((lx) => <g key={lx}><rect x={lx - 18} y="8" width="36" height="4" rx="1" fill="#FFFDF0" stroke="rgba(42,33,24,0.35)" strokeWidth="0.8" /></g>)}
      {/* 사무실 유리문 + 팻말 */}
      <g transform={`translate(8 ${GROUND})`}>
        <rect x="0" y="-112" width="56" height="18" rx="2" fill="#2E4A7A" stroke={INK} strokeWidth="1.4" /><text x="28" y="-99.5" textAnchor="middle" fontSize="7.4" fill="#fff">학생지원팀</text>
        <rect x="2" y="-90" width="52" height="90" fill="#7A8A9A" stroke={INK} strokeWidth="1.8" />
        <rect x="6" y="-86" width="21" height="82" fill="#CFE6F2" /><rect x="29" y="-86" width="21" height="82" fill="#CFE6F2" />
        <path d="M8 -80 l10 -4 M31 -80 l10 -4" stroke="#fff" strokeWidth="2" opacity="0.7" />
        <rect x="10" y="-46" width="36" height="14" fill="#B98A5A" opacity="0.55" /><rect x="22" y="-60" width="12" height="10" rx="1" fill="#3A4A5A" opacity="0.55" />
        <rect x="16" y="-62" width="24" height="8" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" /><text x="28" y="-56.6" textAnchor="middle" fontSize="4.4" fill={INK}>장학 상담</text>
        <rect x="24" y="-50" width="2" height="12" rx="1" fill="#D9DEE4" /><rect x="30" y="-50" width="2" height="12" rx="1" fill="#D9DEE4" />
      </g>
      <Window x={76} y={24} w={56} h={56} id="scholar-win" view="trees" curtain={null} />
      <WallClock x={146} y={30} />
      {/* 코르크 게시판 */}
      <g transform="translate(160 26)">
        <rect width="98" height="82" rx="2" fill="#C99A62" stroke={INK} strokeWidth="1.8" />
        <rect x="4" y="4" width="90" height="74" fill="#D9B07A" />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={6 + (i * 29) % 88} cy={6 + (i * 13) % 70} r="0.7" fill="rgba(120,80,40,0.4)" />)}
        <text x="49" y="-3" textAnchor="middle" fontSize="6" fill={INK}>알림판</text>
        {/* 왼쪽 포스터 2 · 오른쪽 포스터 2 */}
        <g transform="translate(7 8) rotate(-3)"><rect width="22" height="28" fill="#F7D3E2" stroke={INK} strokeWidth="0.8" /><text x="11" y="9" textAnchor="middle" fontSize="4.4" fill="#C2452D">동아리</text><text x="11" y="15" textAnchor="middle" fontSize="4.4" fill="#C2452D">모집</text><circle cx="11" cy="22" r="3.6" fill="#F2C230" stroke={INK} strokeWidth="0.5" /><circle cx="11" cy="1" r="1.4" fill="#E0533F" /></g>
        <g transform="translate(6 42) rotate(2)"><rect width="24" height="30" fill="#CFE6F2" stroke={INK} strokeWidth="0.8" /><text x="12" y="9" textAnchor="middle" fontSize="4.2" fill="#2E4A7A">공모전</text><path d="M4 14 H20 M4 18 H20 M4 22 H16" stroke="#7A8A9A" strokeWidth="0.8" /><circle cx="12" cy="1" r="1.4" fill="#2E6FD8" /></g>
        <g transform="translate(70 7) rotate(3)"><rect width="22" height="26" fill="#FFF3A6" stroke={INK} strokeWidth="0.8" /><text x="11" y="9" textAnchor="middle" fontSize="4.4" fill="#A86B3C">축제</text><path d="M5 14 l6 -4 l6 4 v8 h-12Z" fill="#7FCB8A" stroke={INK} strokeWidth="0.5" /><circle cx="11" cy="1" r="1.4" fill="#7FCB8A" /></g>
        <g transform="translate(69 40) rotate(-2)"><rect width="23" height="32" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /><text x="11.5" y="8" textAnchor="middle" fontSize="4.2" fill={INK}>학사 일정</text>{[13, 17, 21, 25].map((ly) => <path key={ly} d={`M4 ${ly} H19`} stroke="#9AA4AE" strokeWidth="0.8" />)}<circle cx="11.5" cy="1" r="1.4" fill="#F2A33A" /></g>
        <g transform="translate(45 0)">{list}</g>
      </g>
      {/* 정수기 · 소화기 */}
      <g transform={`translate(282 ${GROUND})`}><rect x="-10" y="-62" width="20" height="62" rx="3" fill="#F4F6F8" stroke={INK} strokeWidth="1.4" /><rect x="-6" y="-54" width="12" height="10" rx="1.5" fill="#CFE6F2" stroke={INK} strokeWidth="0.8" /><circle cx="-3" cy="-36" r="1.6" fill="#5E8FC9" /><circle cx="3" cy="-36" r="1.6" fill="#E0533F" /><rect x="-7" y="-28" width="14" height="3" fill="#B8BEC6" /></g>
      <g transform={`translate(306 ${GROUND - 5})`}><rect x="-5" y="-22" width="10" height="22" rx="3" fill="#E0533F" stroke={INK} strokeWidth="1.2" /><path d="M-2 -22 v-4 h6" stroke={INK} strokeWidth="1.2" fill="none" /></g>
      <rect x="300" y="60" width="16" height="10" rx="1" fill="#2E8A5A" stroke={INK} strokeWidth="0.8" /><text x="308" y="67" textAnchor="middle" fontSize="4.6" fill="#fff">소화기</text>
      {/* 걸레받이 · 바닥 (밝은 타일) */}
      <rect y={GROUND - 5} width={W} height="5" fill="#8A9AA8" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#D7DBD2" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND + 11} H${W}`} stroke="rgba(42,33,24,0.1)" strokeWidth="1" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}
