// 배경 10 (11-30 2차 콘티 묶음 B·C): 밤 사무실 · 여행지 거리 · 예식장 로비 · 아파트 복도 · 은행 창구 · 헬스장 · 바닷가
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'
import { Plant } from './Backdrops6'

/** 밤 사무실: 어두운 창(도시 불빛) · 책상 줄(다른 자리는 불 꺼진 모니터) · 천장 조명 하나만 · 시계 */
export function NightOffice({ clock = '23:40' }: { clock?: string }) {
  return (
    <g>
      <rect width={W} height={H} fill="#2E3448" />
      <g transform="translate(14 18)"><rect width="150" height="70" rx="2" fill="#1A2038" stroke={INK} strokeWidth="2" />{[[6, 28, 20], [30, 14, 18], [52, 34, 24], [80, 20, 22], [106, 30, 18], [126, 16, 22]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={70 - y} fill="#2A3050" />{Array.from({ length: 5 }, (_, r) => Array.from({ length: 2 }, (_, k) => <rect key={`${r}${k}`} x={x + 3 + k * (w / 2)} y={y + 4 + r * 8} width={w / 2 - 6} height="3" fill="#FFE27A" opacity={(r + k + i) % 3 ? 0.7 : 0.15} />))}</g>)}{[50, 100].map((px) => <path key={px} d={`M${px} 0 V70`} stroke="#3A4060" strokeWidth="2" />)}</g>
      <g transform="translate(192 22)"><rect x="-22" y="-9" width="44" height="17" rx="3" fill="#2A2A2A" stroke={INK} strokeWidth="1.4" /><text textAnchor="middle" y="4.6" fontSize="11" fill="#FF6A5A">{clock}</text></g>
      {/* 뒤 책상 줄 (빈자리, 꺼진 모니터) */}
      {[200, 252, 300].map((dx) => <g key={dx} transform={`translate(${dx} ${GROUND - 40})`}><rect x="-22" y="0" width="44" height="4" fill="#5A4A3A" stroke={INK} strokeWidth="1" /><rect x="-10" y="-18" width="20" height="14" rx="1" fill="#1A1A22" stroke={INK} strokeWidth="1" /><path d="M0 -4 V0" stroke={INK} strokeWidth="1.6" /><path d="M-18 4 V40 M18 4 V40" stroke="#2A2A2A" strokeWidth="2" /></g>)}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#3A4058" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
      {/* 내 자리 위 조명 하나 */}
      <path d="M120 0 L70 158 H190Z" fill="#FFF3A6" opacity="0.1" />
    </g>
  )
}

