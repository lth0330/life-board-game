// 고른 뒤에 나오는 장면 1 — 어린이·학생 (12-27 사용자: 선택한 뒤 나오는 그림이 짜침 → 움직이는 장면으로). 도구·소품은 choiceKit.tsx
import { GROUND, headH, type Cast, type SceneDef } from './Stage'
import { Auditorium, KidClass, KidRoom } from './Backdrops9'
import { Classroom, SchoolChair, SchoolDesk } from './Backdrops4'
import { ExamHall, Kitchen, LivingRoom } from './Backdrops6'
import { Playground } from './Backdrops3'
import { Park } from './Backdrops2'
import { SportsTrack } from './Backdrops8'
import { Table } from './Props'
import { Mic, Sofa, Tambourine } from './Props2'
import { Envelope, ExamPaper, Pen, SideChair } from './Props4'
import { Backpack } from './Props5'
import { Bang, Bubble, Dust, Sparkle, Sweat } from './Fx'
import { Exclaim, Gloom, Notes } from './Fx2'
import { Confetti } from './Fx3'
import { ease, INK, keys, seg, shakeT, type PoseKey } from './kit'
import { BOW, CHEER, CLAP, SLUMP, SQUAT, STAND, bodyAt, run } from './poses'
import { atHome, pal, parentOf, TEACHER } from './people'
import { Glow, act, arc, at, BigDrum, BunnyDoll, Brush, ChocoBar, DANCE, DrumStick, Easel, Flask, FLEX, GIVE, GoalPost, HOLD, Mop, Piano, say, SITTING, SoccerBall, THINK, TIPTOE, ToyBlock, ToyBox, ToyCar, WAVE } from './choiceKit'
import type { SidePose } from '../art/SideCharacter'


// ── 축구 (운동부 · 전학생과 공 차기) ── 친구가 패스 → 달려가 뻥 → 골키퍼가 몸을 날리지만 골망 출렁 → 골 세리머니
export const soccer: SceneDef = {
  id: 'soccer', dur: 8, still: 3.6,
  draw: (t, cast) => {
    const KICK = 2.5, GOAL = 3.2
    const kick: SidePose = { ...STAND, lean: -14, head: 6, armN: [-50, 20], armF: [80, 20], legN: [70, 6, 0], legF: [-8, 6, 0] }
    const back: SidePose = { ...STAND, lean: 10, armN: [60, 20], armF: [-40, 20], legN: [-46, 50, 0], legF: [10, 6, 0] }
    const me = act(t, { c: cast[0], path: [[0, -30], [2.0, 116]], runner: true, poses: [[2.0, run], [2.2, back], [KICK, kick], [KICK + 0.4, kick], [KICK + 0.7, STAND], [GOAL, STAND], [GOAL + 0.3, CHEER]], expr: [[0, 'normal'], [GOAL, 'happy']] })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 60], [0.4, 60], [GOAL + 0.3, 60], [GOAL + 1.1, 86]], runner: true, poses: [[0.2, STAND], [0.4, kick], [0.8, STAND], [GOAL + 1.1, CHEER]], expr: [[0, 'happy']] })
    const d = seg(t, KICK + 0.25, KICK + 0.7)
    const gk = act(t, { c: pal(cast, 2), path: [[0, 236]], flip: true, dy: Math.sin(d * Math.PI) * 26, rot: d > 0 ? -58 * ease.out(d) * (1 - seg(t, 4.6, 5.0)) : 0, poses: [[0, { ...SQUAT, legN: [40, 50, 0], legF: [30, 44, 0], armN: [70, 20], armF: [60, 20] }], [KICK + 0.3, { ...STAND, armN: [168, 4], armF: [160, 4] }], [4.6, { ...STAND, armN: [168, 4] }], [5.0, SLUMP]], expr: [[0, 'normal'], [GOAL, 'surprised'], [5, 'sad']] })
    const ball: [number, number] = t < 0.45 ? [74, GROUND - 5] : t < 1.9 ? [keys(t, [[0.45, 74], [1.9, 136]], ease.out), GROUND - 5] : t < KICK ? [136, GROUND - 5] : t < GOAL ? arc(seg(t, KICK, GOAL), [136, GROUND - 5], [292, 108], 34) : [292, keys(t, [[GOAL, 108], [GOAL + 0.6, GROUND - 5]], ease.bounce)]
    return (
      <g transform={shakeT(t, GOAL, 0.35, 4)}>
        <SportsTrack />
        {gk.el}
        <GoalPost x={262} y={GROUND} shakeK={t > GOAL ? Math.exp(-(t - GOAL) * 3) * Math.cos((t - GOAL) * 14) : 0} />
        {fr.el}{me.el}
        {at(ball, <SoccerBall rot={ball[0] * 6} />)}
        <Dust t={t} t0={KICK} x={130} y={GROUND} />
        <Bang t={t} t0={KICK} x={150} y={118} text="뻥!" size={20} dur={0.7} />
        <Bang t={t} t0={GOAL + 0.1} x={190} y={50} text="골인!!" size={30} dur={1.6} />
        <Confetti t={t} t0={GOAL + 0.2} n={22} dur={2.6} />
        {say(t, fr, 0.4, 1.7, '받아!')}{say(t, me, 4.9, 6.4, '한 골 넣었다!')}{say(t, gk, 6.5, 7.9, '으, 빨라…', 11)}
      </g>
    )
  },
}

// ── 과학 실험 (공부 동아리 · 친구와 공부) ── 스포이트로 한 방울 → 부글부글 → 펑! 얼굴에 연기 → 색이 바뀌고 성공
export const labClub: SceneDef = {
  id: 'labClub', dur: 8.5, still: 6.4,
  draw: (t, cast) => {
    const DROP = 1.9, POOF = 3.7
    const lean: SidePose = { ...STAND, lean: 14, head: 10, armN: [82, 6], armF: [30, 60] }
    const jump: SidePose = { ...STAND, lean: -14, head: -10, armN: [120, 40], armF: [110, 40] }
    const me = act(t, { c: cast[0], path: [[0, 40], [1.0, 104]], poses: [[1.0, STAND], [1.3, lean], [DROP + 0.4, lean], [2.6, THINK], [POOF, THINK], [POOF + 0.12, jump], [5.0, jump], [5.3, CHEER]], expr: [[0, 'normal'], [POOF, 'surprised'], [5.2, 'happy']], hold: t > 1.1 && t < 2.5 ? <g transform="rotate(90)"><path d="M0 -4 V12" stroke={INK} strokeWidth="3.4" strokeLinecap="round" /><path d="M0 0 V12" stroke="#CFE7F5" strokeWidth="1.8" strokeLinecap="round" /><circle cy="-6" r="3" fill="#E0533F" stroke={INK} strokeWidth="1" /></g> : undefined })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 222]], flip: true, poses: [[0, HOLD], [2.4, HOLD], [2.7, { ...THINK, lean: 12 }], [POOF, { ...THINK, lean: 12 }], [POOF + 0.12, jump], [5.0, jump], [5.4, CLAP]], expr: [[0, 'normal'], [POOF, 'surprised'], [5.2, 'happy']] })
    const heat = seg(t, DROP + 0.3, POOF), after = t > POOF
    return (
      <g transform={shakeT(t, POOF, 0.4, 5)}>
        <Classroom board={<g fill="#F4F1E6" fontSize="11"><text x="14" y="20">오늘의 실험</text><text x="14" y="38" fontSize="9">파랑 + 노랑 = ?</text><circle cx="104" cy="28" r="6" fill="#5E8FC9" /><circle cx="122" cy="28" r="6" fill="#F2C230" /></g>} />
        {me.el}{fr.el}
        <Table x={162} y={GROUND} w={78} h={40} />
        {at([146, GROUND - 40], <Flask c="#F2C230" s={0.9} />)}
        {at([166 + (heat > 0.5 && !after ? Math.sin(t * 60) * 1.2 : 0), GROUND - 40], <Flask c={after ? '#5DBB72' : heat > 0 ? '#9BC48A' : '#5E8FC9'} t={t} bub={heat} s={1.15} />)}
        {t > DROP && t < DROP + 0.35 && <circle cx={150} cy={keys(t, [[DROP, 82], [DROP + 0.35, 96]], ease.in)} r="2.2" fill="#F2C230" stroke={INK} strokeWidth="0.8" />}
        {after && t < POOF + 2 && [0, 1, 2, 3, 4, 5, 6].map((i) => { const k = seg(t, POOF, POOF + 1.7); return <circle key={i} cx={166 + Math.cos(i * 0.9) * 44 * ease.out(k)} cy={86 - k * 46 + Math.sin(i * 1.7) * 20} r={9 + k * 13 + (i % 3) * 3} fill={['#BFE8B8', '#D8F2D2', '#A6DBA0'][i % 3]} opacity={0.9 * (1 - k)} stroke={INK} strokeWidth={0.8 * (1 - k)} /> })}
        <Bang t={t} t0={POOF} x={166} y={44} text="펑!" size={30} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={5.3 + d} x={152 + i * 15} y={92 - i * 5} />)}
        {say(t, me, 0.3, 1.5, '한 방울만…')}{say(t, fr, 2.4, POOF - 0.1, '어? 색이 변한다!', 11)}{say(t, me, 5.4, 6.9, '초록색이다! 성공!')}{say(t, fr, 7.0, 8.4, '우리 천재 아냐?', 11)}
      </g>
    )
  },
}

