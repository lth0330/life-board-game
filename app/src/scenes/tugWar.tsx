// 줄다리기 결과 장면 (12-28 새로 그림. 사용자: 손 위치·자세·모양이 다 별로)
// 발은 땅에 붙어 있고(legTo), 두 손은 늘 줄 위의 점을 따라감(aimArm). 줄은 양 팀 손을 잇는 한 줄이고, 끝은 맨 뒤 사람 뒤로 늘어짐
import type { SidePose } from '../art/SideCharacter'
import { Actor, GROUND, headH, type Cast } from './Stage'
import { SchoolYard } from './Backdrops4'
import { Dust } from './Fx'
import { ease, INK, mixPose, seg } from './kit'
import { aimArm, bodyAt, HOORAY, handAt, legTo, unitX } from './poses'
import { atHome, pal } from './people'

const LET = 2.3 // 진 팀이 줄을 놓치는 때
type Pt = [number, number]
const ALL_FOURS: SidePose = { lean: 76, head: -44, armN: [88, 6], armF: [66, 6], legN: [-6, 88, 160], legF: [14, 104, 160] }
const PANT: SidePose = { lean: 40, head: -14, armN: [40, 8], armF: [34, 8], legN: [16, 26, 0], legF: [4, 20, 0] }
export interface TugMe { x: number; y: number; top: number; hand: Pt; flip: boolean; el: null }

