// 배경 8 (11-30, AI 300판에서 많이 나온 사건 14개용): 복권방 거리(밤) · 카지노 · 회사 건물 거리(층이 늘어남) · 증권사 객장 · 카드 하늘 ·
// 가정법원 상담실 · 공원 트랙 · 버스 정류장 · 옷 가게 · 침실(밤)
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'
import { WallArt } from './Decor'
import { Plant } from './Backdrops6'
import { Bush, Grass, Lamp, Tree } from './Nature'

/** 밤거리 복권방: '로또 명당' 간판·전광판 · 유리문 안 진열 · 옆 가게 셔터 · 가로등 · 보도블록 */
export function LotteryShop() {
  return (
    <g>
      <rect width={W} height={H} fill="#1E2244" />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 53) % W} cy={6 + (i * 13) % 30} r="0.9" fill="#fff" opacity="0.8" />)}
      {/* 복권방 건물 */}
      <rect x="70" y="28" width="170" height={GROUND - 33} fill="#3A3E5C" stroke={INK} strokeWidth="2" />
      <rect x="76" y="34" width="158" height="26" rx="3" fill="#E0533F" stroke={INK} strokeWidth="1.6" />
      <text x="155" y="52" textAnchor="middle" fontSize="13" fill="#FFF3A6">로또 명당</text>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={84 + i * 20} cy="64" r="2.2" fill={i % 2 ? '#FFE27A' : '#FF8A6A'} />)}
      <g transform="translate(86 72)"><rect width="138" height="16" rx="2" fill="#2A2A30" stroke={INK} strokeWidth="1" /><text x="69" y="12" textAnchor="middle" fontSize="8" fill="#7FFFA0">1등 당첨 판매점 ★★★</text></g>
      {/* 유리 진열 + 문 */}
      <rect x="86" y="94" width="80" height={GROUND - 99} fill="#FFF3C0" stroke={INK} strokeWidth="1.6" />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, i) => <rect key={`${r}${i}`} x={90 + i * 12} y={98 + r * 12} width="9" height="9" fill={['#F7D3E2', '#BFE4F7', '#FFFFFF'][(r + i) % 3]} stroke="rgba(42,33,24,0.4)" strokeWidth="0.5" />))}
      <rect x="172" y="94" width="52" height={GROUND - 99} fill="#FFE9A0" stroke={INK} strokeWidth="1.6" /><path d="M198 94 V158" stroke={INK} strokeWidth="1.2" /><rect x="192" y="122" width="3" height="10" rx="1" fill="#9AA4AE" /><rect x="201" y="122" width="3" height="10" rx="1" fill="#9AA4AE" />
      {/* 옆 가게 (셔터 내려감) */}
      <rect x="244" y="48" width="80" height={GROUND - 53} fill="#4A4E66" stroke={INK} strokeWidth="1.6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M246 ${86 + i * 6} H322`} stroke="#6A6E86" strokeWidth="1.4" />)}
      <rect x="0" y="60" width="66" height={GROUND - 65} fill="#3A3350" stroke={INK} strokeWidth="1.6" />
      <Lamp x={34} y={GROUND} on />

      <rect y={GROUND - 5} width={W} height={H - GROUND + 5} fill="#5A5A6A" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 22} ${GROUND - 5} V${H}`} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 5} H${W}`} stroke={INK} strokeWidth="1.8" />
      {/* 가게 불빛이 보도에 */}
      <path d={`M86 ${GROUND - 5} L60 ${H} H260 L224 ${GROUND - 5}Z`} fill="#FFF3A6" opacity="0.14" />
    </g>
  )
}

