// 장면: 아르바이트 월급 (좋은 일, 학생, 10.5초, 11-30). 편의점 계산대 알바 → 손님이 과자를 올려놓음 → 바코드 "삑!" → "3,500원입니다"
// → 손님 "수고하세요~" 나감 → 사장님이 봉투를 들고 옴 "이번 달 월급이야, 수고했어!" → 두 손으로 받음 → 봉투를 열어 보고 만세 "첫 월급이다!"
// → "엄마 선물 사야지~"
import { Actor, GROUND, headH, type SceneDef } from './Stage'
import { Store, StoreCounter } from './Backdrops5'
import { Envelope } from './Props4'
import { Bang, Bubble, Sparkle } from './Fx'
import { Confetti } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { BOW, CHEER, gaitOf, STAND } from './poses'
import { CUSTOMER, STORE_BOSS } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const PUT = 1.3, BEEP = 2.0, PAY = 2.8, BYE = 3.8, BOSS = 4.8, GIVE = 6.4, OPEN = 7.4, GIFT = 9.0
const ME_X = 118, CNT_X = 150, TOPY = GROUND - 40

/** 과자 봉지 (계산대 위) */
function Snack({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><path d="M-6 0 Q-7 -6 -5.6 -12 L5.6 -12 Q7 -6 6 0Z" fill="#F2C230" stroke={INK} strokeWidth="1" /><path d="M-5.6 -12 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6" fill="none" stroke={INK} strokeWidth="0.5" /><circle cy="-6" r="2.6" fill="#E0533F" /><path d="M-4 -2 h8" stroke="#fff" strokeWidth="0.8" /></g>
}

export const partTime: SceneDef = {
  id: 'partTime',
  dur: 10.5,
  still: OPEN + 0.6,
  draw: (t, cast) => {
    const me = cast[0]
    // 손님: 오른쪽에서 와서 과자 내려놓기 → 계산 → 들고 나감
    const cg = gaitOf(CUSTOMER)
    const cX = t < BYE ? keys(t, [[0, 340], [PUT - 0.2, 204]], ease.out) : keys(t, [[BYE + 0.3, 204], [BYE + 2.4, 360]], ease.in)
    const cWalk = t < PUT - 0.2 || t > BYE + 0.3
    const cPose = cWalk ? cg.pose(t) : poseAt(t, [[PUT - 0.2, STAND], [PUT, { ...STAND, lean: 10, armN: [70, 10], armF: [-4, 10] }], [PUT + 0.4, STAND], [PAY, STAND], [PAY + 0.2, { ...STAND, armN: [70, 10] }], [PAY + 0.7, STAND]])
    // 나: 계산대 뒤 (오른쪽 = 손님 쪽을 봄) → 스캔 → 인사 → 사장님 쪽(왼쪽)으로 돌아섬 → 받기 → 만세
    const scan: SidePose = { ...STAND, lean: 10, head: 10, armN: [70, 20], armF: [56, 40] }
    const take: SidePose = { ...BOW(0.5), armN: [80, 10], armF: [74, 14] }
    const turned = t > BOSS + 0.8
    const mePose = poseAt(t, [[0, STAND], [PUT + 0.4, STAND], [BEEP - 0.3, scan], [BEEP + 0.4, scan], [PAY, STAND], [BYE - 0.1, STAND], [BYE + 0.2, BOW(0.6)], [BYE + 0.8, BOW(0.6)], [BYE + 1.1, STAND], [GIVE, STAND], [GIVE + 0.3, take], [OPEN - 0.2, take], [OPEN, { ...STAND, armN: [70, 40], armF: [64, 44] }], [OPEN + 0.7, { ...STAND, armN: [70, 40], armF: [64, 44] }], [OPEN + 0.9, CHEER]])
    const meExpr = pick<Expr>(t, [[0, 'normal'], [BYE, 'happy'], [BOSS + 0.8, 'surprised'], [GIVE + 0.4, 'happy'], [OPEN + 0.8, 'happy']])
    // 사장님: 왼쪽에서 봉투 들고 옴 → 건넴
    const bg = gaitOf(STORE_BOSS)
    const bX = keys(t, [[BOSS, -30], [BOSS + 1.4, ME_X - 54]], ease.out)
    const bPose = t < BOSS + 1.4 ? bg.pose(t) : poseAt(t, [[BOSS + 1.4, STAND], [GIVE, { ...STAND, lean: 8, armN: [84, 6], armF: [-4, 10] }], [GIVE + 0.8, { ...STAND, lean: 8, armN: [84, 6], armF: [-4, 10] }], [GIVE + 1.0, STAND], [OPEN + 1, (tt: number) => ({ ...STAND, armN: [55, 50 + 18 * Math.max(0, Math.sin(tt * 16))], armF: [55, 40 + 18 * Math.max(0, Math.sin(tt * 16))] })]])
    const envMine = t > GIVE + 0.6
    const snackX = t < BEEP ? CNT_X + 36 : CNT_X + 24
    const top = GROUND - headH(me)
    return (
      <g>
        <Store />
        {t > BOSS - 0.1 && <Actor c={STORE_BOSS} x={bX} pose={bPose} expr="happy" holding={!envMine ? <g transform="scale(1.4)"><Envelope text="월급" /></g> : undefined} />}
        <Actor c={me} x={ME_X} flip={turned} pose={mePose} expr={meExpr} noCane holding={envMine ? <g transform="scale(1.4)"><Envelope text="월급" open={seg(t, OPEN, OPEN + 0.5)} /></g> : undefined} />
        <StoreCounter x={CNT_X} y={GROUND} beep={t > BEEP - 0.1 && t < BEEP + 0.3 ? 1 : 0} total={t > BEEP ? '3,500' : ''} />
        {t > PUT && t < BYE + 0.3 && <Snack x={snackX} y={TOPY} />}
        {t < BYE + 2.4 && <Actor c={CUSTOMER} x={cX} flip={t < BYE + 0.3} pose={cPose} expr={t > PAY ? 'happy' : 'normal'} holding={t > BYE + 0.3 ? <g transform="scale(0.9)"><Snack x={0} y={14} /></g> : undefined} />}
        <Bang t={t} t0={BEEP} x={CNT_X + 18} y={TOPY - 26} text="삑!" size={13} color="#E0533F" dur={0.6} />
        {[0, 0.15, 0.3].map((d, i) => <Sparkle key={i} t={t} t0={OPEN + 0.5 + d} x={ME_X - 30 + i * 10} y={top - 4 + i * 6} />)}
        <Confetti t={t} t0={OPEN + 0.8} n={18} dur={2.6} />
        <Bubble t={t} t0={BEEP + 0.2} t1={BYE - 0.2} at={ME_X} y={top - 12} text="3,500원입니다" size={12} />
        <Bubble t={t} t0={BYE} t1={BOSS} at={cX} tail="right" y={GROUND - headH(CUSTOMER) - 12} text="수고하세요~" size={12} />
        <Bubble t={t} t0={BOSS + 1.4} t1={OPEN - 0.1} at={bX} y={GROUND - headH(STORE_BOSS) - 12} text="이번 달 월급이야, 수고했어!" size={11} />
        <Bubble t={t} t0={OPEN + 0.8} t1={GIFT} at={ME_X} tail="right" y={top - 12} text="첫 월급이다!" />
        <Bubble t={t} t0={GIFT + 0.1} t1={10.4} at={ME_X} tail="right" y={top - 12} text="엄마 선물 사야지~" size={12} />
      </g>
    )
  },
}
