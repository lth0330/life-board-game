// TV 속보 현장(B안, 12-12)에서 같이 쓰는 사람·배경 조각. 현장마다 장소는 따로 그림
import type { ReactNode } from 'react'
import { GROUND, H, W, headH, type Cast } from './Stage'
import { aimArm, mouthAt } from './poses'
import type { SidePose } from '../art/SideCharacter'
import { Phone } from './Props2'
import { INK } from './kit'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { TvNews } from '../engine/types'

export const F = 4.6 // 현장 길이(초)
export const RED = '#E04848', BLUE = '#3B7BE0'
export type FieldFn = (u: number, n: TvNews) => ReactNode

const O = DEFAULT_OUTFIT
// 연구원·의사 (흰 가운)
export const LAB_F: Cast = { outfit: { ...O, gender: 'f', hair: 'bun', hairColor: '#2A1E17', top: 'shirt', topColor: '#CFE7F5', outer: 'gown', outerColor: '#FFFFFF', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 36 }
export const LAB_M: Cast = { outfit: { ...O, hair: 'short', hairColor: '#3A2A1A', top: 'tie', topColor: '#F4EBD6', outer: 'gown', outerColor: '#FFFFFF', bottomColor: '#5A5A6A', shoes: 'loafers', shoesColor: '#2A2118' }, age: 44 }
export const LAB_OLD: Cast = { outfit: { ...O, hair: 'short', hairColor: '#C9C4BC', top: 'tie', topColor: '#FFFFFF', outer: 'gown', outerColor: '#FFFFFF', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 62 }
// 방진복·수술복 (가운 + 마스크)
export const CLEAN: Cast = { outfit: { ...O, hair: 'short', hairColor: '#2A1E17', hat: 'beanie', hatColor: '#BFD4F0', top: 'shirt', topColor: '#DCE8F8', outer: 'gown', outerColor: '#DCE8F8', bottom: 'pants', bottomColor: '#DCE8F8', shoes: 'boots', shoesColor: '#BFD4F0', acc: 'mask', accColor: '#FFFFFF' }, age: 30 }
export const SCRUB: Cast = { outfit: { ...O, gender: 'f', hair: 'bun', hairColor: '#2A1E17', hat: 'beanie', hatColor: '#5FA88A', top: 'shirt', topColor: '#7FC4A4', outer: 'none', bottom: 'pants', bottomColor: '#7FC4A4', shoes: 'sneakers', shoesColor: '#FFFFFF', acc: 'mask', accColor: '#E8F4EE' }, age: 33 }
// 공장·항구 일꾼 (노란 모자·작업 조끼)
export const WORKER: Cast = { outfit: { ...O, hair: 'short', hairColor: '#2A1E17', hat: 'cap', hatColor: '#F2C230', top: 'shirt', topColor: '#5E8FC9', outer: 'vest', outerColor: '#F08A2A', bottom: 'pants', bottomColor: '#3A4A6A', shoes: 'boots', shoesColor: '#5A3A21' }, age: 38 }
export const WORKER2: Cast = { outfit: { ...O, gender: 'f', hair: 'pony', hairColor: '#3A2A1A', hat: 'cap', hatColor: '#F2C230', top: 'shirt', topColor: '#7A8AA0', outer: 'vest', outerColor: '#F08A2A', bottom: 'pants', bottomColor: '#3A4A6A', shoes: 'boots', shoesColor: '#5A3A21' }, age: 29 }
export const HAZMAT: Cast = { outfit: { ...O, hair: 'short', hairColor: '#2A1E17', hat: 'bucket', hatColor: '#F2D23A', top: 'shirt', topColor: '#F2D23A', outer: 'raincoat', outerColor: '#F2D23A', bottom: 'pants', bottomColor: '#E8C22A', shoes: 'boots', shoesColor: '#3A3A3A', acc: 'mask', accColor: '#FFFFFF' }, age: 35 }
// 회사원·임원·직원
export const SUIT: Cast = { outfit: { ...O, hair: 'short', hairColor: '#2A1E17', top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#2E3A5C', bottomColor: '#2E3A5C', shoes: 'loafers', shoesColor: '#2A2118' }, age: 46 }
export const SUIT_F: Cast = { outfit: { ...O, gender: 'f', hair: 'bob', hairColor: '#2A1E17', top: 'shirt', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#6A4A7A', bottom: 'skirt', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 39 }
export const BOSS: Cast = { outfit: { ...O, hair: 'short', hairColor: '#8A8580', top: 'tie', topColor: '#FFFFFF', outer: 'jacket', outerColor: '#3A3A44', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 57 }
export const CLERK: Cast = { outfit: { ...O, gender: 'f', hair: 'pony', hairColor: '#3A2A1A', top: 'shirt', topColor: '#FFFFFF', outer: 'vest', outerColor: '#2E8A5A', bottom: 'pants', bottomColor: '#2A2A3A', shoes: 'sneakers', shoesColor: '#FFFFFF' }, age: 27 }
export const DEV: Cast = { outfit: { ...O, hair: 'curly', hairColor: '#2A1E17', top: 'hoodie', topColor: '#5A6A8A', bottom: 'jeans', bottomColor: '#2E4A7A', acc: 'glasses' }, age: 31 }
// 기자 (카메라는 따로 그림)
export const PRESS: Cast[] = [
  { outfit: { ...O, hair: 'short', hairColor: '#2A1E17', hat: 'cap', hatColor: '#3A3A44', top: 'tee', topColor: '#5A5A6A', outer: 'vest', outerColor: '#6A7A5A', bottom: 'jeans', bottomColor: '#2E3A5C' }, age: 35 },
  { outfit: { ...O, gender: 'f', hair: 'long', hairColor: '#3A2A1A', top: 'shirt', topColor: '#FFFFFF', outer: 'coat', outerColor: '#C9A27A', bottom: 'pants', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 30 },
  { outfit: { ...O, hair: 'twoblock', hairColor: '#2A1E17', top: 'shirt', topColor: '#CFE7F5', outer: 'jacket', outerColor: '#5A5A6A', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 41 },
]
// 팬 (젊은 사람들)
export const FANS: Cast[] = [
  { outfit: { ...O, gender: 'f', hair: 'twin', hairColor: '#3A2A1A', top: 'hoodie', topColor: '#F7A3C0', bottom: 'skirt', bottomColor: '#3A3A44' }, age: 19 },
  { outfit: { ...O, hair: 'twoblock', hairColor: '#2A1E17', top: 'tee', topColor: '#FFFFFF', bottom: 'jeans', bottomColor: '#2E4A7A', acc: 'headphones', accColor: '#3A3A44' }, age: 21 },
  { outfit: { ...O, gender: 'f', hair: 'long', hairColor: '#5A3A22', top: 'stripe', topColor: '#9A7FD0', bottom: 'jeans', bottomColor: '#3E5F9A' }, age: 23 },
  { outfit: { ...O, gender: 'f', hair: 'bob', hairColor: '#2A1E17', top: 'tee', topColor: '#7FCB8A', bottom: 'shorts', bottomColor: '#3A3A44', hat: 'cap', hatColor: '#F2708A' }, age: 20 },
]

/** 하늘 (위에서 아래로 두 색) + 구름 */
export function Sky({ id, top, bottom, clouds = [] }: { id: string; top: string; bottom: string; clouds?: [number, number, number][] }) {
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {clouds.map(([x, y, s], i) => <Cloud key={i} x={x} y={y} s={s} />)}
    </g>
  )
}
export function Cloud({ x, y, s = 1, c = '#FFFFFF' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-22 6 Q-26 -2 -16 -4 Q-14 -14 -3 -11 Q4 -18 12 -10 Q22 -10 22 -1 Q28 2 23 7Z" fill={c} stroke="rgba(42,33,24,0.25)" strokeWidth="1" />
      <path d="M-18 4 Q0 8 20 4" stroke="rgba(42,33,24,0.08)" strokeWidth="3" fill="none" />
    </g>
  )
}

/** 실내 바닥: 벽과 만나는 걸레받이 + 타일 줄 */
export function Floor({ y = GROUND - 22, color = '#D9CFC0', line = 'rgba(42,33,24,0.12)', base = '#B8AC9A' }: { y?: number; color?: string; line?: string; base?: string }) {
  return (
    <g>
      <rect y={y} width={W} height={H - y} fill={color} />
      <rect y={y - 4} width={W} height="4" fill={base} />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 34 - 10} ${y} L${i * 40 - 40} ${H}`} stroke={line} strokeWidth="1" />)}
      <path d={`M0 ${y + 12} H${W} M0 ${y + 28} H${W}`} stroke={line} strokeWidth="1" />
      <path d={`M0 ${y - 4} H${W}`} stroke={INK} strokeWidth="1.4" />
    </g>
  )
}

/** 바깥 인도 (보도블록) */
export function Sidewalk({ y = GROUND, color = '#C8BFB2' }: { y?: number; color?: string }) {
  return (
    <g>
      <rect y={y} width={W} height={H - y} fill={color} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 30} ${y} L${i * 30 - 12} ${H}`} stroke="rgba(42,33,24,0.14)" strokeWidth="1" />)}
      <path d={`M0 ${y + 9} H${W}`} stroke="rgba(42,33,24,0.1)" strokeWidth="1" />
      <path d={`M0 ${y} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 창문: 창틀·가운데 살·유리 반사 (안쪽 그림은 children) */
export function Win({ x, y, w, h, glass = '#A9CBE0', frame = '#F4F0E8', children }: { x: number; y: number; w: number; h: number; glass?: string; frame?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} fill={frame} stroke={INK} strokeWidth="1.4" />
      <rect x={x} y={y} width={w} height={h} fill={glass} />
      {children}
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.55} H${x + w}`} stroke={frame} strokeWidth="2.4" />
      <path d={`M${x + 4} ${y + 10} l8 -7 M${x + 4} ${y + 17} l14 -13`} stroke="#ffffff99" strokeWidth="1.4" />
      <rect x={x - 4} y={y + h + 1} width={w + 8} height="3" fill={frame} stroke={INK} strokeWidth="1" />
    </g>
  )
}

/** 벽걸이 큰 화면 (테두리·받침). children은 (0,0)~(w,h) 안에 그림 */
export function WallScreen({ x, y, w, h, bg = '#14203A', children }: { x: number; y: number; w: number; h: number; bg?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-4" y="-4" width={w + 8} height={h + 8} rx="3" fill="#2A2E38" stroke={INK} strokeWidth="2" />
      <rect width={w} height={h} fill={bg} />
      {children}
      <circle cx={w / 2} cy={h + 2} r="1" fill="#7A8090" />
    </g>
  )
}

/** 책상 위 모니터 (바닥 가운데가 x,y). children은 화면 (0,0)~(w,h) */
export function Monitor({ x, y, w = 40, h = 26, children, bg = '#1E2A44' }: { x: number; y: number; w?: number; h?: number; children?: ReactNode; bg?: string }) {
  return (
    <g transform={`translate(${x - w / 2} ${y - h - 9})`}>
      <path d={`M${w / 2 - 3} ${h + 2} V${h + 7} M${w / 2 - 9} ${h + 9} H${w / 2 + 9}`} stroke="#3A3F4C" strokeWidth="3" strokeLinecap="round" />
      <rect x="-2.5" y="-2.5" width={w + 5} height={h + 5} rx="2" fill="#2A2E38" stroke={INK} strokeWidth="1.4" />
      <rect width={w} height={h} fill={bg} />
      {children}
    </g>
  )
}

/** 실험대·책상 (위판 + 다리 + 서랍). top = 위판 높이 */
export function Bench({ x, w, top, color = '#E8E4DC', legs = '#8A8F9A' }: { x: number; w: number; top: number; color?: string; legs?: string }) {
  return (
    <g>
      <path d={`M${x + 6} ${top + 6} V${GROUND} M${x + w - 6} ${top + 6} V${GROUND}`} stroke={legs} strokeWidth="4" />
      <rect x={x + w - 46} y={top + 6} width="38" height="26" fill="#D8D2C6" stroke={INK} strokeWidth="1.2" />
      <path d={`M${x + w - 46} ${top + 19} H${x + w - 8}`} stroke={INK} strokeWidth="1" />
      <path d={`M${x + w - 31} ${top + 12} h8 M${x + w - 31} ${top + 25} h8`} stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      <rect x={x} y={top} width={w} height="7" rx="1.5" fill={color} stroke={INK} strokeWidth="1.6" />
    </g>
  )
}

/** 종이 상자 (테이프·글자). (x, y) = 바닥 왼쪽 */
export function Crate({ x, y, w = 26, h = 20, label, color = '#C99A62', ink = '#5A3A21' }: { x: number; y: number; w?: number; h?: number; label?: string; color?: string; ink?: string }) {
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={color} stroke={INK} strokeWidth="1.2" />
      <path d={`M${x + w / 2} ${y - h} V${y - h + h * 0.35}`} stroke="#E8D2A8" strokeWidth="3" />
      <path d={`M${x} ${y - h + 3} H${x + w}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />
      {label && <text x={x + w / 2} y={y - h * 0.32} textAnchor="middle" fontSize={Math.min(7, w / label.length * 1.2)} fill={ink}>{label}</text>}
    </g>
  )
}

/** 방송 카메라 (삼각대). (x, y) = 삼각대 발 가운데, 렌즈는 dir 쪽 */
export function NewsCam({ x, y = GROUND, dir = 1, flash = false }: { x: number; y?: number; dir?: 1 | -1; flash?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <path d="M0 -34 L-10 0 M0 -34 L10 0 M0 -34 V0" stroke="#3A3F4C" strokeWidth="2" strokeLinecap="round" />
      <rect x="-12" y="-46" width="22" height="13" rx="2" fill="#2E323C" stroke={INK} strokeWidth="1.3" />
      <rect x="10" y="-44" width="8" height="9" rx="1.5" fill="#3A3F4C" stroke={INK} strokeWidth="1.1" />
      <circle cx="18" cy="-39.5" r="3.4" fill="#5A7AA8" stroke={INK} strokeWidth="1" />
      <rect x="-8" y="-51" width="10" height="5" rx="1" fill="#3A3F4C" />
      <circle cx="-8" cy="-42" r="1.4" fill={flash ? '#FF4A3A' : '#7A3030'} />
      <text x="-1" y="-36.5" fontSize="4" fill="#fff" textAnchor="middle">TV</text>
    </g>
  )
}

/** 사진 카메라 플래시 (번쩍 별) */
export function Pop({ x, y, on }: { x: number; y: number; on: boolean }) {
  if (!on) return null
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5Z" fill="#FFF6C8" stroke="#F7C531" strokeWidth="1" />
      <circle r="3" fill="#fff" />
    </g>
  )
}

/** 사진 카메라 (손에 드는 것, 렌즈가 오른쪽) */
export function Camera() {
  return (
    <g>
      <rect x="-7" y="-6" width="14" height="10" rx="2" fill="#2E323C" stroke={INK} strokeWidth="1" />
      <circle cx="3" cy="-1" r="3.4" fill="#5A7AA8" stroke={INK} strokeWidth=".9" />
      <rect x="-5" y="-9" width="5" height="3" fill="#3A3F4C" />
    </g>
  )
}

/** 마이크 (손에 드는 것, 방송사 꼬리표) */
export function HandMic({ c = '#2E6FD8' }: { c?: string }) {
  return (
    <g>
      <rect x="-1.6" y="-2" width="3.2" height="12" rx="1.4" fill="#3A3F4C" stroke={INK} strokeWidth=".8" />
      <rect x="-3.6" y="1" width="7.2" height="5" fill={c} stroke={INK} strokeWidth=".7" />
      <circle cx="0" cy="-4" r="3.6" fill="#9AA0AC" stroke={INK} strokeWidth=".9" />
    </g>
  )
}

/** 숫자가 a에서 b로 커지거나 작아짐 (k = 0~1) */
export const tween = (a: number, b: number, k: number) => Math.round(a + (b - a) * k)
export const won = (v: number) => v.toLocaleString()

/** 큰 빨간 도장 글자 (쾅 찍힘). k = 0~1 */
export function Stamp({ x, y, text, k, color = '#D2362F', rot = -12, size = 16 }: { x: number; y: number; text: string; k: number; color?: string; rot?: number; size?: number }) {
  if (k <= 0) return null
  const s = 1 + (1 - Math.min(1, k * 1.6)) * 1.2
  const w = text.length * size * 0.95 + 14
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, k * 2.4)}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.7} rx="4" fill="#ffffffcc" stroke={color} strokeWidth="2.6" />
      <text textAnchor="middle" y={size * 0.36} fontSize={size} fill={color}>{text}</text>
    </g>
  )
}

/** 폰을 가슴 앞에 들고 고개 숙여 봄 (youngScenes와 같은 방법) */
export function phoneLook(c: Cast, base: SidePose, x: number, y: number, flip = false, size = 54): SidePose {
  const hh = headH(c, size), d = flip ? -1 : 1
  const m = mouthAt(c, { ...base, head: 20 }, x, y, flip, size)
  const tgt: [number, number] = [m[0] + d * hh * 0.1, m[1] + hh * 0.26]
  return aimArm(c, aimArm(c, { ...base, head: 20 }, x, y, flip, tgt, false, size), x, y, flip, [tgt[0] - d * 2, tgt[1] + 2], true, size)
}
export const PHONE = <g transform="translate(0 4) rotate(-8)"><Phone /></g>
/** 서 있는 사람 머리 꼭대기 y */
export const topOf = (c: Cast, y = GROUND, size = 54) => y - headH(c, size)
