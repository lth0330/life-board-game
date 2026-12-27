// 업무 장면 배경과 큰 도구 (12-28 사용자: 소방 호스가 어디서 나왔는지 모르겠고, 요리사가 주방이 아닌 데서 요리함 → 일마다 맞는 장소)
import type { ReactNode } from 'react'
import { INK } from './kit'
import { GROUND, H, W } from './Stage'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const floor = (c: string) => <><rect y={GROUND} width={W} height={H - GROUND} fill={c} /><path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" /></>

/** 식당 주방: 흰 타일 · 스테인리스 선반 · 환풍 후드 · 걸린 국자와 팬 · 주문표 */
export function ProKitchen({ order }: { order: string }) {
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#EAF1F2" />
      {range(9).map((r) => range(21).map((i) => <rect key={`${r}-${i}`} x={i * 16 - (r % 2) * 8} y={r * 14 + 30} width="16" height="14" fill="none" stroke="#CBD8DB" strokeWidth="0.8" />))}
      {/* 왼쪽: 선반(접시·양념) + 냉장고 */}
      <rect x="4" y="62" width="44" height="96" rx="2" fill="#C3CCD3" stroke={INK} strokeWidth="2" /><path d="M4 106 H48 M42 74 V96 M42 114 V136" stroke={INK} strokeWidth="1.8" />
      <rect x="56" y="54" width="46" height="4" fill="#9AA4AE" stroke={INK} strokeWidth="1.3" />
      {[62, 72, 82].map((x) => <path key={x} d={`M${x - 5} 54 v-3 h12 v3z M${x - 5} 50 v-3 h12 v3z`} fill="#fff" stroke={INK} strokeWidth="1" />)}<rect x="91" y="44" width="7" height="10" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="1.1" />
      {/* 후드 */}
      <path d="M140 0 H316 V10 L304 28 H152 L140 10Z" fill="#B9C2CC" stroke={INK} strokeWidth="2" /><path d="M150 22 H306" stroke="#8A95A3" strokeWidth="1.6" />
      {/* 걸이: 국자·뒤집개·팬 */}
      <path d="M232 50 H312" stroke={INK} strokeWidth="2.4" />
      <path d="M244 50 V68 M264 50 V64" stroke={INK} strokeWidth="2.2" /><path d="M238 68 a6 6 0 0 0 12 0z" fill="#9AA4AE" stroke={INK} strokeWidth="1.3" /><rect x="259" y="64" width="10" height="13" rx="1.5" fill="#9AA4AE" stroke={INK} strokeWidth="1.3" /><path d="M292 50 V60" stroke={INK} strokeWidth="3" /><circle cx="292" cy="70" r="11" fill="#4A4E58" stroke={INK} strokeWidth="1.6" />
      {/* 주문표 */}
      <g transform="translate(206 72)"><rect x="-13" y="-17" width="26" height="34" fill="#FFFDF5" stroke={INK} strokeWidth="1.4" /><rect x="-5" y="-20" width="10" height="5" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="1" /><text y="-6" textAnchor="middle" fontSize="6.4" fill="#C2452D">주문</text><text y="4" textAnchor="middle" fontSize="6.6" fill={INK}>{order}</text><path d="M-8 9 H8 M-8 13 H4" stroke="#B9C2CC" strokeWidth="1.2" /></g>
      {floor('#A9B3B8')}{range(11).map((i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />)}
    </g>
  )
}
/** 스테인리스 조리대. fire = 화구가 있는 x(조리대 안), top 높이 = 바닥에서 38 */
export function SteelCounter({ x, w, burner }: { x: number; w: number; burner?: number }) {
  return (
    <g strokeLinejoin="round">
      <rect x={x} y={GROUND - 36} width={w} height="36" fill="#CBD3D9" stroke={INK} strokeWidth="2" />
      {burner !== undefined ? <><rect x={burner - 30} y={GROUND - 24} width="60" height="20" rx="2" fill="#4A4E58" stroke={INK} strokeWidth="1.4" />{[-18, 0, 18].map((d) => <circle key={d} cx={burner + d} cy={GROUND - 29} r="2.6" fill="#E0533F" stroke={INK} strokeWidth="1" />)}</> : <path d={`M${x + 6} ${GROUND - 16} H${x + w - 6}`} stroke={INK} strokeWidth="1.6" />}
      <rect x={x - 4} y={GROUND - 41} width={w + 8} height="6" rx="1.5" fill="#E6EBEF" stroke={INK} strokeWidth="1.8" />
    </g>
  )
}
/** 사람 서는 무대 바닥이 있는 공연장 (밤 · 조명 벽) */
export function Concert({ t }: { t: number }) {
  const L = ['#F2708A', '#7FCBE8', '#F2C230', '#9D7FD0']
  return (
    <g>
      <rect width={W} height={H} fill="#1E2050" />
      <rect x="34" y="16" width="252" height="112" fill="#2A2A44" stroke={INK} strokeWidth="2" />
      {range(24).map((i) => range(10).map((r) => <rect key={`${i}${r}`} x={37 + i * 10.3} y={19 + r * 10.8} width="8.4" height="9" fill={L[(i + r + Math.floor(t * 4)) % 4]} opacity={0.2 + 0.14 * Math.sin(t * 5 + i + r)} />))}
      {[24, 296].map((x) => <g key={x}><rect x={x - 6} y="0" width="12" height="130" fill="none" stroke="#B9C3CF" strokeWidth="2" />{range(11).map((i) => <path key={i} d={`M${x - 6} ${i * 12} l12 12`} stroke="#B9C3CF" strokeWidth="1.2" />)}</g>)}
      <rect x="14" y="2" width="292" height="8" fill="#3A3F4A" stroke={INK} strokeWidth="1.4" />
      {[60, 110, 210, 262].map((x, i) => { const a = Math.sin(t * 1.4 + i) * 22; return <g key={x}><path d={`M${x} 14 L${x - 22 + a} ${GROUND} h44Z`} fill={L[i]} opacity="0.15" /><rect x={x - 6} y="8" width="12" height="9" rx="2" fill="#2A2A30" stroke={INK} strokeWidth="1.2" /></g> })}
      {[18, 302].map((x) => <g key={x} transform={`translate(${x} 128)`}><rect x="-16" y="-44" width="32" height="44" rx="2" fill="#2A2A30" stroke={INK} strokeWidth="1.8" /><circle cy="-30" r="7" fill="#4A4E58" stroke="#8A95A3" strokeWidth="1.4" /><circle cy="-12" r="9" fill="#4A4E58" stroke="#8A95A3" strokeWidth="1.4" /></g>)}
      {/* 무대 바닥 + 앞턱 */}
      <path d="M0 128 H320 V168 H0Z" fill="#6A5A8A" stroke={INK} strokeWidth="2" />{range(9).map((i) => <path key={i} d={`M${i * 40} 128 L${(i - 4) * 50 + 160} 168`} stroke="rgba(20,16,40,0.3)" strokeWidth="1.2" />)}
      <rect y="168" width={W} height="12" fill="#2A2440" /><path d="M0 168 H320" stroke="#F2C230" strokeWidth="2.4" />
    </g>
  )
}
/** 실험실: 유리 선반 · 주기율표 · 실험대는 장면에서 */
export function LabRoom() {
  const c = ['#F2708A', '#7FCB8A', '#7FCBE8', '#F2C230', '#9D7FD0']
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#E3EEF2" /><rect y="112" width={W} height="46" fill="#CFDFE5" />
      <rect x="16" y="22" width="78" height="50" fill="#fff" stroke={INK} strokeWidth="1.6" />{range(8).map((i) => range(5).map((r) => (r > 1 || i < 1 || i > 5) && <rect key={`${i}${r}`} x={20 + i * 9} y={27 + r * 8.4} width="8" height="7.4" fill={c[(i * 2 + r) % 5]} opacity="0.65" />))}
      <rect x="176" y="50" width="134" height="4" fill="#9AA4AE" stroke={INK} strokeWidth="1.2" />
      {range(6).map((i) => i % 2 ? <g key={i} transform={`translate(${190 + i * 21} 50)`}><path d="M-3 -16 V-9 L-9 0 H9 L3 -9 V-16Z" fill="#fff" stroke={INK} strokeWidth="1.2" /><path d="M-5 -5 L-8.4 -0.7 H8.4 L5 -5Z" fill={c[i % 5]} /></g> : <g key={i} transform={`translate(${190 + i * 21} 50)`}><rect x="-5" y="-13" width="10" height="13" rx="1.5" fill={c[i % 5]} stroke={INK} strokeWidth="1.2" /><rect x="-3.4" y="-16" width="6.8" height="4" fill="#fff" stroke={INK} strokeWidth="1" /></g>)}
      {floor('#B9C6CC')}
    </g>
  )
}
/** 촬영장: 조명 · 세트 벽 */
export function FilmSet() {
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#3A3F52" />
      {/* 세트로 세운 방 (왼쪽) + 뒤쪽 지지대 */}
      <path d="M190 30 L214 158" stroke={INK} strokeWidth="4" /><rect x="14" y="26" width="178" height="132" fill="#F3DDC0" stroke={INK} strokeWidth="2.2" /><rect x="14" y="118" width="178" height="40" fill="#D9A77A" stroke={INK} strokeWidth="1.4" />
      <rect x="34" y="42" width="46" height="46" fill="#5B6FA8" stroke={INK} strokeWidth="2" /><path d="M57 42 V88 M34 65 H80" stroke={INK} strokeWidth="1.6" /><path d="M30 40 Q42 66 32 92 M84 40 Q72 66 82 92" stroke="#E88A9A" strokeWidth="8" fill="none" />
      <path d="M200 0 V22 M280 0 V16" stroke={INK} strokeWidth="2.4" />
      {floor('#5A6072')}
    </g>
  )
}
/** 서버실: 선반 세 대. ok = 불빛이 초록으로 바뀐 정도 0~1, bad = 빨간 불 */
export function ServerRoom({ t, ok = 0, bad = false }: { t: number; ok?: number; bad?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#2C3A52" />{range(7).map((i) => <path key={i} d={`M0 ${12 + i * 22} H320`} stroke="#34445F" strokeWidth="2" />)}
      <path d="M0 14 H320" stroke="#8A95A3" strokeWidth="6" /><path d="M170 14 Q186 34 198 40 M250 14 Q246 30 250 40" stroke="#F2C230" strokeWidth="2.4" fill="none" />
      {[176, 226, 276].map((x, c) => <g key={x}><rect x={x} y="40" width="46" height="118" rx="2" fill="#3E4A60" stroke={INK} strokeWidth="2" />{range(8).map((r) => { const on = (r + c * 8) / 24 < ok; return <g key={r}><rect x={x + 4} y={45 + r * 14} width="38" height="11" rx="1" fill="#1E2738" stroke={INK} strokeWidth="1" />{[0, 1, 2].map((k) => <circle key={k} cx={x + 10 + k * 7} cy={50.5 + r * 14} r="2" fill={bad ? (Math.sin(t * 10 + r) > 0 ? '#FF5A4A' : '#7A2A24') : on ? '#6BE88A' : k === 0 && Math.sin(t * 6 + r) > 0 ? '#F2C230' : '#4A5670'} />)}<path d={`M${x + 32} ${50.5 + r * 14} h7`} stroke="#8A95A3" strokeWidth="1.6" /></g> })}</g>)}
      {floor('#48556E')}
    </g>
  )
}
/** 주민센터 민원실 */
export function CivilOffice() {
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#EEF2EA" /><rect y="116" width={W} height="42" fill="#D5E0CC" />
      <rect x="16" y="14" width="126" height="22" rx="3" fill="#2F8F5B" stroke={INK} strokeWidth="1.8" /><text x="79" y="30" textAnchor="middle" fontSize="12" fill="#fff">데굴 주민센터</text>
      <rect x="20" y="50" width="42" height="54" fill="#fff" stroke={INK} strokeWidth="1.4" /><rect x="24" y="54" width="34" height="8" fill="#7FB7E8" />{range(5).map((i) => <path key={i} d={`M26 ${70 + i * 6.4} h${i % 2 ? 20 : 28}`} stroke="#B9C2CC" strokeWidth="1.8" />)}
      <rect x="152" y="54" width="62" height="17" rx="2" fill="#1E2738" stroke={INK} strokeWidth="1.5" /><text x="183" y="66.4" textAnchor="middle" fontSize="9.5" fill="#FF8A6A">1번 창구</text>
      {floor('#C9C2B4')}
    </g>
  )
}
/** 권투 링: 뒤 줄 / front = 앞 줄 */
export function Ring({ front = false }: { front?: boolean }) {
  const y0 = front ? 116 : 78, c = ['#E0533F', '#FFFFFF', '#5E8FC9']
  if (front) return <g>{[14, 306].map((x) => <rect key={x} x={x - 5} y="104" width="10" height="64" rx="2" fill={x < 99 ? '#E0533F' : '#5E8FC9'} stroke={INK} strokeWidth="1.8" />)}<rect y="166" width={W} height="14" fill="#26406E" stroke={INK} strokeWidth="2" /></g>
  return (
    <g>
      <rect width={W} height={H} fill="#2A2440" /><path d="M160 0 L30 140 H290Z" fill="#FFF3C0" opacity="0.16" />
      {range(16).map((i) => <g key={i} fill={i % 2 ? '#3E3560' : '#4A4070'}><circle cx={i * 21 + 4} cy={62 - (i % 2) * 12} r="8" /><rect x={i * 21 - 7} y={70 - (i % 2) * 12} width="22" height="44" rx="6" /></g>)}
      <rect y="112" width={W} height="70" fill="#E9E2D2" /><path d="M0 112 H320" stroke={INK} strokeWidth="2" />
      {[40, 280].map((x) => <rect key={x} x={x - 4} y="68" width="8" height="46" rx="2" fill={x < 99 ? '#E0533F' : '#5E8FC9'} stroke={INK} strokeWidth="1.6" />)}
      {[0, 1, 2].map((i) => <g key={i}><path d={`M40 ${y0 + i * 12} H280`} stroke={INK} strokeWidth="4" /><path d={`M40 ${y0 + i * 12} H280`} stroke={c[i]} strokeWidth="2.2" /></g>)}
    </g>
  )
}

