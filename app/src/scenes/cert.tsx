// 장면: 자격증 합격 (좋은 일, 어른, 11초, 11-30 다시: 공부 대신 시험장에서 시험 → 집에서 기다리다 휴대폰으로 합격 통보)
// 국가기술자격 시험장, 감독관 앞에서 연필로 답을 씀 → "다 풀었다…!" → 하얗게 바뀌어 며칠 뒤 집 식탁
// → 휴대폰을 앞에 두고 손가락으로 톡톡 "언제 발표하지…" → "띠링!" → 폰을 눈앞으로 → 화면 크게 '합격' → 벌떡 만세 "붙었다!!" 꽃가루 → "공부한 보람이 있네!"
import { Actor, GROUND, H, headH, W, type SceneDef } from './Stage'
import { ExamHall, Kitchen } from './Backdrops6'
import { SideChair } from './Props4'
import { PhoneZoom } from './Props5'
import { Table } from './Props'
import { Phone } from './Props2'
import { Bang, Bubble, Sparkle, Sweat } from './Fx'
import { Confetti } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { CHEER, SIT_LEGS, sitLift, STAND } from './poses'
import { TEACHER } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const DONE = 3.0, CUT = 4.4, RING = 6.4, LOOK = 6.9, YAY = 8.2, PROUD = 9.4
const ME_X = 120

