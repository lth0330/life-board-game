// 장면: 찬스 카드 · 방해 카드 받기 (11-30, 10차 다시 10초)
// 10차: 배경이 하늘·칸 줄뿐이었고 4초부터 끝까지 같은 그림, '다시 굴리기'인데 주사위도 안 나왔음
// → 보드게임 세상(큰 주사위·말·골인 성·칸마다 그림) · 칸 길을 걸어와 '?' 칸에 섬 → 칸이 빛나며 카드가 빙글빙글 솟아오름 → 손으로 잡아 뒤집음
// → 찬스: 번쩍 들어 "찬스 카드! ○○!" → 쓰는 모습을 생각 구름으로(주사위 다시 굴림·방패·부적·쿠폰) → 가방 칸에 쏙 → 신나게 다음 칸으로
// → 방해: 씩 웃음 "후후… ○○" → 생각 구름(소곤소곤 소문·주가 ↓·하트 금·소송 땅땅) → 등 뒤로 숨겨 가방에 → 살금살금 다음 칸으로
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { GameCard } from './Backdrops8'
import { BoardWorld, ThinkCloud } from './Backdrops14'
import { Bubble, Sparkle } from './Fx'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { aimArm, gaitOf, handAt, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const WALK0 = 0.2, ARRIVE = 1.6, POP = 1.8, CATCH = 2.8, FLIP = 3.2, SHOW = 3.8, THINK = 5.0, THINK_END = 7.4, BAG = 7.6, BAG_IN = 8.2, GO = 8.6
const X0 = 40, ME_X = 150, X1 = 230, TILE = 4, TILE_X = TILE * 38 - 6 + 17

/** 생각 구름 안: 카드를 쓰는 모습 (u = 생각 시작 뒤 지난 시간) */
function CardEffect({ name, u }: { name: string; u: number }) {
  if (/다시 굴리기/.test(name)) {
    // 주사위 두 번: 1 → (굴러서) 6
    const rolling = u > 0.6 && u < 1.4
    const n = u < 0.6 ? 1 : rolling ? 1 + Math.floor(u * 12) % 6 : 6
    const pips: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-4, -4], [4, 4]], 3: [[-4, -4], [0, 0], [4, 4]], 4: [[-4, -4], [4, -4], [-4, 4], [4, 4]], 5: [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]], 6: [[-4, -5], [4, -5], [-4, 0], [4, 0], [-4, 5], [4, 5]] }
    return <g><g transform={`translate(${-8 + (rolling ? Math.sin(u * 20) * 6 : 0)} ${rolling ? -Math.abs(Math.sin(u * 10)) * 6 : 0}) rotate(${rolling ? u * 400 : 0})`}><rect x="-10" y="-10" width="20" height="20" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />{pips[n].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.9" fill={n === 1 ? '#E0533F' : INK} />)}</g>{u > 1.5 && <text x="20" y="4" fontSize="9" fill="#E0533F">6!</text>}{u < 0.6 && <text x="16" y="4" fontSize="8" fill="#5E8FC9">또!</text>}</g>
  }
  if (/방해 막기/.test(name)) {
    const hit = seg(u, 0.4, 1.0)
    return <g><path d="M-14 -14 Q-4 -16 0 -18 Q4 -16 14 -14 V0 Q14 12 0 18 Q-14 12 -14 0Z" fill="#5E8FC9" stroke={INK} strokeWidth="1.4" /><path d="M0 -12 V12 M-9 -2 H9" stroke="#FFE27A" strokeWidth="2" /><g transform={`translate(${30 - hit * 14 + seg(u, 1.0, 1.6) * 16} ${-8 - seg(u, 1.0, 1.6) * 8}) rotate(${seg(u, 1.0, 1.6) * 90}) scale(0.5)`}><GameCard name="" bad flip={1} /></g>{u > 1.0 && u < 1.6 && <text x="10" y="-12" fontSize="8" fill="#E0533F">팅!</text>}</g>
  }
  if (/부적/.test(name)) {
    const glow = 0.5 + 0.5 * Math.sin(u * 6)
    return <g><circle r="16" fill="#FFE27A" opacity={0.25 * glow} /><rect x="-7" y="-14" width="14" height="26" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><path d="M-4 -8 h8 M0 -8 V8 M-4 2 L0 8 L4 2" stroke="#C2452D" strokeWidth="1.4" fill="none" />{[[-24, -8], [22, -6], [-20, 10], [24, 10]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.sin(u * 5 + i)})`} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#FFE27A" stroke={INK} strokeWidth="0.4" />)}</g>
  }
  if (/쿠폰/.test(name)) {
    const stamp = seg(u, 0.6, 0.8)
    return <g><path d="M-26 -10 H14 L22 0 L14 10 H-26Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><circle cx="16" cy="0" r="2" fill="none" stroke={INK} strokeWidth="0.8" /><text x="-8" y="3" textAnchor="middle" fontSize="8" fill={INK} textDecoration={stamp > 0.5 ? 'line-through' : undefined}>10만</text>{stamp > 0.01 && <g transform={`translate(-2 -2) rotate(-14) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}><rect x="-14" y="-7" width="28" height="13" rx="2" fill="none" stroke="#E0533F" strokeWidth="1.6" /><text y="3" textAnchor="middle" fontSize="8" fill="#E0533F">50%↓</text></g>}</g>
  }
  if (/소문/.test(name)) {
    // 두 사람이 소곤소곤 → 말이 퍼짐
    const head = (x: number, c: string) => <g transform={`translate(${x} 4)`}><circle r="7" fill="#F4D9A8" stroke={INK} strokeWidth="1" /><path d="M-7 -1 Q-6 -9 0 -8 Q6 -9 7 -1 Q4 -5 0 -5 Q-4 -5 -7 -1Z" fill={c} stroke={INK} strokeWidth="0.8" /><path d="M-6 9 Q0 6 6 9 V14 H-6Z" fill={c} /></g>
    return <g>{head(-14, '#3A2A1A')}{head(12, '#6A4A2A')}<path d="M-6 -2 q4 -3 8 0" stroke={INK} strokeWidth="0.8" fill="none" />{[0, 1, 2].map((i) => { const k = ((u * 0.8 + i * 0.33) % 1); return <text key={i} x={-4 + k * 30} y={-8 - k * 8} fontSize="6" fill="#8A5AAA" opacity={1 - k}>소곤</text> })}</g>
  }
  if (/주가/.test(name)) {
    const k = seg(u, 0.3, 1.4)
    const pts = [[-26, -6], [-14, -10], [-4, -4], [6, -8]]
    const end: [number, number] = [6 + 20 * k, -8 + 22 * k]
    return <g><rect x="-30" y="-16" width="60" height="32" rx="2" fill="#1E2430" stroke={INK} strokeWidth="1" /><path d={`M${pts.map((p) => p.join(' ')).join(' L')} L${end[0]} ${end[1]}`} stroke={k > 0.2 ? '#4E8FE0' : '#E0533F'} strokeWidth="2" fill="none" strokeLinejoin="round" />{k > 0.5 && <text x="12" y="-4" fontSize="8" fill="#4E8FE0">↓</text>}</g>
  }
  if (/연애/.test(name)) {
    const crack = seg(u, 0.5, 0.9), split = seg(u, 1.1, 1.6) * 5
    const half = (s: number) => <path transform={`translate(${s * split} ${split * 0.6}) rotate(${s * split * 3})`} d={s < 0 ? 'M0 14 L-14 0 Q-20 -12 -8 -13 Q-2 -13 0 -7 L-3 0 L2 6Z' : 'M0 14 L14 0 Q20 -12 8 -13 Q2 -13 0 -7 L-3 0 L2 6Z'} fill="#F2708A" stroke={INK} strokeWidth="1.2" />
    return <g>{crack < 1 ? <g><path d="M0 14 L-14 0 Q-20 -12 -8 -13 Q-2 -13 0 -7 Q2 -13 8 -13 Q20 -12 14 0Z" fill="#F2708A" stroke={INK} strokeWidth="1.2" /><path d={`M0 -7 L${-3 * crack} ${7 * crack - 7} L${2 * crack} ${13 * crack - 7}`} stroke={INK} strokeWidth="1" fill="none" /></g> : <g>{half(-1)}{half(1)}</g>}</g>
  }
  if (/소송/.test(name)) {
    const bang = Math.max(0, Math.sin(u * 7))
    return <g><rect x="-24" y="8" width="30" height="6" rx="1.5" fill="#8A5A34" stroke={INK} strokeWidth="1" /><g transform={`translate(-4 4) rotate(${-40 + bang * 40}) `}><rect x="-1.6" y="-22" width="3.2" height="20" fill="#A86B3C" stroke={INK} strokeWidth="0.7" /><rect x="-8" y="-28" width="16" height="8" rx="2" fill="#6A4428" stroke={INK} strokeWidth="0.9" /></g>{bang > 0.9 && <text x="10" y="-2" fontSize="8" fill="#E0533F">땅!</text>}<rect x="12" y="-14" width="16" height="20" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text x="20" y="-6" textAnchor="middle" fontSize="4.4" fill="#C2452D">소장</text></g>
  }
  return <g transform="scale(0.9)"><GameCard name={name} flip={0} /></g>
}

