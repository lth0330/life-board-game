// 장면에서 자주 쓰는 자세 모음 (각도 = 도. 팔·다리 + 는 앞으로)
import type { SidePose } from '../art/SideCharacter'
import { walkPose, runPose, canePose } from '../art/sideMotion'
import type { Cast } from './Stage'
import { aged, stoopAdd } from '../art/Character'

type L3 = [number, number, number]
export const STAND: SidePose = { lean: 0, head: 0, armN: [6, 10], armF: [-4, 10], legN: [0, 0, 0], legF: [0, 0, 0] }
export const SIT_LEGS = { legN: [88, 92, 0] as L3, legF: [84, 88, 0] as L3 }
export const SIT: SidePose = { ...SIT_LEGS, lean: 2, armN: [30, 50], armF: [24, 50] }
/** 만세 (기쁨) */
export const CHEER = (t: number): SidePose => ({ ...STAND, head: -10, armN: [160 + 8 * Math.sin(t * 9), 8], armF: [150 + 8 * Math.sin(t * 9 + 1), 8], bob: -Math.abs(Math.sin(t * 9)) * 4 })
/** 팔짱 (화남·삐짐) */
export const CROSS: SidePose = { ...STAND, head: -6, armN: [40, 115], armF: [38, 110] }
/** 머리 감싸기 (당황·큰일) */
export const HOLD_HEAD = (t: number): SidePose => ({ ...STAND, lean: 4, head: 6, armN: [150, 95 + 5 * Math.sin(t * 10)], armF: [145, 95] })
/** 고개 푹 (속상) */
export const SLUMP: SidePose = { ...STAND, lean: 10, head: 18, armN: [2, 6], armF: [-2, 6] }
/** 손뼉 */
export const CLAP = (t: number): SidePose => ({ ...STAND, armN: [55, 50 + 18 * Math.max(0, Math.sin(t * 16))], armF: [55, 40 + 18 * Math.max(0, Math.sin(t * 16))] })
/** 꾸벅 인사·사과 */
export const BOW = (k: number): SidePose => ({ ...STAND, lean: 40 * k, head: 10 * k, armN: [4, 6], armF: [-2, 6] })
/** 손을 입 가까이 (기침·하품) */
export const HAND_MOUTH: SidePose = { ...STAND, lean: 6, head: 6, armN: [62, 122], armF: [10, 20] }
/** 손으로 위 가리키기 */
export const POINT_UP: SidePose = { ...STAND, head: -18, armN: [150, 0], armF: [-4, 10] }
/** 쪼그려 앉기 */
export const SQUAT: SidePose = { lean: 24, head: 10, armN: [40, 40], armF: [30, 40], legN: [95, 140, 0], legF: [85, 135, 0] }

/** 나이에 맞는 걸음: 노인은 지팡이 걸음, 그 밖은 보통 걸음. 빠르기도 같이 (px/초, size 62 기준) */
export function gaitOf(c: Cast, speed = 1) {
  const old = (c.age ?? 30) >= 65
  return {
    pose: (t: number) => (old ? canePose(t * 0.7 * speed) : walkPose(t * 0.9 * speed)),
    v: (old ? 34 : 64) * speed,
  }
}
export const run = (t: number) => runPose(t * 1.4)
/** 의자(앉는 면 높이 seatH px)에 SIT_LEGS로 앉을 때 몸을 얼마나 올릴지 (11-30 사용자: 의자보다 낮게 앉아 보였음)
 *  SIT_LEGS(허벅지 수평·정강이 수직)면 엉덩이 밑면이 발바닥에서 그림 단위 34.4 높이 → 나이 키(scale)·아이 몸 비율(세로 줄임)·크기를 곱함 */
export function sitLift(c: Cast, seatH: number, size = 62) {
  // 11-30 8차: 유치원생은 몸을 그릴 때 다리만 줄고 앉는 내림값(bob)은 그대로라 예전 식으로는 너무 낮게 앉았음 → 그리는 방식 그대로 엉덩이 밑 위치를 계산
  const hb = bodyAt(c, SIT_LEGS, 50, 121.7, 0, 0, false, size)[1]
  return Math.max(0, seatH + hb)
}
export const RUN_V = 160