/** 카지노 (노년): 빨간 카펫 · 금빛 기둥 · 네온 'CASINO' · 뒤쪽 슬롯머신 줄 · 샹들리에 */
export function Casino({ t = 0, sign = true }: { t?: number; sign?: boolean }) {
  return (
    <g>
      <rect width={W} height={H} fill="#3A1E2E" />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 34 + 10} y="0" width="6" height={GROUND - 40} fill="#C9A24A" opacity="0.5" />)}
      {sign && <g transform="translate(160 22)"><rect x="-56" y="-12" width="112" height="24" rx="12" fill="#2A1020" stroke="#FF5AA0" strokeWidth="2" /><text y="6" textAnchor="middle" fontSize="15" fill={Math.sin(t * 8) > 0 ? '#FFE27A' : '#FF8ACB'}>CASINO</text></g>}
      {[60, 260].map((cx) => <g key={cx} transform={`translate(${cx} 8)`}><path d="M0 0 V8" stroke="#C9A24A" strokeWidth="1.4" />{[-12, -6, 0, 6, 12].map((dx, i) => <g key={i}><path d={`M0 8 Q${dx} 12 ${dx} 18`} stroke="#C9A24A" strokeWidth="0.8" fill="none" /><circle cx={dx} cy="19" r="2" fill="#FFF3A6" /></g>)}</g>)}
      {/* 뒤쪽 슬롯머신 줄 */}
      {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${14 + i * 44} ${GROUND - 44})`}>
        <rect width="34" height="62" rx="4" fill="#7A2A4A" stroke={INK} strokeWidth="1.4" />
        <rect x="4" y="6" width="26" height="14" rx="2" fill="#2A1020" />
        {[0, 1, 2].map((k) => <rect key={k} x={6 + k * 8} y="8" width="6" height="10" fill="#FFFDF5" />)}
        {[0, 1, 2].map((k) => <text key={k} x={9 + k * 8} y="16" textAnchor="middle" fontSize="6" fill="#E0533F">{['7', '♥', '★'][(k + i + Math.floor(t * 3)) % 3]}</text>)}
        <circle cx="17" cy="-4" r="4" fill={(i + Math.floor(t * 4)) % 2 ? '#FFE27A' : '#FF5AA0'} stroke={INK} strokeWidth="0.8" />
      </g>)}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#A8203A" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i * 30 + 10} cy={GROUND + 10} r="3" fill="none" stroke="#C9A24A" strokeWidth="0.8" opacity="0.6" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 슬롯머신 (앞에 앉아 당기는 큰 것): (x, y) = 바닥 가운데. reels = 보이는 세 칸, lever = 레버 당김 0~1 */
export function SlotMachine({ x, y, reels, lever = 0, win = false, left = false }: { x: number; y: number; reels: string[]; lever?: number; win?: boolean; left?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="-26" y="-96" width="52" height="96" rx="6" fill="#8A2A4A" stroke={INK} strokeWidth="2" />
      <rect x="-22" y="-104" width="44" height="12" rx="6" fill="#C9A24A" stroke={INK} strokeWidth="1.4" /><text y="-95" textAnchor="middle" fontSize="7" fill="#7A2A1A">JACKPOT</text>
      <rect x="-20" y="-84" width="40" height="22" rx="3" fill="#2A1020" stroke={INK} strokeWidth="1.2" />
      {reels.map((r, i) => <g key={i}><rect x={-18 + i * 12.6} y="-82" width="11" height="18" fill="#FFFDF5" /><text x={-12.5 + i * 12.6} y="-69" textAnchor="middle" fontSize="10" fill={r === '7' ? '#E0533F' : '#2E4A7A'}>{r}</text></g>)}
      {win && <rect x="-20" y="-84" width="40" height="22" rx="3" fill="none" stroke="#FFE27A" strokeWidth="2.4" />}
      <rect x="-20" y="-56" width="40" height="8" rx="2" fill="#5A1A30" /><rect x="-8" y="-54" width="16" height="4" rx="1" fill="#2A1020" />
      <rect x="-22" y="-40" width="44" height="34" rx="3" fill="#7A2A4A" stroke={INK} strokeWidth="1.2" />
      <path d="M-14 -12 H14" stroke="#C9A24A" strokeWidth="2" />
      {/* 레버 (오른쪽, 당기면 아래로) */}
      {/* left = 왼쪽에 (옆에 선 사람이 손으로 잡게) */}
      <path d={left ? `M-26 -46 L-37 ${-68 + 24 * lever}` : `M26 -60 L34 ${-62 + 26 * lever - 26}`} stroke={INK} strokeWidth={left ? 5 : 0} />
      <path d={left ? `M-26 -46 L-37 ${-68 + 24 * lever}` : `M26 -60 L34 ${-62 + 26 * lever - 26}`} stroke="#9AA4AE" strokeWidth="3" />
      <circle cx={left ? -37 : 34} cy={left ? -68 + 24 * lever : -62 + 26 * lever - 26} r="5" fill="#E0533F" stroke={INK} strokeWidth="1.2" />
    </g>
  )
}

/** 회사 건물 거리 (낮): 가운데 내 회사 건물 — floors 층 (늘어나는 중이면 맨 위 층이 grow 0~1로 솟음), 양옆 다른 빌딩·나무·보도 */
export function BizStreet({ floors, grow = 1, sign = '우리 회사', door = 0, banner = 0 }: { floors: number; grow?: number; sign?: string; door?: number; banner?: number }) {
  // 10차: 건물 문이 사람보다 작았음 → 1층 로비를 높게(유리문 56), 사람은 장면에서 작게(size 30, 키 약 55) 세움
  const Y = GROUND - 10, LOBBY = 60, FH = 22, BW = 152, BX = 160 - BW / 2
  const lobbyTop = Y - LOBBY
  const top = lobbyTop - FH * (floors - 1) - FH * grow
  const nUp = Math.ceil(floors - 1 + grow)
  return (
    <g>
      <defs><linearGradient id="bs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9AD4F2" /><stop offset="1" stopColor="#E8F6FB" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#bs-sky)" />
      <path d="M22 26 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H22Z M262 16 q4 -6 10 -3 q4 -5 10 0 q6 0 4 4 H262Z" fill="#fff" />
      {/* 뒤 빌딩들 (흐릿하게) */}
      {[[-4, 54, 46, '#C9D6E6'], [36, 74, 44, '#DDE5EE'], [240, 64, 44, '#D3DCE6'], [282, 44, 44, '#B9C8DC']].map(([bx, by, bw, c], i) => <g key={i}><rect x={bx as number} y={by as number} width={bw as number} height={Y - (by as number)} fill={c as string} stroke="rgba(42,33,24,0.45)" strokeWidth="1.2" />{Array.from({ length: Math.floor((Y - (by as number) - 6) / 12) }, (_, r) => Array.from({ length: 3 }, (_, k) => <rect key={`${r}${k}`} x={(bx as number) + 5 + k * (((bw as number) - 10) / 3)} y={(by as number) + 5 + r * 12} width={((bw as number) - 10) / 3 - 4} height="6" fill="#EAF4FB" />))}<rect x={(bx as number) + 2} y={(by as number) - 4} width={(bw as number) - 4} height="4" fill="rgba(42,33,24,0.15)" /></g>)}
      {/* 내 회사 건물 */}
      <g strokeLinejoin="round">
        {/* 위층: 층마다 창 6개 + 층 띠, 맨 위 층은 솟는 중 */}
        <rect x={BX} y={top} width={BW} height={lobbyTop - top} fill="#F2E6CC" stroke={INK} strokeWidth="2" />
        {Array.from({ length: nUp }, (_, f) => { const fy = lobbyTop - FH * (f + 1); if (fy + FH <= top) return null; const wy = Math.max(top + 3, fy + 4), wh = Math.max(0, Math.min(14, fy + 18 - wy)); return <g key={f}>{Array.from({ length: 6 }, (_, k) => <g key={k}><rect x={BX + 8 + k * 24} y={wy} width="18" height={wh} fill="#BFE4F7" stroke={INK} strokeWidth="0.8" />{wh > 6 && <path d={`M${BX + 17 + k * 24} ${wy} V${wy + wh}`} stroke="#8AB8D0" strokeWidth="0.6" />}</g>)}<path d={`M${BX} ${fy + FH} H${BX + BW}`} stroke="#C9B89A" strokeWidth="2" /></g> })}
        {/* 옥상 난간 + 간판 */}
        <rect x={BX - 4} y={top - 5} width={BW + 8} height="6" fill="#C9B89A" stroke={INK} strokeWidth="1.4" />
        <g transform={`translate(160 ${top - 17})`}><rect x="-38" y="-9" width="76" height="16" rx="3" fill="#2E6FD8" stroke={INK} strokeWidth="1.4" /><text y="3.6" textAnchor="middle" fontSize="8.4" fill="#fff">{sign}</text><path d="M-26 7 V12 M26 7 V12" stroke={INK} strokeWidth="1.6" /></g>
        {/* 축하 현수막 (옥상에서 아래로 펼쳐짐) */}
        {banner > 0.01 && <g transform={`translate(${BX + BW - 22} ${top + 2})`}><rect x="-9" y="0" width="18" height={Math.max(1, (lobbyTop - top - 6) * banner)} fill="#E0533F" stroke={INK} strokeWidth="1.2" /><clipPath id="bs-bn"><rect x="-9" y="0" width="18" height={(lobbyTop - top - 6) * banner} /></clipPath><g clipPath="url(#bs-bn)">{'축증축'.split('').map((ch, i) => <text key={i} y={14 + i * 14} textAnchor="middle" fontSize="10" fill="#FFF3C4">{ch}</text>)}</g><rect x="-10" y="-1" width="20" height="3" rx="1" fill="#8A5A34" /></g>}
        {/* 1층 로비: 유리벽 · 캐노피 · 자동문 (사람보다 큰 문) */}
        <rect x={BX} y={lobbyTop} width={BW} height={LOBBY} fill="#E0D2B4" stroke={INK} strokeWidth="2" />
        {[BX + 6, BX + BW - 46].map((gx) => <g key={gx}><rect x={gx} y={lobbyTop + 8} width="40" height={LOBBY - 8} fill="#BFE4F7" stroke={INK} strokeWidth="1.2" /><path d={`M${gx + 20} ${lobbyTop + 8} V${Y} M${gx} ${lobbyTop + 30} H${gx + 40}`} stroke="#8AB8D0" strokeWidth="1" /><path d={`M${gx + 4} ${lobbyTop + 14} l8 -4 M${gx + 4} ${lobbyTop + 22} l14 -7`} stroke="#fff" strokeWidth="1.2" opacity="0.7" /></g>)}
        {/* 자동문: 안쪽(로비 바닥) → 두 짝이 옆으로 열림 */}
        <rect x="138" y={Y - 56} width="44" height="56" fill="#F6EEDC" stroke={INK} strokeWidth="1.2" />
        <path d={`M138 ${Y - 12} H182`} stroke="#D9C8A8" strokeWidth="1" />
        {[0, 1].map((side) => { const w = 22 * (1 - door * 0.85), x = side === 0 ? 138 : 182 - w; return <g key={side}><rect x={x} y={Y - 56} width={w} height="56" fill="#CFEAF7" fillOpacity="0.85" stroke={INK} strokeWidth="1.2" /><path d={`M${x + w / 2} ${Y - 30} v8`} stroke="#8A8F99" strokeWidth="1.6" /></g> })}
        <path d={`M132 ${Y - 60} H188 L192 ${Y - 66} H128Z`} fill="#3A4A5A" stroke={INK} strokeWidth="1.4" />
        <text x="160" y={Y - 61.6} textAnchor="middle" fontSize="4.4" fill="#fff">ENTRANCE</text>
        {/* 문 옆 화분 */}
        {[124, 196].map((px) => <g key={px} transform={`translate(${px} ${Y})`}><path d="M-6 0 L-7 -10 H7 L6 0Z" fill="#A86B3C" stroke={INK} strokeWidth="1" /><circle cx="0" cy="-16" r="7" fill="#5E9E4E" stroke={INK} strokeWidth="1" /><circle cx="-4" cy="-19" r="3" fill="#7FBF6A" /></g>)}
      </g>
      <Tree x={22} y={Y + 2} s={0.62} />
      <Tree x={304} y={Y + 2} s={0.58} />
      {/* 가로등 */}
      {[64, 258].map((lx) => <g key={lx}><path d={`M${lx} ${Y} V${Y - 62} q0 -6 6 -6 h4`} stroke="#4A4A5A" strokeWidth="2" fill="none" /><rect x={lx + 8} y={Y - 70} width="8" height="4" rx="1" fill="#FFF3A6" stroke={INK} strokeWidth="0.8" /></g>)}
      <rect y={Y} width={W} height={H - Y} fill="#D9D2C6" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 24} ${Y} V${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${Y} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 증권사 객장: 큰 시세 전광판(종목·가격·화살표, 내릴 땐 파랑) · 벽시계 · 대기 의자 줄 */
export function StockRoom({ drop = 0, t = 0 }: { drop?: number; t?: number }) {
  const rows = [['데굴전자', 52000], ['굴러바이오', 31000], ['데굴식품', 18000], ['데굴건설', 9400], ['굴러게임즈', 44000]] as const
  return (
    <g>
      <rect width={W} height={H} fill="#E6E2DA" />
      <rect width={W} height="8" fill="#F4F2EC" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <g transform="translate(20 16)">
        <rect width="200" height="96" rx="3" fill="#1A1E2A" stroke={INK} strokeWidth="2.4" />
        <text x="8" y="12" fontSize="7" fill="#FFE27A">데굴증권 실시간 시세</text>
        {rows.map(([n, p], i) => {
          const d = i === 0 ? -0.3 * drop : ((i * 37) % 7 - 3) * 0.01 - 0.08 * drop
          const c = d < 0 ? '#6FA8FF' : '#FF6A5A'
          const blink = Math.sin(t * 10 + i) > 0.6
          return <g key={i}><text x="8" y={28 + i * 15} fontSize="8" fill="#FFFFFF">{n}</text><text x="120" y={28 + i * 15} textAnchor="end" fontSize="8" fill={c} opacity={blink && drop > 0.5 ? 0.6 : 1}>{Math.round(p * (1 + d)).toLocaleString()}</text><text x="190" y={28 + i * 15} textAnchor="end" fontSize="7.4" fill={c}>{d < 0 ? '▼' : '▲'} {(Math.abs(d) * 100).toFixed(1)}%</text></g>
        })}
      </g>
      <WallClock x={246} y={30} r={10} />
      <g transform="translate(230 52)"><rect width="74" height="22" rx="2" fill="#2E4A7A" stroke={INK} strokeWidth="1.2" /><text x="37" y="15" textAnchor="middle" fontSize="8" fill="#fff">데굴증권</text></g>
      <rect y={GROUND - 30} width={W} height="30" fill="#D8D2C6" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#B9B4AA" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
      <Plant x={300} y={GROUND} s={0.85} />
    </g>
  )
}

/** 카드 하늘 (찬스·방해 카드를 받는 곳): 게임판처럼 칸이 이어진 길 위 · 반짝이는 하늘(dark = 방해 카드면 보랏빛 밤) */
export function CardSky({ dark = false }: { dark?: boolean }) {
  return (
    <g>
      <defs><linearGradient id={`cs-${dark ? 'd' : 'l'}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dark ? '#2A1E4A' : '#9AD4F2'} /><stop offset="1" stopColor={dark ? '#6A4A8A' : '#FFF3D6'} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#cs-${dark ? 'd' : 'l'})`} />
      {Array.from({ length: 18 }, (_, i) => <path key={i} transform={`translate(${(i * 61) % W} ${8 + (i * 23) % 80}) scale(${0.5 + (i % 3) * 0.3})`} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill={dark ? '#C9A8FF' : '#FFFFFF'} opacity="0.85" />)}
      {!dark && <path d="M40 40 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H40Z M230 30 q4 -6 10 -3 q4 -5 10 0 q6 0 4 4 H230Z" fill="#fff" />}
      {/* 멀리 언덕 + 보드게임 칸 길 */}
      <path d="M-10 120 Q80 96 160 112 Q240 96 330 118 V140 H-10Z" fill={dark ? '#4A3A6A' : '#A9D98F'} />
      <rect y="126" width={W} height={H - 126} fill={dark ? '#3A2E5A' : '#9CC98A'} />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={i * 38 - 6} y={GROUND - 6} width="34" height="14" rx="3" fill={dark ? ['#6A4A8A', '#8A5AAA', '#5A3A7A'][i % 3] : ['#F2C230', '#7FCB8A', '#5E8FC9', '#F2708A'][i % 4]} stroke={INK} strokeWidth="1.4" /><path d={`M${i * 38 - 2} ${GROUND - 3} h26`} stroke="#fff" strokeWidth="1" opacity="0.5" /></g>)}
      <rect y={GROUND + 8} width={W} height={H - GROUND - 8} fill={dark ? '#2A1E44' : '#8CC377'} />
    </g>
  )
}