// ── 무대 (끼 동아리 · 축제 연습 · 재롱 잔치 · 장기자랑) ──
const FLOOR = 154
/** 객석 머리들 (아래에서 응원봉 흔들기) */
const Crowd = ({ t }: { t: number }) => <g>{Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 29, b = Math.abs(Math.sin(t * 6 + i)) * 4; return <g key={i}><path d={`M${x + 9} ${176 - b} L${x + 13 + 4 * Math.sin(t * 6 + i)} ${160 - b}`} stroke={['#F2708A', '#F2C230', '#7FCBE8'][i % 3]} strokeWidth="3" strokeLinecap="round" /><circle cx={x} cy={180 - b} r="9" fill="#1C1620" /></g> })}</g>
export const stageDance: SceneDef = {
  id: 'stageDance', dur: 8, still: 3,
  draw: (t, cast) => {
    const END = 5.4
    const row = [cast[0], pal(cast, 1), pal(cast, 2)].map((c, i) => act(t, { c, y: FLOOR, path: [[0, [160, 96, 224][i] + 4], [0.01, [160, 96, 224][i]]], poses: [[0, STAND], [0.4, (x) => DANCE(x)], [END - 0.2, (x) => DANCE(x)], [END, i ? HOLD : { ...STAND, lean: -6, head: -12, armN: [172, 4], armF: [60, 20] }]], expr: [[0, 'happy']], flip: i === 2 }))
    return (
      <g>
        <Auditorium title="학교 축제" t={t} />
        {[[80, '#F2708A'], [160, '#F2C230'], [240, '#7FCBE8']].map(([x, c], i) => <path key={i} d={`M${x} 26 L${(x as number) - 26 + 18 * Math.sin(t * 2 + i)} ${FLOOR} h52Z`} fill={c as string} opacity="0.16" />)}
        {row[1].el}{row[2].el}{row[0].el}
        <Notes t={t} t0={0.4} t1={END} x={60} y={80} light /><Notes t={t} t0={0.8} t1={END} x={250} y={74} light />
        <Crowd t={t} />
        <Confetti t={t} t0={END} n={30} />
        <Bang t={t} t0={END + 0.1} x={160} y={62} text="와아아!" size={26} dur={1.8} />
        {say(t, row[0], 0.1, 1.5, '원, 투, 쓰리!')}{say(t, row[0], 6.0, 7.8, '연습한 보람 있다!')}
      </g>
    )
  },
}
/** 아이 무대: 고른 것(율동·북·노래·그림)과 결과(성공·실패)에 따라 */
const recitalOf = (id: string, kind: 'dance' | 'drum' | 'sing' | 'draw', win: boolean): SceneDef => ({
  id, dur: 8, still: 5.4,
  draw: (t, cast) => {
    const OOPS = 3.4, END = win ? 4.8 : 4.6
    const beat = Math.abs(Math.sin(t * 5))
    const doing: (x: number) => SidePose = kind === 'dance' ? (x) => DANCE(x) : kind === 'drum' ? (x) => ({ ...STAND, lean: 8, armN: [70 + 50 * Math.abs(Math.sin(x * 5)), 10], armF: [70 + 50 * Math.abs(Math.cos(x * 5)), 10] }) : kind === 'sing' ? (x) => ({ ...STAND, head: -8 + 4 * Math.sin(x * 4), armN: [66, 100], armF: [70 + 20 * Math.sin(x * 3), 10], bob: -Math.abs(Math.sin(x * 4)) * 2 }) : (x) => ({ ...STAND, armN: [86 + 12 * Math.sin(x * 6), 8 + 10 * Math.cos(x * 5)], armF: [30, 60] })
    const fallen = !win && kind === 'dance'
    const rot = fallen ? keys(t, [[OOPS, 0], [OOPS + 0.35, 78], [5.0, 78], [5.5, 0]], ease.in) : 0
    const me = act(t, { c: cast[0], y: FLOOR, path: [[0, 60], [0.9, 160]], flip: kind === 'drum' || kind === 'draw' ? [[0, false], [win ? 6.3 : OOPS + 0.3, true]] : false /* 인사할 때 머리가 북·그림판과 겹치지 않게 돌아서서 (12-28) */, rot, poses: [[0.9, STAND], [1.2, doing], [OOPS, doing], ...(win ? [[END - 0.2, doing], [END, CHEER], [6.2, CHEER], [6.6, BOW(1)], [7.4, BOW(1)]] as PoseKey[] : [[OOPS + 0.3, SLUMP], [7.9, SLUMP]] as PoseKey[])], expr: [[0, 'normal'], [1.2, 'happy'], ...(win ? [] : [[OOPS, 'surprised'], [OOPS + 0.7, 'sad']] as [number, 'surprised' | 'sad'][])], hold: t < 0.9 || (!win && t > OOPS + 0.2) ? undefined : kind === 'drum' ? <DrumStick /> : kind === 'sing' ? <Mic /> : kind === 'draw' ? <Brush /> : undefined })
    const mom = act(t, { c: parentOf(cast[0]), y: FLOOR + 6, path: [[0, 286]], flip: true, poses: [[0, STAND], [END - 0.2, STAND], [END + 0.1, win ? CLAP : WAVE]], expr: [[0, 'happy']] })
    return (
      <g>
        {/* 12-28: 그림 대회가 응원봉 흔드는 공연장이었음 → 교실에서 */}
        {kind === 'draw' ? <KidClass board={<g fill="#FFFFFF" textAnchor="middle"><text x="70" y="26" fontSize="13">그림 대회</text><text x="70" y="46" fontSize="9">주제: 우리 집</text></g>} /> : <Auditorium title={kind === 'sing' ? '동요 부르기' : '재롱 잔치'} t={t} />}
        {kind === 'drum' && at([190, FLOOR], <BigDrum hit={t > 1.2 && t < END ? beat * 1.6 : 0} />)}
        {kind === 'draw' && at([196, FLOOR], <Easel k={seg(t, 1.2, win ? END - 0.2 : OOPS)} />)}
        {kind === 'draw' && !win && t > OOPS && <g transform={`translate(196 ${FLOOR - 37})`}><path d={`M-10 -8 Q-2 -14 6 -7 T14 4 Q6 12 -4 8 T-10 -8`} fill="#3A4A8A" opacity={seg(t, OOPS, OOPS + 0.3)} stroke={INK} strokeWidth="1" />{[0, 1, 2].map((i) => <path key={i} d={`M${-6 + i * 7} 6 v${8 * seg(t, OOPS + 0.2, OOPS + 1 + i * 0.2)}`} stroke="#3A4A8A" strokeWidth="3" strokeLinecap="round" />)}</g>}
        {me.el}{mom.el}
        {kind !== 'draw' && <Notes t={t} t0={1.2} t1={win ? END : OOPS} x={110} y={86} light />}
        {kind !== 'draw' && <Crowd t={win && t > END ? t : 0} />}
        {kind === 'drum' && [1.4, 2.0, 2.7, 3.3, 4.0].filter((x) => win || x < OOPS).map((x, i) => <Bang key={x} t={t} t0={x} x={i % 2 ? 224 : 208} y={i % 2 ? 78 : 94} text="둥!" size={15} dur={0.5} />)}
        {!win && <Bang t={t} t0={OOPS} x={150} y={70} text={kind === 'dance' ? '꽈당!' : kind === 'drum' ? '틱…' : kind === 'sing' ? '삑!' : '주르륵'} size={22} />}
        {win && <Confetti t={t} t0={END} n={28} />}
        {win ? <Bang t={t} t0={END} x={160} y={60} text="짝짝짝!" size={24} dur={0.9} /> : <Gloom t={t} t0={OOPS + 0.9} x={me.x} y={me.top - 4} />}
        {win ? say(t, me, 5.8, 7.8, '나 잘했지?') : say(t, mom, 5.2, 7.8, '괜찮아, 끝까지 했잖아!', 11)}
      </g>
    )
  },
})
export const RECITALS: Record<string, SceneDef> = Object.fromEntries((['dance', 'drum', 'sing', 'draw'] as const).flatMap((k) => [true, false].map((w) => [`${k}:${w ? 'win' : 'lose'}`, recitalOf(`recital_${k}_${w ? 'win' : 'lose'}`, k, w)])))

