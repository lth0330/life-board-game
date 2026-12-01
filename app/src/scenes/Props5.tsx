// 소품 5 (11-30 장면 추가용): 책가방·벌점 수첩·호루라기·쓰레기(캔·병·과자 봉지)·쓰레기봉투·돗자리·도시락·계약서·
// 발표 판(그래프)·서류 가방·방문·책 더미·독서실 카드
import { INK } from './kit'

/** 책가방 (등에 메는 가방을 앞으로 들고 지퍼를 연 모양). open 0~1 = 입구가 벌어짐. 원점 = 손(위 손잡이) */
export function Backpack({ open = 0, c = '#E0533F' }: { open?: number; c?: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-4 0 Q0 -5 4 0" stroke={INK} strokeWidth="1.6" fill="none" />
      <path d="M-12 2 Q-13 22 -10 30 H10 Q13 22 12 2 Q0 -2 -12 2Z" fill={c} stroke={INK} strokeWidth="1.6" />
      {/* 벌어진 입구: 안쪽 책·필통이 보임 */}
      {open > 0 && <g>
        <path d={`M-10 3 Q0 ${3 - 6 * open} 10 3 Q0 ${5 + 2 * open} -10 3Z`} fill="#3A2A22" stroke={INK} strokeWidth="1" />
        <rect x="-7" y={-2 - 4 * open} width="6" height="8" fill="#5E8FC9" stroke={INK} strokeWidth="0.7" transform="rotate(-8)" />
        <rect x="1" y={-1 - 3 * open} width="6" height="7" fill="#F2C230" stroke={INK} strokeWidth="0.7" transform="rotate(6)" />
      </g>}
      <rect x="-8" y="14" width="16" height="11" rx="3" fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth="1" />
      <path d="M-6 15 H6" stroke="#F2C230" strokeWidth="1.2" />
    </g>
  )
}

/** 벌점 수첩 + 볼펜 (손에 듦). 원점 = 손 */
export function Notebook({ mark = 0 }: { mark?: number }) {
  return (
    <g strokeLinejoin="round">
      <rect x="-2" y="-16" width="14" height="18" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" />
      <path d="M-2 -16 V2" stroke="#E0533F" strokeWidth="2" />
      <text x="5" y="-10" textAnchor="middle" fontSize="3.6" fill={INK}>벌점</text>
      {[-6, -3, 0].map((ly) => <path key={ly} d={`M1 ${ly} h9`} stroke="#B8B0A0" strokeWidth="0.6" />)}
      {mark > 0 && <path d={`M2 -4 l${3 * mark} 0`} stroke="#E0533F" strokeWidth="1.2" />}
    </g>
  )
}

/** 호루라기 (목에 건 줄 + 은색 호루라기). 원점 = 입 */
export function Whistle() {
  return <g><rect x="0" y="-2" width="7" height="4" rx="2" fill="#C9CED6" stroke={INK} strokeWidth="0.9" /><circle cx="7" cy="1" r="2.6" fill="#C9CED6" stroke={INK} strokeWidth="0.9" /></g>
}

/** 바닥 쓰레기 하나: 'can' 찌그러진 캔, 'bottle' 페트병, 'snack' 과자 봉지. (x, y) = 바닥 */
export function Litter({ x, y, kind, rot = 0 }: { x: number; y: number; kind: 'can' | 'bottle' | 'snack'; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} strokeLinejoin="round">
      {kind === 'can' && <g><path d="M-6 0 L-6 -7 Q-3 -9 -2 -6 Q0 -9 6 -7 V0Z" fill="#E0533F" stroke={INK} strokeWidth="1" /><path d="M-6 -3 H6" stroke="#fff" strokeWidth="1.2" /><ellipse cx="0" cy="-7.4" rx="6" ry="1.2" fill="#C9CED6" stroke={INK} strokeWidth="0.6" /></g>}
      {kind === 'bottle' && <g transform="rotate(90) translate(-4 0)"><path d="M-3 0 V-10 Q-3 -13 -1.4 -14 V-16 H1.4 V-14 Q3 -13 3 -10 V0Z" fill="#CFEFFF" stroke={INK} strokeWidth="0.9" /><rect x="-1.6" y="-18" width="3.2" height="2.4" fill="#5E8FC9" stroke={INK} strokeWidth="0.6" /><rect x="-3" y="-8" width="6" height="3" fill="#7FCB8A" /></g>}
      {kind === 'snack' && <g><path d="M-7 0 Q-8 -4 -6 -7 L6 -6 Q8 -3 6 0Z" fill="#F2C230" stroke={INK} strokeWidth="0.9" /><path d="M-6 -7 l1 -1.4 l1 1.4 l1 -1.4 l1 1.4" stroke={INK} strokeWidth="0.5" fill="none" /><circle cx="0" cy="-3.4" r="1.8" fill="#E0533F" /></g>}
    </g>
  )
}

