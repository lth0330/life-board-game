// 장면: 회사 성장 (좋은 일, 어른, 11초, 11-30 · 10차 다시, 큰 사건 배너 '회사 성장!')
// 10차: 회사 건물(문)이 사람보다 작았고 커지는 연출이 약했음 → 1층 로비·자동문을 사람보다 크게, 사람은 건물 앞에 작게(size 30)
// 회사 앞에 직원 둘과 서 있음 → 올려다봄 "어? 건물이…" → 꼭대기에 새 층이 쑥쑥 (흔들림·먼지) → 옥상에서 '축 증축' 현수막이 펼쳐짐
// → 직원들 손뼉 "사장님 최고!" → 자동문이 열리고 새 직원 둘이 나와 인사 "새로 왔습니다!" → "식구가 늘었네! 다들 고생 많았어요!"
import { Actor, GROUND, headH, type Cast, type SceneDef } from './Stage'
import { BizStreet } from './Backdrops8'
import { Bang, Bubble, Dust, Sparkle } from './Fx'
import { Confetti } from './Fx3'
import { ease, keys, pick, poseAt, seg, shakeT } from './kit'
import { BOW, CHEER, CLAP, gaitOf, STAND } from './poses'
import { SUIT } from './people'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const LOOK = 1.0, RISE = 2.0, DONE = 4.0, BANNER = 4.3, YAY = 4.6, DOOR = 6.4, OUT = 6.7, ARRIVE = 8.0, HELLO = 8.1, THANK = 9.2
const SZ = 30, Y = GROUND - 10
const ME_X = 52, A_X = 262, B_X = 290, N1 = 200, N2 = 226
/** 새 직원 둘 (밝은 셔츠·사원증) */
const NEW1: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#2A1E17', top: 'shirt', topColor: '#DDEBF7', outer: 'none', bottom: 'pants', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 26 }
const NEW2: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'pony', hairColor: '#3A2A1A', top: 'shirt', topColor: '#F7E3A0', outer: 'none', bottom: 'skirt', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118' }, age: 25 }

export const bizGrow: SceneDef = {
  id: 'bizGrow',
  dur: 11,
  still: BANNER + 0.8,
  draw: (t, cast) => {
    const me = cast[0], [a, b] = SUIT
    const grow = ease.out(seg(t, RISE, DONE))
    const banner = ease.out(seg(t, BANNER, BANNER + 0.7))
    const door = ease.inOut(seg(t, DOOR, DOOR + 0.4)) * (1 - seg(t, ARRIVE + 0.2, ARRIVE + 0.6))
    const lookUp: SidePose = { ...STAND, head: -26, armN: [60, 110], armF: [-4, 10] }
    const wave: SidePose = { ...STAND, armN: [150, 20], armF: [-4, 10] }
    const mePose = poseAt(t, [[0, STAND], [LOOK, STAND], [LOOK + 0.3, lookUp], [YAY - 0.2, lookUp], [YAY, CHEER], [DOOR, CHEER], [DOOR + 0.3, STAND], [HELLO + 0.6, STAND], [THANK, wave]])
    const meExpr = pick<Expr>(t, [[0, 'happy'], [LOOK + 0.3, 'surprised'], [YAY, 'happy']])
    const staff = (k: number) => poseAt(t, [[0, STAND], [LOOK + 0.4, { ...STAND, head: -24 }], [YAY + k, { ...STAND, head: -24 }], [YAY + 0.2 + k, CLAP]])
    // 새 직원: 문 안(작게 시작하지 않아도 문이 더 큼)에서 걸어 나와 꾸벅
    const n1X = keys(t, [[OUT, 160], [ARRIVE, N1]], ease.linear), n2X = keys(t, [[OUT + 0.3, 160], [ARRIVE, N2]], ease.linear)
    const walking = t > OUT && t < ARRIVE
    const newPose = (c: Cast) => walking ? gaitOf(c).pose(t) : poseAt(t, [[ARRIVE, STAND], [HELLO, STAND], [HELLO + 0.3, BOW(0.8)], [HELLO + 1.0, BOW(0.8)], [HELLO + 1.3, STAND]])
    const top = Y - headH(me, SZ)
    const s = (c: Cast) => Y - headH(c, SZ) - 10
    return (
      <g>
        <g transform={shakeT(t, RISE, DONE - RISE, 2)}><BizStreet floors={3} grow={grow} sign="데굴 컴퍼니" door={door} banner={banner} /></g>
        <Dust t={t} t0={RISE + 0.2} x={160} y={Y - 60 - 22 * 2 - 22 * grow} n={6} spread={60} />
        {[0, 0.3, 0.6].map((d, i) => <Sparkle key={i} t={t} t0={DONE + d} x={110 + i * 50} y={Y - 60 - 22 * 3 - 10} />)}
        {/* 새 직원 (문 앞으로 걸어 나옴) */}
        {t > OUT && <Actor c={NEW2} x={n2X} y={Y} size={SZ} pose={newPose(NEW2)} expr="happy" />}
        {t > OUT && <Actor c={NEW1} x={n1X} y={Y} size={SZ} pose={newPose(NEW1)} expr="happy" />}
        <Actor c={a} x={A_X} y={Y} size={SZ} flip pose={staff(0)} expr={t > DONE ? 'happy' : 'surprised'} />
        <Actor c={b} x={B_X} y={Y} size={SZ} flip pose={staff(0.2)} expr={t > DONE ? 'happy' : 'surprised'} />
        <Actor c={me} x={ME_X} y={Y} size={SZ} pose={mePose} expr={meExpr} noCane caneLean />
        <Bang t={t} t0={RISE + 0.5} x={250} y={30} text="쑥쑥!" size={15} color="#2E8A5A" dur={1.4} />
        <Confetti t={t} t0={YAY} n={28} dur={3} />
        <Bubble t={t} t0={LOOK + 0.4} t1={RISE + 1.2} at={ME_X} y={top - 12} text="어? 건물이…" size={12} />
        <Bubble t={t} t0={YAY + 0.2} t1={DOOR} at={A_X} tail="right" y={s(a)} text="사장님 최고!" size={12} />
        <Bubble t={t} t0={HELLO + 0.2} t1={THANK} at={N2} tail="right" y={s(NEW2)} text="새로 왔습니다!" size={12} />
        <Bubble t={t} t0={THANK} t1={10.9} at={ME_X} y={top - 12} text="식구가 늘었네! 다들 고생 많았어요!" size={11} />
      </g>
    )
  },
}