// ── 무대 대신 구경 (엄마 품에서 · 친구 응원) ──
export const watchStage: SceneDef = {
  id: 'watchStage', dur: 7.5, still: 4,
  draw: (t, cast) => {
    const SEAT_Y = 172
    const fr = act(t, { c: pal(cast, 1), y: 130, size: 46, path: [[0, 216]], flip: true, poses: [[0, (x) => DANCE(x)], [5, (x) => DANCE(x)], [5.3, CHEER]], expr: [[0, 'happy']] })
    const f2 = act(t, { c: pal(cast, 2), y: 130, size: 46, path: [[0, 262]], flip: true, poses: [[0, (x) => DANCE(x, 1)], [5, (x) => DANCE(x, 1)], [5.3, CHEER]], expr: [[0, 'happy']] })
    const mom = act(t, { c: parentOf(cast[0]), y: SEAT_Y, path: [[0, 60]], poses: [[0, { ...STAND, armN: [40, 60], armF: [36, 60] }], [2.4, { ...STAND, armN: [40, 60] }], [2.8, CLAP]], expr: [[0, 'happy']] })
    const me = act(t, { c: cast[0], y: SEAT_Y, path: [[0, 126], [0.2, 126], [1.0, 100]], poses: [[1.0, STAND], [1.3, { ...STAND, armN: [70, 40], armF: [66, 40] }], [2.6, { ...STAND, armN: [70, 40] }], [3.0, CLAP], [5.0, CLAP], [5.2, CHEER]], flip: [[0, true], [2.6, false]], expr: [[0, 'sad'], [1.4, 'normal'], [2.8, 'happy']] })
    return (
      <g>
        <Auditorium title="재롱 잔치" t={t} />
        {fr.el}{f2.el}
        {/* 12-28: 구경하는 엄마와 내가 무대 위에 서 있었음 → 무대 앞 객석 바닥 */}
        <rect y="138" width="320" height="42" fill="#7A4A2E" stroke={INK} strokeWidth="1.6" /><path d="M0 141 H320" stroke="#A86B3C" strokeWidth="2" />
        <rect y="150" width="320" height="30" fill="#4A3A52" stroke={INK} strokeWidth="1.6" />
        {[164, 200, 236, 272, 308].map((x, i) => <g key={x}><circle cx={x} cy={158 - Math.abs(Math.sin(t * 4 + i)) * 2} r="8" fill={['#2A1E17', '#5A3A21', '#3A2A1A'][i % 3]} stroke={INK} strokeWidth="1.2" /><rect x={x - 14} y="164" width="28" height="18" rx="4" fill="#B5302A" stroke={INK} strokeWidth="1.6" /></g>)}
        {mom.el}{me.el}
        <Notes t={t} t0={0.3} t1={5} x={220} y={74} light />
        <Glow t={t} t0={1.4} x={92} y={me.top - 2} />
        {say(t, me, 0.1, 1.5, '히잉, 무서워…')}{say(t, mom, 1.6, 2.8, '여기서 같이 보자~', 11)}{say(t, me, 3.0, 5.0, '우와, 잘한다!')}<Confetti t={t} t0={5} n={20} dur={2} />
      </g>
    )
  },
}

// ── 시험: 곁눈질 / 내 힘으로 ──
const examOf = (id: string, peek: boolean): SceneDef => ({
  id, dur: 9, still: peek ? 3.6 : 6.8,
  draw: (t, cast) => {
    const c = cast[0], SEAT = 28, NEAR = 4.2
    const write = (x: number): SidePose => ({ ...SITTING, lean: 16, head: 18, armN: [66 + 3 * Math.sin(x * 11), 46 + 5 * Math.sin(x * 15)], armF: [60, 44] })
    const think: SidePose = { ...SITTING, lean: 6, head: -4, armN: [56, 118], armF: [58, 44] }
    const neck: SidePose = { ...SITTING, lean: 30, head: -16, armN: [60, 44], armF: [54, 44], bob: -3 }
    const stretch: SidePose = { ...SITTING, lean: -6, head: -10, armN: [165, 6], armF: [160, 6] }
    const me = act(t, { c, seat: SEAT, path: [[0, 96]], poses: peek ? [[0, think], [1.4, think], [1.9, neck], [NEAR - 0.1, neck], [NEAR + 0.1, write], [9, write]] : [[0, write], [1.6, write], [1.9, think], [3.2, think], [3.5, write], [6.0, write], [6.3, stretch]], expr: peek ? [[0, 'sad'], [1.8, 'normal'], [NEAR, 'surprised'], [NEAR + 1, 'sad']] : [[0, 'normal'], [1.9, 'sad'], [3.4, 'normal'], [6.2, 'happy']], hold: t < 6.2 || peek ? <g transform="scale(0.9)"><Pen /></g> : undefined })
    const fr = act(t, { c: pal(cast, 1), seat: SEAT, path: [[0, 176]], poses: [[0, write], [9, write]] })
    const tch = act(t, { c: TEACHER, path: peek ? [[0, 350], [2.6, 350], [NEAR, 262]] : [[0, 300], [1, 300], [4, 262]], flip: true, poses: peek ? [[NEAR, STAND], [NEAR + 0.2, { ...GIVE, lean: 0 }], [6.2, { ...GIVE, lean: 0 }], [6.6, { ...STAND, armN: [40, 115], armF: [38, 110] }]] : [[4, { ...STAND, armN: [-14, 30], armF: [-10, 30] }], [6.4, { ...STAND, armN: [-14, 30], armF: [-10, 30] }], [6.8, CLAP]], expr: peek ? [[0, 'normal'], [NEAR, 'angry']] : [[0, 'normal'], [6.6, 'happy']] })
    const deskAt = (x: number) => <g key={x}><SchoolDesk x={x} y={GROUND} /><g transform={`translate(${x} ${GROUND - 38})`}><path d="M-11 0 L-8 -3 H12 L9 0Z" fill="#FFFDF5" stroke={INK} strokeWidth="0.9" /></g></g>
    return (
      <g>
        <ExamHall board={<g fill="#F4F1E6" textAnchor="middle"><text x="62" y="26" fontSize="13">기말고사</text><text x="62" y="44" fontSize="9">10:00 ~ 10:50</text></g>} />
        <rect x="10" y="12" width="108" height="18" rx="2" fill="#2E4A7A" stroke={INK} strokeWidth="1.6" /><text x="64" y="24.6" textAnchor="middle" fontSize="9" fill="#fff">시험 보는 중 · 조용히</text>
        <SchoolChair x={92} y={GROUND} h={SEAT} back="left" /><SchoolChair x={172} y={GROUND} h={SEAT} back="left" />
        {fr.el}{me.el}{deskAt(124)}{deskAt(204)}{tch.el}
        {peek && t > 2.0 && t < NEAR && <path d={`M${me.x + 16} ${me.top + 18} L196 ${GROUND - 42}`} stroke="#E0533F" strokeWidth="1.6" strokeDasharray="4 4" strokeDashoffset={-t * 16} opacity="0.75" />}
        {peek ? <><Exclaim t={t} t0={NEAR} x={me.x + 4} y={me.top - 12} /><Sweat t={t} t0={2.0} x={me.x + 20} y={me.top + 8} dur={2} /><Sweat t={t} t0={NEAR + 0.6} x={me.x + 20} y={me.top + 8} dur={3} />
          {say(t, me, 0.2, 1.6, '하나도 모르겠다…')}{say(t, me, 2.1, NEAR - 0.1, '3번이… 뭐지?', 11)}{say(t, tch, NEAR + 0.1, 6.6, '거기, 눈은 자기 시험지에!', 11)}{say(t, me, 6.8, 8.8, '십년감수했네…')}</>
          : <>{say(t, me, 1.8, 3.3, '음… 옆을 볼까?')}{say(t, me, 3.6, 5.6, '아니야, 내 힘으로!')}{say(t, me, 6.4, 8.8, '다 풀었다!')}
            <g transform={`translate(46 92) scale(${ease.back(seg(t, 6.8, 7.2))}) rotate(-8)`}><ExamPaper score="내 힘" s={1.2} /></g>{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={6.5 + d} x={me.x - 14 + i * 16} y={me.top - 2} />)}</>}
      </g>
    )
  },
})
export const examPeek = examOf('examPeek', true), examHonest = examOf('examHonest', false)