// ── 손·입 위치 (11-30 8차: 실·연필·줄넘기가 손이나 입에 정확히 닿게. sideHand는 아이 몸 비율을 무시해서 새로 계산) ──
const SH: [number, number] = [50, 79], HP: [number, number] = [50, 113]
const UP_ = 19, FO_ = 17, TH_ = 35, SN_ = 33
const reachK = (sh: number) => 1 + 0.55 * Math.min(1, Math.max(0, (sh - 60) / 100))
const rad = (d: number) => (d * Math.PI) / 180
function frame(c: Cast, pose: SidePose) {
  const P = { lean: 0, head: 0, armN: [4, 8], armF: [-4, 8], legN: [0, 0], legF: [0, 0], bob: 0, ...pose }
  const footY = (l: readonly number[]) => TH_ * Math.cos(rad(l[0])) + SN_ * Math.cos(rad((l[1] ?? 0) - l[0]))
  const bob = (P.bob ?? 0) + TH_ + SN_ - Math.max(footY(P.legN as number[]), footY(P.legF as number[]))
  const a = aged(c.outfit, c.age)
  // 61세부터 살짝 굽은 자세 (SideCharacter와 같게)
  { const st = stoopAdd(a.stoop, P.lean ?? 0); P.lean = (P.lean ?? 0) + st; P.head = (P.head ?? 0) - st * 0.5 }
  const kid = a.extra === 'baby' || a.extra === 'kinder'
  const [bx, by, hs] = a.extra === 'baby' ? [1.24, 0.5, 1.4] : kid ? [1.1, 0.66, 1.22] : [1, 1, 1]
  return { P, bob, s: a.scale, bx, by, hs, kid }
}
/** 몸 그림 좌표(100×200) → 장면 좌표 (발 가운데 x, y 기준) */
function toWorld(px: number, py: number, f: ReturnType<typeof frame>, x: number, y: number, flip: boolean, size: number): [number, number] {
  let X = 50 - 50 * f.s + f.s * px
  const Y = 200 - 200 * f.s + f.bob + f.s * py
  if (flip) X = 100 - X
  return [x + ((X - 50) * size) / 100, y + ((Y - 190) * size) / 100]
}
/** 가까운 손(near) 또는 먼 손의 장면 좌표 */
export function handAt(c: Cast, pose: SidePose, x: number, y: number, flip = false, far = false, size = 62): [number, number] {
  const f = frame(c, pose)
  const arm = (far ? f.P.armF : f.P.armN) as number[]
  const lean = f.P.lean ?? 0
  const s = rad(arm[0] - lean), e = rad(arm[0] + arm[1] - lean)
  const sx = HP[0] + Math.sin(rad(lean)) * (HP[1] - SH[1]), sy = HP[1] - Math.cos(rad(lean)) * (HP[1] - SH[1])
  const k = reachK(arm[0])
  let hx = sx + Math.sin(s) * UP_ * k + Math.sin(e) * (FO_ * k + 2), hy = sy + Math.cos(s) * UP_ * k + Math.cos(e) * (FO_ * k + 2)
  if (f.kid) { hx = 50 + (hx - 50) * f.bx; hy = 188 + (hy - 188) * f.by }
  return toWorld(hx, hy, f, x, y, flip, size)
}
/** 입 위치 (옆모습) */
export function mouthAt(c: Cast, pose: SidePose, x: number, y: number, flip = false, size = 62): [number, number] {
  const f = frame(c, pose)
  const rot = (p: [number, number], a: number, o: [number, number]): [number, number] => { const dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * Math.cos(rad(a)) - dy * Math.sin(rad(a)), o[1] + dx * Math.sin(rad(a)) + dy * Math.cos(rad(a))] }
  let p = rot([69, 58], f.P.head ?? 0, [50, 70])
  const neckY = f.kid ? 188 - 116 * f.by : 72
  if (f.kid) p = [50 + (p[0] - 50) * f.hs, neckY + (p[1] - 72) * f.hs]
  const hipY = f.kid ? 188 - (188 - HP[1]) * f.by : HP[1]
  p = rot(p, f.P.lean ?? 0, [50, hipY])
  return toWorld(p[0], p[1], f, x, y, flip, size)
}
/** 앞모습(FrontActor) 손 위치: side = 화면 왼쪽 손 'l' / 오른쪽 'r', arms = 'down' | 'out' | 'up' */
export function frontHandAt(c: Cast, x: number, y: number, side: 'l' | 'r', arms: 'down' | 'out' | 'up' = 'down', size = 60): [number, number] {
  const a = aged(c.outfit, c.age)
  const kid = a.extra === 'baby' || a.extra === 'kinder'
  const [bx, by] = a.extra === 'baby' ? [1.24, 0.5] : kid ? [1.1, 0.66] : [1, 1]
  const H = { down: [[25, 114], [75, 114]], out: [[10, 79], [90, 79]], up: [[14, 23], [86, 23]] }[arms][side === 'l' ? 0 : 1]
  let [px, py] = H
  if (kid) { px = 50 + (px - 50) * bx; py = 188 + (py - 188) * by }
  const X = 50 - 50 * a.scale + a.scale * px, Y = 200 - 200 * a.scale + a.scale * py
  return [x - size / 2 + (X * size) / 100, y - size * 1.88 + (Y * size) / 100]
}
/** 손이 target(장면 좌표)에 닿도록 팔 각도를 찾음 (거칠게 찾고 다듬기). 팔꿈치는 앞으로만 굽힘 */
const aimCache = new Map<string, SidePose>()
export function aimArm(c: Cast, pose: SidePose, x: number, y: number, flip: boolean, target: [number, number], far = false, size = 62): SidePose {
  // 같은 입력이면 매 장면마다 다시 찾지 않음 (폰에서 가볍게)
  const key = JSON.stringify([c.outfit.gender, c.outfit.wear, c.age, pose, Math.round(x * 4), Math.round(y * 4), flip, Math.round(target[0] * 4), Math.round(target[1] * 4), far, size])
  const hit = aimCache.get(key)
  if (hit) return hit
  if (aimCache.size > 4000) aimCache.clear()
  const r = aimArmRaw(c, pose, x, y, flip, target, far, size)
  aimCache.set(key, r)
  return r
}
function aimArmRaw(c: Cast, pose: SidePose, x: number, y: number, flip: boolean, target: [number, number], far: boolean, size: number): SidePose {
  const tryP = (sh: number, el: number): SidePose => (far ? { ...pose, armF: [sh, el] } : { ...pose, armN: [sh, el] })
  const cost = (sh: number, el: number) => { const [hx, hy] = handAt(c, tryP(sh, el), x, y, flip, far, size); return (hx - target[0]) ** 2 + (hy - target[1]) ** 2 + el * 0.004 }
  let bs = 0, be = 0, bd = Infinity
  for (let sh = -40; sh <= 180; sh += 10) for (let el = 0; el <= 150; el += 10) { const d = cost(sh, el); if (d < bd) { bd = d; bs = sh; be = el } }
  const s0 = bs, e0 = be
  for (let sh = s0 - 10; sh <= s0 + 10; sh += 2) for (let el = Math.max(0, e0 - 10); el <= e0 + 10; el += 2) { const d = cost(sh, el); if (d < bd) { bd = d; bs = sh; be = el } }
  return tryP(bs, be)
}
/** 아이(유치원)는 다리가 세로로 줄어 있어 다리를 앞으로 뻗고 앉으면 몸이 너무 내려감 → 그만큼 올릴 px (침대·바닥에 다리 뻗고 앉기) */
export function kidSitFix(c: Cast, pose: SidePose, size = 62) {
  const f = frame(c, pose)
  if (!f.kid) return 0
  const footY = (l: readonly number[]) => TH_ * Math.cos(rad(l[0])) + SN_ * Math.cos(rad((l[1] ?? 0) - l[0]))
  const drop = TH_ + SN_ - Math.max(footY(f.P.legN as number[]), footY(f.P.legF as number[]))
  return (drop * (1 - f.by) * f.s * size) / 100
}
/** 몸(상체) 그림 좌표(100×200, 숙이기 전) → 장면 좌표. 배(64,104)·가슴(60,88)·어깨(50,79) 위치에 물건을 붙일 때 */
export function bodyAt(c: Cast, pose: SidePose, px: number, py: number, x: number, y: number, flip = false, size = 62): [number, number] {
  const f = frame(c, pose)
  const l = rad(f.P.lean ?? 0)
  const dx = px - HP[0], dy = py - HP[1]
  let bx = HP[0] + dx * Math.cos(l) - dy * Math.sin(l), by = HP[1] + dx * Math.sin(l) + dy * Math.cos(l)
  if (f.kid) { bx = 50 + (bx - 50) * f.bx; by = 188 + (by - 188) * f.by }
  return toWorld(bx, by, f, x, y, flip, size)
}