/** 카드 (손에 들거나 떨어지는 것): 찬스 = 금빛 테두리 + 별, 방해 = 보랏빛 + 뿔 난 얼굴. 원점 = 카드 가운데 */
export function GameCard({ name, bad = false, flip = 0 }: { name: string; bad?: boolean; flip?: number }) {
  const sx = Math.cos(flip * Math.PI)
  const face = sx > 0
  return (
    <g transform={`scale(${Math.max(0.08, Math.abs(sx))} 1)`} strokeLinejoin="round">
      <rect x="-14" y="-20" width="28" height="40" rx="3" fill={bad ? '#5A3A7A' : '#FFF6DC'} stroke={INK} strokeWidth="1.6" />
      <rect x="-11.5" y="-17.5" width="23" height="35" rx="2" fill="none" stroke={bad ? '#C9A8FF' : '#E0B040'} strokeWidth="1.2" />
      {face ? <g>
        {bad ? <g><circle cy="-4" r="7" fill="#8A5AAA" stroke={INK} strokeWidth="0.8" /><path d="M-6 -9 L-8 -15 L-3 -10 M6 -9 L8 -15 L3 -10" fill="#E0533F" stroke={INK} strokeWidth="0.6" /><path d="M-3 -5 l2 1 M3 -5 l-2 1 M-3 -1 q3 2 6 0" stroke="#fff" strokeWidth="0.9" fill="none" /></g>
          : <path d="M0 -12 L2.6 -5 L10 -5 L4 -0.6 L6.4 7 L0 2.4 L-6.4 7 L-4 -0.6 L-10 -5 L-2.6 -5Z" fill="#F2C230" stroke={INK} strokeWidth="0.8" />}
        <text y="15" textAnchor="middle" fontSize={name.length > 4 ? 4.4 : 5.4} fill={bad ? '#FFFFFF' : INK}>{name}</text>
      </g> : <g><path d="M-8 -12 L8 12 M8 -12 L-8 12" stroke={bad ? '#C9A8FF' : '#E0B040'} strokeWidth="1" /><text y="3" textAnchor="middle" fontSize="7" fill={bad ? '#C9A8FF' : '#E0B040'}>{bad ? '방해' : '찬스'}</text></g>}
    </g>
  )
}

