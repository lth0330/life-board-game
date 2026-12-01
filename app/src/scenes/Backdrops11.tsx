// 배경 11 (11-30 2차 콘티 묶음 C): 건강검진실 · 욕실 · 골프 연습장 · 법정 + 결승 아치
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { WallClock } from './Backdrops4'
import { Plant } from './Backdrops6'

/** 건강검진실: 키·몸무게 재는 기계 · 혈압계 · 검진 안내 포스터 · 커튼 · 진료 침대 */
export function CheckupRoom() {
  return (
    <g>
      <rect width={W} height={H} fill="#E6F2EE" />
      <rect width={W} height="8" fill="#F4FAF8" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <g transform="translate(14 18)"><rect width="66" height="40" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" /><rect width="66" height="10" rx="2" fill="#2E8A5A" /><text x="33" y="8" textAnchor="middle" fontSize="6" fill="#fff">건강검진 순서</text>{['1 키·몸무게', '2 혈압', '3 피검사', '4 상담'].map((l, i) => <text key={i} x="6" y={18 + i * 6} fontSize="4.6" fill={INK}>{l}</text>)}</g>
      {/* 커튼 (레일 + 주름) */}
      <path d="M200 12 H316" stroke="#9AA4AE" strokeWidth="2" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${204 + i * 14} 12 Q${210 + i * 14} 60 ${204 + i * 14} ${GROUND - 20}`} stroke="#A6D9C8" strokeWidth="10" fill="none" opacity="0.9" />)}
      {/* 혈압계 (벽 선반) */}
      <g transform="translate(110 64)"><rect width="40" height="4" fill="#C9CED6" stroke={INK} strokeWidth="1" /><rect x="6" y="-20" width="26" height="20" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect x="10" y="-16" width="18" height="9" fill="#BFE6F7" /><text x="19" y="-9" textAnchor="middle" fontSize="5" fill={INK}>128</text><path d="M30 -6 Q42 -4 40 6" stroke="#5A6A7A" strokeWidth="1.2" fill="none" /></g>
      <WallClock x={176} y={30} r={9} />
      <Plant x={300} y={GROUND} s={0.7} />
      <rect y={GROUND - 26} width={W} height="26" fill="#D6EAE4" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#C9D6D2" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.1)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 키·몸무게 측정기 (발판 + 기둥 + 머리 막대 + 화면): (x, y) = 발판 가운데 */
export function HeightScale({ x, y, num }: { x: number; y: number; num?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="-16" y="-6" width="32" height="6" rx="2" fill="#E8EEF2" stroke={INK} strokeWidth="1.2" />
      <rect x="14" y="-130" width="6" height="124" fill="#C9CED6" stroke={INK} strokeWidth="1" />
      <rect x="-6" y="-122" width="22" height="4" rx="1" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" />
      <rect x="20" y="-90" width="26" height="16" rx="2" fill="#2A2A2A" stroke={INK} strokeWidth="1" />
      {num && <text x="33" y="-79" textAnchor="middle" fontSize="8" fill="#7FFFA0">{num}</text>}
    </g>
  )
}

/** 욕실: 타일 벽 · 세면대 · 거울(장면에서) · 수건걸이 · 체중계(장면에서) */
export function Bathroom() {
  return (
    <g>
      <rect width={W} height={H} fill="#EAF4F8" />
      {Array.from({ length: 20 }, (_, i) => Array.from({ length: 10 }, (_, r) => <rect key={`${i}-${r}`} x={i * 16} y={r * 16} width="16" height="16" fill="none" stroke="rgba(120,160,180,0.35)" strokeWidth="0.8" />))}
      {/* 세면대 + 수전 + 칫솔컵 */}
      <g transform={`translate(70 ${GROUND - 50})`}><path d="M-30 0 H30 L24 14 H-24Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" /><rect x="-6" y="14" width="12" height="36" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" /><path d="M10 0 V-10 Q10 -14 4 -14 H0" stroke="#9AA4AE" strokeWidth="2.4" fill="none" /><g transform="translate(-20 0)"><path d="M-4 0 L-5 -10 H5 L4 0Z" fill="#7FCBE8" stroke={INK} strokeWidth="0.8" /><path d="M-2 -10 V-18 M2 -10 V-16" stroke="#E0533F" strokeWidth="1.4" /></g></g>
      {/* 세면대 위 거울 (둥근 사각) */}
      <g transform="translate(70 22)"><rect x="-26" y="0" width="52" height="54" rx="8" fill="#DDEFF8" stroke="#9AA4AE" strokeWidth="3" /><path d="M-18 8 L-8 8 L-18 22Z" fill="#fff" opacity="0.6" /></g>
      {/* 수건걸이 */}
      <g transform="translate(250 40)"><path d="M-24 0 H24" stroke="#9AA4AE" strokeWidth="2.4" /><path d="M-18 0 V30 Q-18 34 -14 34 H-2 Q2 34 2 30 V0Z" fill="#F7D3E2" stroke={INK} strokeWidth="1" /><path d="M6 0 V24 Q6 28 10 28 H18 Q22 28 22 24 V0Z" fill="#BFE4F7" stroke={INK} strokeWidth="1" /></g>
      <rect y={GROUND} width={W} height={H - GROUND} fill="#C9D6DC" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 20} ${GROUND} V${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 체중계 (바닥): num = 표시 숫자. (x, y) = 바닥 가운데 */
export function BathScale({ x, y, num }: { x: number; y: number; num: string }) {
  return <g transform={`translate(${x} ${y})`}><rect x="-16" y="-5" width="32" height="5" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect x="-7" y="-4" width="14" height="3" rx="0.6" fill="#2A2A2A" /><text y="-1.6" textAnchor="middle" fontSize="2.8" fill="#7FFFA0">{num}</text></g>
}

/** 골프 연습장: 초록 그물 · 거리 표지(50·100·150) · 인조 잔디 타석 · 공 바구니 */
export function GolfRange() {
  // 9차 (퀄리티 ↑): 타석 지붕·기둥·칸막이 · 멀리 펼쳐진 잔디밭(거리 깃발·목표 그린) · 높은 그물 기둥 · 산 · 인조 잔디 매트(가는 선) · 공 자동 공급기
  return (
    <g>
      <defs><linearGradient id="gr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FCDF0" /><stop offset="1" stopColor="#E6F6FB" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#gr-sky)" />
      <path d="M30 20 q6 -7 13 -3 q6 -6 13 0 q7 0 6 5 H30Z M220 26 q6 -6 12 -3 q5 -5 11 0 q6 0 5 4 H220Z" fill="#FFFFFF" />
      {/* 먼 산 */}
      <path d="M0 76 L40 58 L80 70 L130 50 L190 68 L240 54 L290 66 L320 60 V90 H0Z" fill="#9CC4A8" />
      {/* 높은 그물 기둥 + 그물 (멀리) */}
      {[20, 300].map((px) => <path key={px} d={`M${px} 14 V92`} stroke="#5A5A64" strokeWidth="2.2" />)}
      {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${20 + i * 10} 16 V90`} stroke="#4E6A4A" strokeWidth="0.4" opacity="0.35" />)}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M20 ${16 + i * 10} H300`} stroke="#4E6A4A" strokeWidth="0.4" opacity="0.35" />)}
      {/* 잔디밭 (원근 줄무늬) */}
      <rect y="86" width={W} height="44" fill="#8CC377" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M0 ${90 + i * 7} H${W}`} stroke="#9FD088" strokeWidth="3" />)}
      {/* 목표 그린 + 깃발, 거리 표지 */}
      <ellipse cx="236" cy="94" rx="26" ry="5" fill="#A9DC8F" stroke="#6FAF5E" strokeWidth="1" /><path d="M240 94 V78" stroke="#5A5A64" strokeWidth="1" /><path d="M240 78 L250 81 L240 84Z" fill="#E0533F" />
      {[[110, '100', 96], [176, '150', 92], [292, '200', 90]].map(([px, n, py], i) => <g key={i} transform={`translate(${px} ${py})`}><path d="M0 0 V-12" stroke="#5A5A64" strokeWidth="1" /><rect x="-8" y="-20" width="16" height="9" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /><text y="-13.4" textAnchor="middle" fontSize="5.6" fill="#2E8A5A">{n}</text></g>)}
      {/* 타석 지붕 · 기둥 (앞쪽) */}
      <rect y="0" width={W} height="10" fill="#2E6A4A" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 20 + 10} 0 V10`} stroke="#245A3C" strokeWidth="1" />)}
      {[14, 196].map((px) => <g key={px}><rect x={px - 4} y="10" width="8" height={GROUND - 10} fill="#E8E2D8" stroke={INK} strokeWidth="1.2" /><rect x={px - 10} y="10" width="20" height="6" fill="#2E6A4A" stroke={INK} strokeWidth="1" /></g>)}
      {/* 옆 타석 칸막이 (반투명) */}
      <rect x="200" y="96" width="4" height={GROUND - 96} fill="#C9CED6" stroke={INK} strokeWidth="0.8" />
      <rect x="204" y="100" width="40" height={GROUND - 112} fill="#DDEBF2" opacity="0.5" stroke="#9AA4AE" strokeWidth="0.8" />
      <rect y="130" width={W} height={H - 130} fill="#4E7A44" />
      <path d={`M0 130 H${W}`} stroke={INK} strokeWidth="1.4" />
      {/* 내 타석 매트 */}
      <path d={`M56 ${GROUND - 2} H178 L184 ${GROUND + 8} H50Z`} fill="#6FAF5E" stroke={INK} strokeWidth="1.2" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${58 + i * 9} ${GROUND} l-1 6`} stroke="#8CC377" strokeWidth="0.8" />)}
      <rect x="128" y={GROUND - 4} width="34" height="6" rx="1" fill="#3E7A3A" stroke={INK} strokeWidth="0.8" />
      {/* 공 자동 공급기 */}
      <g transform={`translate(80 ${GROUND - 2})`}><rect x="-10" y="-30" width="20" height="30" rx="2" fill="#E0533F" stroke={INK} strokeWidth="1.2" /><rect x="-6" y="-26" width="12" height="8" rx="1" fill="#1A1E2A" /><text y="-20" textAnchor="middle" fontSize="4.4" fill="#7FFFA0">BALL</text><path d="M10 -6 L22 -2 L22 0 L10 -2Z" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" />{[14, 18].map((bx) => <circle key={bx} cx={bx} cy="-4" r="1.8" fill="#FFFFFF" stroke={INK} strokeWidth="0.4" />)}</g>
    </g>
  )
}

