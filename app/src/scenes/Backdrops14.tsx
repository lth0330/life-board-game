// 10차 (11-30~12-01) 새 배경·소품: 보드게임 세상(찬스·방해 카드), 생각 구름
import type { ReactNode } from 'react'
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Tree } from './Nature'

/** 보드게임 세상: 멀리 언덕 · 큰 주사위 · 말(폰) · 깃발 성 · 칸 길(칸마다 그림). dark = 방해 카드(보랏빛 밤). glow = 카드 칸이 빛나는 정도 */
export function BoardWorld({ dark = false, glow = 0, tile = 4 }: { dark?: boolean; glow?: number; tile?: number }) {
  const d = dark
  const sky0 = d ? '#2A1E4A' : '#9AD4F2', sky1 = d ? '#6A4A8A' : '#FFF3D6'
  const hill = d ? '#4A3A6A' : '#A9D98F', hill2 = d ? '#3E3060' : '#8CC377'
  const tileC = d ? ['#6A4A8A', '#8A5AAA', '#5A3A7A', '#7A5A9A'] : ['#F2C230', '#7FCB8A', '#5E8FC9', '#F2708A']
  const icons = ['coin', 'heart', 'star', 'book', 'card', 'house', 'coin', 'star', 'book']
  return (
    <g>
      <defs><linearGradient id={`bw-${d ? 'd' : 'l'}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky0} /><stop offset="1" stopColor={sky1} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#bw-${d ? 'd' : 'l'})`} />
      {d ? <g><circle cx="270" cy="30" r="12" fill="#FFF3A6" /><circle cx="264" cy="26" r="11" fill="#3A2A5A" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 67) % W} cy={6 + (i * 29) % 70} r={0.8 + (i % 3) * 0.4} fill="#E8D8FF" />)}</g>
        : <g><circle cx="276" cy="28" r="12" fill="#FFE27A" stroke="#F2C230" strokeWidth="2" /><path d="M30 34 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H30Z M150 20 q4 -6 10 -3 q4 -5 10 0 q6 0 4 4 H150Z" fill="#fff" /></g>}
      {/* 먼 언덕 + 깃발 성 (골인) */}
      <path d="M-10 112 Q60 84 130 104 Q200 80 330 106 V140 H-10Z" fill={hill} />
      <g transform="translate(212 92)">
        <rect x="-16" y="-24" width="32" height="24" fill={d ? '#7A6A9A' : '#F6EEDC'} stroke={INK} strokeWidth="1.2" />
        {[-16, 8].map((tx) => <g key={tx}><rect x={tx} y="-34" width="8" height="10" fill={d ? '#7A6A9A' : '#F6EEDC'} stroke={INK} strokeWidth="1" /><path d={`M${tx} -34 L${tx + 4} -40 L${tx + 8} -34Z`} fill={d ? '#5A3A7A' : '#E0533F'} stroke={INK} strokeWidth="0.8" /></g>)}
        <rect x="-4" y="-12" width="8" height="12" rx="4" fill={d ? '#3A2A5A' : '#8A5A34'} stroke={INK} strokeWidth="0.8" />
        <path d="M0 -24 V-44 L10 -40 L0 -36" stroke={INK} strokeWidth="0.8" fill={d ? '#C9A8FF' : '#F2C230'} />
        <text y="6" textAnchor="middle" fontSize="5" fill={d ? '#E8D8FF' : INK}>GOAL</text>
      </g>
      {/* 큰 주사위 (언덕 위, 기울어짐) */}
      <g transform="translate(72 96) rotate(-12)">
        <path d="M-14 -14 L0 -22 L14 -14 L0 -6Z" fill={d ? '#B8A8D8' : '#FFFFFF'} stroke={INK} strokeWidth="1.4" />
        <path d="M-14 -14 L0 -6 V12 L-14 4Z" fill={d ? '#9A8AC0' : '#E8E2D6'} stroke={INK} strokeWidth="1.4" />
        <path d="M14 -14 L0 -6 V12 L14 4Z" fill={d ? '#8A7AB0' : '#D6CFC2'} stroke={INK} strokeWidth="1.4" />
        <circle cx="0" cy="-14" r="2.2" fill="#E0533F" />
        {[[-10, -6], [-4, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill={INK} />)}
        {[[4, -6], [10, -3], [4, 4], [10, 7]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill={INK} />)}
      </g>
      {/* 큰 말 (폰) 둘 */}
      {[[118, 110, '#5E8FC9'], [292, 112, '#F2708A']].map(([px, py, c], i) => <g key={i} transform={`translate(${px} ${py}) scale(${i ? 0.8 : 1})`}><ellipse cx="0" cy="0" rx="10" ry="3" fill={d ? '#5A4A7A' : c as string} stroke={INK} strokeWidth="1.2" /><path d="M-8 0 Q-3 -12 -4 -20 H4 Q3 -12 8 0Z" fill={d ? '#6A5A8A' : c as string} stroke={INK} strokeWidth="1.2" /><circle cy="-24" r="6" fill={d ? '#6A5A8A' : c as string} stroke={INK} strokeWidth="1.2" /><circle cx="-2" cy="-26" r="1.8" fill="#fff" opacity="0.6" /></g>)}
      <Tree x={20} y={122} s={0.55} c={d ? '#4A6A5A' : '#6FAF5E'} />
      <Tree x={170} y={118} s={0.42} c={d ? '#4A6A5A' : '#7FBF6A'} />
      <rect y="124" width={W} height={H - 124} fill={hill2} />
      {/* 칸 길: 칸마다 작은 그림, 카드 칸은 '?' (빛남) */}
      {Array.from({ length: 9 }, (_, i) => {
        const x = i * 38 - 6, card = i === tile
        return (
          <g key={i}>
            {card && glow > 0.01 && <ellipse cx={x + 17} cy={GROUND + 1} rx={24 + glow * 6} ry={8 + glow * 3} fill={d ? '#C9A8FF' : '#FFE27A'} opacity={0.35 * glow} />}
            <rect x={x} y={GROUND - 6} width="34" height="14" rx="3" fill={card ? (d ? '#2A1E44' : '#FFF6DC') : tileC[i % 4]} stroke={card && glow > 0.3 ? (d ? '#C9A8FF' : '#F2C230') : INK} strokeWidth={card ? 1.8 : 1.4} />
            <path d={`M${x + 4} ${GROUND - 3} h26`} stroke="#fff" strokeWidth="1" opacity="0.5" />
            <g transform={`translate(${x + 17} ${GROUND + 1})`}><TileIcon kind={card ? 'card' : icons[i]} dark={d} /></g>
          </g>
        )
      })}
      <rect y={GROUND + 8} width={W} height={H - GROUND - 8} fill={d ? '#2A1E44' : '#7FB86A'} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 28 + 6} ${GROUND + 14} l2 -4 l2 4`} stroke={d ? '#4A3A6A' : '#5E9E4E'} strokeWidth="1" fill="none" />)}
    </g>
  )
}

function TileIcon({ kind, dark }: { kind: string; dark: boolean }) {
  const c = dark ? '#E8D8FF' : INK
  switch (kind) {
    case 'coin': return <g><circle r="3.4" fill="#F2C230" stroke={INK} strokeWidth="0.7" /><text y="1.6" textAnchor="middle" fontSize="4" fill={INK}>₩</text></g>
    case 'heart': return <path d="M0 3 L-3.4 -0.4 Q-4.4 -3.4 -1.6 -3.4 Q0 -3.4 0 -1.6 Q0 -3.4 1.6 -3.4 Q4.4 -3.4 3.4 -0.4Z" fill="#F2708A" stroke={INK} strokeWidth="0.6" />
    case 'star': return <path d="M0 -3.6 L1 -1 L3.6 -1 L1.6 0.6 L2.3 3.2 L0 1.7 L-2.3 3.2 L-1.6 0.6 L-3.6 -1 L-1 -1Z" fill="#FFE27A" stroke={INK} strokeWidth="0.6" />
    case 'book': return <g><rect x="-3.6" y="-3" width="7.2" height="6" rx="0.8" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><path d="M0 -3 V3" stroke={INK} strokeWidth="0.6" /></g>
    case 'house': return <path d="M-3.4 3 V-0.6 L0 -3.6 L3.4 -0.6 V3Z" fill="#F6EEDC" stroke={INK} strokeWidth="0.6" />
    default: return <text y="2.8" textAnchor="middle" fontSize="8" fill={dark ? '#C9A8FF' : '#E0A020'} stroke={c} strokeWidth="0.3">?</text>
  }
}

/** 생각 구름 (원점 = 구름 가운데). 꼬리 방울은 (tx, ty) 방향(아래 왼쪽 기본). children = 구름 안 그림 (약 ±34 × ±16) */
export function ThinkCloud({ k, children, tail = 'left', dark = false }: { k: number; children?: ReactNode; tail?: 'left' | 'right'; dark?: boolean }) {
  if (k <= 0.01) return null
  const f = dark ? '#F4EEFF' : '#FFFFFF'
  const tx = tail === 'left' ? -1 : 1
  return (
    <g transform={`scale(${k})`}>
      {[[-30, 0, 16], [-12, -10, 18], [10, -10, 18], [28, 0, 16], [10, 10, 17], [-12, 10, 17]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={f} stroke={INK} strokeWidth="1.4" />)}
      <rect x="-38" y="-14" width="76" height="28" fill={f} />
      <circle cx={34 * tx} cy="32" r="4" fill={f} stroke={INK} strokeWidth="1.2" /><circle cx={42 * tx} cy="42" r="2.6" fill={f} stroke={INK} strokeWidth="1" />
      {children}
    </g>
  )
}
