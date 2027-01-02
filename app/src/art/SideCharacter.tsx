// 옆모습 캐릭터 (사건 장면용, 2026-11-27 docs/16-scenes.md)
// 판 위 앞모습 캐릭터(Character.tsx)와 같은 옷·머리·피부·나이 모습을 오른쪽을 보는 옆모습으로.
// 팔(위팔·아래팔)·다리(허벅지·종아리)에 관절이 있어 자세(SidePose)를 각도로 줌.
// 각도(도): 어깨·엉덩이 = 앞으로(+) / 뒤로(-) 흔듦, 팔꿈치 = 앞으로 굽힘(+), 무릎 = 뒤로 굽힘(+), lean = 상체를 앞으로 숙임(+)
import { useId, type ReactNode } from 'react'
import { accList, type Outfit } from '../engine/outfit'
import { aged, elemBag, lift, ratioOf, shade, stoopAdd, type Expr } from './Character'

const INK = '#2A2118'
const SW = 2.5 // 몸·옷 테두리
const HW = 2.5 // 머리 쪽 테두리

export interface SidePose {
  lean?: number // 상체 숙이기 (엉덩이 기준)
  head?: number // 고개 (+ = 숙임)
  armN?: [number, number] // 가까운 팔 [어깨, 팔꿈치]
  armF?: [number, number] // 먼 팔
  legN?: [number, number] | [number, number, number] // 가까운 다리 [엉덩이, 무릎, 발목(+ = 발끝 내림)]
  legF?: [number, number] | [number, number, number]
  bob?: number // 몸 전체 위아래 (+ = 아래로)
}
export const IDLE: Required<SidePose> = { lean: 0, head: 0, armN: [4, 8], armF: [-4, 8], legN: [0, 0], legF: [0, 0], bob: 0 }

// noCane: 먹기·울기처럼 지팡이가 어색한 장면에서는 노인이어도 지팡이를 안 그림
interface Props { outfit: Outfit; age?: number; pose?: SidePose; expr?: Expr; size?: number; flip?: boolean; holding?: ReactNode; noCane?: boolean; noShadow?: boolean; caneLean?: boolean }