// ── 집안일 돕고 용돈 ── 아이: 장난감을 하나씩 상자에 / 학생: 대걸레질. 엄마가 와서 용돈
export const chores: SceneDef = {
  id: 'chores', dur: 8.5, still: 6.6,
  draw: (t, cast) => {
    const c = atHome(cast[0]), kid = (c.age ?? 10) < 9, MOM = 5.2, PAY = 6.4
    const mom = act(t, { c: parentOf(c), path: [[0, 360], [4.0, 360], [MOM, 232]], flip: true, poses: [[MOM, STAND], [MOM + 0.2, CLAP], [PAY - 0.5, CLAP], [PAY - 0.2, GIVE], [PAY + 0.3, GIVE], [PAY + 0.6, STAND]], expr: [[0, 'happy']] })
    if (kid) {
      const xs = [92, 134, 116], T = [1.0, 2.5, 4.0], BOX = 44
      const pathK: [number, number][] = [[0, 60]]
      T.forEach((s, i) => pathK.push([s - 0.1, xs[i] - 10], [s + 0.2, xs[i] - 10], [s + 0.8, 76]))
      pathK.push([MOM, 76], [PAY - 0.4, 196])
      const me = act(t, { c, path: pathK, poses: [[0, STAND], ...T.flatMap((s) => [[s - 0.1, STAND], [s + 0.05, SQUAT], [s + 0.2, STAND], [s + 0.8, GIVE], [s + 1.0, STAND]] as PoseKey[]), [PAY - 0.2, GIVE], [PAY + 0.3, GIVE], [PAY + 0.6, CHEER]], flip: [[0, false], [1.7, true], [2.2, false], [3.2, true], [3.7, false], [4.7, true], [5, false]], carry: [60, 40], expr: [[0, 'normal'], [MOM, 'happy']], hold: t > PAY && t < 8.5 ? <circle r="5" fill="#F7CD45" stroke={INK} strokeWidth="1.3" /> : undefined })
      const toys = [<ToyCar key="c" />, <BunnyDoll key="b" s={0.6} />, <ToyBlock key="k" c="#5DBB72" ch="A" />]
      return (
        <g>
          <KidRoom /><ToyBox x={BOX} y={GROUND} />
          {mom.el}
          {toys.map((n, i) => { const s = T[i]; if (t < s + 0.1) return <g key={i}>{at([xs[i], GROUND], n, 1.1)}</g>; if (t < s + 0.85) return null; const k = seg(t, s + 0.85, s + 1.15); return k < 1 ? <g key={i}>{at(arc(k, me.hand, [BOX, GROUND - 14], 20), n)}</g> : null })}
          <ToyBox x={BOX} y={GROUND} front />
          {me.el}{T.map((s, i) => (t >= s + 0.1 && t < s + 0.85 ? <g key={i}>{at(me.hand, toys[i], 1.1)}</g> : null))}
          {T.map((s) => <Sparkle key={s} t={t} t0={s + 1.15} x={BOX} y={GROUND - 36} />)}
          {t > PAY - 0.3 && t < PAY && at(arc(seg(t, PAY - 0.3, PAY), mom.hand, me.hand, 4), <circle r="5" fill="#F7CD45" stroke={INK} strokeWidth="1.3" />)}
          {say(t, me, 0.1, 1.1, '내가 치울래!')}{say(t, mom, MOM + 0.1, PAY - 0.2, '어머, 혼자 다 치웠어?', 11)}{say(t, me, PAY + 0.4, 8.3, '칭찬 동전이다!')}
        </g>
      )
    }
    const mop = (x: number): SidePose => ({ ...STAND, lean: 14, head: 8, armN: [58 + 14 * Math.sin(x * 5), 20], armF: [44 + 14 * Math.sin(x * 5), 30] })
    const me = act(t, { c, path: [[0, 60], [0.01, 60]], poses: [[0, mop], [4.6, mop], [4.9, STAND], [PAY - 0.2, STAND], [PAY, GIVE], [PAY + 0.4, HOLD], [7.2, CHEER]], expr: [[0, 'normal'], [MOM, 'happy']], hold: t > PAY + 0.1 ? <Envelope text="용돈" kind="money" open={seg(t, 6.9, 7.2)} /> : undefined })
    const slide = keys(t, [[0, 0], [4.6, 124]], ease.linear), reach = (GROUND + 6 - me.hand[1]) / 48 // 걸레가 바닥에 닿게 키에 맞춰 늘림
    const clean = 60 + slide
    return (
      <g>
        <LivingRoom />
        {[90, 118, 150, 176].map((x, i) => x > clean + 26 && <g key={i} opacity="0.7"><ellipse cx={x} cy={GROUND + 6} rx={9 - i} ry="2.6" fill="#B79A78" /><circle cx={x + 6} cy={GROUND + 3} r="1.4" fill="#8A6A4A" /></g>)}
        {[80, 112, 146, 178].map((x, i) => <Sparkle key={x} t={t} t0={1 + i * 1.05} x={x} y={GROUND + 2} s={0.8} />)}
        {mom.el}<g transform={`translate(${slide} 0)`}>{me.el}{t < 4.8 && at(me.hand, <g transform={`rotate(-16) scale(1 ${reach * 1.04})`}><Mop /></g>)}</g>
        {t > PAY - 0.2 && t < PAY + 0.1 && at(arc(seg(t, PAY - 0.2, PAY + 0.1), mom.hand, [me.hand[0] + slide, me.hand[1]], 3), <Envelope text="용돈" kind="money" />)}
        {t < 4.7 && <Sweat t={t} t0={2.4} x={me.x + slide + 18} y={me.top + 10} dur={2} />}
        {say(t, { ...me, x: me.x + slide }, 0.3, 1.8, '쓱싹쓱싹!')}{say(t, mom, MOM + 0.1, PAY - 0.1, '거실이 반짝반짝하네!', 11)}{say(t, { ...me, x: me.x + slide }, PAY + 0.6, 8.3, '용돈이다!')}
      </g>
    )
  },
}