/** 법정: 판사석(높은 단 + 태극 문양 대신 저울 문양) · 원고·피고석 · 나무 벽 */
export function Courtroom() {
  return (
    <g>
      <rect width={W} height={H} fill="#E8DCC8" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 20} y="0" width="20" height={GROUND - 40} fill={i % 2 ? '#C9A878' : '#C2A070'} />)}
      {/* 판사석 */}
      <rect x="110" y="62" width="100" height={GROUND - 102} fill="#8A5A34" stroke={INK} strokeWidth="2" />
      <rect x="104" y="58" width="112" height="8" fill="#A86B3C" stroke={INK} strokeWidth="1.6" />
      <g transform="translate(160 30)"><circle r="16" fill="#F2E6CC" stroke="#C9A24A" strokeWidth="2" /><path d="M0 -10 V8 M-10 -4 H10 M-10 -4 L-13 4 H-7Z M10 -4 L7 4 H13Z M-5 8 H5" stroke="#8A5A34" strokeWidth="1.4" fill="none" /></g>
      {/* 원고·피고석 탁자는 장면에서 (사람 앞에 그림) */}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#8A6A4A" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 마라톤 결승 아치 (풍선 아치 + 'FINISH' 판 + 테이프): (x) = 가운데, tape = 테이프 있음 */
export function FinishArch({ x, tape = true }: { x: number; tape?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M-44 ${GROUND} Q-50 30 0 24 Q50 30 44 ${GROUND}`} stroke="#E0533F" strokeWidth="10" fill="none" />
      {Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (i / 13); return <circle key={i} cx={-44 * Math.cos(a) * 1.05} cy={GROUND - (GROUND - 26) * Math.sin(a)} r="6" fill={['#E0533F', '#F2C230', '#2E6FD8'][i % 3]} stroke={INK} strokeWidth="0.8" /> })}
      <rect x="-26" y="30" width="52" height="14" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><text y="41" textAnchor="middle" fontSize="9" fill="#E0533F">FINISH</text>
      {tape && <path d={`M-40 ${GROUND - 40} H40`} stroke="#E0533F" strokeWidth="2" strokeDasharray="6 3" />}
    </g>
  )
}