/** 쓰레기봉투 (손에 듦, 아래로 늘어짐). full 0~1 = 불룩함. 원점 = 손 */
export function TrashBag({ full = 0.3 }: { full?: number }) {
  const w = 7 + 7 * full, h = 14 + 8 * full
  return (
    <g strokeLinejoin="round">
      <path d="M-2 0 L-3 3 M2 0 L3 3" stroke={INK} strokeWidth="1.2" />
      <path d={`M-3 3 Q${-w} ${h * 0.4} ${-w * 0.9} ${h} Q0 ${h + 4} ${w * 0.9} ${h} Q${w} ${h * 0.4} 3 3Z`} fill="#7FCB8A" stroke={INK} strokeWidth="1.3" opacity="0.92" />
      {full > 0.3 && <path d={`M${-w * 0.4} ${h * 0.55} q2 -3 4 0 M${w * 0.1} ${h * 0.75} q2 -2 4 0`} stroke="#4E8A3A" strokeWidth="0.9" fill="none" />}
    </g>
  )
}

/** 돗자리 (바닥에 펼친 체크무늬 매트). (x, y) = 바닥 가운데 */
export function PicnicMat({ x, y, w = 110, wet = 0 }: { x: number; y: number; w?: number; wet?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2} 0 L${-w / 2 + 8} -6 H${w / 2 - 8} L${w / 2} 0Z`} fill="#F2A3A3" stroke={INK} strokeWidth="1.6" />
      {Array.from({ length: Math.floor(w / 12) }, (_, i) => <path key={i} d={`M${-w / 2 + 6 + i * 12} 0 L${-w / 2 + 10 + i * 12} -6`} stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />)}
      <path d={`M${-w / 2 + 4} -3 H${w / 2 - 4}`} stroke="#FFFFFF" strokeWidth="1.6" opacity="0.7" />
      {wet > 0 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={-w / 2 + 14 + i * (w / 6)} cy="-3" rx="4" ry="1.2" fill="#7FA8C9" opacity={0.6 * wet} />)}
    </g>
  )
}

/** 도시락 (2단 통 + 보자기 매듭). open 0~1 = 뚜껑 열림(김밥·문어 소시지). 원점 = 바닥 가운데 */
export function Lunchbox({ open = 0, s = 1 }: { open?: number; s?: number }) {
  return (
    <g transform={`scale(${s})`} strokeLinejoin="round">
      <rect x="-10" y="-9" width="20" height="9" rx="2" fill="#F2C230" stroke={INK} strokeWidth="1.2" />
      {open > 0 && <g>{[-6, -1, 4].map((kx) => <g key={kx}><circle cx={kx} cy="-8" r="2.4" fill="#2A3A2A" stroke={INK} strokeWidth="0.5" /><circle cx={kx} cy="-8" r="1.4" fill="#fff" /><circle cx={kx} cy="-8" r="0.6" fill="#F2A33A" /></g>)}<path d="M7 -9 q1 -3 2 0" fill="#E0533F" stroke={INK} strokeWidth="0.5" /></g>}
      <g transform={`translate(${open * 14} ${-open * 8}) rotate(${open * 20})`}>
        <rect x="-11" y="-13" width="22" height="4.4" rx="2" fill="#5E8FC9" stroke={INK} strokeWidth="1.2" />
        {open < 0.3 && <g><path d="M-4 -13 Q0 -19 4 -13 Q0 -16 -4 -13Z" fill="#E0533F" stroke={INK} strokeWidth="0.8" /><circle cy="-14" r="1.6" fill="#E0533F" stroke={INK} strokeWidth="0.6" /></g>}
      </g>
    </g>
  )
}

/** 계약서 (종이 + 서명 줄 + 빨간 도장). signed 0~1 = 서명이 써짐. 원점 = 아래 가운데 (책상 위에 눕혀 보이게 납작) */
export function Contract({ signed = 0, stamp = false, title = '매각 계약서' }: { signed?: number; stamp?: boolean; title?: string }) {
  return (
    <g strokeLinejoin="round">
      <rect x="-16" y="-22" width="32" height="22" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" />
      <text y="-15.6" textAnchor="middle" fontSize="4.4" fill={INK}>{title}</text>
      {[-12, -9.6, -7.2].map((ly) => <path key={ly} d={`M-12 ${ly} h24`} stroke="#B8B0A0" strokeWidth="0.6" />)}
      <path d="M-12 -3 h14" stroke={INK} strokeWidth="0.6" />
      {signed > 0 && <path d={`M-11 -4 q2 -3 4 0 t4 0 t4 0`} stroke="#2E4A7A" strokeWidth="0.9" fill="none" strokeDasharray="16" strokeDashoffset={16 * (1 - signed)} />}
      {stamp && <g><circle cx="9" cy="-4" r="3.4" fill="none" stroke="#E0533F" strokeWidth="1.2" /><text x="9" y="-2.8" textAnchor="middle" fontSize="3.4" fill="#E0533F">印</text></g>}
    </g>
  )
}

/** 발표 판 (이젤 위 그래프): k 0~1 = 막대가 자람. (x, y) = 다리 바닥 가운데 */
export function ChartBoard({ x, y, k = 1, title = '이번 분기' }: { x: number; y: number; k?: number; title?: string }) {
  const bars = [10, 16, 22, 34]
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M-20 0 L-12 -60 M20 0 L12 -60 M0 -4 L0 -60" stroke={INK} strokeWidth="3" /><path d="M-20 0 L-12 -60 M20 0 L12 -60" stroke="#8A5A34" strokeWidth="1.6" />
      <rect x="-30" y="-100" width="60" height="46" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" />
      <rect x="-32" y="-56" width="64" height="4" rx="1" fill="#C98B55" stroke={INK} strokeWidth="1.2" />
      <text y="-91" textAnchor="middle" fontSize="6" fill={INK}>{title}</text>
      <path d="M-24 -60 V-86 M-24 -60 H24" stroke={INK} strokeWidth="1" />
      {bars.map((h, i) => <rect key={i} x={-20 + i * 11} y={-60 - h * k} width="8" height={h * k} fill={i === 3 ? '#E0533F' : '#5E8FC9'} stroke={INK} strokeWidth="0.8" />)}
      <path d={`M-16 ${-62 - 10 * k} L-5 ${-62 - 16 * k} L6 ${-62 - 22 * k} L17 ${-62 - 34 * k}`} stroke="#F2A33A" strokeWidth="1.4" fill="none" opacity={k} />
      {k > 0.9 && <path d="M13 -97 l4 -2 l-1 4" stroke="#E0533F" strokeWidth="1.2" fill="none" />}
    </g>
  )
}

/** 서류 가방 (손에 듦). 원점 = 손잡이 */
export function Briefcase({ c = '#5A3A22' }: { c?: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-4 0 V-3 H4 V0" stroke={INK} strokeWidth="1.4" fill="none" />
      <rect x="-12" y="0" width="24" height="16" rx="2" fill={c} stroke={INK} strokeWidth="1.4" />
      <path d="M-12 6 H12" stroke={INK} strokeWidth="0.8" /><rect x="-2" y="4.6" width="4" height="3" fill="#F2C230" stroke={INK} strokeWidth="0.6" />
    </g>
  )
}

/** 방문 (11-30 다시: 문이 벽에 붙인 판처럼 어색했음): 문틀(몰딩) · 경첩 쪽으로 방 안을 향해 열리는 문짝(비스듬히 보이는 두께) ·
 *  열린 틈으로 보이는 복도(벽·액자·바닥·불빛) · 손잡이 · 명패. open 0 닫힘 ~ 1 열림. (x, y) = 바닥 가운데 */
export function RoomDoor({ x, y, open = 0, plate, out = '#F6EAD2' }: { x: number; y: number; open?: number; plate?: string; out?: string }) {
  const w = 44, h = 90
  const sw = w * (1 - open * 0.78) // 열릴수록 문짝이 좁아 보임 (방 안쪽으로 돌아옴)
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {/* 복도 (열린 틈으로 보임): 벽 · 걸레받이 · 바닥 · 작은 액자 · 빛 */}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={out} />
      <rect x={-w / 2} y="-8" width={w} height="8" fill="#B88A5A" />
      <path d={`M${-w / 2} -8 H${w / 2}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <rect x="2" y="-70" width="14" height="11" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><path d="M4 -61 L8 -66 L11 -63 L14 -66 V-61Z" fill="#7FBF6A" />
      <path d={`M${-w / 2} ${-h} L${w / 2} ${-h} L${w / 2 - 6} -8 L${-w / 2 + 6} -8Z`} fill="#FFF3C0" opacity={0.25 * open} />
      {/* 문짝: 왼쪽 경첩. 닫힘 = 앞면, 열림 = 방 쪽으로 돌아와 좁고 비스듬히 (윗변이 더 큼: 원근) */}
      <path d={`M${-w / 2} 0 V${-h} L${-w / 2 + sw} ${-h - 6 * open} V${6 * open}Z`} fill="#C98B55" stroke={INK} strokeWidth="1.8" />
      {open > 0.05 && <path d={`M${-w / 2 + sw} ${-h - 6 * open} h3 V${6 * open} h-3`} fill="#A86B3C" stroke={INK} strokeWidth="1" />}
      {open < 0.5 && <g><rect x={-w / 2 + 6} y="-82" width={sw - 12} height="34" rx="2" fill="none" stroke="#8A5A34" strokeWidth="1.2" /><rect x={-w / 2 + 6} y="-42" width={sw - 12} height="34" rx="2" fill="none" stroke="#8A5A34" strokeWidth="1.2" /></g>}
      <g transform={`translate(${-w / 2 + sw - 6} -44)`}><circle r="2.6" fill="#F2C230" stroke={INK} strokeWidth="0.8" /><path d="M0 0 h-5" stroke="#C9A24A" strokeWidth="2" strokeLinecap="round" /></g>
      {plate && open < 0.5 && <g><rect x="-10" y="-76" width="20" height="9" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text y="-69.6" textAnchor="middle" fontSize="5" fill={INK}>{plate}</text></g>}
      {/* 문틀 몰딩 (두께 있는 테두리) */}
      <path d={`M${-w / 2 - 5} 0 V${-h - 5} H${w / 2 + 5} V0 H${w / 2} V${-h} H${-w / 2} V0Z`} fill="#E9DDC8" stroke={INK} strokeWidth="1.6" />
      <path d={`M${-w / 2 - 2} -1 V${-h - 2} H${w / 2 + 2}`} stroke="#FFFFFF" strokeWidth="1" fill="none" opacity="0.7" />
    </g>
  )
}