/** 귀 위치 (옆모습): 전화 수화기를 귀에 댈 때 */
export function earAt(c: Cast, pose: SidePose, x: number, y: number, flip = false, size = 62): [number, number] {
  const f = frame(c, pose)
  const rot = (p: [number, number], a: number, o: [number, number]): [number, number] => { const dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * Math.cos(rad(a)) - dy * Math.sin(rad(a)), o[1] + dx * Math.sin(rad(a)) + dy * Math.cos(rad(a))] }
  let p = rot([49, 52], f.P.head ?? 0, [50, 70])
  const neckY = f.kid ? 188 - 116 * f.by : 72
  if (f.kid) p = [50 + (p[0] - 50) * f.hs, neckY + (p[1] - 72) * f.hs]
  const hipY = f.kid ? 188 - (188 - HP[1]) * f.by : HP[1]
  p = rot(p, f.P.lean ?? 0, [50, hipY])
  return toWorld(p[0], p[1], f, x, y, flip, size)
}
/** 누운 사람(Actor rot): 몸 기준 점 p를 발(ox, oy) 둘레로 deg만큼 돌린 장면 좌표 / 그 반대 */
export function rotPt(p: [number, number], ox: number, oy: number, deg: number): [number, number] {
  const a = rad(deg), dx = p[0] - ox, dy = p[1] - oy
  return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)]
}

