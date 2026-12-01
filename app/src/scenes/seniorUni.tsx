// 장면: 노인 대학 입학 (좋은 일, 노년, 11초, 11-30). 교실 칠판 '노인 대학 입학을 환영합니다', 할머니·할아버지 학생들이 책상에 앉음
// → 선생님 "입학을 축하드립니다!" 다 같이 박수 → "오늘은 스마트폰으로 사진 찍기!" → 휴대폰을 들고 갸웃 "이걸 어떻게 누르나…"
// → 선생님이 와서 손가락으로 알려 줌 → "찰칵!" 사진이 찍힘 (화면 크게: 꽃 사진) → 선생님·친구들 박수 → "배우니까 재밌네!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { SchoolChair, SchoolDesk } from './Backdrops4'
import { SeniorHall } from './Backdrops6'
import { ScreenZoom } from './Props4'
import { Phone } from './Props2'
import { Bang, Bubble, Sparkle, Sweat } from './Fx'
import { ease, keys, pick, poseAt, seg } from './kit'
import { gaitOf, SIT_LEGS, sitLift, STAND } from './poses'
import { pal, TEACHER } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const LESSON = 2.6, TRY = 3.8, HELP = 5.4, SNAP = 6.6, CLAP_T = 7.4, FUN = 9.0
const ME_X = 150, F1_X = 214, F2_X = 270