/** 책 더미 (책상 위에 쌓인 문제집). 원점 = 아래 가운데 */
export function BookStack({ n = 4, label }: { n?: number; label?: string }) {
  const cs = ['#E0533F', '#5E8FC9', '#F2C230', '#7FCB8A', '#C77FD0', '#F2708A']
  return (
    <g strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(i % 2) * 1.6 - 0.8} ${-i * 4.4})`}><rect x="-11" y="-4.4" width="22" height="4.4" rx="0.8" fill={cs[i % 6]} stroke={INK} strokeWidth="0.9" /><path d="M-9 -2.2 h12" stroke="#fff" strokeWidth="0.6" opacity="0.7" /></g>)}
      {label && <text y={-n * 4.4 + 2.6} textAnchor="middle" fontSize="3" fill="#fff">{label}</text>}
    </g>
  )
}

/** 독서실 이용 카드 (손에 듦). 원점 = 아래 가운데 */
export function SeatCard({ seat = 17 }: { seat?: number }) {
  return (
    <g strokeLinejoin="round">
      <rect x="-7" y="-10" width="14" height="10" rx="1.4" fill="#5E8FC9" stroke={INK} strokeWidth="1" />
      <text y="-5.6" textAnchor="middle" fontSize="3.4" fill="#fff">좌석</text>
      <text y="-1.6" textAnchor="middle" fontSize="4" fill="#fff">{seat}번</text>
    </g>
  )
}

/** 선물 상자 (입체: 앞면·옆면·뚜껑, 물방울무늬 포장지, 리본 십자 + 큰 나비 매듭). open 0 닫힘 → 1 뚜껑이 위로 열려 안의 휴대폰 상자가 보임. 원점 = 바닥 가운데 */
export function GiftBox({ open = 0, wrap = '#5E8FC9', ribbon = '#E0533F' }: { open?: number; wrap?: string; ribbon?: string }) {
  const lidY = -open * 16, lidR = open * -24
  const dots = (x0: number, y0: number, w: number, h: number) => Array.from({ length: 6 }, (_, i) => <circle key={i} cx={x0 + ((i * 7 + 3) % w)} cy={y0 + 3 + ((i * 5) % (h - 4))} r="1.1" fill="#FFFFFF" opacity="0.75" />)
  return (
    <g strokeLinejoin="round">
      {/* 옆면 (어둡게) */}
      <path d="M12 0 L17 -4 V-20 L12 -16Z" fill={wrap} stroke={INK} strokeWidth="1.2" />
      <path d="M12 0 L17 -4 V-20 L12 -16Z" fill="#000" opacity="0.18" />
      {/* 앞면 */}
      <rect x="-13" y="-16" width="25" height="16" fill={wrap} stroke={INK} strokeWidth="1.3" />
      {dots(-12, -16, 23, 16)}
      <rect x="-2.4" y="-16" width="5" height="16" fill={ribbon} stroke={INK} strokeWidth="0.7" />
      <path d="M14 -2 L14 -18" stroke={ribbon} strokeWidth="3" />
      {/* 안: 열리면 흰 휴대폰 상자 */}
      {open > 0.2 && <g><path d="M-13 -16 L-8 -20 H17 L12 -16Z" fill="#3A2A22" /><rect x="-8" y={-19 - 5 * open} width="16" height="7" rx="1" fill="#FFFFFF" stroke={INK} strokeWidth="1" /><rect x="-3" y={-18.4 - 5 * open} width="6" height="5.4" rx="1" fill="#2A3A5A" /><rect x="-2.2" y={-17.8 - 5 * open} width="4.4" height="4" rx="0.6" fill="#8FC3F0" /></g>}
      {/* 뚜껑 (앞면 띠 + 윗면) + 나비 매듭 */}
      <g transform={`translate(0 ${lidY}) rotate(${lidR} -14 -16)`}>
        <rect x="-14.5" y="-20" width="28" height="5" fill={wrap} stroke={INK} strokeWidth="1.3" />
        <path d="M-14.5 -20 L-9.5 -24 H18.5 L13.5 -20Z" fill={wrap} stroke={INK} strokeWidth="1.3" />
        <path d="M-14.5 -20 L-9.5 -24 H18.5 L13.5 -20Z" fill="#fff" opacity="0.18" />
        <rect x="-2.4" y="-20" width="5" height="5" fill={ribbon} stroke={INK} strokeWidth="0.7" />
        <path d="M0 -20 L5 -24 M-12 -22 L16 -22" stroke={ribbon} strokeWidth="2.6" />
        <g transform="translate(2.5 -23)">
          <path d="M0 0 Q-9 -8 -11 -2 Q-10 3 0 0Z M0 0 Q9 -8 11 -2 Q10 3 0 0Z" fill={ribbon} stroke={INK} strokeWidth="0.9" />
          <path d="M-1 0 Q-5 5 -7 8 M1 0 Q4 5 7 7" stroke={ribbon} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M-1 0 Q-5 5 -7 8 M1 0 Q4 5 7 7" stroke={INK} strokeWidth="0.5" fill="none" />
          <circle r="2.2" fill={ribbon} stroke={INK} strokeWidth="0.8" />
        </g>
      </g>
    </g>
  )
}

/** 종이 크게 보기 (손에 든 성적표·통지서를 말풍선처럼 옆에 크게): 종이 · 접힌 귀퉁이 · 제목 · 과목 줄 · 빨간 점수. k = 0~1 나타남 */
export function PaperZoom({ x, y, k = 1, title, rows, total, color = '#E0533F', totalLabel = '평균' }: { x: number; y: number; k?: number; title: string; rows: [string, string][]; total: string; color?: string; totalLabel?: string }) {
  if (k <= 0.01) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(-3)`} strokeLinejoin="round">
      <rect x="-40" y="-44" width="82" height="92" rx="2" fill="rgba(42,33,24,0.18)" />
      <path d="M-42 -46 H30 L40 -36 V46 H-42Z" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" />
      <path d="M30 -46 V-36 H40" fill="#E9E2D2" stroke={INK} strokeWidth="1.2" />
      <text x="-2" y="-32" textAnchor="middle" fontSize="9" fill={INK}>{title}</text>
      <path d="M-34 -26 H32" stroke={INK} strokeWidth="1" />
      {rows.map(([n, v], i) => <g key={i}><text x="-32" y={-14 + i * 13} fontSize="7.4" fill={INK}>{n}</text><text x="28" y={-14 + i * 13} textAnchor="end" fontSize="7.4" fill={INK}>{v}</text><path d={`M-34 ${-10 + i * 13} H32`} stroke="#D8D2C8" strokeWidth="0.7" /></g>)}
      <text x="-32" y={-10 + rows.length * 13 + 12} fontSize="8" fill={INK}>{totalLabel}</text>
      <text x="30" y={-10 + rows.length * 13 + 14} textAnchor="end" fontSize="15" fill={color}>{total}</text>
      <ellipse cx="18" cy={-10 + rows.length * 13 + 9} rx="18" ry="10" fill="none" stroke={color} strokeWidth="1.6" transform={`rotate(-8 18 ${-10 + rows.length * 13 + 9})`} />
    </g>
  )
}

