// 장면: 손주들이 놀러 옴 (노년, 10.5초, 11-28 · 11-30 다시: 거실 벽에 붙인 문이 어색 → 주택 마당, 철 대문으로). "딩동" → 대문이 열리고 손주 둘이 마당으로 뛰어 들어옴 "할머니(할아버지)~!"
// → 쪼그려 앉아 두 팔 벌려 꼭 안음 → 주머니에서 용돈 봉투를 하나씩 → 손주들 "고맙습니다!" 만세 · 하트
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Yard } from './Backdrops7'
import { Envelope } from './Props4'
import { Bang, Bubble} from './Fx'
import { ease, keys, pick, poseAt, seg } from './kit'
import { CHEER, run, SQUAT, STAND } from './poses'
import { grandKids, grandName } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const BELL = 0.4, OPEN = 1.2, HUG = 2.8, GIVE = 5.2, YAY = 7.0
const MEX = 112, DOOR = 290

export const grandkids: SceneDef = {
  id: 'grandkids',
  dur: 10.5,
  still: HUG + 0.8,
  draw: (t, cast) => {
    const me = cast[0], [k1, k2] = grandKids()
    const open = ease.out(seg(t, OPEN, OPEN + 0.5)) * (1 - seg(t, HUG + 1, HUG + 1.5))
    // 손주: 문에서 뛰어 들어와 내 앞에 (큰 아이 → 작은 아이)
    const k1X = keys(t, [[OPEN + 0.3, DOOR], [HUG, MEX + 54]], ease.out), k2X = keys(t, [[OPEN + 0.6, DOOR], [HUG + 0.2, MEX + 90]], ease.out)
    const hugArms: SidePose = { ...SQUAT, armN: [84, 70], armF: [80, 76] }
    const open2: SidePose = { ...SQUAT, armN: [110, 10], armF: [100, 10] }
    const give: SidePose = { ...SQUAT, lean: 18, armN: [86, 6], armF: [30, 40] }
    const mePose = poseAt(t, [[0, STAND], [OPEN + 0.6, STAND], [OPEN + 1.0, open2], [HUG - 0.1, open2], [HUG + 0.2, hugArms], [GIVE - 0.6, hugArms], [GIVE - 0.3, give], [GIVE + 1.4, give], [YAY - 0.2, { ...SQUAT, armN: [40, 60], armF: [30, 60] }], [YAY + 0.6, STAND]])
    const kPose = (k: number, x0: number): SidePose | ((tt: number) => SidePose) => (t < x0 ? STAND : t < HUG + k * 0.2 ? run : t < GIVE + k * 0.5 ? { ...STAND, lean: 10, armN: [80, 40], armF: [70, 40] } : t < YAY ? { ...STAND, armN: [80, 10], armF: [-4, 10] } : CHEER)
    const kp = (k: number, x0: number) => { const p = kPose(k, x0); return typeof p === 'function' ? p(t + k) : p }
    const expr = pick<Expr>(t, [[0, 'normal'], [OPEN + 0.4, 'surprised'], [OPEN + 1.0, 'happy'], [GIVE, 'happy']])
    const top = GROUND - headH(me)
    const env = (k: number) => t > GIVE - 0.4 + k * 0.6 ? <g transform="scale(1.4)"><Envelope /></g> : undefined
    return (
      <g>
        <Yard open={open} />
        <Actor c={me} x={MEX} pose={mePose} expr={expr} noCane={t > OPEN} caneLean={t > OPEN} holding={env(0)} />
        {t > OPEN + 0.3 && <Actor c={k1} x={k1X} flip pose={kp(0, OPEN + 0.3)} expr={t > YAY ? 'happy' : 'happy'} holding={t > GIVE + 0.2 ? <g transform="scale(1.4)"><Envelope /></g> : undefined} />}
        {t > OPEN + 0.6 && <Actor c={k2} x={k2X} flip pose={kp(1, OPEN + 0.6)} expr={t > YAY ? 'happy' : 'happy'} holding={t > GIVE + 0.8 ? <g transform="scale(1.4)"><Envelope /></g> : undefined} />}
        <Bang t={t} t0={BELL} x={DOOR} y={GROUND - 96} text="딩동~" size={14} color="#5E8FC9" dur={0.9} />
        <Bubble t={t} t0={OPEN + 0.4} t1={HUG + 0.4} at={k1X} tail="right" y={GROUND - headH(k1) - 14} text={`${grandName(me)}~!`} />
        <Bubble t={t} t0={HUG + 0.5} t1={GIVE - 0.2} at={MEX + 2} y={top - 2} text="아이고, 내 새끼들!" />
        <Bubble t={t} t0={GIVE} t1={YAY} at={MEX + 2} y={top - 2} text="맛있는 거 사 먹어라" size={12} />
        <Bubble t={t} t0={YAY + 0.2} t1={10.4} at={k1X} tail="right" y={GROUND - headH(k1) - 14} text="고맙습니다!" />
      </g>
    )
  },
}
