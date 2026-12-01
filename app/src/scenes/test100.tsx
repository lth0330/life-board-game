// 장면: 시험 100점 (좋은 일, 학생, 9.5초, 11-30). 교실, 선생님이 채점한 시험지를 나눠 주며 다가옴 → 받아서 펼침 → 시험지 크게: 동그라미만 가득, 빨간 100
// → 벌떡 일어나 만세 "100점이다!" · 꽃가루 → 짝꿍 손뼉 → 선생님 "아주 잘했어!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Classroom, SchoolChair, SchoolDesk } from './Backdrops4'
import { ExamPaper } from './Props4'
import { PaperZoom } from './Props5'
import { Bubble, Sparkle } from './Fx'
import { Confetti } from './Fx3'
import { ease, keys, pick, poseAt, seg } from './kit'
import { CHEER, CLAP, gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import { pal, TEACHER } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const GIVE = 1.6, SEE = 2.6, YAY = 4.0
const ME_X = 160, PAL_X = 236

export const test100: SceneDef = {
  id: 'test100',
  dur: 9.5,
  still: SEE + 0.6,
  draw: (t, cast) => {
    const me = cast[0], mate = pal(cast, 1)
    const lift = sitLift(me, 26), lp = sitLift(mate, 26)
    const sit: SidePose = { ...SIT_LEGS, lean: 4, head: 6, armN: [60, 50], armF: [54, 50] }
    const hold: SidePose = { ...SIT_LEGS, lean: 6, head: 16, armN: [64, 60], armF: [60, 64] }
    const seated = t < YAY
    const mePose = seated ? poseAt(t, [[0, sit], [GIVE, sit], [GIVE + 0.3, { ...sit, armN: [80, 20] }], [GIVE + 0.6, hold]]) : CHEER(t)
    const meExpr = pick<Expr>(t, [[0, 'normal'], [SEE, 'surprised'], [YAY, 'happy']])
    const tg = gaitOf(TEACHER)
    const tX = keys(t, [[0.2, 54], [GIVE - 0.1, ME_X - 46]], ease.linear)
    const tPose = t < GIVE - 0.1 ? tg.pose(t) : poseAt(t, [[GIVE - 0.1, STAND], [GIVE, { ...STAND, lean: 12, armN: [84, 6] }], [GIVE + 0.5, { ...STAND, lean: 12, armN: [84, 6] }], [GIVE + 0.8, STAND], [YAY + 1.6, CLAP]])
    const paperMine = t > GIVE + 0.4
    const zoom = ease.back(seg(t, SEE, SEE + 0.35)) * (1 - seg(t, YAY + 1.4, YAY + 1.8))
    const matePose = t > YAY + 0.4 ? { ...CLAP(t), ...SIT_LEGS } : sit
    const meY = seated ? GROUND - lift : GROUND - Math.max(0, Math.sin(seg(t, YAY, YAY + 0.5) * Math.PI)) * 10
    const top = seated ? meY - (headH(me) - 22) : GROUND - headH(me)
    return (
      <g>
        <Classroom board={<g fontSize="8" fill="#FFFFFF"><text x="70" y="18" textAnchor="middle">수학 단원 평가</text><text x="70" y="36" textAnchor="middle" fontSize="6.4">시험지 나눠 줌</text></g>} boardX={60} />
        <SchoolChair x={PAL_X + 4} y={GROUND} h={26} />
        <Actor c={mate} x={PAL_X} y={GROUND - lp} flip pose={matePose} expr={t > YAY ? 'happy' : 'normal'} noCane />
        <SchoolDesk x={PAL_X - 22} y={GROUND} />
        <Actor c={TEACHER} x={tX} pose={tPose} expr={t > SEE ? 'happy' : 'normal'} holding={!paperMine ? <g transform="scale(1.1)"><ExamPaper score="100" /></g> : undefined} />
        {seated && <SchoolChair x={ME_X + 4} y={GROUND} h={26} />}
        <Actor c={me} x={ME_X} y={meY} flip pose={mePose} expr={meExpr} noCane holding={paperMine && seated ? <g transform="scale(1.1)"><ExamPaper score="100" /></g> : undefined} />
        {seated && <SchoolDesk x={ME_X - 22} y={GROUND} />}
        {!seated && <><SchoolChair x={ME_X + 10} y={GROUND} h={26} /><SchoolDesk x={ME_X - 22} y={GROUND} /><g transform={`translate(${ME_X - 22} ${GROUND - 38}) scale(0.9 0.22)`}><ExamPaper score="100" /></g></>}
        <PaperZoom x={92} y={78} k={zoom} title="수학 단원 평가" rows={[['1~5번', '○○○○○'], ['6~10번', '○○○○○'], ['서술형', '○']]} total="100" totalLabel="점수" />
        <Confetti t={t} t0={YAY} n={24} dur={2.8} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={YAY + 0.2 + d} x={ME_X - 14 + i * 14} y={top - 8 + i * 4} />)}
        <Bubble t={t} t0={YAY + 0.1} t1={7.2} at={ME_X} tail="right" y={top - 12} text="100점이다!" />
        <Bubble t={t} t0={7.2} t1={9.4} at={tX} y={GROUND - headH(TEACHER) - 12} text="아주 잘했어!" />
      </g>
    )
  },
}