/** 휴대폰 크게 보기 (손에 든 폰 화면을 옆에 크게): 둥근 폰 몸통 · 노치 · 알림 카드(앱 이름·제목·큰 글씨). k = 0~1 나타남 */
export function PhoneZoom({ x, y, k = 1, app, title, big, sub, color = '#2E6FD8' }: { x: number; y: number; k?: number; app: string; title: string; big: string; sub?: string; color?: string }) {
  if (k <= 0.01) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinejoin="round">
      <rect x="-30" y="-52" width="60" height="104" rx="10" fill="#2A2A30" stroke={INK} strokeWidth="2" />
      <rect x="-26" y="-46" width="52" height="92" rx="6" fill="#EAF2FA" />
      <rect x="-8" y="-50" width="16" height="4" rx="2" fill="#1A1A1E" />
      <text x="-22" y="-37" fontSize="5" fill="#5A6A7A">9:41</text>
      <rect x="-23" y="-30" width="46" height="58" rx="5" fill="#FFFFFF" stroke="#C9D3DE" strokeWidth="1" />
      <rect x="-23" y="-30" width="46" height="11" rx="5" fill={color} /><rect x="-23" y="-23" width="46" height="4" fill={color} />
      <text y="-22" textAnchor="middle" fontSize="5.6" fill="#fff">{app}</text>
      <text y="-9" textAnchor="middle" fontSize="6" fill={INK}>{title}</text>
      <text y="9" textAnchor="middle" fontSize={big.length > 3 ? 11 : 16} fill={color}>{big}</text>
      {sub && <text y="21" textAnchor="middle" fontSize="5" fill="#5A6A7A">{sub}</text>}
      <rect x="-12" y="40" width="24" height="2" rx="1" fill="#9AA4AE" />
    </g>
  )
}
