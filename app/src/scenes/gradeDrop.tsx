// 장면: 밤새 게임하다 성적이 떨어졌다 (안 좋은 일, 학생, 11.5초, 11-30 다시: 집에선 교복·가방 없이, 성적은 모니터 대신 종이 성적표)
// 내 방, 밤. 자기 옷 차림으로 게임 (시계 23시 → 새벽 4시, 모니터 불빛) "한 판만 더…" → 하품 · 꾸벅
// → 하얗게 바뀌어 다음 날 교실 (교복) → 선생님이 성적표를 건넴 "요즘 수업 시간에 많이 졸더라?" → 펼쳐 보니 평균 52 (종이 크게)
// → "으악… 52점?!" 머리 감싸기 · 먹구름 → "게임 그만할걸…"
import { Actor, GROUND, H, headH, W, type SceneDef } from './Stage'
import { TeenRoom } from './Backdrops5'
import { Classroom, SchoolChair, SchoolDesk } from './Backdrops4'
import { SideChair } from './Props4'
import { PaperZoom } from './Props5'
import { Bubble, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { Zzz } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import { atHome, TEACHER } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const CUT = 4.8 // 밤 → 교실
const YAWN = 3.0, NOD = 3.8
const GIVE = CUT + 1.4, SEE = CUT + 2.2, OUCH = CUT + 3.2, REGRET = CUT + 4.6
const ME_X = 150, NIGHT_X = 120, MON_X = 186

/** 성적표 (손에 듦): 접은 종이 */
function Report({ open = 0 }: { open?: number }) {
  return <g><rect x="-9" y="-24" width={18 * (0.55 + 0.45 * open)} height="24" fill="#FFFDF7" stroke={INK} strokeWidth="1" /><path d="M-6 -18 h10 M-6 -13 h8 M-6 -8 h10" stroke="#B8B2AA" strokeWidth="0.7" /><text x="-1" y="-19.6" textAnchor="middle" fontSize="3.4" fill="#E0533F">성적표</text></g>
}

export const gradeDrop: SceneDef = {
  id: 'gradeDrop',
  dur: 11.5,
  still: SEE + 0.6,
  draw: (t, cast) => {
    if (t < CUT) {
      // ── 밤: 내 방 게임 ──
      const me = atHome(cast[0])
      const lift = sitLift(me, 28)
      const white = seg(t, CUT - 0.35, CUT)
      const play = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 14, head: 2, armN: [64, 34 - 4 * Math.max(0, Math.sin(tt * 22))], armF: [60, 38 + 4 * Math.sin(tt * 30)] })
      const yawn: SidePose = { ...SIT_LEGS, lean: -10, head: -16, armN: [70, 124], armF: [150, 20] }
      const nod = (tt: number): SidePose => ({ ...play(tt), head: 12 + 10 * Math.max(0, Math.sin(tt * 3.4)), lean: 8 })
      const pose = poseAt(t, [[0, play], [YAWN - 0.2, play], [YAWN, yawn], [NOD - 0.2, yawn], [NOD, nod]])
      const expr = pick<Expr>(t, [[0, 'happy'], [1.6, 'normal'], [YAWN, 'surprised'], [NOD, 'sleep']])
      const hour = keys(t, [[0, 23], [CUT, 28.2]], ease.linear) % 24
      const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor((hour % 1) * 60)).padStart(2, '0')}`
      const top = GROUND - lift - (headH(me) - 22)
      return (
        <g>
          <TeenRoom variant="c" dusk={1} />
          <rect width={W} height={H} fill="#1E2034" opacity="0.35" />
          {/* 디지털 시계 (책상 위 벽) */}
          <g transform="translate(150 34)"><rect x="-22" y="-10" width="44" height="18" rx="4" fill="#2A2A2A" stroke={INK} strokeWidth="1.6" /><text textAnchor="middle" y="4" fontSize="11" fill="#FF6A5A">{clock}</text></g>
          <ellipse cx={MON_X - 30} cy={GROUND - 76} rx="62" ry="40" fill="#7FCBE8" opacity={0.16 + 0.05 * Math.sin(t * 17)} />
          <SideChair x={NIGHT_X - 4} y={GROUND} h={28} color="#5E5A8A" />
          {/* 책상 + 옆에서 본 모니터 (화면은 나를 봄 = 왼쪽) */}
          <rect x={MON_X - 40} y={GROUND - 40} width="70" height="5" rx="1.5" fill="#8A5A34" stroke={INK} strokeWidth="1.8" />
          <path d={`M${MON_X - 36} ${GROUND - 35} V${GROUND} M${MON_X + 26} ${GROUND - 35} V${GROUND}`} stroke={INK} strokeWidth="3" />
          <path d={`M${MON_X + 2} ${GROUND - 40} V${GROUND - 48} M${MON_X - 6} ${GROUND - 40} H${MON_X + 10}`} stroke="#2A2A2A" strokeWidth="2.6" />
          <path d={`M${MON_X - 4} ${GROUND - 86} L${MON_X + 6} ${GROUND - 90} V${GROUND - 46} L${MON_X - 4} ${GROUND - 48}Z`} fill="#2A2A2A" stroke={INK} strokeWidth="1.4" />
          <path d={`M${MON_X - 3} ${GROUND - 84} L${MON_X + 1} ${GROUND - 85.6} V${GROUND - 49} L${MON_X - 3} ${GROUND - 49.4}Z`} fill={['#7FCBE8', '#F2708A', '#A6D98F', '#F2C230'][Math.floor(t * 3) % 4]} />
          <rect x={MON_X + 14} y={GROUND - 54} width="8" height="14" rx="2" fill="#7FBF6A" stroke={INK} strokeWidth="1.2" />
          <Actor c={me} x={NIGHT_X} y={GROUND - lift} pose={pose} expr={expr} noCane />
          {/* 키보드 (손 아래) */}
          <g transform={`translate(${MON_X - 30} ${GROUND - 38})`}><path d="M0 0 L3 -3 H24 L26 0Z" fill="#2A2A2A" stroke={INK} strokeWidth="1.2" />{[0, 1, 2, 3].map((i) => <rect key={i} x={5 + i * 4.6} y="-2.4" width="3" height="1.4" fill={['#7FCBE8', '#F2708A', '#A6D98F'][i % 3]} />)}</g>
          {t > NOD && <Zzz t={t} t0={NOD + 0.2} x={NIGHT_X - 20} y={top + 6} />}
          <Bubble t={t} t0={0.6} t1={2.6} at={NIGHT_X} y={top - 12} text="한 판만 더…" />
          <Bubble t={t} t0={YAWN} t1={NOD} at={NIGHT_X} y={top - 12} text="하암~" />
          <rect width={W} height={H} fill="#fff" opacity={white} />
        </g>
      )
    }
    // ── 다음 날: 교실 ──
    const me = cast[0]
    const white = 1 - seg(t, CUT, CUT + 0.35)
    const lift = sitLift(me, 26)
    const sit: SidePose = { ...SIT_LEGS, lean: 4, head: 6, armN: [60, 50], armF: [54, 50] }
    const hold: SidePose = { ...SIT_LEGS, lean: 6, head: 18, armN: [64, 60], armF: [60, 64] }
    const holdHead = (tt: number): SidePose => ({ ...SIT_LEGS, lean: 10, head: 14, armN: [150, 95 + 5 * Math.sin(tt * 10)], armF: [145, 95] })
    const mePose = poseAt(t, [[CUT, sit], [GIVE, sit], [GIVE + 0.3, { ...sit, armN: [80, 20] }], [GIVE + 0.6, hold], [OUCH, hold], [OUCH + 0.3, holdHead]])
    const meExpr = pick<Expr>(t, [[CUT, 'normal'], [SEE, 'surprised'], [OUCH, 'sad']])
    const tg = gaitOf(TEACHER)
    const tX = t < GIVE + 0.8 ? keys(t, [[CUT + 0.2, 54], [GIVE - 0.1, ME_X - 46]], ease.linear) : keys(t, [[GIVE + 0.8, ME_X - 46], [REGRET + 0.6, 54]], ease.linear)
    const tWalk = (t > CUT + 0.2 && t < GIVE - 0.1) || (t > GIVE + 0.8 && t < REGRET + 0.6)
    const tPose = tWalk ? tg.pose(t) : poseAt(t, [[GIVE - 0.1, STAND], [GIVE, { ...STAND, lean: 12, armN: [84, 6], armF: [30, 50] }], [GIVE + 0.5, { ...STAND, lean: 12, armN: [84, 6], armF: [30, 50] }], [GIVE + 0.8, STAND]])
    const paperMine = t > GIVE + 0.4
    const zoom = ease.back(seg(t, SEE, SEE + 0.35)) * (1 - seg(t, REGRET - 0.4, REGRET))
    const top = GROUND - lift - (headH(me) - 22)
    return (
      <g>
        <Classroom board={<g fontSize="8" fill="#FFFFFF"><text x="70" y="16" textAnchor="middle">중간고사 성적표 나눠 줌</text><text x="70" y="34" textAnchor="middle" fontSize="6.4">틀린 문제 다시 풀어 오기</text></g>} boardX={60} />
        <Actor c={TEACHER} x={tX} flip={t > GIVE + 0.8 && t < REGRET + 0.6} pose={tPose} expr={t > GIVE + 0.6 ? 'normal' : 'surprised'} holding={!paperMine ? <Report /> : undefined} />
        <SchoolChair x={ME_X + 4} y={GROUND} h={26} />
        <Actor c={me} x={ME_X} y={GROUND - lift} flip pose={mePose} expr={meExpr} noCane holding={paperMine && t < OUCH ? <Report open={seg(t, GIVE + 0.6, SEE)} /> : undefined} />
        <SchoolDesk x={ME_X - 22} y={GROUND} />
        {t >= OUCH && <g transform={`translate(${ME_X - 22} ${GROUND - 38}) scale(1 0.3)`}><Report open={1} /></g>}
        <PaperZoom x={246} y={74} k={zoom} title="중간고사 성적표" rows={[['국어', '48'], ['수학', '52'], ['영어', '55']]} total="52 ↓" />
        <Exclaim t={t} t0={SEE} x={ME_X - 6} y={top - 4} />
        {t > OUCH && <Sweat t={t} t0={OUCH} x={ME_X - 20} y={top + 16} />}
        <Gloom t={t} t0={OUCH + 0.4} x={ME_X} y={top - 24} />
        <Bubble t={t} t0={CUT + 0.5} t1={GIVE + 0.4} at={tX} y={GROUND - headH(TEACHER) - 12} text="요즘 수업 시간에 많이 졸더라?" size={11} />
        <Bubble t={t} t0={SEE + 0.3} t1={REGRET} at={ME_X} tail="right" y={Math.min(top - 12, GROUND - headH(TEACHER) - 26)} text="으악… 52점?!" />
        <Bubble t={t} t0={REGRET + 0.2} t1={11.4} at={ME_X} tail="right" y={top - 60} text="게임 그만할걸…" />
        <rect width={W} height={H} fill="#fff" opacity={white} />
      </g>
    )
  },
}
