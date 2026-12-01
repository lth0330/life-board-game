// 장면: 회사 매각 (좋은 일, 노년, 10.5초, 11-30). 회의실 탁자에 계약서, 맞은편에 인수 회사 대표 "그럼 서명하시지요"
// → 펜으로 서명 (글씨가 써짐) → 도장 "쾅!" → 일어나 악수 "회사를 잘 부탁합니다" → 대표가 '매각 대금' 돈 봉투를 건넴 (7차: 서류 가방 대신) → 봉투를 열자 지폐가 펄럭
// → 벽의 회사 이름을 올려다봄 "그동안 고마웠다…" → 홀가분하게 "이제 푹 쉬어야지!"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { CeoOffice } from './Backdrops6'
import { Table } from './Props'
import { Contract } from './Props5'
import { Envelope, Pen } from './Props4'
import { Bang, Bubble, Sparkle } from './Fx'
import { MoneyRain } from './Fx3'
import { ease, pick, poseAt, seg } from './kit'
import { STAND } from './poses'
import { SUIT } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const SIGN = 1.4, STAMP = 3.2, SHAKE = 4.2, CASE = 5.6, MONEY = 6.4, LOOK = 7.6, REST = 9.0
const ME_X = 60, BUY_X = 162, TBL_X = 111, TBL_H = 36

export const bizSale: SceneDef = {
  id: 'bizSale',
  dur: 10.5,
  still: SHAKE + 0.4,
  draw: (t, cast) => {
    const me = cast[0], buyer = SUIT[0]
    const write = (tt: number): SidePose => ({ ...STAND, lean: 26, head: 18, armN: [70 + 4 * Math.sin(tt * 12), 30 + 6 * Math.sin(tt * 16)], armF: [40, 50] })
    const stamp = (tt: number): SidePose => ({ ...STAND, lean: 26, head: 16, armN: [74, 30 - 20 * Math.max(0, Math.sin((tt - STAMP) * 8))], armF: [40, 50] })
    const shake = (tt: number): SidePose => ({ ...STAND, lean: 6, armN: [76 + 6 * Math.sin(tt * 14), 10], armF: [-4, 10] })
    const take: SidePose = { ...STAND, lean: 8, armN: [70, 20], armF: [-4, 10] }
    const lookUp: SidePose = { ...STAND, head: -22, armN: [10, 20], armF: [-4, 10] }
    const relax = (tt: number): SidePose => ({ ...STAND, head: -6, armN: [150, 110], armF: [145, 110], bob: Math.sin(tt * 3) })
    const mePose = poseAt(t, [[0, STAND], [SIGN - 0.3, STAND], [SIGN, write], [STAMP - 0.3, write], [STAMP, stamp], [STAMP + 0.6, stamp], [STAMP + 0.9, STAND], [SHAKE, shake], [CASE - 0.2, shake], [CASE, STAND], [CASE + 0.4, take], [LOOK - 0.2, take], [LOOK + 0.2, lookUp], [REST - 0.2, lookUp], [REST + 0.2, relax]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [STAMP + 0.4, 'happy'], [MONEY, 'surprised'], [MONEY + 0.6, 'happy'], [LOOK + 0.2, 'sad'], [REST, 'happy']])
    const bPose = poseAt(t, [[0, { ...STAND, armN: [60, 40] }], [SIGN, { ...STAND, armN: [60, 40] }], [SIGN + 0.3, STAND], [SHAKE, shake], [CASE - 0.2, shake], [CASE, { ...STAND, lean: 8, armN: [80, 14] }], [CASE + 0.6, { ...STAND, lean: 8, armN: [80, 14] }], [CASE + 0.9, STAND], [LOOK, (tt: number) => ({ ...STAND, armN: [55, 50 + 18 * Math.max(0, Math.sin(tt * 16))], armF: [55, 40 + 18 * Math.max(0, Math.sin(tt * 16))] })], [REST - 0.4, STAND]])
    const caseMine = t > CASE + 0.4
    const top = GROUND - headH(me), btop = GROUND - headH(buyer)
    const tblY = GROUND - TBL_H
    return (
      <g>
        <CeoOffice />
        <Table x={TBL_X} y={GROUND} w={70} h={TBL_H} color="#8A5A34" />
        {/* 계약서 (탁자 위, 눕혀서 납작하게) */}
        <g transform={`translate(${TBL_X - 4} ${tblY}) scale(1.1 0.42)`}><Contract signed={seg(t, SIGN + 0.2, STAMP - 0.4)} stamp={t > STAMP + 0.1} /></g>
        {/* 계약서 크게 (서명·도장 순간) */}
        {t > SIGN + 0.2 && t < SHAKE && <g transform={`translate(${TBL_X} 64) scale(${2.6 * ease.back(seg(t, SIGN + 0.2, SIGN + 0.5))})`}><Contract signed={seg(t, SIGN + 0.2, STAMP - 0.4)} stamp={t > STAMP + 0.1} /></g>}
        <Actor c={buyer} x={BUY_X} flip pose={bPose} expr="happy" holding={!caseMine && t > SHAKE + 0.6 ? <g transform="scale(1.6)"><Envelope text="매각 대금" kind="bonus" /></g> : undefined} />
        <Actor c={me} x={ME_X} pose={mePose} expr={meExpr} noCane caneLean holding={caseMine ? <g transform="scale(1.6)"><Envelope text="매각 대금" kind="bonus" open={seg(t, MONEY - 0.2, MONEY + 0.3)} /></g> : t > SIGN && t < STAMP ? <g transform="rotate(30)"><Pen /></g> : undefined} />
        <Bang t={t} t0={STAMP} x={TBL_X + 26} y={52} text="쾅!" size={15} color="#E0533F" dur={0.7} />
        <MoneyRain t={t} t0={MONEY} n={12} />
        {[0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={MONEY + d} x={ME_X + 26 + i * 10} y={GROUND - 64} />)}
        <Bubble t={t} t0={0.3} t1={SIGN + 0.4} at={BUY_X} tail="right" y={btop - 12} text="그럼 서명하시지요" size={12} />
        <Bubble t={t} t0={SHAKE + 0.1} t1={CASE + 0.4} at={ME_X} y={top - 12} text="회사를 잘 부탁합니다" size={12} />
        <Bubble t={t} t0={LOOK + 0.4} t1={REST} at={ME_X} y={top - 12} text="그동안 고마웠다…" />
        <Bubble t={t} t0={REST + 0.2} t1={10.4} at={ME_X} y={top - 12} text="이제 푹 쉬어야지!" />
      </g>
    )
  },
}