// ── 간식: 나눠 주기 / 혼자 먹기 ──
const snackOf = (id: string, share: boolean): SceneDef => ({
  id, dur: 7.5, still: share ? 4.6 : 4,
  draw: (t, cast) => {
    const SNAP = 2.2
    const me = act(t, { c: cast[0], path: share ? [[0, 90], [1.2, 146]] : [[0, 146], [1.4, 146], [2.0, 112]], flip: share ? false : [[0, false], [1.4, true]], poses: share ? [[0, HOLD], [1.2, HOLD], [SNAP - 0.2, { ...STAND, armN: [70, 50], armF: [70, 50] }], [SNAP + 0.4, HOLD], [SNAP + 0.8, GIVE], [3.6, GIVE], [3.9, HOLD], [4.4, { ...HOLD, armN: [60, 118] }], [5.0, HOLD], [5.4, { ...HOLD, armN: [60, 118] }]] : [[0, HOLD], [2.0, HOLD], ...[2.6, 3.5, 4.4].flatMap((s) => [[s - 0.3, HOLD], [s, { ...HOLD, armN: [60, 118], head: 6 }], [s + 0.3, HOLD]] as PoseKey[]), [5.4, STAND]], carry: [38, 62], expr: share ? [[0, 'happy']] : [[0, 'normal'], [2.4, 'happy']], hold: share ? <ChocoBar n={t < SNAP ? 4 : t < 4.5 ? 2 : t < 5.5 ? 1 : 0} /> : t < 5.3 ? <ChocoBar n={t < 2.6 ? 4 : t < 3.5 ? 3 : t < 4.4 ? 1 : 0} /> : undefined })
    const got = share && t > 3.4
    const fr = act(t, { c: pal(cast, 1), path: [[0, 206]], flip: true, poses: share ? [[0, SLUMP], [1.2, SLUMP], [1.6, STAND], [3.0, STAND], [3.2, GIVE], [3.5, GIVE], [3.8, HOLD], [4.6, { ...HOLD, armN: [60, 118] }], [5.2, HOLD], [5.6, CHEER]] : [[0, STAND], [0.8, { ...GIVE, lean: 4 }], [1.8, GIVE], [2.6, SLUMP]], expr: share ? [[0, 'sad'], [SNAP, 'surprised'], [3.4, 'happy']] : [[0, 'happy'], [2.0, 'surprised'], [2.8, 'sad']], hold: got && t < 5.5 ? <ChocoBar n={t < 4.7 ? 2 : 1} /> : undefined })
    return (
      <g>
        <Playground />
        {fr.el}{me.el}
        {share && t > 3.0 && t < 3.4 && at(arc(seg(t, 3.0, 3.4), me.hand, fr.hand, 6), <ChocoBar n={2} />)}
        {share ? <><Bang t={t} t0={SNAP} x={172} y={84} text="뚝!" size={18} /><Glow t={t} t0={4.0} x={176} y={82} n={4} />{say(t, fr, 0.2, 1.8, '배고프다…')}{say(t, me, 2.5, 3.8, '반은 너 먹어!')}{say(t, fr, 4.0, 6.0, '고마워! 진짜 맛있다')}{say(t, me, 6.1, 7.4, '같이 먹으니 더 맛있네')}</>
          : <>{[2.6, 3.5, 4.4].map((s) => <Bang key={s} t={t} t0={s} x={me.x - 26} y={me.top + 6} text="냠!" size={18} dur={0.6} />)}<Gloom t={t} t0={3.0} x={fr.x} y={fr.top - 4} />{say(t, fr, 0.3, 1.8, '나도 한 입만!')}{say(t, me, 5.4, 7.3, '아, 맛있었다!')}{say(t, fr, 4.0, 5.3, '치, 혼자만…', 11)}</>}
      </g>
    )
  },
})
export const snackShare = snackOf('snackShare', true), snackMine = snackOf('snackMine', false)

// ── 주운 인형: 선생님께 / 몰래 ──
const dollOf = (id: string, give: boolean): SceneDef => ({
  id, dur: 8, still: give ? 5.4 : 4.4,
  draw: (t, cast) => {
    const DOLL = 120, GET = 1.5
    const me = act(t, { c: cast[0], path: give ? [[0, 40], [1.2, 106], [2.6, 106], [3.6, 176]] : [[0, 40], [1.2, 106], [4.6, 106], [6.4, -40]], carry: [38, 62], poses: give ? [[1.2, STAND], [GET, SQUAT], [GET + 0.4, HOLD], [2.6, HOLD], [3.7, GIVE], [4.3, GIVE], [4.7, STAND], [5.2, CHEER]] : [[1.2, STAND], [GET, SQUAT], [GET + 0.4, HOLD], [2.4, TIPTOE], [4.0, TIPTOE], [4.4, STAND]], flip: give ? false : [[0, false], [2.4, true], [3.0, false], [3.5, true]], expr: give ? [[0, 'normal'], [4.6, 'happy']] : [[0, 'normal'], [2.4, 'surprised'], [3.8, 'tease']], hold: t > GET + 0.1 && t < (give ? 4.0 : 3.8) ? <g transform="translate(2 12)"><BunnyDoll s={1.2} /></g> : undefined })
    const tch = act(t, { c: { ...parentOf(cast[0]) }, path: [[0, 224]], flip: true, poses: give ? [[0, STAND], [3.5, STAND], [3.8, GIVE], [4.2, HOLD], [4.8, HOLD], [5.0, { ...HOLD, armN: [70, 20], lean: 10 }]] : [[0, STAND]], expr: [[0, 'happy']], hold: give && t > 4.0 && t < 6.4 ? <g transform="translate(2 12)"><BunnyDoll s={1.2} /></g> : undefined })
    const own = act(t, { c: pal(cast, 1), path: give ? [[0, 360], [4.8, 360], [6.0, 268]] : [[0, 360], [2.0, 360], [4.4, 200]], flip: true, poses: give ? [[6.0, STAND], [6.2, GIVE], [6.6, CHEER]] : [[4.4, STAND], [4.8, { ...STAND, armN: [120, 110], armF: [116, 110], head: 12 }]], expr: give ? [[0, 'sad'], [6.1, 'happy']] : [[0, 'sad']], hold: give && t > 6.4 ? <g transform="translate(0 10)"><BunnyDoll s={1.2} /></g> : undefined })
    return (
      <g>
        <KidClass />
        {t < GET + 0.1 && at([DOLL, GROUND], <g transform="rotate(-70)"><BunnyDoll s={0.8} /></g>)}
        {give && tch.el}{own.el}
        {me.el}
        {!give && t > 3.4 && t < 6.5 && <g transform={`translate(${me.x + (me.flip ? 12 : -12)} ${GROUND - headH(cast[0]) * 0.42}) scale(0.75)`}><Backpack open={t < 4.2 ? 1 : 0} /></g>}
        {give ? <><Sparkle t={t} t0={4.2} x={tch.x - 20} y={90} /><Glow t={t} t0={6.6} x={own.x} y={own.top - 4} />{say(t, me, 0.9, 2.4, '어? 누구 인형이지?')}{say(t, me, 3.6, 4.7, '이거 주웠어요!')}{say(t, tch, 4.8, 6.2, '참 착하구나!')}{say(t, own, 6.3, 7.9, '내 토끼! 고마워!')}</>
          : <><Sweat t={t} t0={2.4} x={me.x + 16} y={me.top + 6} dur={1.6} />{say(t, me, 0.9, 2.2, '우와, 토끼다…')}{say(t, me, 2.6, 3.9, '아무도 못 봤지?')}{say(t, own, 4.6, 7.8, '내 토끼 어디 갔어…')}</>}
      </g>
    )
  },
})
export const dollGive = dollOf('dollGive', true), dollKeep = dollOf('dollKeep', false)