export const cert: SceneDef = {
  id: 'cert',
  dur: 11,
  still: LOOK + 0.5,
  draw: (t, cast) => {
    const me = cast[0]
    const lift = sitLift(me, 30)
    if (t < CUT) {
      // ── 시험장 ──
      const white = seg(t, CUT - 0.35, CUT)
      const write = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 18, head: 18, armN: [70 + 4 * Math.sin(tt * 11), 46 + 6 * Math.sin(tt * 15)], armF: [66, 44] })
      const done: SidePose = { ...SIT_LEGS, lean: -6, head: -8, armN: [30, 50], armF: [24, 50] }
      const pose = poseAt(t, [[0, write], [DONE - 0.2, write], [DONE, done]])
      const top = GROUND - lift - (headH(me) - 22)
      const board = <g fill="#FFFFFF"><text x="60" y="16" textAnchor="middle" fontSize="7.4">자격증 실기 시험</text><text x="60" y="32" textAnchor="middle" fontSize="6.4">09:00 ~ 11:30</text><text x="60" y="46" textAnchor="middle" fontSize="5.6" fill="#F2C230">남은 시간 10분</text></g>
      return (
        <g>
          <ExamHall board={board} />
          <Actor c={TEACHER} x={250} flip pose={{ ...STAND, armN: [40, 100], armF: [36, 104] }} expr="normal" />
          <SideChair x={ME_X - 4} y={GROUND} h={30} color="#5E6A86" />
          {/* 수험자 책상 (수험표) */}
          <rect x={ME_X + 12} y={GROUND - 40} width="54" height="5" rx="1.5" fill="#C9B08A" stroke={INK} strokeWidth="1.6" />
          <path d={`M${ME_X + 16} ${GROUND - 35} V${GROUND} M${ME_X + 62} ${GROUND - 35} V${GROUND}`} stroke={INK} strokeWidth="2.6" />
          <rect x={ME_X + 38} y={GROUND - 46} width="18" height="6" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" /><text x={ME_X + 47} y={GROUND - 41.6} textAnchor="middle" fontSize="3.6" fill={INK}>수험표</text>
          <rect x={ME_X + 18} y={GROUND - 41.6} width="18" height="1.6" fill="#FFFDF5" stroke={INK} strokeWidth="0.5" />
          <Actor c={me} x={ME_X} y={GROUND - lift} pose={pose} expr={t < DONE ? 'normal' : 'happy'} noCane holding={t < DONE ? <path d="M0 0 L5 9" stroke="#F2C230" strokeWidth="2.4" strokeLinecap="round" /> : undefined} />
          {t > 1 && t < DONE && <Sweat t={t} t0={1} x={ME_X + 20} y={top + 16} />}
          <Bubble t={t} t0={DONE + 0.1} t1={CUT} at={ME_X} y={top - 12} text="다 풀었다…!" />
          <rect width={W} height={H} fill="#fff" opacity={white} />
        </g>
      )
    }
    // ── 며칠 뒤 집 식탁 ──
    const white = 1 - seg(t, CUT, CUT + 0.35)
    const seated = t < YAY
    const tap = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 10, head: 12, armN: [64, 40 + 6 * Math.max(0, Math.sin(tt * 16))], armF: [58, 50] })
    const look: SidePose = { ...SIT_LEGS, lean: 0, head: 2, armN: [100, 30], armF: [40, 50] }
    const show: SidePose = { ...STAND, head: -8, armN: [140, 20], armF: [120, 26] }
    const pose = seated ? poseAt(t, [[CUT, tap], [RING, tap], [RING + 0.3, look]]) : poseAt(t, [[YAY, CHEER], [PROUD - 0.2, CHEER], [PROUD, show]])
    const meY = seated ? GROUND - lift : GROUND - Math.max(0, Math.sin(seg(t, YAY, YAY + 0.5) * Math.PI)) * 12
    const meX = seated ? ME_X : keys(t, [[YAY, ME_X], [YAY + 0.5, ME_X - 14]])
    const expr = pick<Expr>(t, [[CUT, 'normal'], [RING, 'surprised'], [YAY, 'happy']])
    const zoom = ease.back(seg(t, LOOK, LOOK + 0.35)) * (1 - seg(t, PROUD - 0.4, PROUD))
    const top = seated ? meY - (headH(me) - 22) : GROUND - headH(me)
    const phoneInHand = t > RING + 0.2
    return (
      <g>
        <Kitchen />
        <SideChair x={ME_X - 4} y={GROUND} h={30} color="#C98B55" />
        <Table x={ME_X + 52} y={GROUND} w={74} h={40} color="#D9B080" />
        {/* 식탁 위: 물컵 · (손에 들기 전) 휴대폰 */}
        <g transform={`translate(${ME_X + 74} ${GROUND - 40})`}><path d="M-3 0 L-4 -10 H4 L3 0Z" fill="#DDEFF8" stroke={INK} strokeWidth="0.9" /></g>
        {!phoneInHand && <rect x={ME_X + 30} y={GROUND - 42} width="14" height="2.4" rx="1" fill="#2A2A30" stroke={INK} strokeWidth="0.6" />}
        <Actor c={me} x={meX} y={meY} pose={pose} expr={expr} noCane holding={phoneInHand ? <g transform={seated ? 'rotate(-80)' : 'rotate(160)'}><Phone /></g> : undefined} />
        <Bang t={t} t0={RING} x={ME_X + 40} y={GROUND - 58} text="띠링!" size={13} color="#5E8FC9" dur={0.8} />
        <PhoneZoom x={244} y={70} k={zoom} app="자격증 발표" title="최종 결과" big="합격" sub="축하합니다!" color="#2E8A5A" />
        <Confetti t={t} t0={YAY} n={26} dur={3} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={PROUD + 0.2 + d} x={meX + 12 + i * 10} y={top - 10 + i * 4} />)}
        <Bubble t={t} t0={CUT + 0.5} t1={RING} at={ME_X} y={top - 12} text="언제 발표하지…" size={12} />
        <Bubble t={t} t0={YAY + 0.2} t1={PROUD - 0.1} at={meX} y={top - 12} text="붙었다!!" />
        <Bubble t={t} t0={PROUD + 0.1} t1={10.9} at={meX} y={top - 12} text="공부한 보람이 있네!" size={12} />
        <rect width={W} height={H} fill="#fff" opacity={white} />
      </g>
    )
  },
}
