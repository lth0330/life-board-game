// 장면: 부모님 칠순 잔치 (좋은 일, 어른, 11초, 11-30). 병풍 앞 잔칫상에 부모님 두 분 → 내가 봉투를 들고 들어와 "아버지, 어머니! 칠순 축하드려요!"
// → 허리 숙여 큰절 → 상 앞으로 가서 두 손으로 봉투를 드림 → 아버지(어머니) "아이고, 고맙다!" · 하트
// → 앞을 보고 서서 가족사진 "찰칵!" 꽃가루 → "오래오래 건강하세요!"
import { Actor, FrontActor, GROUND, headH, type SceneDef } from './Stage'
import { Banquet } from './Backdrops4'
import { Cake, Envelope, FruitTower, LowTable, SnackPlate } from './Props4'
import { Bang, Bubble, Sparkle } from './Fx'
import { Confetti, Flash } from './Fx3'
import { ease, keys, pick, poseAt, seg } from './kit'
import { BOW, gaitOf, STAND } from './poses'
import { elderParents } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const IN = 1.6, BIG_BOW = 3.6, GIVE = 5.6, TAKE = 6.3, PHOTO = 8.0, SNAP = 8.8
const DAD_X = 134, MOM_X = 190, TBL_Y = GROUND - 26, GIVE_X = 94

export const parentsParty: SceneDef = {
  id: 'parentsParty',
  dur: 11,
  still: TAKE + 0.6,
  draw: (t, cast) => {
    const me = cast[0]
    const [dad, mom] = elderParents()
    const g = gaitOf(me)
    // 나: 왼쪽에서 들어옴(40) → 인사·큰절 → 상 앞(104)으로 → 봉투 드림 → 사진 찍을 때 앞을 봄
    const meX = t < IN ? keys(t, [[0, -30], [IN, 40]], ease.linear) : keys(t, [[GIVE - 0.9, 40], [GIVE - 0.1, GIVE_X]], ease.linear)
    const walking = t < IN || (t > GIVE - 0.9 && t < GIVE - 0.1)
    const offer: SidePose = { ...STAND, lean: 24, head: 8, armN: [84, 10], armF: [78, 14] }
    const mePose = walking ? g.pose(t) : poseAt(t, [[IN, STAND], [BIG_BOW, STAND], [BIG_BOW + 0.4, BOW(1.4)], [BIG_BOW + 1.2, BOW(1.4)], [BIG_BOW + 1.6, STAND], [GIVE, STAND], [GIVE + 0.3, offer], [TAKE + 0.2, offer], [TAKE + 0.6, STAND]])
    const meExpr = pick<Expr>(t, [[0, 'happy'], [TAKE, 'happy'], [PHOTO, 'happy']])
    const front = t > PHOTO
    // 부모님: 상 뒤 앞을 봄 (상에 가려 다리는 안 보임). 봉투를 받으면 두 손 위로
    const dadExpr = pick<Expr>(t, [[0, 'happy'], [IN + 0.3, 'surprised'], [IN + 1.2, 'happy'], [TAKE, 'happy'], [SNAP, 'happy']])
    const envHeld = t > IN - 0.5 && t < TAKE
    const envY = keys(t, [[TAKE, TBL_Y - 42], [TAKE + 0.5, TBL_Y - 56]], ease.out)
    const top = GROUND - headH(me), dtop = TBL_Y + 28 - headH(dad, 60)
    return (
      <g>
        <Banquet title="칠순" t={t} />
        <clipPath id="pp-sit"><rect x="0" y="0" width="320" height={TBL_Y + 2} /></clipPath>
        <g clipPath="url(#pp-sit)">
          <FrontActor c={dad} x={DAD_X} y={TBL_Y + 28} size={60} expr={dadExpr} pose={t > TAKE && t < TAKE + 2 ? 'up' : 'idle'} />
          <FrontActor c={mom} x={MOM_X} y={TBL_Y + 28} size={60} expr={t > TAKE ? 'happy' : 'happy'} pose={t > SNAP - 0.4 && t < SNAP + 1.4 ? 'up' : 'idle'} />
        </g>
        {/* 받은 봉투를 아버지가 들어 보임 */}
        {t >= TAKE && t < PHOTO && <g transform={`translate(${DAD_X + 16} ${envY}) scale(1.4)`}><Envelope text="칠순 축하" open={seg(t, TAKE + 0.4, TAKE + 0.9)} /></g>}
        <LowTable x={162} y={GROUND} w={220} h={26} />
        <FruitTower x={70} y={TBL_Y} s={0.9} />
        <FruitTower x={258} y={TBL_Y} c="#F2D27A" s={0.9} />
        <g transform={`translate(226 ${TBL_Y})`}><SnackPlate kind="ricecake" /></g>
        <Cake x={162} y={TBL_Y} t={t} candles={7} lit label="축 칠순" s={0.55} />
        {front
          ? <FrontActor c={me} x={GIVE_X - 16} size={62} expr={meExpr} pose={t > SNAP - 0.4 && t < SNAP + 1.4 ? 'up' : 'idle'} />
          : <Actor c={me} x={meX} pose={mePose} expr={meExpr} noCane holding={envHeld ? <g transform="scale(1.4)"><Envelope text="칠순 축하" /></g> : undefined} />}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={TAKE + 0.5 + d} x={DAD_X + 10 + i * 10} y={envY - 12 + i * 4} />)}
        <Flash t={t} t0={SNAP} power={0.8} />
        <Bang t={t} t0={SNAP} x={280} y={40} text="찰칵!" size={15} color="#5E8FC9" dur={0.8} />
        <Confetti t={t} t0={SNAP + 0.1} n={26} dur={2.6} />
        <Bubble t={t} t0={IN + 0.1} t1={BIG_BOW} at={meX} y={top - 12} text="아버지, 어머니! 칠순 축하드려요!" size={11} />
        <Bubble t={t} t0={TAKE + 0.3} t1={PHOTO} at={DAD_X} y={dtop - 12} text="아이고, 고맙다!" />
        <Bubble t={t} t0={PHOTO} t1={SNAP} at={MOM_X} y={dtop - 12} text="자, 다 같이 김치~" size={12} />
        <Bubble t={t} t0={SNAP + 0.8} t1={10.9} at={GIVE_X} y={top - 12} text="오래오래 건강하세요!" size={12} />
      </g>
    )
  },
}