/** 가방 칸 3개 (게임 가방): 카드가 첫 칸에 쏙 */
function BagSlots({ k, filled, bad }: { k: number; filled: boolean; bad: boolean }) {
  if (k <= 0.01) return null
  return (
    <g transform={`scale(${k})`}>
      <rect x="-36" y="-14" width="72" height="28" rx="6" fill="#FFFDF5" stroke={INK} strokeWidth="1.4" />
      <text x="-30" y="-17" fontSize="7" fill={INK}>가방</text>
      {[0, 1, 2].map((i) => <rect key={i} x={-31 + i * 22} y="-10" width="18" height="20" rx="3" fill="#F2ECDF" stroke="rgba(42,33,24,0.5)" strokeWidth="1" strokeDasharray={i === 0 && !filled ? '2 2' : undefined} />)}
      {filled && <g transform="translate(-22 0) scale(0.42)"><GameCard name="" bad={bad} flip={1} /></g>}
    </g>
  )
}

function cardScene(id: string, bad: boolean) {
  return {
    id,
    dur: 10,
    still: SHOW + 0.6,
    draw: (t: number, cast: Parameters<SceneDefDraw>[1], text: string) => {
      const me = cast[0]
      const name = (text.match(/카드: (.+?) 획득/) ?? [])[1] ?? (bad ? '방해 카드' : '찬스 카드')
      const Y = GROUND - 6
      const top = Y - headH(me)
      const g = gaitOf(me)
      const sneak = bad && t > GO
      const meX = keys(t, [[WALK0, X0], [ARRIVE, ME_X], [GO, ME_X], [10, X1]], ease.linear)
      const walking = (t > WALK0 && t < ARRIVE) || t > GO
      // 카드: 칸에서 빙글빙글 솟아올라 손에 (손 위치를 계산해서 정확히)
      const P: [number, number] = [ME_X + 22, top + headH(me) * 0.16]
      const reach = aimArm(me, { ...STAND, head: -18 }, ME_X, Y, false, P)
      const hold: SidePose = { ...STAND, head: 6, armN: [70, 50], armF: [64, 54] }
      const showUp: SidePose = { ...STAND, head: -10, armN: [150, 20], armF: [-4, 10] }
      const hide: SidePose = { ...STAND, head: -4, armN: [-30, 50], armF: [-26, 50] } // 등 뒤로 숨김
      const think: SidePose = bad ? { ...hide, head: -14 } : { ...STAND, head: -16, armN: [60, 110], armF: [-4, 10] } // 찬스: 턱에 손
      const put: SidePose = { ...STAND, head: -10, armN: [120, 30], armF: [-4, 10] }
      const cheer: SidePose = { ...STAND, head: -10, armN: [160, 10], armF: [150, 10] }
      const pose = walking ? (sneak ? { ...g.pose(t * 0.6), lean: 14, head: 10 } : g.pose(t)) : poseAt(t, [[ARRIVE, STAND], [POP, { ...STAND, head: 10 }], [CATCH - 0.4, { ...STAND, head: -14 }], [CATCH - 0.1, reach], [CATCH + 0.2, reach], [FLIP, hold], [SHOW, hold], [SHOW + 0.3, bad ? hide : showUp], [THINK - 0.2, bad ? hide : showUp], [THINK, think], [THINK_END, think], [BAG, put], [BAG_IN, put], [BAG_IN + 0.2, bad ? hide : cheer]])
      const jump = !walking && !bad && t > BAG_IN && t < GO ? Math.abs(Math.sin((t - BAG_IN) * 8)) * 6 : 0
      const expr = pick<Expr>(t, [[0, 'happy'], [POP, 'surprised'], [CATCH, 'happy'], [SHOW, bad ? 'tease' : 'happy']])
      // 카드 위치
      const k = seg(t, POP, CATCH)
      const cx = keys(t, [[POP, TILE_X], [CATCH, P[0]]], ease.out) + Math.sin(k * 10) * 8 * (1 - k)
      const cy = keys(t, [[POP, GROUND], [POP + 0.6, top - 10], [CATCH, P[1]]], ease.inOut)
      const inHand = t > CATCH && t < BAG
      const behind = bad && inHand && t > SHOW + 0.3 && t < BAG - 0.3
      const flip = seg(t, FLIP, FLIP + 0.5)
      // 가방으로: 손 → 가방 첫 칸
      const BAG_X = ME_X + 74, BAG_Y = top + 6 // 말풍선과 겹치지 않게 오른쪽 옆
      const bagK = ease.back(seg(t, BAG - 0.3, BAG)) * (1 - seg(t, GO + 0.3, GO + 0.7))
      const hand = handAt(me, put, ME_X, Y)
      const fly = seg(t, BAG, BAG_IN)
      const glow = seg(t, ARRIVE - 0.4, POP) * (1 - seg(t, CATCH, CATCH + 0.6))
      const thinkK = ease.back(seg(t, THINK, THINK + 0.4)) * (1 - seg(t, THINK_END - 0.3, THINK_END))
      return (
        <g>
          <BoardWorld dark={bad} glow={glow} tile={TILE} />
          {/* 칸에서 솟는 빛기둥 */}
          {glow > 0.01 && <path d={`M${TILE_X - 14} ${GROUND} L${TILE_X - 6} ${GROUND - 70} H${TILE_X + 6} L${TILE_X + 14} ${GROUND}Z`} fill={bad ? '#C9A8FF' : '#FFE27A'} opacity={0.35 * glow} />}
          {t > POP && t < CATCH && <g transform={`translate(${cx} ${cy}) rotate(${(1 - k) * 720})`}><GameCard name={name} bad={bad} flip={1} /></g>}
          {t > POP && t < CATCH && [0, 1, 2].map((i) => <Sparkle key={i} t={t} t0={POP + i * 0.3} x={cx + (i - 1) * 10} y={cy - 10} s={0.8} />)}
          {/* 방해: 등 뒤로 숨긴 카드는 몸 뒤에 (모서리만 살짝) */}
          {behind && (() => { const [bx, by] = handAt(me, pose, meX, Y, false, true); return <g transform={`translate(${bx - 2} ${by - 6}) rotate(-12)`}><GameCard name="" bad flip={1} /></g> })()}
          <Actor c={me} x={meX} y={Y - jump} pose={pose} expr={expr} noCane caneLean holding={inHand && !behind ? <g transform="translate(0 -2) scale(1.5)"><GameCard name={name} bad={bad} flip={1 - flip} /></g> : undefined} />
          {t > SHOW && t < THINK && !bad && [0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={SHOW + 0.3 + d} x={ME_X + 10 + i * 12} y={top - 30 + i * 6} />)}
          {/* 생각 구름: 카드를 쓰는 모습 */}
          <g transform={`translate(${ME_X + 64} ${top - 4})`}><ThinkCloud k={thinkK} tail="left" dark={bad}><CardEffect name={name} u={t - THINK - 0.3} /></ThinkCloud></g>
          {/* 가방 */}
          <g transform={`translate(${BAG_X} ${BAG_Y})`}><BagSlots k={bagK} filled={t > BAG_IN} bad={bad} /></g>
          {t > BAG && t < BAG_IN && <g transform={`translate(${hand[0] + (BAG_X - 22 - hand[0]) * ease.inOut(fly)} ${hand[1] + (BAG_Y - hand[1]) * ease.inOut(fly) - Math.sin(fly * Math.PI) * 14}) scale(${1.2 - fly * 0.78})`}><GameCard name="" bad={bad} flip={1} /></g>}
          {t > BAG_IN && t < BAG_IN + 0.8 && <Sparkle t={t} t0={BAG_IN} x={BAG_X - 22} y={BAG_Y} />}
          <Bubble t={t} t0={ARRIVE - 0.4} t1={POP + 0.4} at={meX} y={top - 12} text={bad ? '저건 뭐지…?' : '어? 카드 칸이다!'} size={12} />
          <Bubble t={t} t0={SHOW + 0.2} t1={THINK - 0.1} at={ME_X} y={top - 12} text={bad ? `후후… ${name}` : `찬스 카드! ${name}!`} size={name.length > 4 ? 11 : 12} />
          <Bubble t={t} t0={GO + 0.5} t1={9.9} at={meX} y={top - 12} text={bad ? '아껴 둬야지~ 후후' : '가방에 쏙! 가자~'} size={12} />
        </g>
      )
    },
  } satisfies SceneDef
}
type SceneDefDraw = SceneDef['draw']

export const chanceCard: SceneDef = cardScene('chanceCard', false)
export const sabotageCard: SceneDef = cardScene('sabotageCard', true)