/** 소방차 (옆모습, 앞이 왼쪽). x = 왼쪽 끝, 너비 104. 호스 구멍 = (x+92, GROUND-34), 사다리 받침 = (x+72, GROUND-84) */
export function FireTruck({ x, t }: { x: number; t: number }) {
  return (
    <g transform={`translate(${x} ${GROUND})`} strokeLinejoin="round">
      <path d="M0 -10 V-40 L8 -72 H34 V-10Z" fill="#E0412F" stroke={INK} strokeWidth="2.2" /><path d="M6 -42 L12 -66 H28 V-42Z" fill="#BFE6F7" stroke={INK} strokeWidth="1.6" />
      <rect x="34" y="-78" width="70" height="68" fill="#E0412F" stroke={INK} strokeWidth="2.2" /><rect x="34" y="-46" width="70" height="7" fill="#fff" stroke={INK} strokeWidth="1.2" /><text x="62" y="-54" textAnchor="middle" fontSize="13" fill="#fff" stroke={INK} strokeWidth="2.4" paintOrder="stroke">119</text>
      <rect x="40" y="-35" width="30" height="19" rx="1.5" fill="#B9C2CC" stroke={INK} strokeWidth="1.4" /><path d="M40 -30 h30 M40 -25 h30 M40 -20 h30" stroke="#8A95A3" strokeWidth="1.2" />
      <rect x="82" y="-42" width="18" height="17" rx="2" fill="#8A2A20" stroke={INK} strokeWidth="1.4" /><circle cx="91" cy="-34" r="6" fill="#F2C230" stroke={INK} strokeWidth="1.6" />
      <rect x="14" y="-79" width="14" height="7" rx="2.5" fill={Math.sin(t * 14) > 0 ? '#FF6A5A' : '#7FCBF0'} stroke={INK} strokeWidth="1.4" />
      {[20, 82].map((c) => <g key={c} transform={`translate(${c} -9)`}><circle r="10" fill="#2A2A30" stroke={INK} strokeWidth="1.8" /><circle r="4.4" fill="#B9C2CC" /></g>)}
    </g>
  )
}
/** 불난 집 (2층). 창 가운데 = (x, 74) · (x-22, 124) */
export function Building({ x, children }: { x: number; children?: ReactNode }) {
  return (
    <g strokeLinejoin="round">
      <rect x={x - 46} y="48" width="92" height="110" fill="#F0CDB4" stroke={INK} strokeWidth="2.2" /><path d={`M${x - 53} 50 L${x - 40} 40 H${x + 40} L${x + 53} 50Z`} fill="#8A5A6A" stroke={INK} strokeWidth="2" />
      <path d={`M${x - 46} 101 H${x + 46}`} stroke={INK} strokeWidth="1.6" />
      <rect x={x - 19} y="60" width="38" height="32" fill="#3A2E3A" stroke={INK} strokeWidth="2" /><rect x={x - 36} y="110" width="28" height="26" fill="#3A2E3A" stroke={INK} strokeWidth="2" /><rect x={x + 8} y="112" width="24" height="46" fill="#9A6A3E" stroke={INK} strokeWidth="2" /><circle cx={x + 27} cy="136" r="1.8" fill="#F2C230" />
      {children}
    </g>
  )
}
export function Microscope() {
  return <g strokeLinejoin="round" stroke={INK} strokeWidth="1.6"><path d="M-12 0 H16 V-5 H-12Z" fill="#4A4E58" /><path d="M11 -5 Q22 -20 8 -34 L3 -29 Q12 -19 4 -5Z" fill="#E6EBEF" /><rect x="-13" y="-14" width="22" height="4" fill="#4A4E58" /><g transform="translate(2 -30) rotate(-28)"><rect x="-4.5" y="-14" width="9" height="26" rx="2" fill="#E6EBEF" /><rect x="-3.4" y="-20" width="6.8" height="7" rx="1.5" fill="#4A4E58" /><rect x="-3" y="12" width="6" height="5" fill="#8A95A3" /></g></g>
}
export function Robot({ t, sad = false, move = false }: { t: number; sad?: boolean; move?: boolean }) {
  return <g strokeLinejoin="round" stroke={INK} strokeWidth="1.8"><path d="M0 -44 V-52" /><circle cy="-54" r="3" fill={sad ? '#E0533F' : '#6BE88A'} /><rect x="-15" y="-44" width="30" height="22" rx="5" fill="#BFD6E8" /><rect x="-11" y="-39" width="22" height="12" rx="3" fill="#1E2738" />{sad ? <path d="M-7 -36 l5 5 m0 -5 l-5 5 M2 -36 l5 5 m0 -5 l-5 5" stroke="#FF8A6A" /> : <path d="M-7 -32 q2.5 -4 5 0 M2 -32 q2.5 -4 5 0" stroke="#6BE88A" fill="none" />}<rect x="-12" y="-22" width="24" height="15" rx="3" fill="#8FB3D0" /><path d={`M-12 -17 l-7 ${move ? 5 * Math.sin(t * 12) : 5} M12 -17 l7 ${move ? -5 * Math.sin(t * 12) : 5}`} strokeWidth="3" /><rect x="-14" y="-8" width="28" height="8" rx="4" fill="#4A4E58" />{[-8, 0, 8].map((x) => <circle key={x} cx={x} cy="-4" r="2" fill="#B9C2CC" strokeWidth="1" />)}</g>
}
/** 유튜버 방: 방음판 · 구독 버튼 액자 · 조명 · 책장 */
export function YoutubeRoom() {
  return (
    <g strokeLinejoin="round">
      <rect width={W} height={H} fill="#E9E4F4" /><rect y="118" width={W} height="40" fill="#D3CBE6" />
      {range(5).map((i) => range(2).map((r) => <g key={`${i}${r}`} transform={`translate(${14 + i * 20} ${26 + r * 20})`}><rect width="18" height="18" fill={(i + r) % 2 ? '#6A5A9A' : '#584A86'} stroke={INK} strokeWidth="1.2" /><path d="M4 2 V16 M9 2 V16 M14 2 V16" stroke="rgba(255,255,255,0.22)" strokeWidth="1.6" /></g>))}
      <rect x="150" y="26" width="44" height="32" rx="2" fill="#C98B55" stroke={INK} strokeWidth="1.8" /><rect x="154" y="30" width="36" height="24" fill="#F4F4F6" stroke={INK} strokeWidth="1" /><rect x="162" y="35" width="20" height="14" rx="3.5" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><path d="M170 38.5 L176 42 L170 45.5Z" fill="#fff" />
      <rect x="216" y="70" width="96" height="88" fill="#B98A5E" stroke={INK} strokeWidth="1.8" />{[72, 101, 130].map((y, r) => <g key={y}><rect x="220" y={y + 2} width="88" height="24" fill="#8A6240" />{range(9).map((i) => (i + r) % 4 !== 3 && <rect key={i} x={223 + i * 9} y={y + 8 + ((i * 5) % 6)} width="7" height={18 - ((i * 5) % 6)} fill={['#F2708A', '#7FCBE8', '#F2C230', '#7FCB8A'][(i + r) % 4]} stroke={INK} strokeWidth="0.9" />)}</g>)}
      <path d="M22 158 V92" stroke={INK} strokeWidth="3.4" /><path d="M12 158 L22 142 L32 158" stroke={INK} strokeWidth="3" fill="none" /><path d="M8 76 L36 70 L38 98 L10 100Z" fill="#FFF6D0" stroke={INK} strokeWidth="2" />
      {floor('#C9A27A')}
    </g>
  )
}