// 팔다리 하나를 관절까지 이어진 한 덩어리로 그림 (2027-01-02 사용자: 관절이 이어 붙인 것 같음).
// 가운데 선(0,0 → 관절 → 끝)을 관절에서 둥글게 돌리고, 끝으로 갈수록 가늘어지는 모양의 바깥선을 만듦
type Pt = [number, number]
export function limbShape(len1: number, len2: number, bend: number, w0: number, w1: number) {
  const b = (bend * Math.PI) / 180, J: Pt = [0, len1], E: Pt = [Math.sin(b) * len2, len1 + Math.cos(b) * len2]
  const ab = Math.abs(bend), r = Math.min(len1, len2) * (ab < 100 ? 0.5 : 0.5 - Math.min(0.22, (ab - 100) / 270))
  const p1: Pt = [0, len1 - r], p2: Pt = [J[0] + Math.sin(b) * r, J[1] + Math.cos(b) * r]
  const pts: Pt[] = []
  for (let i = 0; i <= 6; i++) pts.push([0, (p1[1] * i) / 6])
  for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; pts.push([u * u * p1[0] + 2 * u * t * J[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * J[1] + t * t * p2[1]]) }
  for (let i = 1; i <= 6; i++) pts.push([p2[0] + ((E[0] - p2[0]) * i) / 6, p2[1] + ((E[1] - p2[1]) * i) / 6])
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const all = len[len.length - 1]
  const nor = pts.map((_, i): Pt => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l] })
  const f = (n: number) => n.toFixed(2)
  const line = (ps: Pt[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('')
  // from~to (0~1) 구간의 모양. grow = 더 두껍게 (소매·바짓단)
  const tube = (from = 0, to = 1, grow = 0) => {
    const k = pts.map((_, i) => i).filter((i) => len[i] >= from * all - 0.01 && len[i] <= to * all + 0.01)
    const side = (sg: number) => k.map((i): Pt => { const h = (sg * (w0 + grow + ((w1 - w0) * len[i]) / all)) / 2; return [pts[i][0] + nor[i][0] * h, pts[i][1] + nor[i][1] * h] })
    return line([...side(1), ...side(-1).reverse()]) + 'Z'
  }
  // 가운데에서 off만큼 옆으로 비킨 선 (옆줄·바느질선)
  const rail = (off: number, from = 0, to = 1) => line(pts.map((p, i): Pt => [p[0] + nor[i][0] * off, p[1] + nor[i][1] * off]).filter((_, i) => len[i] >= from * all && len[i] <= to * all))
  // 많이 굽히면 안쪽에 접힌 주름
  const th = (Math.PI - Math.abs(b)) / 2, sg = Math.sign(b) || 1, ux = sg * Math.sin(th), uy = -Math.cos(th), wj = (w0 + w1) / 2
  const edge = 0.5 * r * Math.cos(th) + wj / 2 // 둥글게 돈 안쪽 가장자리
  const d1 = Math.max(edge, Math.min(wj / 2 / Math.max(0.05, Math.sin(th)), Math.min(len1, len2) * 0.7)), d0 = edge - wj * 0.5
  const crease = ab > 65 ? `M${f(J[0] + ux * d0)} ${f(J[1] + uy * d0)}L${f(J[0] + ux * d1)} ${f(J[1] + uy * d1)}` : null
  return { E, tube, rail, crease }
}

const SHOULDER: [number, number] = [50, 79]
const HIP: [number, number] = [50, 113]
const UPPER = 19, FORE = 17, THIGH = 35, SHIN = 33, CANE = 64
// 팔을 위로 들수록 조금 길게 (머리가 큰 비율이라 그대로면 만세가 머리 높이까지밖에 안 감)
const reach = (sh: number) => 1 + 0.55 * Math.min(1, Math.max(0, (sh - 60) / 100))
const LONG_OUTER = ['coat', 'gown', 'raincoat']

/** 가까운 손 위치 (발 가운데 기준, 장면 px). 물건 손잡이를 손에 맞출 때 씀 (어른·노인 기준) */
export function sideHand(outfit: Outfit, age: number | undefined, pose: SidePose, size: number): [number, number] {
  const P = { ...IDLE, ...pose }
  const footY = ([h, k]: readonly number[]) => THIGH * Math.cos((h * Math.PI) / 180) + SHIN * Math.cos(((k - h) * Math.PI) / 180)
  const ag = aged(outfit, age), s = ag.scale
  const [bx, by] = ratioOf(ag.extra)
  const bob = P.bob + by * (THIGH + SHIN - Math.max(footY(P.legN), footY(P.legF)))
  P.lean += stoopAdd(ag.stoop, P.lean)
  const rad = (d: number) => (d * Math.PI) / 180
  const sh = rad(P.armN[0] - P.lean), el = rad(P.armN[0] + P.armN[1] - P.lean)
  const sx = HIP[0] + Math.sin(rad(P.lean)) * (HIP[1] - SHOULDER[1]), sy = HIP[1] - Math.cos(rad(P.lean)) * (HIP[1] - SHOULDER[1])
  const f = reach(P.armN[0])
  const hx = sx + Math.sin(sh) * UPPER * f + Math.sin(el) * (FORE * f + 2), hy = sy + Math.cos(sh) * UPPER * f + Math.cos(el) * (FORE * f + 2)
  const X = 50 - 50 * s + s * (50 + (hx - 50) * bx), Y = 200 - 200 * s + bob + s * (188 + (hy - 188) * by)
  return [(X - 50) * size / 100, (Y - 190) * size / 100]
}

export function SideCharacter({ outfit, age, pose = {}, expr = 'normal', size = 100, flip, holding, noCane, noShadow, caneLean }: Props) {
  const uid = useId().replace(/:/g, '')
  const P = { ...IDLE, ...pose }
  // 다리를 굽히면 발이 땅에서 뜨므로, 더 낮은 발이 땅에 닿게 몸을 내림
  const footY = ([h, k]: readonly number[]) => THIGH * Math.cos((h * Math.PI) / 180) + SHIN * Math.cos(((k - h) * Math.PI) / 180)
  const a = aged(outfit, age)
  const [bx, by, hs] = ratioOf(a.extra)
  P.bob += by * (THIGH + SHIN - Math.max(footY(P.legN), footY(P.legF)))
  const { cane, extra, wrinkle } = a
  // 아기는 앞모습(Character.tsx Baby)과 같은 발까지 덮는 우주복
  const romper = a.o.gender === 'f' ? '#F9BFD3' : '#A8D5F2'
  const o = lift(extra === 'baby' ? { ...a.o, top: 'shirt', topColor: romper, bottom: 'pants', bottomColor: romper } : a.o)
  // 61세부터 살짝 굽은 자세 (손 위치 계산 poses.ts frame·sideHand와 같게)
  { const st = stoopAdd(a.stoop, P.lean); P.lean += st; P.head -= st * 0.5 }
  const accs = accList(o)
  const hasAcc = (id: string) => accs.some((x) => x.id === id)
  const accC = (id: string) => accs.find((x) => x.id === id)?.color ?? o.accColor
  const dress = o.top === 'dress'
  const longSleeve = ['hoodie', 'shirt', 'tie', 'sport', 'hanbok', 'police'].includes(o.top)
  const pantsLike = !dress && ['pants', 'jeans', 'track'].includes(o.bottom)
  const shorts = !dress && o.bottom === 'shorts'
  const outerOn = o.outer !== 'none'
  const outerLong = LONG_OUTER.includes(o.outer)
  const outerSleeve = outerOn && o.outer !== 'vest'
  const bodyT = `translate(50 188) scale(${bx} ${by}) translate(-50 -188)`
  const neckY = 188 - 116 * by
  const headT = `translate(50 ${neckY}) scale(${hs}) translate(-50 -72)`

  // 다리 하나 (먼 다리는 조금 어둡게). 바지는 골반까지 한 덩어리
  const PELVIS = 'M40 106 H61 V114 Q60.5 123.5 50.5 123.5 Q40.5 123.5 40 114Z'
  const leg = (hip: number, knee: number, far: boolean, ankle = 0) => {
    const dk = (c: string) => (far ? shade(c, -0.14) : c)
    const legC = pantsLike ? dk(o.bottomColor) : dk(o.skin)
    const L = pantsLike ? limbShape(THIGH, SHIN, -knee, 15, 12) : limbShape(THIGH, SHIN, -knee, 10.5, 8)
    const T = `translate(${HIP[0]} ${HIP[1]}) rotate(${-hip})`
    const pel = pantsLike || shorts
    const ink = { fill: INK, stroke: INK, strokeWidth: SW * 2 }
    return (
      <g>
        {pel && !far && !shorts && <path d={PELVIS} {...ink} />}
        <g transform={T}>
          <path d={L.tube()} {...ink} /><path d={L.tube()} fill={legC} /><circle r={pantsLike ? 7.5 : 5.2} fill={legC} />
          {shorts && <path d={L.tube(0, 0.34, 5.5)} {...ink} />}
        </g>
        {shorts && !far && <path d={PELVIS} {...ink} />}
        {pel && !far && <path d={PELVIS} fill={o.bottomColor} />}
        <g transform={T}>
          {shorts && <><path d={L.tube(0, 0.34, 5.5)} fill={dk(o.bottomColor)} /><circle r="8" fill={dk(o.bottomColor)} /></>}
          {o.bottom === 'jeans' && !dress && !far && <path d={L.rail(-2, 0.06)} fill="none" stroke={shade(o.bottomColor, 0.45)} strokeWidth="1.2" strokeDasharray="2.5 2.5" />}
          {o.bottom === 'track' && !dress && <path d={L.rail(4)} fill="none" stroke="#fff" strokeWidth="1.8" />}
          {L.crease && !shorts && <path d={L.crease} stroke={INK} strokeWidth="2" strokeLinecap="round" />}
          <g transform={`translate(${L.E[0]} ${L.E[1]}) rotate(${knee})`}>
            {o.bottom === 'jeans' && !dress && !far && <path d="M-6 -6 h12" stroke={shade(o.bottomColor, 0.3)} strokeWidth="3" />}
            <g transform={`rotate(${-knee + hip + ankle})`}><Shoe o={o} dk={dk} /></g>
          </g>
        </g>
      </g>
    )
  }
  // 팔 하나: 어깨는 윗옷에 이어지고, 손은 소매 안에서 나옴 (맨팔이면 팔과 손이 한 덩어리)
  const arm = (sh: number, el: number, far: boolean, hold?: ReactNode) => {
    const dk = (c: string) => (far ? shade(c, -0.14) : c)
    const sleeved = outerSleeve || longSleeve
    const c = sleeved ? dk(outerSleeve ? o.outerColor : o.topColor) : dk(o.skin)
    const w = outerSleeve ? (o.outer === 'padding' ? 14 : 12) : longSleeve ? 10.5 : 9.5
    const f = reach(sh), UPPER_ = UPPER * f, FORE_ = FORE * f
    const A = limbShape(UPPER_, FORE_, el, w, sleeved ? w - 1.5 : 8)
    const cut = sleeved ? 1 - 3 / (UPPER_ + FORE_) : 1
    // 어깨선은 윗옷과 같은 색일 때만 엶 (조끼 위 셔츠 소매는 진동선이 보여야 함)
    const open = !(o.outer === 'vest' && outerOn), from = open ? 0.2 : 0
    const ink = { fill: INK, stroke: INK, strokeWidth: SW * 2 }
    const hand = <ellipse rx="5.5" ry="6.2" />
    const handT = `translate(${A.E[0]} ${A.E[1]}) rotate(${-el}) translate(0 2.5)`
    const topC = dk(o.topColor)
    return (
      <g transform={`translate(${SHOULDER[0]} ${SHOULDER[1]}) rotate(${-sh})`}>
        <g transform={handT} {...ink}>{hand}</g>
        {sleeved && <g transform={handT} fill={dk(o.skin)}>{hand}</g>}
        {!open && <circle r={w / 2 + SW} fill={INK} />}
        <path d={A.tube(from, cut)} {...ink} />
        {!sleeved && <g transform={handT} fill={dk(o.skin)}>{hand}</g>}
        <path d={A.tube(0, cut)} fill={c} /><circle r={w / 2} fill={c} />
        {!sleeved && <><path d={A.tube(open ? 0.14 : 0, 0.36, 3.5)} {...ink} />{!open && <circle r={w / 2 + 1.7 + SW} fill={INK} />}<path d={A.tube(0, 0.36, 3.5)} fill={topC} /><circle r={w / 2 + 1.7} fill={topC} /></>}
        {o.top === 'sport' && !outerSleeve && <path d={A.rail(3, 0, 0.9)} fill="none" stroke="#fff" strokeWidth="1.6" />}
        {A.crease && <path d={A.crease} stroke={INK} strokeWidth="1.9" strokeLinecap="round" />}
        <g transform={`translate(${A.E[0]} ${A.E[1]}) rotate(${-el})`}>
          {!far && hasAcc('watch') && !sleeved && <rect x="-5" y="-6" width="10" height="4" rx="1.5" fill={accC('watch')} stroke={INK} strokeWidth="1.4" />}
          {hold && <g transform={`translate(0 2) rotate(${sh + el - P.lean}) scale(${1 / bx} ${1 / by}) rotate(${P.lean})`}>{hold}</g>}
        </g>
      </g>
    )
  }
  // 지팡이: 가까운 손 위치에서 땅까지 (세상 좌표로 계산)
  const rad = (d: number) => (d * Math.PI) / 180
  const hipY = 188 - (188 - HIP[1]) * by
  const handN = (() => {
    const s = rad(P.armN[0] - P.lean), e = rad(P.armN[0] + P.armN[1] - P.lean)
    const [sx, sy] = [HIP[0] + Math.sin(rad(P.lean)) * (HIP[1] - SHOULDER[1]), HIP[1] - Math.cos(rad(P.lean)) * (HIP[1] - SHOULDER[1])]
    const f = reach(P.armN[0])
    const hx = sx + Math.sin(s) * UPPER * f + Math.sin(e) * (FORE * f + 2), hy = sy + Math.cos(s) * UPPER * f + Math.cos(e) * (FORE * f + 2)
    return [50 + (hx - 50) * bx, 188 + (hy - 188) * by]
  })()
  // 지팡이: 늘 손에 쥐고 있음 (사라지지 않음). 아래팔 방향으로 들고 있다가, 끝이 땅에 닿으면 땅을 짚도록 기울임
  const caneT = (() => {
    if (!cane || noCane) return null
    const ground = (190 - (200 - 200 * a.scale + P.bob)) / a.scale
    // 손이 바쁘면(손뼉·머리 감싸기 등) 지팡이를 앞에 세워 둠
    // 손에 다른 걸 들었으면(부케·포크 등) 지팡이는 따로 세워 둠
    let th = P.armN[0] + P.armN[1] - P.lean // 아래팔 방향 (0 = 아래, + = 앞)
    // 팔을 크게 들거나 뻗으면(만세·가리키기) 지팡이가 창처럼 보임 → 그때도 세워 둠
    if (caneLean || holding || Math.abs(th) > 40) return `translate(70 ${ground - CANE}) rotate(5)`
    const dy = ground - handN[1]
    // 끝이 땅을 뚫으려 하면: 지팡이를 거의 세운 채(±12°) 손이 손잡이 아래 막대를 쥐는 것처럼 지팡이를 위로 올림
    let up = 0
    if (handN[1] + CANE * Math.cos(rad(th)) > ground) {
      th = Math.max(-12, Math.min(12, th))
      up = Math.max(0, CANE - dy / Math.cos(rad(th)))
    }
    return `translate(${handN[0]} ${handN[1]}) rotate(${-th}) translate(0 ${-up})`
  })()

  const armHigh = P.armN[0] > 125
  // 앉거나 쪼그리면 (허벅지가 앞으로) 치마·원피스 자락이 허벅지를 덮고 무릎에서 아래로 늘어짐 (11-28 사용자)
  const sitH = Math.max(P.legN[0], P.legF[0])
  const skirtKind = dress ? 'dress' : o.bottom === 'skirt' ? 'skirt' : o.bottom === 'longskirt' ? 'long' : null
  const seatedSkirt = skirtKind && sitH > 45
  const drape = (() => {
    if (!seatedSkirt) return null
    const h = (sitH * Math.PI) / 180, dx = Math.sin(h), dy = Math.cos(h), nx = Math.cos(h), ny = -Math.sin(h)
    const kx = HIP[0] + THIGH * dx, ky = HIP[1] + THIGH * dy
    const ext = skirtKind === 'skirt' ? 3 : 6, drop = skirtKind === 'skirt' ? 5 : skirtKind === 'dress' ? 12 : 30
    const cx = kx + dx * ext + nx * 8, cy = ky + dy * ext + ny * 8
    const ddx = cx + 2, ddy = Math.max(cy, ky) + 12 + drop
    const ex = kx - 6, ey = ky + 7 + drop * 0.5
    return `M35 103 L64 103 Q${cx - 14} ${cy - 3} ${cx} ${cy} Q${cx + 4} ${(cy + ddy) / 2} ${ddx} ${ddy} Q${(ddx + ex) / 2} ${ddy + 3} ${ex} ${ey} L36 ${HIP[1] + 14}Z`
  })()
  // 허리를 숙여도 원피스·긴 겉옷 자락은 뒤로 뻗지 않고 아래로 늘어짐 (12-28: 인사할 때 판자처럼 기울었음)
  const hang = (x: number, y: number) => {
    const a2 = -rad(P.lean * 0.85 * (1 - Math.min(1, Math.max(0, (sitH - 20) / 40)))), dx = x - HIP[0], dy = y - HIP[1]
    return `${(HIP[0] + dx * Math.cos(a2) - dy * Math.sin(a2)).toFixed(2)} ${(HIP[1] + dx * Math.sin(a2) + dy * Math.cos(a2)).toFixed(2)}`
  }
  const torso = dress && !seatedSkirt
    ? `M40 72 Q50 67 61 71 Q65 92 66 104 L${hang(74, 148)} Q${hang(50, 155)} ${hang(27, 148)} L35 104 Q35 92 40 72Z`
    : 'M40 72 Q50 67 61 71 Q66 94 64 118 Q50 122 37 118 Q35 94 40 72Z'
  const s = a.scale
  return (
    <svg viewBox="0 0 100 200" width={size} height={size * 2} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${uid}t`} gradientUnits="userSpaceOnUse" x1="0" y1="66" x2="0" y2={dress ? 152 : 122}><stop offset="0" stopColor={shade(o.topColor, 0.16)} /><stop offset="0.4" stopColor={o.topColor} /><stop offset="1" stopColor={shade(o.topColor, -0.08)} /></linearGradient>
        <linearGradient id={`${uid}o`} gradientUnits="userSpaceOnUse" x1="0" y1="66" x2="0" y2={outerLong ? 152 : 122}><stop offset="0" stopColor={shade(o.outerColor, 0.16)} /><stop offset="0.4" stopColor={o.outerColor} /><stop offset="1" stopColor={shade(o.outerColor, -0.08)} /></linearGradient>
        <linearGradient id={`${uid}b`} gradientUnits="userSpaceOnUse" x1="0" y1="106" x2="0" y2={o.bottom === 'longskirt' ? 176 : 148}><stop offset="0" stopColor={shade(o.bottomColor, 0.25)} /><stop offset="0.45" stopColor={o.bottomColor} /><stop offset="1" stopColor={shade(o.bottomColor, -0.08)} /></linearGradient>
        <clipPath id={`${uid}c`}><path d={torso} /></clipPath>
      </defs>
      <g transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}>
        {!noShadow && <ellipse cx="50" cy="191" rx={20 * s} ry="4" fill="rgba(42,33,24,0.16)" />}
        <g transform={`translate(${50 - 50 * s} ${200 - 200 * s + P.bob}) scale(${s})`} strokeLinejoin="round">
          <g transform={bodyT}>
            {/* 먼 쪽 (몸 뒤) */}
            <g transform={`rotate(${P.lean} ${HIP[0]} ${HIP[1]})`}>{arm(P.armF[0], P.armF[1], true)}</g>
            {leg(P.legF[0], P.legF[1], true, P.legF[2])}
            {/* 가방 (등 뒤) */}
            {(((extra === 'kinder' || extra === 'elem' || extra === 'student') && outfit.wear === 'bag') || hasAcc('bag')) && (
              <g transform={`rotate(${P.lean} ${HIP[0]} ${HIP[1]})`}>
                {extra === 'elem'
                  ? <g><rect x="20" y="74" width="22" height="44" rx="5" fill={elemBag(o.topColor)} stroke={INK} strokeWidth={SW} /><path d="M20 84 q11 4 22 0" stroke={INK} strokeWidth="1.4" fill="none" /><rect x="22" y="96" width="5" height="4" rx="1" fill={shade(elemBag(o.topColor), -0.25)} stroke={INK} strokeWidth="1" /></g>
                  : <g><rect x="24" y="76" width="17" height={extra === 'kinder' ? 30 : 38} rx="7" fill={extra === 'kinder' ? '#F2C230' : extra === 'student' ? outfit.topColor : accC('bag')} stroke={INK} strokeWidth={SW} />
                    <rect x="26" y="92" width="13" height="10" rx="3" fill="rgba(255,255,255,0.3)" /></g>}
              </g>
            )}
            {leg(P.legN[0], P.legN[1], false, P.legN[2])}
            {/* 치마 (다리 위, 몸통 아래) */}
            {drape && <path d={drape} fill={dress ? `url(#${uid}t)` : `url(#${uid}b)`} stroke={INK} strokeWidth={SW} />}
            {!drape && !dress && o.bottom === 'skirt' && <path d="M37 108 h27 l7 36 q-20 6 -41 0z" fill={`url(#${uid}b)`} stroke={INK} strokeWidth={SW} />}
            {!drape && !dress && o.bottom === 'longskirt' && <path d="M37 108 h27 l9 64 q-22 6 -45 0z" fill={`url(#${uid}b)`} stroke={INK} strokeWidth={SW} />}

            {/* 상체 (엉덩이 기준으로 숙임) */}
            <g transform={`rotate(${P.lean} ${HIP[0]} ${HIP[1]})`}>
              {outerOn && outerLong && <path d={`M36 98 L${hang(28, 150)} Q${hang(50, 156)} ${hang(70, 150)} L64 98Z`} fill={`url(#${uid}o)`} stroke={INK} strokeWidth={SW} />}
              <path d={torso} fill={`url(#${uid}t)`} stroke={INK} strokeWidth={SW} />
              <g clipPath={`url(#${uid}c)`}>
                {o.top === 'stripe' && <path d="M30 84h40M30 96h40M30 108h40" stroke={shade(o.topColor, 0.75)} strokeWidth="4.5" />}
                <path d="M37 74 Q34 96 37 118 L44 118 Q41 96 43 74Z" fill="rgba(42,33,24,0.2)" />
                <path d="M57 76 Q61 88 60 98" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" fill="none" />
                {o.top === 'sport' && <path d="M58 72 V120" stroke="#fff" strokeWidth="2" />}
                {o.top === 'hanbok' && <path d="M60 74 L48 98" stroke="#fff" strokeWidth="4" />}
              </g>
              <SideTop o={o} />
              {outerOn && <SideOuter o={o} grad={`url(#${uid}o)`} hang={hang} />}
              {extra === 'student' && outfit.wear === 'bag' && <path d="M46 72 v40" stroke={outfit.topColor} strokeWidth="4" strokeLinecap="round" />}
              {extra === 'elem' && outfit.wear === 'bag' && <path d="M46 72 v40" stroke={elemBag(o.topColor)} strokeWidth="5" strokeLinecap="round" />}
              {extra === 'kinder' && outfit.wear !== 'dobok' && <path d="M46 72 v34" stroke="#F2C230" strokeWidth="4" strokeLinecap="round" />}
              {hasAcc('bag') && !extra && <path d="M58 72 L40 104" stroke={shade(accC('bag'), -0.3)} strokeWidth="3.5" strokeLinecap="round" />}
              {hasAcc('necklace') && <path d="M55 72 Q60 80 62 76" stroke="#E2B85C" strokeWidth="2" fill="none" />}
            </g>
          </g>
          {/* 팔을 높이 들면(만세) 가까운 팔을 머리 뒤로 → 얼굴을 가리지 않음 */}
          {armHigh && <g transform={bodyT}><g transform={`rotate(${P.lean} ${HIP[0]} ${HIP[1]})`}>{arm(P.armN[0], P.armN[1], false, holding)}</g></g>}
          {/* 머리: 아이는 몸만 줄이고 머리는 크게 (앞모습과 같음) → 몸 줄임(bodyT) 밖에서, 숙이기는 같은 엉덩이 기준 */}
          <g transform={`rotate(${P.lean} 50 ${hipY})`}>
            <g transform={headT}>
              <g transform={`rotate(${P.head} 50 70)`}><SideHead o={o} expr={expr} extra={extra} hasAcc={hasAcc} accC={accC} wrinkle={wrinkle} /></g>
            </g>
          </g>
          {caneT && <g transform={caneT} fill="none" strokeLinecap="round">
            {/* 손잡이는 "?" 모양: 손 위에서 뒤쪽으로 굽어 내려옴 */}
            <path d={`M5 ${CANE} V0 C5 -11 -11 -11 -11 1`} stroke={INK} strokeWidth="7.5" />
            <path d={`M5 ${CANE} V0 C5 -11 -11 -11 -11 1`} stroke="#9A6A3E" strokeWidth="4" />
          </g>}
          {/* 가까운 팔: 보통은 맨 앞 */}
          {!armHigh && <g transform={bodyT}><g transform={`rotate(${P.lean} ${HIP[0]} ${HIP[1]})`}>{arm(P.armN[0], P.armN[1], false, holding)}</g></g>}
        </g>
      </g>
    </svg>
  )
}

function Shoe({ o, dk }: { o: Outfit; dk: (c: string) => string }) {
  const c = dk(o.shoesColor)
  const p = { fill: c, stroke: INK, strokeWidth: SW }
  switch (o.shoes) {
    case 'boots': return <path d="M-7 -14 h12 v10 q9 1 10 7 v3 h-22z" {...p} />
    case 'sandals': return <g><path d="M-7 3 h20 v3 h-20z" {...p} /><path d="M-3 3 q4 -6 9 0" stroke={shade(o.shoesColor, -0.3)} strokeWidth="2.5" fill="none" /></g>
    case 'loafers': return <g><path d="M-7 -4 h10 q9 0 10 6 v3 h-20z" {...p} /><path d="M2 -1 h6" stroke={shade(o.shoesColor, 0.35)} strokeWidth="1.5" /></g>
    default: return <g><path d="M-7 -5 h10 q10 0 11 7 v3 h-21z" {...p} /><path d="M-8 3 h22" stroke="#fff" strokeWidth="2" /><path d="M1 -2 l3 2" stroke={shade(o.shoesColor, 0.45)} strokeWidth="1.1" /></g>
  }
}

function SideTop({ o }: { o: Outfit }) {
  const d = shade(o.topColor, -0.22)
  switch (o.top) {
    case 'hoodie': return <path d="M38 70 Q30 76 36 88 Q42 80 46 72Z" fill={shade(o.topColor, -0.12)} stroke={INK} strokeWidth="1.8" />
    case 'shirt': case 'police': return <path d="M55 69 l8 4 l-6 5z" fill={o.top === 'police' ? shade(o.topColor, -0.15) : '#fff'} stroke={INK} strokeWidth="1.5" />
    case 'tie': return <g><path d="M55 69 l8 4 l-6 5z" fill="#fff" stroke={INK} strokeWidth="1.5" /><path d="M60 76 l3 1 l1 22 l-3 3 l-2 -3z" fill="#C2452D" stroke={INK} strokeWidth="1.4" /></g>
    case 'tee': case 'stripe': case 'dress': return <path d="M54 70 q4 4 8 2" fill="none" stroke={d} strokeWidth="2" />
    default: return null
  }
}

function SideOuter({ o, grad, hang }: { o: Outfit; grad: string; hang: (x: number, y: number) => string }) {
  const len = LONG_OUTER.includes(o.outer) ? 150 : o.outer === 'padding' ? 120 : 118
  const p = { fill: grad, stroke: INK, strokeWidth: SW }
  const long = LONG_OUTER.includes(o.outer), h = (x: number, y: number) => (long ? hang(x, y) : `${x} ${y}`)
  return (
    <g>
      <path d={long ? `M39 71 Q46 68 52 70 L53 108 L${h(54, len)} Q${h(45, len + 2)} ${h(36, len - 1)} L36 108 Q34 96 39 71Z` : `M39 71 Q46 68 52 70 L54 ${len} Q45 ${len + 2} 36 ${len - 1} Q34 96 39 71Z`} {...p} />
      <path d={long ? `M58 70 Q62 71 62 73 Q65 92 65 108 L${h(68, len - 1)} L${h(60, len)} L59 108 Z` : `M58 70 Q62 71 62 73 Q66 94 65 ${len - 1} L60 ${len} Z`} {...p} />
      {o.outer === 'padding' && <path d="M38 84 h14 M38 97 h15 M38 110 h16" stroke={shade(o.outerColor, -0.25)} strokeWidth="1.6" fill="none" />}
      {o.outer === 'raincoat' && <path d="M38 70 Q30 76 36 88 Q42 80 46 72Z" {...p} />}
      {o.outer === 'cardigan' && <g fill="#F4EBD6" stroke={INK} strokeWidth="1"><circle cx="61" cy="86" r="1.6" /><circle cx="62" cy="98" r="1.6" /></g>}
    </g>
  )
}

// 옆얼굴: 오른쪽을 봄. 눈 (64,46)
function SideHead({ o, expr, extra, hasAcc, accC, wrinkle = 0 }: { o: Outfit; expr: Expr; extra: string | null; hasAcc: (id: string) => boolean; accC: (id: string) => string; wrinkle?: number }) {
  const brow = shade(o.hairColor, -0.1)
  const RED = '#E5484D', BLUE = '#6FC3EE', MOUTH = '#B3463A'
  const c = o.hairColor
  const hp = { fill: c, stroke: INK, strokeWidth: HW }
  const blush = (col: string, op: number) => <ellipse cx="61" cy="55" rx="5" ry="3.2" fill={col} opacity={op} />
  const B = (d: string, w = 2) => <path d={d} stroke={brow} strokeWidth={w} strokeLinecap="round" fill="none" />
  const heart = (x: number, y: number, sz: number) => <path d={`M${x} ${y + sz * 0.9} C${x - sz * 1.4} ${y - sz * 0.1} ${x - sz * 0.7} ${y - sz * 1.1} ${x} ${y - sz * 0.35} C${x + sz * 0.7} ${y - sz * 1.1} ${x + sz * 1.4} ${y - sz * 0.1} ${x} ${y + sz * 0.9}Z`} fill={RED} stroke={INK} strokeWidth="1.2" />
  let face: ReactNode
  switch (expr) {
    case 'sleep': // 눈 감음 (아래로 둥근 선) + 작게 벌린 입
      face = <>{blush('#F09A8A', 0.45)}{B('M59 39 q5 -1.5 9 0')}<path d="M60 47 q4 3 8 0" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" /><ellipse cx="68" cy="58" rx="2.2" ry="1.8" fill={MOUTH} stroke={INK} strokeWidth="1.4" /></>
      break
    case 'happy': case 'clap':
      face = <>{blush('#F07A7A', 0.7)}{B('M59 36 q5 -3.5 10 -0.5')}<path d="M60 48 q4.5 -6.5 9 0" stroke={INK} strokeWidth="2.8" strokeLinecap="round" fill="none" /><path d="M64 55 q6 0 10 -1 q-1 8 -6 8 q-4 0 -4 -7z" fill={MOUTH} stroke={INK} strokeWidth="1.8" /></>
      break
    case 'sad':
      face = <>{blush('#9DB4D8', 0.45)}{B('M59 39 l9 -4', 2.4)}<path d="M60 47 q4 3 8 0" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" /><path d="M63 50 q-2 8 0 14 q3 -2 2 -8z" fill={BLUE} stroke={INK} strokeWidth="1.1" /><path d="M66 60 q2 -3 4 -1 q2 -2 3 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" /></>
      break
    case 'surprised':
      face = <>{blush('#F09A8A', 0.45)}{B('M59 33 q5 -4 10 -1', 2.2)}<circle cx="64" cy="46" r="6" fill="#fff" stroke={INK} strokeWidth="2" /><circle cx="65.5" cy="46.5" r="2.2" fill={INK} /><ellipse cx="69" cy="59" rx="3.6" ry="4.6" fill={MOUTH} stroke={INK} strokeWidth="1.8" /></>
      break
    case 'angry':
      face = <>{blush(RED, 0.6)}{B('M58 36 l11 5', 3)}<path d="M59 45.5 h9 q0 5 -4.5 5 q-4.5 0 -4.5 -5z" fill={INK} /><rect x="64" y="56" width="10" height="6" rx="2" fill="#fff" stroke={INK} strokeWidth="1.6" /></>
      break
    case 'love':
      face = <>{blush('#F07A9A', 0.8)}{B('M59 37 q5 -3 9 0')}{heart(64, 47, 6)}<path d="M64 55 q5 1 9 0 q-1 6 -5 6 q-4 0 -4 -6z" fill={MOUTH} stroke={INK} strokeWidth="1.8" /></>
      break
    case 'tired': // 지침·아쉬움: 질끈 감은 눈, 벌린 입 (12-28 사용자: 달리고 나서 우는 얼굴이 이상함 → 눈물 없는 얼굴)
      face = <>{blush('#F07A7A', 0.75)}{B('M58 38.5 l10 -2', 2.4)}<path d="M59.5 44.5 l8 3 l-8 3" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /><ellipse cx="69.5" cy="58.5" rx="3.4" ry="3.8" fill={MOUTH} stroke={INK} strokeWidth="1.6" /></>
      break
    case 'tease':
      face = <>{blush('#F09A8A', 0.6)}{B('M59 38 q5 -2 9 0')}<path d="M60 44 l8 3 l-8 3.5" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M65 56 q5 2 9 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M68 57 h6 v3 q0 5 -3 5 q-3 0 -3 -5z" fill="#F07A8A" stroke={INK} strokeWidth="1.4" /></>
      break
    default:
      face = <>{blush('#F09A8A', 0.55)}{B('M59 38 q5 -2.5 9 0')}<ellipse cx="64" cy="47" rx="3.3" ry="4.2" fill={INK} /><circle cx="65.2" cy="45.3" r="1.4" fill="#fff" /><path d="M66 57 q4 2.5 7 -0.5" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" /></>
  }
  const behind = (() => {
    switch (o.hair) {
      case 'long': return <path d="M30 32 Q22 60 26 88 Q38 94 50 88 L48 52Z" {...hp} />
      case 'bob': return <path d="M27 34 Q22 52 26 66 Q38 70 52 64 L50 46Z" {...hp} />
      case 'pony': return <path d="M27 30 Q8 36 12 74 Q20 62 30 44Z" {...hp} />
      case 'twin': return <path d="M30 36 Q12 48 18 84 Q26 72 34 52Z" {...hp} />
      case 'bun': return <circle cx="30" cy="20" r="10" {...hp} />
      case 'curly': return <g {...hp}><circle cx="28" cy="50" r="8" /><circle cx="32" cy="60" r="7" /></g>
      default: return null
    }
  })()
  const front = (() => {
    const hi = <path d="M40 20 Q50 15 60 18" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" fill="none" />
    switch (o.hair) {
      case 'buzz': return <path d="M26 44 Q24 16 50 16 Q72 16 75 34 Q62 28 48 30 Q38 32 34 46 Q30 50 26 44Z" fill={c} opacity="0.85" />
      case 'curly': return <g {...hp}><circle cx="30" cy="34" r="9" /><circle cx="38" cy="22" r="10" /><circle cx="52" cy="17" r="10" /><circle cx="64" cy="22" r="9" /><circle cx="70" cy="31" r="6" /><circle cx="30" cy="46" r="7" /></g>
      case 'twoblock': return <g><path d="M28 50 Q26 40 30 32" stroke={shade(c, 0.25)} strokeWidth="4" fill="none" /><path d="M27 38 Q26 14 52 13 Q76 14 77 34 Q68 26 58 28 Q46 32 36 40 Q31 37 27 38Z" {...hp} />{hi}</g>
      default: return <g><path d="M25 46 Q22 15 50 14 Q75 15 77 36 Q70 29 63 31 Q57 27 50 31 Q42 30 38 38 L36 52 Q29 54 25 46Z" {...hp} />{hi}</g>
    }
  })()
  const hat = (() => {
    const hc = o.hatColor
    const p = { fill: hc, stroke: INK, strokeWidth: HW }
    switch (o.hat) {
      case 'cap': return <g><path d="M66 31 Q82 31 90 37 Q78 39 64 36z" fill={shade(hc, -0.15)} stroke={INK} strokeWidth={HW} /><path d="M24 34 Q24 11 50 11 Q74 11 76 33 Q50 28 24 34Z" {...p} /></g>
      case 'helmet': return <g><path d="M24 32 Q24 8 50 8 Q76 8 76 32z" {...p} /><path d="M44 9 Q50 4 56 9 V31 H44z" fill={shade(hc, 0.25)} stroke={INK} strokeWidth="2" /><path d="M16 36 Q18 29 26 29 H76 Q88 30 91 37 Q52 33 16 36z" fill={shade(hc, -0.12)} stroke={INK} strokeWidth={HW} /></g> // 일할 때만 쓰는 안전모 (옷장에는 없음)
      case 'beanie': return <g><path d="M25 34 Q25 9 50 9 Q75 9 75 34z" {...p} /><path d="M24 29 h52 v8 q-26 3 -52 0z" fill={shade(hc, -0.15)} stroke={INK} strokeWidth={HW} /><circle cx="48" cy="8" r="5.5" {...p} /></g>
      case 'bucket': return <g><path d="M30 30 Q32 12 50 12 Q68 12 70 30z" {...p} /><ellipse cx="50" cy="31" rx="33" ry="5" {...p} /></g>
      case 'ribbon': return <g {...p}><path d="M34 20 l-12 -8 v17z" /><path d="M34 20 l10 -9 v17z" /><circle cx="34" cy="20" r="4" /></g>
      case 'chef': return <g><path d="M31 30 v-5 q-9-2-7-10 q2-7 10-5 q2-8 16-8 q14 0 16 8 q8-2 10 5 q2 8-7 10 v5z" {...p} fill="#fff" /><rect x="30" y="26" width="40" height="9" rx="3" {...p} fill="#f2f2f2" /></g>
      case 'santa': return <g><path d="M25 32 Q28 8 52 8 Q40 10 20 30 L16 34z" {...p} fill="#D6342B" /><path d="M25 32 Q30 10 54 8 Q74 12 76 30z" {...p} fill="#D6342B" /><rect x="22" y="27" width="56" height="9" rx="4.5" {...p} fill="#fff" /><circle cx="16" cy="34" r="5.5" {...p} fill="#fff" /></g>
      case 'police': return <g><path d="M64 33 Q80 33 86 38 L64 38z" fill="#1d2433" stroke={INK} strokeWidth={HW} /><path d="M24 32 Q22 12 50 11 Q78 12 76 32z" {...p} /><rect x="23" y="27" width="54" height="7" rx="3" fill="#1d2433" stroke={INK} strokeWidth="1.6" /><circle cx="66" cy="20" r="3.6" fill="#E8C060" stroke={INK} strokeWidth="1.2" /></g>
      // 학사모 (장면 전용): 머리를 덮는 모자 + 납작한 네모 판 + 노란 술
      case 'grad': return <g><path d="M25 36 Q24 13 50 13 Q76 13 77 36 Q50 30 25 36Z" fill="#2A2238" stroke={INK} strokeWidth={HW} /><path d="M8 13 L50 2 L94 13 L50 24Z" fill="#2A2238" stroke={INK} strokeWidth={HW} strokeLinejoin="round" /><circle cx="50" cy="13" r="2.6" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><path d="M50 13 L84 16 V34" stroke="#F2C230" strokeWidth="2.6" fill="none" /><path d="M81 33 h6 l-1 7 h-4z" fill="#F2C230" stroke={INK} strokeWidth="1" /></g>
      case 'crown': return <path d="M30 28 l5 -18 l9 10 l6 -14 l6 14 l9 -10 l5 18z" fill="#E8C060" stroke={INK} strokeWidth={HW} />
      default: return null
    }
  })()
  return (
    <g>
      {behind}
      {/* 목 */}
      <path d="M44 62 v10 q6 3 12 0 v-10z" fill={o.skin} stroke={INK} strokeWidth={HW} />
      {hasAcc('scarf') && <g fill={accC('scarf')} stroke={INK} strokeWidth={HW}><path d="M40 64 Q52 72 62 64 L63 72 Q52 80 39 72Z" /><path d="M40 70 l-6 22 l7 2 l5 -21z" /></g>}
      {/* 얼굴 (코가 앞으로 살짝) */}
      <path d="M26 42 Q26 17 50 17 Q72 17 75 38 Q76 42 79 46 Q80 49 76 50 Q75 62 62 66 Q50 69 38 64 Q26 58 26 42Z" fill={o.skin} stroke={INK} strokeWidth={HW} />
      {/* 귀 */}
      <ellipse cx="42" cy="47" rx="5" ry="6" fill={o.skin} stroke={INK} strokeWidth={HW} />
      <path d="M41 45 q2 2 0 4" stroke="rgba(42,33,24,0.35)" strokeWidth="1.5" fill="none" />
      {hasAcc('earrings') && <circle cx="42" cy="55" r="2.4" fill={accC('earrings')} stroke={INK} strokeWidth="1.2" />}
      {face}
      {wrinkle > 0 && <g stroke="rgba(42,33,24,0.3)" strokeWidth="1.3" strokeLinecap="round" fill="none"><path d="M58 45 l-3 -1.4 M58 48.5 l-3 1.4" />{wrinkle >= 2 && <path d="M61 53 q3 1.5 6 0 M62 58 q-1.5 3 0 5.5" />}</g>}
      {front}
      {hasAcc('hairpin') && <g fill={accC('hairpin')} stroke={INK} strokeWidth="1.2">{[0, 72, 144, 216, 288].map((d) => <circle key={d} cx={60 + 3.4 * Math.cos((d * Math.PI) / 180)} cy={25 + 3.4 * Math.sin((d * Math.PI) / 180)} r="2.6" />)}<circle cx="60" cy="25" r="1.9" fill="#F2C230" /></g>}
      {hasAcc('glasses') && <g stroke={INK} strokeWidth="2" fill="rgba(255,255,255,0.25)"><circle cx="65" cy="47" r="7" /><path d="M58 46 L44 44" fill="none" /></g>}
      {hasAcc('sunglasses') && <g><path d="M57 42 h14 v5 q0 6 -7 6 q-7 0 -7 -6z" fill={INK} /><path d="M57 44 L44 43" stroke={INK} strokeWidth="2" /></g>}
      {hasAcc('mask') && <g><rect x="58" y="51" width="20" height="13" rx="5" fill={accC('mask')} stroke={INK} strokeWidth="1.6" /><path d="M58 55 Q50 52 44 50" stroke="#ddd" strokeWidth="1.4" fill="none" /></g>}
      {hasAcc('headphones') && <g><path d="M38 44 Q34 12 54 12" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" /><path d="M38 44 Q34 12 54 12" fill="none" stroke={accC('headphones')} strokeWidth="3.6" strokeLinecap="round" /><rect x="36" y="39" width="12" height="16" rx="4" fill={accC('headphones')} stroke={INK} strokeWidth={HW} /></g>}
      {/* 아기: 정수리 곱슬 한 가닥 + 쪽쪽이 (입을 벌리거나 울 때는 뺌) */}
      {extra === 'baby' && [INK, o.hairColor].map((k, i) => <path key={i} d="M54 19 Q47 13 48.5 8 Q51 2.5 56.5 4 Q62 6.5 59.5 11 Q56.5 13.5 54.5 10" fill="none" stroke={k} strokeWidth={i ? 3 : 7} strokeLinecap="round" />)}
      {hat}
      {extra === 'baby' && expr === 'normal' && <g><ellipse cx="72" cy="58" rx="4" ry="6" fill="#F58FB4" stroke={INK} strokeWidth="2.2" /><circle cx="75" cy="58.5" r="2.2" fill="#fff" stroke={INK} strokeWidth="1.2" /></g>}
    </g>
  )
}