/** 여행지 거리 (유럽풍): 시계탑 · 색색 건물 · 카페 파라솔 · 돌바닥 · 비둘기 */
export function TravelTown() {
  const cs = ['#F2C88A', '#F7B8A8', '#BFE4F7', '#C8E8C0', '#F7E3A0']
  return (
    <g>
      <defs><linearGradient id="tt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FCDF0" /><stop offset="1" stopColor="#FFF3D6" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#tt-sky)" />
      <g transform="translate(160 0)"><rect x="-16" y="14" width="32" height="100" fill="#D9C2A0" stroke={INK} strokeWidth="1.8" /><path d="M-20 14 L0 -6 L20 14Z" fill="#5A7A9A" stroke={INK} strokeWidth="1.6" /><circle cy="34" r="10" fill="#FFFDF5" stroke={INK} strokeWidth="1.6" /><path d="M0 34 V27 M0 34 L5 36" stroke={INK} strokeWidth="1.2" /></g>
      {[[0, 50, 54], [56, 40, 48], [210, 46, 52], [264, 36, 56]].map(([bx, by, bw], i) => <g key={i}><rect x={bx} y={by} width={bw} height={GROUND - 20 - by} fill={cs[i]} stroke={INK} strokeWidth="1.4" /><path d={`M${bx - 2} ${by} L${bx + bw / 2} ${by - 14} L${bx + bw + 2} ${by}Z`} fill="#C2452D" stroke={INK} strokeWidth="1.2" />{Array.from({ length: 3 }, (_, r) => Array.from({ length: 2 }, (_, k) => <g key={`${r}${k}`}><rect x={bx + 8 + k * (bw / 2)} y={by + 8 + r * 22} width="12" height="14" rx="5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><rect x={bx + 6 + k * (bw / 2)} y={by + 22 + r * 22} width="16" height="3" fill="#7FBF6A" /></g>))}</g>)}
      {/* 카페 파라솔 · 의자 */}
      {[90, 236].map((px, i) => <g key={i} transform={`translate(${px} ${GROUND - 18})`}><path d="M0 0 V-34" stroke="#5A5A64" strokeWidth="1.6" /><path d="M-22 -32 Q0 -46 22 -32Z" fill={i ? '#E0533F' : '#2E6FD8'} stroke={INK} strokeWidth="1.2" /><path d="M-22 -32 Q-11 -28 0 -32 Q11 -28 22 -32" stroke="#fff" strokeWidth="1" fill="none" /><ellipse cy="-12" rx="10" ry="2" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /></g>)}
      <rect y={GROUND - 20} width={W} height={H - GROUND + 20} fill="#C9B89A" />
      {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={(i * 23) % W} cy={GROUND - 14 + (i % 4) * 9} rx="9" ry="3" fill="none" stroke="rgba(42,33,24,0.2)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 20} H${W}`} stroke={INK} strokeWidth="1.6" />
      <g transform={`translate(282 ${GROUND - 4})`}><ellipse rx="5" ry="3.4" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" /><circle cx="5" cy="-3" r="2.4" fill="#9AA4AE" stroke={INK} strokeWidth="0.8" /><path d="M7 -3 l2 0.6" stroke="#F2A33A" strokeWidth="1" /></g>
    </g>
  )
}

/** 예식장 로비 (9차: 퀄리티 ↑): 크림 벽 · 몰딩 패널 · 벽등 · 샹들리에 · 홀 입구(꽃 아치 + 'GRAND HALL' + 두 짝 문) · 신랑신부 사진 이젤 · 축하 화환 · 꽃 장식 기둥 · 레드카펫 */
export function WeddingLobby() {
  return (
    <g>
      <rect width={W} height={H} fill="#FBF4EE" />
      <rect width={W} height="10" fill="#F2E4DA" /><path d={`M0 10 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {/* 몰딩 패널 */}
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={6 + i * 54} y="20" width="46" height={GROUND - 66} rx="2" fill="none" stroke="#E6D2C2" strokeWidth="1.4" />)}
      {/* 샹들리에 둘 */}
      {[70, 250].map((cx) => <g key={cx} transform={`translate(${cx} 10)`}><path d="M0 0 V8" stroke="#C9A24A" strokeWidth="1.2" /><path d="M-16 14 Q0 22 16 14" stroke="#C9A24A" strokeWidth="1.4" fill="none" />{[-16, -8, 0, 8, 16].map((dx, i) => <g key={i}><path d={`M${dx} ${14 + (dx === 0 ? 4 : Math.abs(dx) === 8 ? 3 : 0)} v5`} stroke="#C9A24A" strokeWidth="0.8" /><path d={`M${dx - 1.6} ${20 + (Math.abs(dx) === 8 ? 3 : dx === 0 ? 4 : 0)} l1.6 4 l1.6 -4z`} fill="#FFF3C0" stroke="#C9A24A" strokeWidth="0.5" /></g>)}<circle cy="9" r="3" fill="#FFF3A6" opacity="0.8" /></g>)}
      {/* 홀 입구: 꽃 아치 + 문 */}
      <g transform={`translate(160 ${GROUND - 30})`}>
        <rect x="-34" y="-96" width="68" height="96" fill="#F6E9DF" stroke={INK} strokeWidth="1.6" />
        <rect x="-28" y="-84" width="27" height="84" fill="#E8D2C2" stroke={INK} strokeWidth="1.2" /><rect x="1" y="-84" width="27" height="84" fill="#E8D2C2" stroke={INK} strokeWidth="1.2" />
        <rect x="-24" y="-78" width="19" height="34" rx="2" fill="none" stroke="#C9A27A" strokeWidth="1" /><rect x="5" y="-78" width="19" height="34" rx="2" fill="none" stroke="#C9A27A" strokeWidth="1" />
        <circle cx="-4" cy="-40" r="1.6" fill="#C9A24A" /><circle cx="4" cy="-40" r="1.6" fill="#C9A24A" />
        <rect x="-26" y="-108" width="52" height="11" rx="2" fill="#FFFFFF" stroke="#C9A24A" strokeWidth="1.2" /><text y="-100.2" textAnchor="middle" fontSize="6.4" fill="#B07A44">GRAND HALL</text>
        {/* 꽃 아치 */}
        {Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i / 14); const fx = -44 * Math.cos(a), fy = -96 - 30 * Math.sin(a); return <g key={i} transform={`translate(${fx} ${fy})`}><circle r="5" fill="#9CC98A" />{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={Math.cos(k * 1.26) * 2.2} cy={Math.sin(k * 1.26) * 2.2} rx="2.2" ry="1.5" fill={['#FFFFFF', '#F7A3C0', '#F7D3E2'][i % 3]} stroke="rgba(42,33,24,0.4)" strokeWidth="0.3" transform={`rotate(${k * 72} ${Math.cos(k * 1.26) * 2.2} ${Math.sin(k * 1.26) * 2.2})`} />)}<circle r="1" fill="#F2C230" /></g> })}
        {[-40, 40].map((sx) => <g key={sx}>{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={sx} cy={-74 + k * 14} r="4.4" fill={k % 2 ? '#F7D3E2' : '#FFFFFF'} stroke="#9CC98A" strokeWidth="1.2" />)}</g>)}
      </g>
      {/* 벽등 */}
      {[100, 220].map((lx) => <g key={lx} transform={`translate(${lx} 54)`}><path d="M0 0 V8" stroke="#C9A24A" strokeWidth="1.4" /><path d="M-5 8 H5 L3 14 H-3Z" fill="#FFF3D6" stroke="#C9A24A" strokeWidth="0.8" /><ellipse cy="12" rx="10" ry="8" fill="#FFF3A6" opacity="0.25" /></g>)}
      {/* 신랑신부 사진 판 (이젤) + 안내 문구 */}
      <g transform={`translate(270 ${GROUND})`}><path d="M-14 0 L-8 -60 M14 0 L8 -60 M0 -50 V0" stroke="#8A5A34" strokeWidth="2.4" /><rect x="-28" y="-110" width="56" height="54" rx="2" fill="#FFFFFF" stroke="#C9A24A" strokeWidth="2" /><rect x="-24" y="-106" width="48" height="34" fill="#E6F0F6" /><g transform="translate(-9 -74)"><path d="M-7 0 Q-6 -12 0 -13 Q6 -12 7 0Z" fill="#2A2A3A" /><circle cy="-17" r="4.6" fill="#F4D9A8" stroke={INK} strokeWidth="0.6" /><path d="M-4.6 -19 Q0 -24 4.6 -19" fill="#2A1E17" /></g><g transform="translate(9 -74)"><path d="M-9 0 Q-6 -13 0 -13 Q6 -13 9 0Z" fill="#FFFFFF" stroke="#C9C2CE" strokeWidth="0.6" /><circle cy="-17" r="4.6" fill="#F4D9A8" stroke={INK} strokeWidth="0.6" /><path d="M-5 -18 Q0 -25 5 -18 L6 -10 Q0 -14 -6 -10Z" fill="#5A3A21" opacity="0.9" /><path d="M-6 -20 Q0 -28 6 -20" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.8" /></g><text y="-62" textAnchor="middle" fontSize="5.4" fill="#C2452D">♥ 결혼합니다 ♥</text></g>
      {/* 축하 화환 */}
      <g transform={`translate(32 ${GROUND})`} strokeLinejoin="round">
        <path d="M-14 0 L0 -54 L14 0 M0 -54 V0" stroke="#8A5A34" strokeWidth="2" fill="none" />
        <circle cy="-74" r="24" fill="#7FAF6A" stroke={INK} strokeWidth="1.2" />
        {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <g key={i} transform={`translate(${Math.cos(a) * 19} ${-74 + Math.sin(a) * 19})`}>{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={Math.cos(k * 1.26) * 2.2} cy={Math.sin(k * 1.26) * 2.2} rx="2.4" ry="1.6" fill={['#F7A3C0', '#FFFFFF', '#F2C230', '#F7D3E2'][i % 4]} stroke="rgba(42,33,24,0.5)" strokeWidth="0.3" transform={`rotate(${k * 72} ${Math.cos(k * 1.26) * 2.2} ${Math.sin(k * 1.26) * 2.2})`} />)}<circle r="1.2" fill="#E0A040" /></g> })}
        <circle cy="-74" r="12" fill="#FBF2EE" stroke={INK} strokeWidth="0.8" />
        <text y="-71" textAnchor="middle" fontSize="7" fill="#C2452D">축</text>
        {[-1, 1].map((d) => <path key={d} d={`M${d * 8} -52 L${d * 11} -10 L${d * 8} -13 L${d * 5} -10Z`} fill="#FFFFFF" stroke="#C2452D" strokeWidth="0.8" />)}
      </g>
      <rect y={GROUND - 30} width={W} height="30" fill="#F2E2DC" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#E8D2C8" />
      {/* 레드카펫 (홀 입구로) */}
      <path d={`M128 ${GROUND} L192 ${GROUND} L210 ${H} L110 ${H}Z`} fill="#B5302A" opacity="0.85" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 축의금 접수대 (흰 천 탁자 + '축의금 접수' 팻말 + 방명록 + 함): (x, y) = 바닥 가운데 */
export function GiftDesk({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="-34" y="-40" width="68" height="40" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
      <path d="M-34 -40 q8 6 17 0 q8 6 17 0 q8 6 17 0 q8 6 17 0" fill="none" stroke="#E8D2C8" strokeWidth="1.4" />
      <rect x="-14" y="-56" width="28" height="12" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="1" /><text y="-47.6" textAnchor="middle" fontSize="5.6" fill="#C2452D">축의금 접수</text>
      <rect x="-30" y="-44" width="16" height="4" fill="#C9A24A" stroke={INK} strokeWidth="0.6" />
      <rect x="14" y="-52" width="14" height="12" rx="1" fill="#8A5A34" stroke={INK} strokeWidth="1" /><rect x="17" y="-52" width="8" height="2" fill="#2A2118" />
    </g>
  )
}

/** 아파트 복도 (밖): 현관문 줄(호수·도어록) · 창 · 소화전 · 바닥 */
export function AptCorridor({ door = 0 }: { door?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#E8E4DC" />
      <rect width={W} height="10" fill="#D8D2C6" /><path d={`M0 10 H${W}`} stroke={INK} strokeWidth="1.4" />
      {[40, 280].map((lx) => <rect key={lx} x={lx - 12} y="10" width="24" height="4" rx="1" fill="#FFFDF0" stroke={INK} strokeWidth="0.8" />)}
      <Window x={10} y={30} w={60} h={46} id="ac-win" view="city" curtain={null} />
      {[[120, '701'], [210, '702']].map(([dx, num], i) => <g key={i} transform={`translate(${dx} ${GROUND})`}>
        <rect x="-24" y="-102" width="48" height="102" fill={i === 1 ? '#FFF3D6' : '#5A6A7A'} />
        <g transform={`translate(-24 0) scale(${i === 1 ? 1 - door * 0.8 : 1} 1) translate(24 0)`}><rect x="-24" y="-102" width="48" height="102" fill="#7A6A5A" stroke={INK} strokeWidth="1.8" /><rect x="12" y="-58" width="8" height="16" rx="2" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" /><rect x="13.5" y="-56" width="5" height="6" rx="1" fill="#7FCBE8" /><path d="M-18 -94 H18 M-18 -12 H18" stroke="#5A4A3A" strokeWidth="1.2" /></g>
        <rect x="-28" y="-106" width="56" height="106" fill="none" stroke={INK} strokeWidth="2.2" />
        <rect x="-10" y="-116" width="20" height="9" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text y="-109.4" textAnchor="middle" fontSize="6" fill={INK}>{num}</text>
      </g>)}
      <g transform={`translate(292 ${GROUND - 40})`}><rect x="-14" y="-40" width="28" height="40" rx="2" fill="#E0533F" stroke={INK} strokeWidth="1.4" /><text y="-16" textAnchor="middle" fontSize="6" fill="#fff">소화전</text></g>
      <rect y={GROUND} width={W} height={H - GROUND} fill="#B9B4AA" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 은행 창구: 번호표 전광판 · 창구 칸막이(유리) · 은행 이름 · 화분 */
export function Bank({ num = 128 }: { num?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#EAF0F4" />
      <rect width={W} height="8" fill="#F7F9FB" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <g transform="translate(20 16)"><rect width="110" height="20" rx="3" fill="#2E6FD8" stroke={INK} strokeWidth="1.4" /><text x="55" y="14" textAnchor="middle" fontSize="9" fill="#fff">데굴은행</text></g>
      <g transform="translate(150 16)"><rect width="70" height="22" rx="3" fill="#1A1E2A" stroke={INK} strokeWidth="1.4" /><text x="35" y="15.6" textAnchor="middle" fontSize="11" fill="#FF6A5A">{num}번 → 3</text></g>
      <WallClock x={256} y={28} r={9} />
      {/* 창구 (뒤 직원 자리 + 유리) */}
      <rect x="150" y="60" width="170" height="40" fill="#DDE5EE" />
      {[180, 240, 300].map((px) => <g key={px}><rect x={px - 26} y="60" width="52" height="40" fill="#C9E2F4" opacity="0.6" stroke="#9AA4AE" strokeWidth="1.2" /><rect x={px - 8} y="52" width="16" height="8" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text x={px} y="58" textAnchor="middle" fontSize="5" fill={INK}>{(px - 120) / 60}번</text></g>)}
      <rect x="146" y="98" width="178" height="8" fill="#C9B08A" stroke={INK} strokeWidth="1.4" />
      <rect x="150" y="106" width="170" height={GROUND - 106} fill="#E9DDC8" stroke={INK} strokeWidth="1.4" />
      <Plant x={30} y={GROUND} s={0.9} />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#C9CED6" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 헬스장: 거울 벽 · 러닝머신 · 아령 선반 · 'FITNESS' 글씨 */
export function Gym() {
  return (
    <g>
      <rect width={W} height={H} fill="#2E3440" />
      <rect x="10" y="20" width="300" height="80" fill="#5A6A7E" stroke={INK} strokeWidth="1.6" />
      <path d="M12 22 L40 22 L12 50Z M150 22 L170 22 L150 40Z" fill="#fff" opacity="0.15" />
      <text x="160" y="16" textAnchor="middle" fontSize="11" fill="#F2C230">DEGUL FITNESS</text>
      {/* 아령 선반 */}
      <g transform={`translate(250 ${GROUND})`}><rect x="-40" y="-26" width="80" height="4" fill="#5A5A64" stroke={INK} strokeWidth="1" /><path d="M-36 -22 V0 M36 -22 V0" stroke="#5A5A64" strokeWidth="2.4" />{[-28, -12, 4, 20].map((dx, i) => <g key={i} transform={`translate(${dx} -30)`}><rect x="-1" y="-1.5" width="10" height="3" fill="#9AA4AE" /><rect x="-3" y="-4" width="3" height="8" rx="1" fill="#2A2A2A" /><rect x="8" y="-4" width="3" height="8" rx="1" fill="#2A2A2A" /></g>)}</g>
      <rect y={GROUND} width={W} height={H - GROUND} fill="#4A4E58" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 34} y={GROUND} width="32" height={H - GROUND} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 러닝머신 (옆에서): 벨트 · 손잡이 · 화면. (x, y) = 바닥 가운데(벨트 가운데). belt = 벨트 무늬 움직임 */
export function Treadmill({ x, y, belt = 0 }: { x: number; y: number; belt?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M-40 0 L-36 -8 H40 L42 0Z" fill="#3A3A44" stroke={INK} strokeWidth="1.4" />
      <rect x="-36" y="-10" width="76" height="3" fill="#1A1A1E" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-36 + ((i * 10 + belt) % 76)} -10 v3`} stroke="#5A5A64" strokeWidth="1" />)}
      <path d="M34 -8 L44 -60" stroke="#9AA4AE" strokeWidth="3" />
      <rect x="36" y="-70" width="22" height="14" rx="2" fill="#2A2A2A" stroke={INK} strokeWidth="1.2" /><rect x="38" y="-68" width="18" height="9" fill="#7FCBE8" />
      <path d="M44 -52 H20" stroke="#9AA4AE" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  )
}

/** 바닷가: 하늘(노을 sunset 0~1) · 바다 물결 · 모래사장 · 야자수 아닌 소나무 · 갈매기 · 등대 */
export function Seaside({ sunset = 0, t = 0 }: { sunset?: number; t?: number }) {
  // 노을은 천천히 섞어서 (8차: 바다가 갑자기 분홍으로 바뀌었음) — 하늘 주황, 바다는 어두운 남색에 해 그림자 금빛
  const mix = (a: string, b: string) => { const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * sunset)).join(',')})` }
  const sunY = 34 + 58 * sunset
  return (
    <g>
      <defs><linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#8FCDF0', '#F2876A')} /><stop offset="1" stopColor={mix('#EAF7FB', '#FFD29A')} /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#ss-sky)" />
      <circle cx="220" cy={sunY} r="14" fill={mix('#FFE27A', '#FF8A3A')} />
      {[[60, 30], [80, 24], [250, 40]].map(([gx, gy], i) => <path key={i} d={`M${gx - 4} ${gy} q4 -3 4 0 q0 -3 4 0`} stroke={INK} strokeWidth="1" fill="none" transform={`translate(${Math.sin(t + i) * 4} 0)`} />)}
      {/* 등대 (멀리) */}
      <g transform="translate(286 96)"><path d="M-5 0 L-3 -30 H3 L5 0Z" fill="#FFFFFF" stroke={INK} strokeWidth="1" /><path d="M-4 -10 H4 M-3.5 -20 H3.5" stroke="#E0533F" strokeWidth="2" /><rect x="-4" y="-36" width="8" height="6" fill="#F2C230" stroke={INK} strokeWidth="0.8" /></g>
      <rect y="96" width={W} height="34" fill={mix('#4A9AD8', '#3E5A8A')} />
      {sunset > 0.2 && [0, 1, 2, 3].map((i) => <rect key={i} x={220 - 16 + i * 2 + Math.sin(t * 2 + i) * 2} y={100 + i * 7} width={32 - i * 4} height="2.4" rx="1.2" fill="#FFC46A" opacity={sunset * 0.9} />)}
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${((i * 37 + t * 8) % 340) - 10} ${102 + (i % 4) * 7} q5 -2 10 0`} stroke="#FFFFFF" strokeWidth="1" fill="none" opacity="0.8" />)}
      <path d={`M0 130 Q80 124 160 130 T${W} 128 V136 H0Z`} fill="#FFFFFF" opacity="0.7" />
      <rect y="132" width={W} height={H - 132} fill="#F2DCA8" />
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={(i * 41) % W} cy={138 + (i * 13) % 36} r="0.9" fill="#C9A87A" />)}
      {/* 야자수 (12-28: 모래밭에 숲 나무가 서 있었음) */}
      <g transform="translate(26 140)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M0 0 Q-2 -34 10 -62" stroke={INK} strokeWidth="9" fill="none" /><path d="M0 0 Q-2 -34 10 -62" stroke="#B07A48" strokeWidth="6" fill="none" />
        {[-8, -18, -28, -38, -48].map((y, i) => <path key={y} d={`M${[-3.4, -3.4, -2.6, -0.8, 2][i]} ${y} l6 -1.6`} stroke="#7A5232" strokeWidth="1.2" />)}
        {[[-34, 8, -18, -16], [-24, 24, -20, -2], [34, 10, 18, -16], [24, 26, 20, -2], [-20, -20, -14, -20], [24, -18, 14, -20]].map(([ex, ey, cx, cy], i) => <path key={i} d={`M10 -62 Q${10 + cx} ${-62 + cy} ${10 + ex} ${-62 + ey} Q${10 + cx * 0.6} ${-62 + cy + 13} 10 -62Z`} fill={i % 2 ? '#5E9A50' : '#4E8A4A'} stroke={INK} strokeWidth="1.4" />)}
        <circle cx="6" cy="-57" r="3.4" fill="#7A5232" stroke={INK} strokeWidth="1" /><circle cx="13" cy="-56" r="3.4" fill="#8A5A34" stroke={INK} strokeWidth="1" />
      </g>
    </g>
  )
}
