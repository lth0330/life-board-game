// 장면: 도박중독 (안 좋은 일, 어른·노인, 11초, 11-30). 사건 문장으로 둘 중 하나
// 복권: 밤, '로또 명당' 복권방에서 복권 다발을 들고 나옴 "이번엔 진짜…!" → 긁을 때마다 "꽝" → 찢어 버린 복권이 발밑에 쌓임
//   → 지갑을 열자 텅 비어 나방만 펄럭 → 보도 턱에 쪼그려 머리 감쌈 · 먹구름 "그만해야 하는데…"
// 카지노: 슬롯머신 앞 의자에 앉아 레버를 당길 때마다 '꽝' (칩 더미가 줄어듦) "한 판만 더…" → 마지막 칩까지 → 고개 푹 "다 잃었네…"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Casino, LotteryShop, SlotMachine } from './Backdrops8'
import { Stool } from './Props'
import { Wallet } from './Props2'
import { Bang, Bubble, Sweat } from './Fx'
import { Gloom } from './Fx2'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, HOLD_HEAD, SIT_LEGS, sitLift, SQUAT, STAND } from './poses'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

/** 복권 한 장 (긁는 칸 · 숫자). scratched 0~1 = 은박이 벗겨짐 */
function Ticket({ scratched = 0 }: { scratched?: number }) {
  return (
    <g strokeLinejoin="round">
      <rect x="-9" y="-14" width="18" height="14" rx="1" fill="#FFF3C0" stroke={INK} strokeWidth="1" />
      <rect x="-9" y="-14" width="18" height="3.4" fill="#E0533F" />
      <rect x="-7" y="-9" width="14" height="7" fill="#FFFFFF" />
      {scratched > 0.5 && <text y="-3.4" textAnchor="middle" fontSize="5.4" fill="#2E4A7A">꽝</text>}
      <rect x="-7" y="-9" width={14 * (1 - scratched)} height="7" fill="#B8BCC6" />
    </g>
  )
}

const CYCLES = [1.4, 2.9, 4.4] // 긁기 시작