// ── 엄마랑 블록 성 쌓기 ──
export const blocks: SceneDef = {
  id: 'blocks', dur: 8, still: 6,
  draw: (t, cast) => {
    const c = atHome(cast[0]), BX = 166
    const B: [number, number, string, string][] = [[-17, 0, '#E0533F', '가'], [0, 0, '#F2C230', '나'], [17, 0, '#5E8FC9', '다'], [-9, 1, '#5DBB72', 'A'], [9, 1, '#C77FD0', 'B'], [0, 2, '#F2A33A', '★']]
    const T = (i: number) => 0.8 + i * 0.7, TOP = 5.2
    const put = (i0: number): PoseKey[] => B.flatMap((_, i) => (i % 2 === i0 ? [[T(i) - 0.45, HOLD], [T(i) - 0.05, { ...GIVE, lean: 14, armN: [70 + (i > 2 ? 12 : 0), 6] }], [T(i) + 0.2, HOLD]] as PoseKey[] : []))
    const me = act(t, { c, path: [[0, 116]], poses: [[0, HOLD], ...put(0), [TOP, STAND], [TOP + 0.2, CHEER]], expr: [[0, 'happy']] })
    const mom = act(t, { c: parentOf(c), path: [[0, 222]], flip: true, poses: [[0, { ...HOLD, lean: 10 }], ...put(1), [TOP, STAND], [TOP + 0.3, CLAP]], expr: [[0, 'happy']] })
    return (
      <g>
        <KidRoom />
        {at([44, GROUND], <BunnyDoll s={1.1} />)}{at([276, GROUND], <ToyCar />, 1.4)}
        {me.el}{mom.el}
        {B.map(([x, r, col, ch], i) => { const k = seg(t, T(i) - 0.3, T(i)); if (k <= 0) return null; const from = i % 2 ? mom.hand : me.hand; const p = arc(ease.inOut(k), from, [BX + x * 1.15, GROUND - r * 13], 8); return <g key={i}>{at(p, <ToyBlock c={col} w={16} ch={ch} />, 1.12)}</g> })}
        {t > TOP - 0.4 && <g transform={`translate(${BX} ${keys(t, [[TOP - 0.4, 70], [TOP, GROUND - 40]], ease.bounce)})`}><path d="M0 0 V-18" stroke={INK} strokeWidth="1.8" /><path d={`M0 -18 q6 ${-2 + Math.sin(t * 8) * 2} 12 1 l-2 4 l2 4 q-6 2 -12 0Z`} fill="#E0533F" stroke={INK} strokeWidth="1.2" /></g>}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={TOP + d} x={BX - 24 + i * 24} y={GROUND - 54 + (i % 2) * 14} />)}
        {say(t, mom, 0.2, 1.7, '하나씩, 살살~')}{say(t, me, 2.4, 4.2, '더 높이, 더 높이!')}{say(t, me, TOP + 0.2, 7.8, '우리 성이다!')}
      </g>
    )
  },
}

// ── 아기 체육 (구르기) · 음악 놀이 ──
export const babyGym: SceneDef = {
  id: 'babyGym', dur: 7, still: 2.4,
  draw: (t, cast) => {
    const c = cast[0], A = 1.0, Z = 3.6
    const k = seg(t, A, Z), x = 70 + 130 * k, ball: SidePose = { lean: 60, head: 40, armN: [70, 60], armF: [66, 60], legN: [120, 130, 0], legF: [116, 130, 0] }
    const rolling = t > A && t < Z, h = headH(c)
    const me = act(t, { c, path: [[0, 70], [0.01, 70]], poses: [[0, STAND], [0.7, STAND], [A, SQUAT]], expr: [[0, 'happy']] })
    const done = act(t, { c, path: [[0, 200]], poses: [[Z, SQUAT], [Z + 0.3, { ...STAND, armN: [165, 4], armF: [160, 4], head: -8 }], [7, { ...STAND, armN: [165, 4], armF: [160, 4], head: -8 }]], expr: [[0, 'happy']] })
    const b0 = bodyAt(c, ball, 50, 110, x, GROUND), mid = [b0[0] + h * 0.3, b0[1]]
    const tch = act(t, { c: parentOf(c), path: [[0, 270]], flip: true, poses: [[0, WAVE], [2.8, WAVE], [Z, CLAP]], expr: [[0, 'happy']] })
    const r = act(t, { c, path: [[0, x]], noShadow: true, poses: [[0, ball]], expr: [[0, 'happy']] })
    return (
      <g>
        <KidRoom />
        <g strokeLinejoin="round"><path d={`M36 ${GROUND + 4} L46 ${GROUND - 6} H240 L232 ${GROUND + 4}Z`} fill="#7FB7E8" stroke={INK} strokeWidth="1.8" /><path d={`M36 ${GROUND + 4} V${GROUND + 10} H232 V${GROUND + 4}Z M232 ${GROUND + 4} L240 ${GROUND - 6} V${GROUND} L232 ${GROUND + 10}Z`} fill="#5E8FC9" stroke={INK} strokeWidth="1.8" />{[85, 135, 185].map((v) => <path key={v} d={`M${v} ${GROUND + 4} L${v + 8} ${GROUND - 6}`} stroke="#5E8FC9" strokeWidth="1.4" />)}</g>
        {tch.el}
        {rolling ? <g transform={`translate(${x - mid[0]} ${GROUND - 4 - h * 0.27 - mid[1]}) rotate(${k * 720} ${mid[0]} ${mid[1]})`}>{r.el}</g> : t <= A ? me.el : done.el}
        {[1.5, 2.3, 3.1].map((s) => <Bang key={s} t={t} t0={s} x={70 + 130 * seg(s, A, Z)} y={GROUND - h - 14} text="데굴!" size={14} dur={0.6} />)}
        <Confetti t={t} t0={Z + 0.2} n={18} dur={2} />
        {say(t, tch, 0.1, 1.5, '몸을 동그랗게~')}{say(t, done, Z + 0.4, 6.8, '짠! 두 바퀴 굴렀다!')}
      </g>
    )
  },
}
export const babyMusic: SceneDef = {
  id: 'babyMusic', dur: 7, still: 3,
  draw: (t, cast) => {
    const shakeP = (o: number) => (x: number): SidePose => ({ ...DANCE(x, o), armN: [96 + 24 * Math.sin(x * 9 + o), 30], armF: [40, 40] })
    const me = act(t, { c: cast[0], path: [[0, 130]], poses: [[0, shakeP(0)], [5, shakeP(0)], [5.3, CHEER]], expr: [[0, 'happy']], hold: <Tambourine t={t} /> })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 190]], flip: true, poses: [[0, shakeP(1)], [5, shakeP(1)], [5.3, CHEER]], expr: [[0, 'happy']], hold: <Tambourine t={t + 0.4} /> })
    const tch = act(t, { c: parentOf(cast[0]), path: [[0, 262]], flip: true, poses: [[0, CLAP]], expr: [[0, 'happy']] })
    return <g><KidClass board={<g fill="#F4F1E6" fontSize="12"><text x="18" y="24">♪ 노래해요 ♪</text><path d="M16 38 h96 M16 43 h96 M16 48 h96" stroke="#F4F1E6" strokeWidth="0.7" />{[26, 44, 62, 80, 98].map((x, i) => <g key={x}><ellipse cx={x} cy={46 - (i % 3) * 4} rx="3" ry="2.2" /><path d={`M${x + 2.6} ${46 - (i % 3) * 4} v-11`} stroke="#F4F1E6" strokeWidth="1" /></g>)}</g>} />{tch.el}{fr.el}{me.el}<Notes t={t} x={110} y={92} /><Notes t={t} t0={0.6} x={214} y={90} />{[0.6, 1.8, 3.0, 4.2].map((s, i) => <Bang key={s} t={t} t0={s} x={i % 2 ? 206 : 112} y={78} text="찰찰!" size={13} dur={0.7} />)}{say(t, tch, 0.2, 1.8, '박자 맞춰서~')}{say(t, me, 5.2, 6.8, '한 번 더!')}</g>
  },
}