export const seniorUni: SceneDef = {
  id: 'seniorUni',
  dur: 11,
  still: SNAP + 0.4,
  draw: (t, cast) => {
    const me = cast[0], f1 = pal(cast, 1), f2 = pal(cast, 2)
    const clapS = (tt: number): SidePose => ({ ...SIT_LEGS, armN: [55, 50 + 18 * Math.max(0, Math.sin(tt * 16))], armF: [55, 40 + 18 * Math.max(0, Math.sin(tt * 16))] })
    const sit: SidePose = { ...SIT_LEGS, lean: 4, armN: [56, 50], armF: [50, 50] }
    const phoneUp: SidePose = { ...SIT_LEGS, lean: 10, head: 20, armN: [40, 44], armF: [36, 48] } // 7차: 폰을 가슴 앞에 들고 고개 숙여 화면을 봄
    const puzzled = (tt: number): SidePose => ({ ...phoneUp, head: 10 + 8 * Math.sin(tt * 3) })
    const clapping = () => t < 2.2 || (t > CLAP_T && t < FUN + 0.6)
    const mePose = poseAt(t, [[0, clapS], [2.2, clapS], [2.4, sit], [TRY, sit], [TRY + 0.3, puzzled], [SNAP, puzzled], [SNAP + 0.1, phoneUp], [FUN - 0.3, phoneUp], [FUN, { ...SIT_LEGS, lean: -4, head: -8, armN: [90, 80], armF: [60, 60] }]])
    const meExpr = pick<Expr>(t, [[0, 'happy'], [TRY + 0.3, 'normal'], [TRY + 0.8, 'surprised'], [SNAP, 'happy'], [FUN, 'happy']])
    const fPose = (k: number) => (clapping() ? clapS(t + k) : t > TRY ? phoneUp : sit)
    // 선생님: 칠판 앞 → 내 옆으로 와서 손가락으로 알려 줌 → 박수 → 칠판 앞으로
    const tg = gaitOf(TEACHER)
    const tX = t < SNAP + 0.6 ? keys(t, [[HELP - 0.8, 50], [HELP, ME_X - 42]], ease.linear) : keys(t, [[FUN - 0.2, ME_X - 42], [FUN + 1, 60]], ease.linear)
    const tWalk = (t > HELP - 0.8 && t < HELP) || (t > FUN - 0.2 && t < FUN + 1)
    const showHow: SidePose = { ...STAND, lean: 22, head: 10, armN: [74, 10], armF: [20, 30] }
    const tClap = (tt: number): SidePose => ({ ...STAND, armN: [55, 50 + 18 * Math.max(0, Math.sin(tt * 16))], armF: [55, 40 + 18 * Math.max(0, Math.sin(tt * 16))] })
    const tPose = tWalk ? tg.pose(t) : poseAt(t, [[0, { ...STAND, armN: [110, 20] }], [LESSON, { ...STAND, armN: [110, 20] }], [LESSON + 0.3, { ...STAND, armN: [150, 10] }], [TRY, { ...STAND, armN: [150, 10] }], [TRY + 0.3, STAND], [HELP, STAND], [HELP + 0.3, showHow], [SNAP + 0.3, showHow], [SNAP + 0.6, STAND], [CLAP_T, tClap], [FUN - 0.2, tClap]])
    const zoom = ease.back(seg(t, SNAP + 0.1, SNAP + 0.4)) * (1 - seg(t, FUN - 0.6, FUN - 0.2))
    const seated = (c: typeof me) => GROUND - sitLift(c, 26)
    const top = seated(me) - (headH(me) - 22)
    const board = (
      <g fill="#2E4A7A">
        <text x="75" y="14" textAnchor="middle" fontSize="7.4">입학을 환영합니다!</text>
        <text x="75" y="30" textAnchor="middle" fontSize="7" fill="#C2452D">오늘: 스마트폰 사진 찍기</text>
        <g transform="translate(66 36)"><rect width="16" height="22" rx="2.5" fill="none" stroke="#2E4A7A" strokeWidth="1.2" /><circle cx="8" cy="19" r="1.3" fill="#2E4A7A" /><path d="M3 13 L7 8 L10 11 L13 7" stroke="#E0533F" strokeWidth="1" fill="none" /><circle cx="8" cy="5" r="1.6" fill="none" stroke="#2E4A7A" strokeWidth="0.8" /></g>
        <path d="M90 47 h22 l-4 -3 m4 3 l-4 3" stroke="#2E4A7A" strokeWidth="1" fill="none" /><circle cx="120" cy="47" r="5" fill="none" stroke="#E0533F" strokeWidth="1.2" /><text x="120" y="58" textAnchor="middle" fontSize="5">누르기</text>
      </g>
    )
    return (
      <g>
        <SeniorHall board={board} />
        {/* 학생 할머니·할아버지들: 다 앞(칠판 = 왼쪽)을 봄 */}
        {[[f1, F1_X, 1], [f2, F2_X, 2]].map(([c, x, k], i) => <g key={i}><SchoolChair x={(x as number) + 4} y={GROUND} h={26} /><Actor c={c as typeof me} x={x as number} y={seated(c as typeof me)} flip pose={fPose(k as number)} expr={clapping() ? 'happy' : 'normal'} noCane holding={t > TRY && !clapping() ? <g transform="rotate(-25)"><Phone /></g> : undefined} /><SchoolDesk x={(x as number) - 22} y={GROUND} /></g>)}
        <Actor c={TEACHER} x={tX} flip={t > FUN - 0.2 && t < FUN + 1} pose={tPose} expr={t > SNAP ? 'happy' : 'normal'} />
        <SchoolChair x={ME_X + 4} y={GROUND} h={26} />
        <Actor c={me} x={ME_X} y={seated(me)} flip pose={mePose} expr={meExpr} noCane holding={t > TRY && t < FUN - 0.3 ? <g transform="rotate(-25)"><Phone /></g> : undefined} />
        <SchoolDesk x={ME_X - 22} y={GROUND} />
        <Bang t={t} t0={SNAP} x={ME_X - 40} y={top + 4} text="찰칵!" size={13} color="#5E8FC9" dur={0.8} />
        <ScreenZoom x={236} y={66} k={zoom} title="사진" big="찰칵!" sub="첫 사진 저장 완료" color="#7FBF6A" />
        {t > TRY + 0.6 && t < SNAP && <Sweat t={t} t0={TRY + 0.6} x={ME_X - 18} y={top + 16} />}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={FUN + 0.2 + d} x={ME_X - 20 + i * 12} y={top - 2 + i * 3} />)}
        <Bubble t={t} t0={0.2} t1={LESSON} at={50} y={GROUND - headH(TEACHER) - 12} text="입학을 축하드립니다!" size={12} />
        <Bubble t={t} t0={LESSON + 0.1} t1={TRY + 0.2} at={50} y={GROUND - headH(TEACHER) - 12} text="오늘은 사진 찍기를 배워요!" size={11} />
        <Bubble t={t} t0={TRY + 0.6} t1={HELP + 0.2} at={ME_X} tail="right" y={top - 12} text="이걸 어떻게 누르나…" size={12} />
        <Bubble t={t} t0={HELP + 0.3} t1={SNAP} at={tX} y={GROUND - headH(TEACHER) - 12} text="여기 동그라미요!" size={12} />
        <Bubble t={t} t0={CLAP_T} t1={FUN} at={tX} y={GROUND - headH(TEACHER) - 12} text="잘하셨어요!" />
        <Bubble t={t} t0={FUN + 0.1} t1={10.9} at={ME_X} tail="right" y={top - 12} text="배우니까 재밌네!" />
      </g>
    )
  },
}