// ── 발을 땅에 붙이고 버티기 (12-28 줄다리기) ──
/** 몸 그림 1칸(100×200 좌표)이 장면에서 가로 몇 px인지 */
export const unitX = (c: Cast, size = 62) => { const f = frame(c, STAND); return (f.s * f.bx * size) / 100 }
/** 엉덩이에서 앞으로 dx, 아래로 h(몸 그림 좌표, 다 펴면 68)인 곳에 발목이 오게 하는 다리 각도. 무릎은 앞으로 굽힘 */
export function legTo(dx: number, h: number, ankle = 0): L3 {
  const D = Math.min(TH_ + SN_ - 0.3, Math.hypot(dx, h)), deg = 180 / Math.PI
  return [(Math.atan2(dx, h) + Math.acos((TH_ * TH_ + D * D - SN_ * SN_) / (2 * TH_ * D))) * deg, 180 - Math.acos((TH_ * TH_ + SN_ * SN_ - D * D) / (2 * TH_ * SN_)) * deg, ankle]
}
/** 두 주먹을 앞 위로 번쩍 (12-28: CHEER는 손이 머리에 가려 이마를 짚은 것처럼 보임) */
export const HOORAY = (t: number): SidePose => ({ ...STAND, lean: -6, head: -6, armN: [134 + 8 * Math.sin(t * 10), 4], armF: [112 + 8 * Math.sin(t * 10 + 1), 6] })