// ── 피아노 배우기 ── 띵, 땡(틀림) → 다시 → 한 곡 완성
export const piano: SceneDef = {
  id: 'piano', dur: 8, still: 5,
  draw: (t, cast) => {
    const c = cast[0], WRONG = 2.2
    const play = (x: number): SidePose => ({ ...SITTING, lean: 6 + 3 * Math.sin(x * 2.5), head: 4, armN: [66 + 7 * Math.sin(x * 9), 20], armF: [62 + 7 * Math.cos(x * 8), 22] })
    const me = act(t, { c, path: [[0, 134]], seat: 26, poses: [[0, play], [WRONG, play], [WRONG + 0.15, { ...SITTING, lean: -8, head: -10, armN: [110, 60], armF: [106, 60] }], [3.0, { ...SITTING, lean: -8 }], [3.4, play], [6.2, play], [6.5, { ...SITTING, armN: [165, 6], armF: [160, 6], head: -10 }]], expr: [[0, 'normal'], [WRONG, 'surprised'], [3.4, 'happy']] })
    const tch = act(t, { c: TEACHER, path: [[0, 82]], poses: [[0, STAND], [2.4, STAND], [2.7, GIVE], [3.4, GIVE], [3.8, HOLD], [6.2, HOLD], [6.4, CLAP]], expr: [[0, 'normal'], [3.0, 'happy']] })
    return <g><LivingRoom /><Piano x={186} y={GROUND} press={t * 6} />{tch.el}<SideChair x={130} y={GROUND} h={26} color="#6A3E28" />{me.el}<Notes t={t} t1={WRONG} x={196} y={70} /><Notes t={t} t0={3.6} t1={6.4} x={190} y={66} n={5} /><Bang t={t} t0={WRONG} x={196} y={58} text="땡!" size={24} />{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={6.4 + d} x={150 + i * 20} y={62 + i * 4} />)}{say(t, tch, 2.7, 4.2, '천천히, 다시 한 번!', 11)}{say(t, me, 6.5, 7.9, '한 곡 다 쳤다!')}</g>
  },
}

