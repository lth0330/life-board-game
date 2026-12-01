// 벽 장식 (11-30 사용자: 벽 그림이 늘 같고 단순함) — 장면마다 다른 그림을 골라 걺. 액자는 나무 테두리(빛·그늘) + 매트 + 유리 반사 + 거는 끈
import type { ReactNode } from 'react'
import { INK } from './kit'

export type ArtKind = 'family' | 'mountain' | 'flowers' | 'sea' | 'cat' | 'abstract' | 'calligraphy' | 'city' | 'kids' | 'wedding' | 'orchard'

/** 그림 내용 (0,0 ~ w,h 안에) */
function Picture({ kind, w, h, id }: { kind: ArtKind; w: number; h: number; id: string }) {
  const sky = (a: string, b: string) => <><defs><linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect width={w} height={h} fill={`url(#${id}-s)`} /></>
  switch (kind) {
    case 'family': return (
      <g>
        {sky('#E8DCC8', '#CDBB9E')}
        <ellipse cx={w / 2} cy={h * 0.45} rx={w * 0.42} ry={h * 0.38} fill="#F6EEDF" opacity="0.7" />
        {/* 엄마 · 아이 · 아빠: 머리카락·옷깃까지 */}
        {[[w * 0.28, 1, '#C77FA8', '#5A3A21', 'long'], [w * 0.5, 0.72, '#F2C230', '#2A1E17', 'short'], [w * 0.72, 1.05, '#2E4A7A', '#2A1E17', 'short']].map(([x, k, c, hc, hs], i) => {
          const s = (k as number) * Math.min(1, h / 32), cx = x as number // 7차: 작은 액자에서 머리가 잘리지 않게 그림 높이에 맞춤
          return <g key={i} transform={`translate(${cx} ${h})`}>
            <path d={`M${-8 * s} 0 Q${-8 * s} ${-14 * s} 0 ${-15 * s} Q${8 * s} ${-14 * s} ${8 * s} 0Z`} fill={c as string} stroke={INK} strokeWidth="0.6" />
            <path d={`M${-2 * s} ${-15 * s} L0 ${-11 * s} L${2 * s} ${-15 * s}`} fill="#fff" />
            <circle cy={-20 * s} r={5 * s} fill="#F4D9A8" stroke={INK} strokeWidth="0.6" />
            <path d={hs === 'long' ? `M${-5.4 * s} ${-19 * s} Q${-6 * s} ${-27 * s} 0 ${-26 * s} Q${6 * s} ${-27 * s} ${5.4 * s} ${-19 * s} L${6 * s} ${-12 * s} L${4 * s} ${-18 * s} Q0 ${-23 * s} ${-4 * s} ${-18 * s} L${-6 * s} ${-12 * s}Z` : `M${-5.2 * s} ${-20 * s} Q${-5 * s} ${-27 * s} 0 ${-26 * s} Q${5 * s} ${-27 * s} ${5.2 * s} ${-20 * s} Q0 ${-23 * s} ${-5.2 * s} ${-20 * s}Z`} fill={hc as string} />
            <path d={`M${-1.6 * s} ${-18.6 * s} q${1.6 * s} ${1.4 * s} ${3.2 * s} 0`} stroke={INK} strokeWidth="0.5" fill="none" />
          </g>
        })}
      </g>
    )
    case 'mountain': return (
      <g>
        {sky('#BFE0F2', '#FBE7C8')}
        <circle cx={w * 0.78} cy={h * 0.28} r={h * 0.12} fill="#FFD27A" />
        <path d={`M0 ${h * 0.72} L${w * 0.22} ${h * 0.32} L${w * 0.4} ${h * 0.58} L${w * 0.6} ${h * 0.22} L${w} ${h * 0.7} V${h} H0Z`} fill="#7E9BB8" />
        <path d={`M${w * 0.22} ${h * 0.32} L${w * 0.17} ${h * 0.42} L${w * 0.22} ${h * 0.4} L${w * 0.27} ${h * 0.44}Z M${w * 0.6} ${h * 0.22} L${w * 0.54} ${h * 0.34} L${w * 0.6} ${h * 0.31} L${w * 0.66} ${h * 0.35}Z`} fill="#FFFFFF" />
        <path d={`M0 ${h * 0.8} Q${w * 0.3} ${h * 0.6} ${w * 0.6} ${h * 0.78} T${w} ${h * 0.74} V${h} H0Z`} fill="#6FAF5E" />
        <rect y={h * 0.86} width={w} height={h * 0.14} fill="#8CC3E0" />
        <path d={`M${w * 0.1} ${h * 0.9} h${w * 0.2} M${w * 0.5} ${h * 0.94} h${w * 0.25}`} stroke="#fff" strokeWidth="0.6" opacity="0.7" />
        {[0.12, 0.2, 0.84].map((k, i) => <path key={i} d={`M${w * k} ${h * 0.84} l${-w * 0.04} 0 l${w * 0.04} ${-h * 0.18} l${w * 0.04} ${h * 0.18}Z`} fill="#3E7A4A" />)}
      </g>
    )
    case 'flowers': return (
      <g>
        {sky('#F6E6D2', '#E8CFAE')}
        <rect y={h * 0.82} width={w} height={h * 0.18} fill="#B07A44" />
        <path d={`M${w * 0.38} ${h * 0.82} Q${w * 0.32} ${h * 0.62} ${w * 0.42} ${h * 0.52} H${w * 0.58} Q${w * 0.68} ${h * 0.62} ${w * 0.62} ${h * 0.82}Z`} fill="#5E8FC9" stroke={INK} strokeWidth="0.6" />
        <path d={`M${w * 0.42} ${h * 0.6} h${w * 0.16}`} stroke="#fff" strokeWidth="0.7" opacity="0.6" />
        {[[0.3, 0.22, '#F2C230'], [0.5, 0.14, '#E0533F'], [0.7, 0.24, '#F2C230'], [0.4, 0.34, '#F7A3C0'], [0.62, 0.38, '#E0533F']].map(([kx, ky, c], i) => (
          <g key={i}>
            <path d={`M${w * 0.5} ${h * 0.54} Q${w * (kx as number)} ${h * 0.5} ${w * (kx as number)} ${h * (ky as number)}`} stroke="#4E8A3A" strokeWidth="0.8" fill="none" />
            {Array.from({ length: 6 }, (_, j) => <ellipse key={j} cx={w * (kx as number) + Math.cos(j) * 2.6} cy={h * (ky as number) + Math.sin(j) * 2.6} rx="1.8" ry="1.2" fill={c as string} transform={`rotate(${j * 60} ${w * (kx as number) + Math.cos(j) * 2.6} ${h * (ky as number) + Math.sin(j) * 2.6})`} />)}
            <circle cx={w * (kx as number)} cy={h * (ky as number)} r="1.4" fill="#7A4A2A" />
          </g>
        ))}
      </g>
    )
    case 'sea': return (
      <g>
        {sky('#9ED3F0', '#E4F4FB')}
        <circle cx={w * 0.25} cy={h * 0.3} r={h * 0.1} fill="#FFE27A" />
        <rect y={h * 0.55} width={w} height={h * 0.45} fill="#4A8FC9" />
        {[0.65, 0.75, 0.88].map((k, i) => <path key={i} d={`M0 ${h * k} q${w / 8} -2 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0`} stroke="#BFE4F7" strokeWidth="0.7" fill="none" />)}
        <g transform={`translate(${w * 0.62} ${h * 0.6})`}><path d="M-6 0 H6 L4 3 H-4Z" fill="#8A5A34" /><path d="M0 0 V-12 L6 -2Z" fill="#fff" stroke={INK} strokeWidth="0.4" /><path d="M-0.5 -11 L-5 -2 H-0.5Z" fill="#F7D3E2" /></g>
        <path d={`M${w * 0.7} ${h * 0.2} q2 -2 4 0 q2 -2 4 0 M${w * 0.82} ${h * 0.3} q1.5 -1.5 3 0 q1.5 -1.5 3 0`} stroke={INK} strokeWidth="0.6" fill="none" />
      </g>
    )
    case 'cat': return (
      <g>
        {sky('#F7E3A8', '#F2C88A')}
        <g transform={`translate(${w / 2} ${h})`}>
          <ellipse cy={-h * 0.18} rx={w * 0.3} ry={h * 0.22} fill="#E8A35A" stroke={INK} strokeWidth="0.6" />
          <circle cy={-h * 0.52} r={h * 0.2} fill="#E8A35A" stroke={INK} strokeWidth="0.6" />
          <path d={`M${-h * 0.18} ${-h * 0.6} L${-h * 0.14} ${-h * 0.8} L${-h * 0.04} ${-h * 0.68}Z M${h * 0.18} ${-h * 0.6} L${h * 0.14} ${-h * 0.8} L${h * 0.04} ${-h * 0.68}Z`} fill="#E8A35A" stroke={INK} strokeWidth="0.6" />
          <path d={`M${-h * 0.1} ${-h * 0.55} q${h * 0.03} -${h * 0.04} ${h * 0.06} 0 M${h * 0.04} ${-h * 0.55} q${h * 0.03} -${h * 0.04} ${h * 0.06} 0`} stroke={INK} strokeWidth="0.7" fill="none" />
          <path d={`M-1 ${-h * 0.47} h2 l-1 1.2z`} fill="#E0533F" />
          <path d={`M${-h * 0.06} ${-h * 0.62} l2 3 M0 ${-h * 0.64} v3 M${h * 0.06} ${-h * 0.62} l-2 3`} stroke="#C2793A" strokeWidth="0.7" />
        </g>
      </g>
    )
    case 'abstract': return (
      <g>
        <rect width={w} height={h} fill="#FFFBF0" />
        <circle cx={w * 0.32} cy={h * 0.4} r={h * 0.26} fill="#F2C230" />
        <rect x={w * 0.5} y={h * 0.2} width={w * 0.34} height={h * 0.5} fill="#5E8FC9" transform={`rotate(8 ${w * 0.67} ${h * 0.45})`} />
        <path d={`M${w * 0.1} ${h * 0.85} L${w * 0.45} ${h * 0.55} L${w * 0.7} ${h * 0.9}Z`} fill="#E0533F" />
        <path d={`M${w * 0.05} ${h * 0.2} Q${w * 0.5} ${h * 0.05} ${w * 0.95} ${h * 0.3}`} stroke={INK} strokeWidth="0.8" fill="none" />
      </g>
    )
    case 'calligraphy': return (
      <g>
        <rect width={w} height={h} fill="#F6EEDC" />
        <text x={w / 2} y={h * 0.62} textAnchor="middle" fontSize={Math.min(h * 0.42, w / 4.6)} fill={INK}>가화만사성</text>
        <rect x={w * 0.8} y={h * 0.72} width={w * 0.08} height={w * 0.08} fill="#E0533F" />
      </g>
    )
    case 'city': return (
      <g>
        {sky('#2E3A66', '#6A5A8A')}
        <circle cx={w * 0.8} cy={h * 0.25} r={h * 0.08} fill="#FFF3A6" />
        {[[0.02, 0.5, 0.14], [0.17, 0.35, 0.12], [0.3, 0.55, 0.16], [0.47, 0.28, 0.12], [0.6, 0.45, 0.14], [0.76, 0.38, 0.2]].map(([x, y, bw], i) => <g key={i}><rect x={w * x} y={h * y} width={w * bw} height={h} fill={['#3E4A78', '#4A5488', '#36406A'][i % 3]} />{Array.from({ length: 4 }, (_, r) => <rect key={r} x={w * x + 1.5} y={h * y + 3 + r * 4} width={w * bw - 3} height="1.4" fill="#FFE27A" opacity={(r + i) % 3 ? 0.8 : 0.3} />)}</g>)}
      </g>
    )
    case 'kids': return (
      <g>
        <rect width={w} height={h} fill="#FFFFFF" />
        <path d={`M${w * 0.2} ${h * 0.85} V${h * 0.5} L${w * 0.38} ${h * 0.32} L${w * 0.56} ${h * 0.5} V${h * 0.85}Z`} fill="none" stroke="#E0533F" strokeWidth="1.2" />
        <rect x={w * 0.33} y={h * 0.62} width={w * 0.1} height={h * 0.23} fill="none" stroke="#5E8FC9" strokeWidth="1" />
        <circle cx={w * 0.8} cy={h * 0.24} r={h * 0.12} fill="none" stroke="#F2C230" strokeWidth="1.2" />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${w * 0.8} ${h * 0.24} l${Math.cos(i) * h * 0.22} ${Math.sin(i) * h * 0.22}`} stroke="#F2C230" strokeWidth="0.8" />)}
        <path d={`M0 ${h * 0.86} Q${w / 2} ${h * 0.8} ${w} ${h * 0.86}`} stroke="#7FBF6A" strokeWidth="1.4" fill="none" />
        <circle cx={w * 0.7} cy={h * 0.7} r="2" fill="none" stroke={INK} strokeWidth="0.7" /><path d={`M${w * 0.7} ${h * 0.72} v5 m-3 -3 h6 m-3 3 l-2 3 m2 -3 l2 3`} stroke={INK} strokeWidth="0.7" />
      </g>
    )
    case 'wedding': return (
      <g>
        {sky('#F7E8EE', '#E8D2DC')}
        <g transform={`translate(${w * 0.38} ${h}) scale(${Math.min(1, h / 26)})`}><path d="M-7 0 Q-6 -12 0 -13 Q6 -12 7 0Z" fill="#2A2A3A" /><path d="M-1.4 -13 L0 -9 L1.4 -13" fill="#fff" /><circle cy="-17" r="4" fill="#F4D9A8" stroke={INK} strokeWidth="0.5" /><path d="M-4 -18 Q0 -23 4 -18 Q0 -20 -4 -18Z" fill="#2A1E17" /></g>
        <g transform={`translate(${w * 0.62} ${h}) scale(${Math.min(1, h / 26)})`}><path d="M-9 0 Q-6 -13 0 -13 Q6 -13 9 0Z" fill="#FFFFFF" stroke="#C9C2CE" strokeWidth="0.5" /><circle cy="-17" r="4" fill="#F4D9A8" stroke={INK} strokeWidth="0.5" /><path d="M-4.4 -17 Q0 -24 4.4 -17 L6 -8 Q0 -12 -6 -8Z" fill="#FFFFFF" opacity="0.8" /><circle cx="-3" cy="-6" r="2" fill="#F7A3C0" /></g>
      </g>
    )
    case 'orchard': return (
      <g>
        {sky('#CFEAF6', '#F3F8E8')}
        <path d={`M0 ${h * 0.7} Q${w / 2} ${h * 0.55} ${w} ${h * 0.68} V${h} H0Z`} fill="#A9D98F" />
        {[0.22, 0.5, 0.78].map((k, i) => <g key={i}><path d={`M${w * k} ${h * 0.78} V${h * 0.55}`} stroke="#7A5232" strokeWidth="1.4" /><circle cx={w * k} cy={h * 0.45} r={h * 0.16} fill="#6FAF5E" />{[[-3, -2], [2, 1], [-1, 3], [3, -4]].map(([dx, dy], j) => <circle key={j} cx={w * k + dx} cy={h * 0.45 + dy} r="1.3" fill="#E0533F" />)}</g>)}
      </g>
    )
  }
}

/** 액자: (x, y) = 왼쪽 위. frame = 테두리 색. 'kids'는 액자 없이 테이프로 붙임, 'calligraphy'는 족자 */
export function WallArt({ x, y, w = 36, h = 28, kind, frame = '#B07A44', id }: { x: number; y: number; w?: number; h?: number; kind: ArtKind; frame?: string; id: string }): ReactNode {
  if (kind === 'kids') return (
    <g transform={`translate(${x} ${y}) rotate(-3 ${w / 2} ${h / 2})`}>
      <rect width={w} height={h} fill="#FFFFFF" stroke="rgba(42,33,24,0.5)" strokeWidth="0.8" />
      <Picture kind="kids" w={w} h={h} id={id} />
      <rect x={w / 2 - 6} y="-3" width="12" height="5" fill="#F7EBC0" opacity="0.85" transform={`rotate(4 ${w / 2} 0)`} />
    </g>
  )
  if (kind === 'calligraphy') return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${w / 2 - 8} -6 L${w / 2} -12 L${w / 2 + 8} -6`} stroke="#8A6A4A" strokeWidth="0.9" fill="none" /><circle cx={w / 2} cy="-12" r="1.4" fill={INK} />
      <rect x="-3" y="-6" width={w + 6} height="4" rx="2" fill="#8A5A34" stroke={INK} strokeWidth="1" />
      <rect x="0" y="-2" width={w} height={h} fill="#C9A26A" stroke={INK} strokeWidth="1.2" />
      <g transform="translate(3 2)"><Picture kind="calligraphy" w={w - 6} h={h - 8} id={id} /></g>
      <rect x="-3" y={h - 2} width={w + 6} height="4" rx="2" fill="#8A5A34" stroke={INK} strokeWidth="1" />
    </g>
  )
  const m = 3.2 // 테두리 두께
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 거는 끈 · 못 */}
      <path d={`M${w * 0.2} 2 L${w / 2} ${-8} L${w * 0.8} 2`} stroke="#8A6A4A" strokeWidth="0.9" fill="none" /><circle cx={w / 2} cy="-8" r="1.5" fill={INK} />
      {/* 그림자 */}
      <rect x="1.5" y="2" width={w} height={h} rx="1.5" fill="rgba(42,33,24,0.15)" />
      {/* 나무 테두리 (위·왼쪽은 밝게, 아래·오른쪽은 어둡게) */}
      <rect width={w} height={h} rx="1.5" fill={frame} stroke={INK} strokeWidth="1.6" />
      <path d={`M1 1 H${w - 1} L${w - m} ${m} H${m} V${h - m} L1 ${h - 1}Z`} fill="#fff" opacity="0.22" />
      <path d={`M${w - 1} 1 V${h - 1} H1 L${m} ${h - m} H${w - m} V${m}Z`} fill="#000" opacity="0.16" />
      {/* 매트 + 그림 */}
      <rect x={m} y={m} width={w - m * 2} height={h - m * 2} fill="#FBF6EA" />
      <clipPath id={`${id}-c`}><rect x={m + 1.6} y={m + 1.6} width={w - m * 2 - 3.2} height={h - m * 2 - 3.2} /></clipPath>
      <g clipPath={`url(#${id}-c)`}><g transform={`translate(${m + 1.6} ${m + 1.6})`}><Picture kind={kind} w={w - m * 2 - 3.2} h={h - m * 2 - 3.2} id={id} /></g></g>
      <rect x={m + 1.6} y={m + 1.6} width={w - m * 2 - 3.2} height={h - m * 2 - 3.2} fill="none" stroke="rgba(42,33,24,0.5)" strokeWidth="0.6" />
      {/* 유리 반사 */}
      <path d={`M${m + 2} ${m + 2} L${m + 9} ${m + 2} L${m + 2} ${m + 9}Z`} fill="#fff" opacity="0.4" />
    </g>
  )
}