/** 가정법원 상담실: 창(블라인드) · '가정법원' 명패 · 서류 선반 · 화분 · 벽시계. 탁자는 장면에서 */
export function CourtOffice({ sign = '가정법원 상담실' }: { sign?: string }) {
  return (
    <g>
      <rect width={W} height={H} fill="#E4E2DA" />
      <rect width={W} height="8" fill="#F2F0EA" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <Window x={20} y={24} w={80} h={58} id="ct-win" view="city" curtain={null} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M20 ${28 + i * 6} H100`} stroke="#D6D2C8" strokeWidth="2.2" opacity="0.8" />)}
      <g transform="translate(128 20)"><rect width="78" height="18" rx="2" fill="#5A3A22" stroke={INK} strokeWidth="1.4" /><text x="39" y="12.6" textAnchor="middle" fontSize="8" fill="#F2C230">{sign}</text></g>
      <g transform="translate(222 22)"><rect width="76" height="74" fill="#B07A44" stroke={INK} strokeWidth="1.6" />{[0, 1, 2].map((r) => <g key={r}><rect x="3" y={3 + r * 24} width="70" height="20" fill="#8A5A34" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={6 + i * 8} y={6 + r * 24} width="6" height="17" fill={['#FFFDF5', '#E8E2D6', '#DDEFF8'][(i + r) % 3]} stroke={INK} strokeWidth="0.4" />)}</g>)}</g>
      <WallClock x={170} y={56} r={9} />
      <Plant x={300} y={GROUND} s={0.8} />
      <rect y={GROUND - 32} width={W} height="32" fill="#D2CEC4" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#9AA0AA" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 공원 트랙 (붉은 우레탄 트랙 + 흰 선 · 잔디 · 철봉 · 나무 · 운동 기구) */
export function SportsTrack({ cam = 0 }: { cam?: number }) {
  const o = -(cam % 320)
  return (
    <g>
      <defs><linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DCF5" /><stop offset="1" stopColor="#F0FAF0" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#st-sky)" />
      <path d="M50 22 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H50Z" fill="#fff" />
      {[0, 320].map((dx) => <g key={dx} transform={`translate(${o + dx} 0)`}>
        <Tree x={40} y={118} s={0.9} />
        <Tree x={250} y={118} s={0.8} c="#6FAF5E" />
        {/* 철봉 · 윗몸 일으키기 의자 */}
        <g transform="translate(150 118)"><path d="M-18 0 V-34 M18 0 V-34 M-18 -32 H18" stroke="#5E6A7A" strokeWidth="3" /><path d="M-18 0 V-34 M18 0 V-34" stroke={INK} strokeWidth="0.8" /></g>
        <g transform="translate(200 118)"><path d="M-16 0 L-12 -10 H14 L16 0" stroke="#5E6A7A" strokeWidth="2.4" fill="none" /><rect x="-14" y="-14" width="28" height="5" rx="2" fill="#2E8A5A" stroke={INK} strokeWidth="1" /></g>
        <Bush x={100} y={118} s={0.7} />
      </g>)}
      <rect y="118" width={W} height="14" fill="#9CC98A" />
      <path d={`M0 118 H${W}`} stroke={INK} strokeWidth="1.4" />
      <rect y="132" width={W} height={H - 132} fill="#D97A5A" />
      {[140, 152, 166].map((ly) => <path key={ly} d={`M0 ${ly} H${W}`} stroke="#FFFFFF" strokeWidth="1.3" opacity="0.85" />)}
      {Array.from({ length: 8 }, (_, i) => <Grass key={i} x={((i * 47 + o) % 340 + 340) % 340 - 10} y={131} />)}
      <path d={`M0 132 H${W}`} stroke={INK} strokeWidth="1.6" />
    </g>
  )
}

/** 버스 정류장 (낮): 지붕 있는 정류장(노선도·광고판·의자) · 뒤 가게 · 가로수 · 보도블록 */
export function BusStop() {
  return (
    <g>
      <defs><linearGradient id="bt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DCF5" /><stop offset="1" stopColor="#EEF8FB" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#bt-sky)" />
      {/* 뒤 가게 줄 */}
      {[[0, '#F2C88A', '빵집'], [90, '#BFE4F7', '약국'], [190, '#F7D3E2', '꽃집']].map(([sx, c, n], i) => <g key={i} transform={`translate(${sx} 40)`}><rect width="88" height={GROUND - 48} fill="#F4EEE2" stroke={INK} strokeWidth="1.4" /><rect x="4" y="4" width="80" height="14" rx="2" fill={c as string} stroke={INK} strokeWidth="1" /><text x="44" y="14.6" textAnchor="middle" fontSize="8" fill={INK}>{n}</text><path d="M4 22 L84 22 L80 30 H8Z" fill={c as string} stroke={INK} strokeWidth="1" />{[0, 1].map((k) => <rect key={k} x={10 + k * 38} y="36" width="30" height="34" fill="#DDEFF8" stroke={INK} strokeWidth="1" />)}</g>)}
      <Tree x={286} y={GROUND - 8} s={0.75} />
      {/* 정류장 지붕 · 기둥 · 노선도 · 광고판 · 의자 */}
      <g transform={`translate(120 ${GROUND - 8})`}>
        <path d="M-50 -86 H54 L50 -80 H-46Z" fill="#5E8FC9" stroke={INK} strokeWidth="1.6" />
        <path d="M-44 -80 V0 M48 -80 V0" stroke="#5A6A7A" strokeWidth="3" />
        <rect x="-38" y="-74" width="34" height="44" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><text x="-21" y="-66" textAnchor="middle" fontSize="5" fill={INK}>노선도</text>{[0, 1, 2].map((k) => <path key={k} d={`M-34 ${-58 + k * 9} h26`} stroke={['#2E6FD8', '#2E8A5A', '#E0533F'][k]} strokeWidth="2" />)}
        <rect x="6" y="-74" width="36" height="44" rx="2" fill="#F7D3E2" stroke={INK} strokeWidth="1.2" /><circle cx="24" cy="-56" r="8" fill="#F2C230" /><text x="24" y="-36" textAnchor="middle" fontSize="5" fill={INK}>여름 세일</text>
        <rect x="-30" y="-24" width="60" height="5" rx="2" fill="#B9C3CF" stroke={INK} strokeWidth="1" /><path d="M-24 -19 V0 M24 -19 V0" stroke="#5A6A7A" strokeWidth="1.6" />
      </g>
      <rect y={GROUND - 8} width={W} height={H - GROUND + 8} fill="#D8CFC0" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 24} ${GROUND - 8} L${i * 24 - 6} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 8} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 옷 가게: 옷걸이 줄(옷)·마네킹·전신 거울(장면에서)·조명·'NEW' 간판 */
export function ClothesShop({ children }: { children?: ReactNode }) {
  const cs = ['#E0533F', '#5E8FC9', '#F2C230', '#7FCB8A', '#C77FD0', '#F2708A', '#2E4A7A', '#FFFFFF']
  return (
    <g>
      <rect width={W} height={H} fill="#F6EEE6" />
      <rect width={W} height="8" fill="#FFFFFF" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {[70, 230].map((lx) => <g key={lx}><path d={`M${lx} 8 V18`} stroke={INK} strokeWidth="1" /><path d={`M${lx - 8} 24 Q${lx} 16 ${lx + 8} 24Z`} fill="#2A2A2A" /><circle cx={lx} cy="25" r="2" fill="#FFF3A6" /></g>)}
      <g transform="translate(116 14)"><rect width="88" height="18" rx="9" fill="#2A2A2A" stroke={INK} strokeWidth="1.2" /><text x="44" y="12.6" textAnchor="middle" fontSize="8.4" fill="#fff">데굴 옷가게 · NEW</text></g>
      {/* 옷걸이 줄 두 개 */}
      {[[14, 0], [226, 4]].map(([rx, k], j) => <g key={j} transform={`translate(${rx} 40)`}><path d="M0 0 H82" stroke="#5A5A64" strokeWidth="2.4" /><path d="M2 0 V80 M80 0 V80" stroke="#5A5A64" strokeWidth="2" />{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${8 + i * 13} 0)`}><path d="M0 0 V4 M-6 8 L0 4 L6 8" stroke={INK} strokeWidth="0.9" fill="none" /><path d="M-6 8 H6 L7 34 H-7Z" fill={cs[(i + k) % 8]} stroke={INK} strokeWidth="0.9" /></g>)}</g>)}
      {/* 마네킹 */}
      <g transform={`translate(150 ${GROUND})`}><path d="M-8 0 H8 M0 0 V-40" stroke="#5A5A64" strokeWidth="2" /><path d="M-12 -40 Q-12 -70 0 -72 Q12 -70 12 -40Z" fill="#F7D3E2" stroke={INK} strokeWidth="1.2" /><circle cy="-78" r="6" fill="#F4EEE2" stroke={INK} strokeWidth="1.2" /></g>
      {children}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#D9C8B4" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} L${i * 32 - 10} ${H}`} stroke="rgba(42,33,24,0.1)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 전신 거울 (서 있는 것): (x, y) = 바닥 가운데. 안에 비친 모습은 장면에서 children으로 */
