// 장면: 대학 시험 (청년, 10.5초, 11-28). 강의실, 시험지를 받고 열심히 풂 (펜이 움직임, 시계 째깍) → 종료 종 "그만!"
// → 며칠 뒤 집 소파에서 휴대폰 알림 '성적 공개' → 확인해 보니 'A+' / 'F' 엎드려 먹구름 (11-30 사용자: 시험 보자마자 점수가 나오면 어색함)
import { Actor, GROUND, H, headH, W, type SceneDef } from './Stage'
import { LectureHall, SchoolChair, SchoolDesk } from './Backdrops4'
import { LivingRoom } from './Backdrops6'
import { SideSofa } from './Props2'
import { PhoneZoom } from './Props5'
import { Phone } from './Props2'
import { ExamPaper, Pen } from './Props4'
import { Bang, Bubble, Sparkle, Sweat } from './Fx'
import { Gloom } from './Fx2'
import { ease, pick, poseAt, seg } from './kit'
import { SIT_LEGS, sitLift } from './poses'
import { pal } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const BELL = 4.0, CUT = 5.4, RING = 6.4, LOOK = 7.0, REACT = 8.0
const MEX = 150, LIB_X = 120

export const exam: SceneDef = {
  id: 'exam',
  dur: 11,
  still: LOOK + 0.5,
  draw: (t, cast, text) => {
    const me = cast[0], a = pal(cast, 1)
    const good = !/망쳤/.test(text)
    const write = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 18, head: 18, armN: [70 + 4 * Math.sin(tt * 11), 50 + 6 * Math.sin(tt * 15)], armF: [66, 46] })
    const think = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 6, head: -6, armN: [64, 120 + 4 * Math.sin(tt * 3)], armF: [60, 50] })
    if (t < CUT) {
      // ── 시험 중 (강의실) → 종 "그만!" → 펜 내려놓고 "휴… 끝났다" ──
      const lift = sitLift(me, 26)
      const white = seg(t, CUT - 0.35, CUT)
      const mePose = poseAt(t, [[0, write], [1.6, write], [1.8, think], [2.6, think], [2.8, write], [BELL, write], [BELL + 0.3, { ...SIT_LEGS, lean: -8, head: -10, armN: [30, 50], armF: [24, 50] }]])
      const expr = pick<Expr>(t, [[0, 'normal'], [1.8, 'surprised'], [2.8, 'normal'], [BELL, 'surprised'], [BELL + 0.5, 'happy']])
      const top = GROUND - lift - (headH(me) - 22)
      return (
        <g>
          <LectureHall />
          <SchoolChair x={244} y={GROUND - 8} h={26} back="left" />
          <Actor c={a} x={248} y={GROUND - sitLift(a, 26) - 8} size={56} pose={write(t + 1)} expr="normal" noCane holding={t < BELL ? <Pen /> : undefined} />
          <SchoolDesk x={270} y={GROUND - 8} />
          <SchoolChair x={MEX - 4} y={GROUND} h={26} back="left" />
          <Actor c={me} x={MEX} y={GROUND - lift} pose={mePose} expr={expr} noCane holding={t < BELL ? <Pen /> : undefined} />
          <SchoolDesk x={MEX + 22} y={GROUND} />
          <g transform={`translate(${MEX + 24} ${GROUND - 38}) scale(0.9 0.22)`}><ExamPaper /></g>{/* 7차: 시험지는 책상 위에 눕혀 */}
          <Bang t={t} t0={BELL} x={90} y={70} text="따르릉" size={14} color="#E0533F" dur={1} />
          {t > 1.8 && t < 2.6 && <Sweat t={t} t0={1.8} x={MEX + 20} y={top + 18} />}
          <Bubble t={t} t0={BELL + 0.1} t1={BELL + 0.6} at={90} y={50} text="그만!" />
          <Bubble t={t} t0={BELL + 0.6} t1={CUT} at={MEX + 2} y={top - 12} text="휴… 끝났다" />
          <rect width={W} height={H} fill="#fff" opacity={white} />
        </g>
      )
    }
    // ── 며칠 뒤 집 거실 소파 (7차: 도서관 말고 집): 휴대폰 알림 "성적 공개" → 확인 → A+ (조용히 기뻐함) / F (엎드림) ──
    const lift = sitLift(me, 30)
    const white = 1 - seg(t, CUT, CUT + 0.35)
    const read: SidePose = { ...SIT_LEGS, lean: 14, head: 16, armN: [62, 50], armF: [58, 54] }
    const look: SidePose = { ...SIT_LEGS, lean: 2, head: 2, armN: [100, 30], armF: [40, 50] } // 폰을 눈앞으로
    const yay = (tt: number): SidePose => ({ ...SIT_LEGS, lean: -4, head: -6, armN: [80, 120 + 6 * Math.sin(tt * 14)], armF: [76, 124] }) // 주먹 불끈
    const down: SidePose = { ...SIT_LEGS, lean: 40, head: 30, armN: [86, 100], armF: [82, 100] }
    const mePose = poseAt(t, [[CUT, read], [RING, read], [RING + 0.3, look], [REACT - 0.1, look], [REACT, good ? yay : down]])
    const expr = pick<Expr>(t, [[CUT, 'normal'], [RING, 'surprised'], [LOOK + 0.4, good ? 'surprised' : 'sad'], [REACT, good ? 'happy' : 'sad']])
    const zoom = ease.back(seg(t, LOOK, LOOK + 0.35)) * (1 - seg(t, REACT + 1.4, REACT + 1.8))
    const top = GROUND - lift - (headH(me) - 22)
    return (
      <g>
        <LivingRoom />
        <SideSofa x={LIB_X - 6} y={GROUND} color="#5E8FC9" pillow="#F7D36A" />
        <Actor c={me} x={LIB_X} y={GROUND - lift} pose={mePose} expr={expr} noCane holding={t > RING + 0.2 && t < REACT + (good ? 0 : 99) ? <g transform="rotate(-80)"><Phone /></g> : undefined} />
        <Bang t={t} t0={RING} x={LIB_X + 30} y={top + 6} text="띠링" size={12} color="#5E8FC9" dur={0.7} />
        <PhoneZoom x={246} y={70} k={zoom} app="학교 포털" title="2학기 성적 공개" big={good ? 'A+' : 'F'} sub={good ? '전공 수학' : '재수강 대상'} color={good ? '#2E6FD8' : '#C2452D'} />
        {good && [0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={REACT + d} x={LIB_X - 16 + i * 14} y={top - 4 + i * 4} />)}
        {!good && <Gloom t={t} t0={REACT + 0.3} x={LIB_X + 4} y={top - 20} />}
        <Bubble t={t} t0={REACT + 0.3} t1={10.9} at={LIB_X} y={top - 12} text={good ? '해냈다!!' : '망했다…'} size={12} />
        <rect width={W} height={H} fill="#fff" opacity={white} />
      </g>
    )
  },
}