// ── 아이와 함께 (아이 교육: 학원 대신 놀기) ── 공원에서 공 주고받기
export const eduPlay: SceneDef = {
  id: 'eduPlay', dur: 7, still: 3,
  draw: (t, cast) => {
    const kid: Cast = { outfit: { ...pal(cast, 2).outfit, wear: 'home' }, age: 8 }
    const kick: SidePose = { ...STAND, lean: -10, legN: [56, 6, 0], armN: [-40, 20], armF: [60, 20] }
    const K = [0.6, 1.9, 3.2, 4.5], n = K.filter((s) => t >= s).length
    const me = act(t, { c: cast[0], path: [[0, 90]], poses: [[0, STAND], ...[K[0], K[2]].flatMap((s) => [[s - 0.2, STAND], [s, kick], [s + 0.4, STAND]] as PoseKey[]), [5.4, STAND], [5.7, CHEER]], expr: [[0, 'happy']] })
    const kd = act(t, { c: kid, path: [[0, 230]], flip: true, poses: [[0, WAVE], ...[K[1], K[3]].flatMap((s) => [[s - 0.2, STAND], [s, kick], [s + 0.4, STAND]] as PoseKey[]), [5.4, CHEER]], expr: [[0, 'happy']] })
    const k = n ? seg(t, K[n - 1], K[n - 1] + 1.1) : 0, a: [number, number] = [112, GROUND - 5], b: [number, number] = [212, GROUND - 5]
    const p = n === 0 ? a : n % 2 ? arc(k, a, b, 30) : arc(k, b, a, 30)
    return <g><Park />{me.el}{kd.el}{at(p, <SoccerBall rot={t * 300} />)}<Glow t={t} t0={5.6} x={160} y={80} n={4} />{say(t, kd, 0.1, 1.6, '이쪽이요, 이쪽!')}{say(t, me, 1.8, 3.4, '나이스 슛!')}{say(t, kd, 5.4, 6.9, '매일 이렇게 놀아요!')}</g>
  },
}
// ── 아이 공부 시키기 ── 선생님이 가르치고, 부모는 과일을 들고 옴 → 알겠다!
export const eduStudy: SceneDef = {
  id: 'eduStudy', dur: 7.5, still: 5.6,
  draw: (t, cast) => {
    const kid: Cast = { outfit: { ...pal(cast, 2).outfit, wear: 'home' }, age: 9 }, GOT = 4.4
    const write = (x: number): SidePose => ({ ...SITTING, lean: 14, head: 14, armN: [64 + 3 * Math.sin(x * 11), 44 + 5 * Math.sin(x * 14)], armF: [58, 44] })
    const kd = act(t, { c: kid, path: [[0, 142]], seat: 28, poses: [[0, write], [1.6, write], [1.9, { ...SITTING, lean: 4, armN: [56, 118], armF: [56, 44] }], [GOT - 0.2, { ...SITTING, lean: 4, armN: [56, 118], armF: [56, 44] }], [GOT, { ...SITTING, head: -10, armN: [165, 6], armF: [56, 44] }]], expr: [[0, 'normal'], [1.8, 'sad'], [GOT, 'happy']] })
    const tch = act(t, { c: TEACHER, path: [[0, 238]], flip: true, poses: [[0, { ...GIVE, lean: 12 }], [GOT, { ...GIVE, lean: 12 }], [GOT + 0.3, CLAP]], expr: [[0, 'happy']] })
    const me = act(t, { c: cast[0], path: [[0, -30], [1.8, -30], [3.4, 72]], carry: [70, 30], poses: [[3.4, { ...GIVE, armF: [70, 30] }], [7.5, { ...GIVE, armF: [70, 30] }]], expr: [[0, 'happy']], hold: <g strokeLinejoin="round"><ellipse cx="4" cy="0" rx="13" ry="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />{[[-3, -4, '#E0533F'], [4, -5, '#F2C230'], [10, -4, '#7FCB8A']].map(([x, y, col]) => <circle key={x} cx={x} cy={y} r="4" fill={col as string} stroke={INK} strokeWidth="1" />)}</g> })
    return <g><Kitchen />{tch.el}<SideChair x={138} y={GROUND} h={28} />{kd.el}<Table x={182} y={GROUND} w={62} h={40} />{at([176, GROUND - 40], <ExamPaper s={0.7} good />)}{me.el}<Exclaim t={t} t0={GOT} x={kd.x} y={kd.top - 12} />{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={GOT + 0.2 + d} x={128 + i * 16} y={kd.top - 6} />)}{say(t, tch, 0.2, 1.8, '여기서 어떻게 할까?', 11)}{say(t, kd, 2.0, 3.6, '음… 어렵다', 11)}{say(t, kd, GOT + 0.2, 6.0, '아! 알겠어요!')}{say(t, me, 6.0, 7.4, '과일 먹고 하렴~')}</g>
  },
}

// ── 태권도 학원 ── 기합 → 돌려차기 → 송판이 쩍
export const taekwondo: SceneDef = {
  id: 'taekwondo', dur: 7.5, still: 3.55,
  draw: (t, cast) => {
    const c: Cast = { ...cast[0], outfit: { ...cast[0].outfit, wear: 'dobok' } }, HIT = 3.4, h = headH(c)
    const guard: SidePose = { ...STAND, lean: -4, armN: [50, 100], armF: [36, 110], legN: [14, 14, 0], legF: [-16, 6, 0] }
    const kick: SidePose = { lean: -24, head: 12, armN: [20, 110], armF: [-20, 80], legN: [104, 0, 0], legF: [-4, 2, 0] }
    const me = act(t, { c, path: [[0, 128], [HIT - 0.5, 128], [HIT - 0.15, 146]], poses: [[0, STAND], [0.4, BOW(1)], [1.1, STAND], [1.5, guard], [HIT - 0.5, guard], [HIT - 0.15, STAND], [HIT, kick], [HIT + 0.45, kick], [HIT + 0.9, guard], [5.2, FLEX]], expr: [[0, 'normal'], [HIT + 0.3, 'happy']] })
    const tc = act(t, { c: { ...TEACHER, outfit: { ...TEACHER.outfit, top: 'shirt', topColor: '#FFFFFF', bottomColor: '#FFFFFF', outer: 'none' as never } }, path: [[0, 224]], flip: true, poses: [[0, STAND], [1.6, STAND], [2.0, { ...STAND, lean: 6, armN: [62, 4], armF: [58, 6] }], [HIT + 0.8, { ...STAND, lean: 6, armN: [62, 4], armF: [58, 6] }], [HIT + 1.2, CLAP]], expr: [[0, 'happy']] })
    const bx = 187, by = GROUND - h * 0.62, broke = t > HIT, f = seg(t, HIT, HIT + 0.9), belt = (x: number, k: number, col: string) => <g transform={`translate(${x} ${GROUND - k * 0.36})`}><rect x={-k * 0.11} y="-1.8" width={k * 0.22} height="3.6" rx="1" fill={col} stroke={INK} strokeWidth="1.1" /><path d="M1 1 L-2 9 M2 1 L6 8" stroke={INK} strokeWidth="3" /><path d="M1 1 L-2 9 M2 1 L6 8" stroke={col} strokeWidth="1.5" /></g>
    return (
      <g>
        <rect width="320" height="180" fill="#F4E6CC" /><rect y={GROUND - 34} width="320" height="34" fill="#D9A868" stroke={INK} strokeWidth="1.6" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 26} ${GROUND - 34} V${GROUND}`} stroke="#B98A50" strokeWidth="1.2" />)}
        <rect y={GROUND} width="320" height="22" fill="#C2574A" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 64} y={GROUND} width="64" height="22" fill={i % 2 ? '#4F86C6' : '#D0604F'} stroke={INK} strokeWidth="1.4" />)}
        <g strokeLinejoin="round"><rect x="96" y="10" width="128" height="24" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" /><text x="160" y="27" textAnchor="middle" fontSize="13" fill={INK}>데굴 태권도</text></g>
        <g strokeLinejoin="round"><rect x="14" y="24" width="58" height="74" fill="#BFE4F7" stroke={INK} strokeWidth="1.8" /><path d="M43 24 V98 M14 60 H72" stroke={INK} strokeWidth="1.6" /></g>
        <g strokeLinejoin="round"><path d="M244 58 H308 M244 92 H308" stroke={INK} strokeWidth="4" />{['#F7CD45', '#5DBB72', '#4F86C6', '#D0604F', '#3A3A44'].map((col, i) => <g key={col}><path d={`M${250 + i * 13} 58 v22 M${254 + i * 13} 58 v18`} stroke={INK} strokeWidth="5" /><path d={`M${250 + i * 13} 58 v21 M${254 + i * 13} 58 v17`} stroke={col} strokeWidth="2.8" /></g>)}{[256, 280, 300].map((x) => <g key={x}><path d={`M${x - 5} 90 h10 l-2 -8 h-6z`} fill="#F2C230" stroke={INK} strokeWidth="1.2" /><circle cx={x} cy="78" r="4" fill="#FFE7A0" stroke={INK} strokeWidth="1.2" /></g>)}</g>
        {tc.el}{belt(224, 100, '#3A3A44')}
        {!broke ? t > 1.8 && <rect x={bx - 2.5} y={by - 13} width="5" height="26" rx="0.8" fill="#E9CFA0" stroke={INK} strokeWidth="1.5" /> : [-1, 1].map((d) => <rect key={d} x={-2.5} y={-6.5} width="5" height="13" rx="0.8" fill="#E9CFA0" stroke={INK} strokeWidth="1.5" transform={`translate(${bx + 26 * f} ${Math.min(GROUND + 6, by + d * 7 + (d < 0 ? -30 : 0) * Math.sin(f * Math.PI) + 60 * f * f)}) rotate(${d * 210 * f})`} />)}
        {me.el}{!(t > HIT - 0.15 && t < HIT + 0.9) && t > 1.2 && belt(me.x, h, '#F7CD45')}
        <Bang t={t} t0={HIT} x={180} y={Math.min(by - 26, 60)} text="쩍!" size={22} dur={0.9} />
        {say(t, me, 1.5, 3.1, '태권!')}{say(t, tc, HIT + 1.0, 5.4, '한 번에 깼네!')}<Bubble t={t} t0={5.6} t1={7.4} at={me.x} tail="right" y={me.top - 13} text="나 세졌지?" size={12} /><Confetti t={t} t0={HIT + 0.3} n={16} dur={2} />
      </g>
    )
  },
}

// ── 친구 불러 같이 게임 ── 소파에 나란히 앉아 겨루기 → 이긴 쪽 만세
export const gameTogether: SceneDef = {
  id: 'gameTogether', dur: 7.5, still: 2.4,
  draw: (t, cast) => {
    const WIN = 4.6, S = 24, play = (o: number) => (x: number): SidePose => ({ ...SITTING, lean: 10 + 5 * Math.sin(x * 3 + o), head: 4, armN: [56 + 4 * Math.sin(x * 16 + o), 50], armF: [52, 52] })
    const c = atHome(cast[0]), pad = <g strokeLinejoin="round"><path d="M-8 -3 Q-9 5 -5 5 L-3 1 H3 L5 5 Q9 5 8 -3 Q0 -6 -8 -3Z" fill="#F4F4F6" stroke={INK} strokeWidth="1.2" /><circle cx="4" cy="-1.4" r="1.1" fill="#E0533F" /><path d="M-5.6 -1.4 h3.2 M-4 -3 v3.2" stroke={INK} strokeWidth="0.9" /></g>
    const me = act(t, { c, path: [[0, 62]], seat: S, poses: [[0, play(0)], [WIN, play(0)], [WIN + 0.3, { ...SITTING, lean: -6, armN: [165, 4], armF: [150, 6] }]], expr: [[0, 'normal'], [WIN, 'happy']], hold: pad })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 122]], seat: S, poses: [[0, play(2)], [WIN, play(2)], [WIN + 0.3, { ...SITTING, lean: -10, head: -12, armN: [150, 95], armF: [40, 50] }], [6, { ...SITTING, armN: [70, 40], armF: [40, 50] }]], expr: [[0, 'normal'], [WIN, 'surprised'], [6, 'happy']], hold: t < WIN ? pad : undefined })
    const a = 22 + 18 * seg(t, 0.4, WIN), b = 22 + 14 * seg(t, 0.4, WIN), hop = Math.abs(Math.sin(t * 7)) * 5
    return (
      <g>
        <LivingRoom /><Sofa x={92} y={GROUND} w={132} />{fr.el}{me.el}
        <g strokeLinejoin="round"><rect x="212" y={GROUND - 24} width="92" height="24" rx="2" fill="#C98B55" stroke={INK} strokeWidth="1.8" /><path d={`M258 ${GROUND - 24} V${GROUND}`} stroke={INK} strokeWidth="1.4" /><rect x="216" y="66" width="84" height="62" rx="4" fill="#2A2A30" stroke={INK} strokeWidth="2" /><path d="M250 128 h16 l3 6 h-22z" fill="#3A3A44" stroke={INK} strokeWidth="1.4" />
          <rect x="221" y="71" width="74" height="52" fill="#8FD0F2" /><path d="M221 105 H295 V123 H221Z" fill="#8CC67A" />{[0, 1, 2].map((i) => <ellipse key={i} cx={228 + ((i * 30 - t * 22) % 74 + 74) % 74} cy={80 + i * 4} rx="7" ry="2.6" fill="#fff" />)}<path d="M286 88 V106" stroke={INK} strokeWidth="1.4" /><path d="M286 88 h-8 v6 h8z" fill="#E0533F" stroke={INK} strokeWidth="0.8" />
          {[[a, '#2E6FD8', 0], [b, '#F2C230', 8]].map(([x, col, dy], i) => <g key={i} transform={`translate(${212 + Number(x) * 1.75 - 24} ${107 + Number(dy) - (t < WIN ? (i ? 5 - hop : hop) : 0)})`}><rect x="-4" y="-9" width="8" height="8" rx="2" fill={String(col)} stroke={INK} strokeWidth="1" /><circle cx="0" cy="-12" r="3.6" fill="#FBD9B5" stroke={INK} strokeWidth="1" /></g>)}
          {t > WIN && <text x="258" y="90" textAnchor="middle" fontSize="15" fill="#E0533F" stroke="#fff" strokeWidth="3" paintOrder="stroke">WIN!</text>}</g>
        {[0.6, 1.6, 2.6, 3.6].map((s, i) => <Bang key={s} t={t} t0={s} x={i % 2 ? 122 : 62} y={GROUND - 96} text="따다닥" size={12} dur={0.5} />)}
        {say(t, fr, 0.3, 1.9, '나 이거 잘하는데!', 11)}{say(t, me, 2.1, 3.9, '안 진다!')}{say(t, me, WIN + 0.3, 6.0, '이겼다!!')}{say(t, fr, 6.1, 7.4, '한 판만 더!')}<Confetti t={t} t0={WIN + 0.2} n={18} dur={2} />
      </g>
    )
  },
}