export function tugWar(t: number, cast: Cast[], g: 0 | 1 | 2, R: number) {
  const win = g > 0
  // 줄 가운데가 움직이는 거리: 처음엔 팽팽하게 왔다 갔다, R에서 이긴 쪽으로 확
  const wob = 5 * Math.sin(t * 4.4) * (1 - seg(t, R - 0.3, R)), yank = ease.out(seg(t, R - 0.25, LET + 0.1)) * 30
  const mid = 160 + wob + (win ? -yank : yank)
  const folk = [{ i: 1, x: 62 }, { i: 0, x: 108 }, { i: 2, x: 212 }, { i: 3, x: 258 }].map(({ i, x }) => {
    const c = atHome(pal(cast, i)), left = x < 160, dir = left ? 1 : -1, won = left === win, u = unitX(c)
    const effort = Math.sin(t * 9 + i * 1.3)
    // 발: 버틸 때는 제자리, 확 당겨질 때 이긴 쪽은 뒤로 물러서고 진 쪽은 앞으로 미끄러짐
    const drag = (mid - 160 - wob) * (won ? 0.8 : 1)
    const foot = x + drag, hip = foot + wob * 0.8 + (won ? 0 : dir * 10 * seg(t, R - 0.15, LET)) - dir * 1.2 * effort
    const rel = ((foot - hip) * dir) / u // 발 기준이 엉덩이보다 얼마나 앞인지
    const slack = won ? 0 : seg(t, R - 0.15, LET) // 진 쪽은 끌려가며 몸이 앞으로 쏠림
    const h = 57 - 2.5 * effort + 5 * slack
    const brace: SidePose = { lean: -20 - 2 * effort + 46 * slack, head: 12 - 24 * slack, armN: [70, 20], armF: [70, 10], legN: legTo(rel + 27 - 20 * slack, h), legF: legTo(rel - 1 - 22 * slack, h, 14 * slack) }
    return { c, i, left, dir, won, hip, brace }
  })
  // 줄 높이: 두 팀 허리~가슴 사이의 평균 (키가 달라도 줄은 곧게)
  const level = folk.reduce((s, f) => s + bodyAt(f.c, { ...f.brace, lean: -20, head: 0 }, 58, 95, f.hip, GROUND, !f.left)[1], 0) / 4
  // 줄이 땅에 떨어지는 정도: 놓친 쪽 끝부터 처지고, 이긴 쪽이 손을 놓으면 다 떨어짐
  const lose = ease.bounce(seg(t, LET, LET + 0.45)), drop = ease.bounce(seg(t, LET + 0.4, LET + 0.85))
  const ropeY = (x: number) => { const far = Math.min(1, Math.max(0, (win ? x - 110 : 210 - x) / 70)); return level + (GROUND + 7 + 2.5 * Math.sin(x * 0.07) - level) * Math.max(drop, lose * far) }
  const people = folk.map((f) => {
    const flip = !f.left, held = t < LET + (f.won ? 0.4 : 0)
    // 두 손: 어깨에서 조금 앞(가까운 손)과 더 앞(먼 손)의 줄 위
    const [sx] = bodyAt(f.c, f.brace, 50, 79, f.hip, GROUND, flip), k = unitX(f.c)
    const gN: Pt = [sx + f.dir * 17 * k, level], gF: Pt = [sx + f.dir * 30 * k, level]
    const grip = aimArm(f.c, aimArm(f.c, f.brace, f.hip, GROUND, flip, gN), f.hip, GROUND, flip, gF, true)
    let pose = grip, x = f.hip, dy = 0
    if (!held) {
      const s = seg(t, LET, LET + 0.38), after = seg(t, LET + 0.4, LET + 0.75)
      if (f.won) {
        pose = mixPose(grip, HOORAY(t + f.i * 0.4), ease.out(after))
        dy = g !== 1 || !f.left ? Math.abs(Math.sin((t - LET) * 6.5)) * 6 * after : 0
      } else {
        const end = g === 1 ? PANT : ALL_FOURS, breathe = Math.sin(t * 6)
        pose = mixPose(grip, { ...end, lean: end.lean! + 2 * breathe, head: end.head! + 3 * breathe }, ease.in(s))
        x += f.dir * 8 * ease.out(s)
      }
    }
    const y = GROUND - dy, expr = t < R - 0.1 ? 'normal' : f.won ? 'happy' : t < LET + 0.3 ? 'surprised' : 'tired'
    return { ...f, pose, x, y, flip, held, expr, el: <Actor key={f.i} c={f.c} x={x} y={y} pose={pose} flip={flip} expr={t < R - 0.1 ? 'tired' : expr as 'happy'} noCane /> }
  })
  // 줄이 지나는 점: 왼쪽 끝(땅) → 왼쪽 팀 → 오른쪽 팀 → 오른쪽 끝(땅)
  const L = people[0], Rr = people[3], tail = (p: typeof L): Pt[] => { const b = -p.dir, hx = p.hip + b * 10; return [[hx, level + 3], [hx + b * 9, level + 16], [hx + b * 15, GROUND - 3], [hx + b * 30, GROUND + 4]] }
  const pts: Pt[] = [...tail(L).reverse(), [mid, level], ...tail(Rr)].map(([x, y]) => [x, y + (ropeY(x) - level) * (1 - Math.min(1, Math.max(0, (y - level) / (GROUND - level))))])
  const body: Pt[] = Array.from({ length: 13 }, (_, i) => { const x = pts[3][0] + ((pts[5][0] - pts[3][0]) * i) / 12; return [x, ropeY(x)] })
  const d = `M${pts[0]} Q${pts[1]} ${pts[2]} T${body[0]} L${body.slice(1).join(' L')} M${pts[8]} Q${pts[7]} ${pts[6]} T${body[12]}`
  const rope = <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth="6" /><path d={d} stroke="#DDB47C" strokeWidth="3.6" /><path d={d} stroke="#A9793F" strokeWidth="3.6" strokeDasharray="1.2 4.2" strokeLinecap="butt" /></g>
  const my = ropeY(mid)
  const ribbon = <g transform={`translate(${mid} ${my})`} strokeLinejoin="round" stroke={INK} strokeWidth="1.4"><path d={ropeY(mid) > level + 20 ? 'M-2 1 L-11 5 L-7 7 L-9 10 L1 3Z' : `M-3 1 L${-6 + 2 * Math.sin(t * 7)} 17 L-1 14 L${3 + 2 * Math.sin(t * 7)} 18 L3 1Z`} fill="#E0533F" /><rect x="-4" y="-4" width="8" height="8" rx="2" fill="#E0533F" /></g>
  // 줄을 감싸 쥔 손가락 (줄 위에 덧그림)
  const fingers = people.filter((p) => p.held).flatMap((p) => [true, false].map((far) => {
    const [hx, hy] = handAt(p.c, p.pose, p.x, p.y, p.flip, far), s = unitX(p.c) / 0.62
    return <g key={`${p.i}${far}`} transform={`translate(${hx} ${hy}) scale(${s * p.dir} ${s})`} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"><rect x="-4" y="-4.2" width="8" height="8.6" rx="3" fill={p.c.outfit.skin} /><path d="M-1.4 -1.4 V3.6 M1.4 -1.4 V3.6" strokeWidth="0.9" /></g>
  }))
  const meP = people.find((p) => p.i === 0)!
  const low = !win && t > LET ? ease.in(seg(t, LET, LET + 0.38)) : 0
  const me: TugMe = { x: low > 0.5 ? meP.x + 46 * unitX(meP.c) : meP.x, y: meP.y, top: low > 0.5 ? GROUND - headH(meP.c) * 0.66 : meP.y - headH(meP.c), hand: [0, 0], flip: false, el: null }
  const lying = t > LET + 0.4
  return {
    me,
    el: (
      <g>
        <SchoolYard />
        {/* 땅에 그은 가운데 선과 이기는 선 */}
        {[-34, 0, 34].map((x) => <path key={x} d={`M${160 + x + 3} ${GROUND - 4} L${160 + x - 5} ${GROUND + 16}`} stroke={x ? '#fff' : '#E0533F'} strokeWidth="3" opacity="0.85" strokeLinecap="round" />)}
        {lying && <>{rope}{ribbon}</>}
        {people.filter((p) => !p.won).map((p) => <g key={p.i} transform={`translate(${p.x + p.dir * 12} ${GROUND}) scale(0.6)`}><Dust t={t} t0={p.i % 3 ? R : LET + 0.3} x={0} y={0} /></g>)}
        {people[0].el}{people[3].el}{people[1].el}{people[2].el}
        {!lying && <>{rope}{ribbon}</>}
        {fingers}
      </g>
    ),
  }
}