export const gambling: SceneDef = {
  id: 'gambling',
  dur: 11,
  still: 3.4,
  draw: (t, cast, text) => {
    const me = cast[0]
    const casino = /카지노/.test(text)
    const top = GROUND - headH(me)
    if (casino) {
      // ── 카지노 (노년) ──
      const SX = 196, MX = 150, lift = sitLift(me, 30)
      const pulls = [0.8, 2.6, 4.4, 6.2]
      const lever = Math.max(...pulls.map((p) => Math.max(0, Math.sin(seg(t, p, p + 0.5) * Math.PI))))
      const reels = (i: number) => {
        const last = pulls.filter((p) => t > p).length
        const spinning = pulls.some((p) => t > p && t < p + 0.9)
        return spinning ? ['7', '♥', '★', '◆'][Math.floor(t * 20 + i) % 4] : [['7', '♥', '★'], ['★', '7', '◆'], ['♥', '◆', '7'], ['7', '7', '★']][Math.max(0, last - 1)][i]
      }
      const pull = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 10, armN: [96 - 30 * lever, 20], head: 4 + Math.sin(tt * 2), armF: [40, 50] })
      const slump: SidePose = { ...SIT_LEGS, lean: 30, head: 26, armN: [30, 30], armF: [24, 30] }
      const mePose = poseAt(t, [[0, pull], [7.4, pull], [8, slump]])
      const expr = pick<Expr>(t, [[0, 'happy'], [1.8, 'surprised'], [3.6, 'normal'], [5.4, 'surprised'], [7.2, 'sad']])
      const chips = Math.max(0, 6 - pulls.filter((p) => t > p).length * 1.5)
      const ty = GROUND - lift - (headH(me) - 22)
      return (
        <g>
          <Casino t={t} />
          <Stool x={MX - 4} y={GROUND} h={30} color="#C9A24A" />
          <SlotMachine x={SX} y={GROUND} reels={[0, 1, 2].map(reels)} lever={lever} />
          {/* 칩 더미 (기계 받침 위) */}
          <g transform={`translate(${SX - 14} ${GROUND - 40})`}>{Array.from({ length: Math.ceil(chips) }, (_, i) => <ellipse key={i} cx="0" cy={-i * 2.4} rx="5" ry="1.8" fill={['#E0533F', '#2E6FD8', '#F2C230'][i % 3]} stroke={INK} strokeWidth="0.6" />)}</g>
          <Actor c={me} x={MX} y={GROUND - lift} pose={mePose} expr={expr} noCane caneLean />
          {pulls.map((p, i) => <Bang key={i} t={t} t0={p + 0.9} x={SX} y={GROUND - 108} text="꽝" size={14} color="#5E8FC9" dur={0.6} />)}
          {t > 4 && <Sweat t={t} t0={4} x={MX + 18} y={ty + 16} dur={2} />}
          <Gloom t={t} t0={8.2} x={MX} y={ty - 24} />
          <Bubble t={t} t0={2.0} t1={4.2} at={MX} y={ty - 12} text="한 판만 더…" />
          <Bubble t={t} t0={5.6} t1={7.6} at={MX} y={ty - 12} text="이번엔 꼭 터진다!" size={12} />
          <Bubble t={t} t0={8.6} t1={10.9} at={MX} y={ty - 60} text="다 잃었네…" />
        </g>
      )
    }
    // ── 복권방 (청년·중년) ──
    const g = gaitOf(me)
    const meX = keys(t, [[0, 196], [1.2, 130]], ease.out)
    const scratching = CYCLES.some((c) => t > c && t < c + 0.8)
    const scratch = (tt: number): SidePose => ({ ...STAND, lean: 8, head: 16, armN: [70, 50 + 8 * Math.sin(tt * 30)], armF: [64, 56] })
    const hold: SidePose = { ...STAND, head: 10, armN: [64, 56], armF: [60, 60] }
    const tear: SidePose = { ...STAND, head: 14, armN: [40, 30], armF: [-4, 10] }
    const wallet: SidePose = { ...STAND, head: 16, armN: [70, 44], armF: [64, 48] }
    const mePose = t < 1.2 ? g.pose(t) : poseAt(t, [[1.2, hold], ...CYCLES.flatMap((c): [number, SidePose | ((x: number) => SidePose)][] => [[c, scratch], [c + 0.8, scratch], [c + 1.0, hold], [c + 1.2, tear], [c + 1.4, hold]]), [6.0, hold], [6.3, wallet], [7.2, wallet], [7.5, SQUAT], [7.9, { ...SQUAT, ...HOLD_HEAD(t), legN: SQUAT.legN, legF: SQUAT.legF, lean: 30 }]])
    const expr = pick<Expr>(t, [[0, 'happy'], [2.2, 'surprised'], [2.6, 'normal'], [3.8, 'surprised'], [5.2, 'sad'], [6.6, 'surprised'], [7.4, 'sad']])
    const curTicket = CYCLES.findIndex((c) => t > c - 0.2 && t < c + 1.2)
    const scr = curTicket >= 0 ? seg(t, CYCLES[curTicket], CYCLES[curTicket] + 0.8) : 0
    const torn = CYCLES.filter((c) => t > c + 1.2).length
    const meY = GROUND
    return (
      <g>
        <LotteryShop />
        {/* 발밑에 쌓인 찢은 복권 */}
        {Array.from({ length: torn * 2 }, (_, i) => <g key={i} transform={`translate(${meX + 18 + (i % 3) * 8 - 6} ${GROUND - 1}) rotate(${(i * 47) % 60 - 30}) scale(0.6)`}><Ticket scratched={1} /></g>)}
        <Actor c={me} x={meX} y={meY} pose={mePose} expr={expr} noCane caneLean
          holding={t < 6.0 ? <g transform="scale(1.4)"><Ticket scratched={scratching ? scr : curTicket >= 0 ? 1 : 0} /></g> : t < 7.4 ? <g transform="scale(1.5)"><Wallet /></g> : undefined} />
        {/* 지갑에서 나방 한 마리 */}
        {t > 6.6 && t < 8.4 && (() => { const k = seg(t, 6.6, 8.4); return <g transform={`translate(${meX + 26 + k * 50} ${GROUND - 70 - k * 50})`}><path d={`M0 0 q-5 ${-4 - 3 * Math.sin(t * 30)} -8 0 q3 3 8 0 q5 ${-4 - 3 * Math.sin(t * 30)} 8 0 q-3 3 -8 0Z`} fill="#C9C2B4" stroke={INK} strokeWidth="0.6" /></g> })()}
        {CYCLES.map((c, i) => <Bang key={i} t={t} t0={c + 0.8} x={meX + 30} y={top - 4} text="꽝!" size={14} color="#5E8FC9" dur={0.6} />)}
        {t > 3 && t < 7.4 && <Sweat t={t} t0={3} x={meX - 18} y={top + 14} dur={2.2} />}
        <Gloom t={t} t0={8.2} x={meX} y={top - 6} />
        <Bubble t={t} t0={0.3} t1={1.6} at={meX} y={top - 12} text="이번엔 진짜…!" />
        <Bubble t={t} t0={4.6} t1={5.9} at={meX} y={top - 12} text="한 장만 더…" />
        <Bubble t={t} t0={6.5} t1={7.6} at={meX} y={top - 12} text="어… 돈이…" />
        <Bubble t={t} t0={8.6} t1={10.9} at={meX} y={top + 10} text="그만해야 하는데…" size={12} />
      </g>
    )
  },
}