export function FullMirror({ x, y, children, crack = 0 }: { x: number; y: number; children?: ReactNode; crack?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-18 0 L-14 -8 M18 0 L14 -8" stroke="#8A5A34" strokeWidth="2.4" />
      <rect x="-20" y="-112" width="40" height="106" rx="18" fill="#C9A24A" stroke={INK} strokeWidth="1.8" />
      <rect x="-16" y="-108" width="32" height="98" rx="15" fill="#DDEFF8" />
      <clipPath id={`fm-${x}`}><rect x="-16" y="-108" width="32" height="98" rx="15" /></clipPath>
      <g clipPath={`url(#fm-${x})`}>{children}<path d="M-12 -96 L-4 -104 L-12 -84Z" fill="#fff" opacity="0.5" /></g>
      {crack > 0 && <g stroke={INK} strokeWidth="1" fill="none" opacity={crack}><path d="M0 -60 L-10 -80 M0 -60 L8 -86 M0 -60 L12 -48 M0 -60 L-12 -44 M0 -60 L2 -30" /><circle cx="0" cy="-60" r="3" /></g>}
    </g>
  )
}

/** 침실 (밤): 더블 침대는 장면에서 · 창(달 또는 고양이 그림자) · 협탁 스탠드 · 액자 · 벽 거울 */
export function Bedroom({ night = 1, children }: { night?: number; children?: ReactNode }) {
  return (
    <g>
      <rect width={W} height={H} fill="#E2DCEC" />
      <rect width={W} height="8" fill="#EEEAF4" /><path d={`M0 8 H${W}`} stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      <WallArt x={30} y={28} w={44} h={32} kind="mountain" frame="#8A6A4A" id="bd-a1" />
      {children}
      <rect y={GROUND - 30} width={W} height="26" fill="#D2CCE0" />
      <rect y={GROUND - 4} width={W} height={H - GROUND + 4} fill="#B89A7A" />
      <path d={`M0 ${GROUND - 4} H${W}`} stroke={INK} strokeWidth="1.8" />
      <rect width={W} height={H} fill="#1E1E3A" opacity={0.4 * night} />
    </g>
  )
}
