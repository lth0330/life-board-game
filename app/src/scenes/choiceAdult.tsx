// 고른 뒤에 나오는 장면 2 — 어른·노인·모든 나이 (12-27). 도구·소품은 choiceKit.tsx
import { GROUND, type Cast, type SceneDef } from './Stage'
import { CeoOffice, GrandRoom, Kitchen, LivingRoom, MeetingRoom, SeniorHall, Studio, Study } from './Backdrops6'
import { Auditorium, KidRoom } from './Backdrops9'
import { Cafe, Classroom } from './Backdrops4'
import { Store, StoreCounter, TeenRoom } from './Backdrops5'
import { CheckupRoom } from './Backdrops11'
import { Yard } from './Backdrops7'
import { SportsTrack } from './Backdrops8'
import { Office } from './Backdrops3'
import { Street } from './Backdrops'
import { Table } from './Props'
import { Phone, Sofa, Wallet } from './Props2'
import { Desk, Envelope, LaptopSide, Pen, ScreenZoom, SideChair, SnackPlate, TeaCup } from './Props4'
import { Briefcase, ChartBoard, Contract, PhoneZoom } from './Props5'
import { Bang, Bubble, Sparkle, SpeedLines, Sweat } from './Fx'
import { Anger, Exclaim, Gloom, MoneyFly, Notes } from './Fx2'
import { Confetti, MoneyRain } from './Fx3'
import { ease, INK, keys, seg, type PoseKey } from './kit'
import { BOW, CHEER, CLAP, CROSS, handAt, SLUMP, SQUAT, STAND } from './poses'
import { CUSTOMER, pal, parentOf, STORE_BOSS, SUIT, TEACHER } from './people'
import { Glow, act, arc, at, BigCheck, Bill, DonationBox, FLEX, GIVE, Guitar, HandBell, HOLD, IdCard, NO, say, SITTING, THINK, TIPTOE, WAVE } from './choiceKit'
import type { SidePose } from '../art/SideCharacter'

const PHONE = <g transform="translate(0 6) scale(0.7)"><Phone /></g>
const LOOK: SidePose = { ...STAND, head: 14, armN: [48, 78], armF: [20, 30] }
const TAP = (t: number): SidePose => ({ ...LOOK, armF: [52, 60 + 8 * Math.sin(t * 13)] })

// ── 소개팅 회사 해지 ── 앱을 한참 보다가 → 해지 버튼 꾹 → 가뿐하게 기지개
export const quitAgency: SceneDef = {
  id: 'quitAgency', dur: 7, still: 3.6,
  draw: (t, cast) => {
    const PUSH = 3.0
    const me = act(t, { c: cast[0], path: [[0, 104]], poses: [[0, TAP], [PUSH - 0.3, TAP], [PUSH, { ...LOOK, armF: [66, 50] }], [4.4, LOOK], [4.8, CHEER]], expr: [[0, 'sad'], [PUSH + 0.4, 'normal'], [4.6, 'happy']], hold: t < 4.7 ? PHONE : undefined })
    const done = t > PUSH
    return <g><LivingRoom /><Sofa x={250} y={GROUND} w={92} />{me.el}<PhoneZoom x={196} y={86} k={ease.back(seg(t, 0.6, 1.0)) * (1 - seg(t, 4.6, 4.9))} app="두근두근 소개팅" title={done ? '해지가 끝났어요' : '정말 떠나시겠어요?'} big={done ? '안녕!' : '해지'} sub={done ? '그동안 고마웠어요' : '한 번 더 생각해 보세요'} color={done ? '#8A95A3' : '#F2708A'} />{t > PUSH - 0.1 && t < PUSH + 0.5 && <circle cx={196} cy={90} r={6 + 26 * seg(t, PUSH, PUSH + 0.5)} fill="none" stroke="#E0533F" strokeWidth="2.4" opacity={1 - seg(t, PUSH, PUSH + 0.5)} />}{say(t, me, 0.3, 2.4, '이제 그만할까…')}{say(t, me, PUSH + 0.2, 4.6, '꾹!')}{say(t, me, 4.9, 6.9, '인연은 내가 찾는다!')}{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={4.9 + d} x={86 + i * 18} y={me.top + 2} />)}</g>
  },
}

// ── 첫 출근 ── 직업에 맞는 곳으로 가서 인사하고 사원증(이름표)을 받음
const WORK_AT: [RegExp, (t: number) => React.ReactNode, string][] = [
  [/chef|요리/, () => <Kitchen />, '오늘부터 잘 부탁해요!'],
  [/teacher|교사/, () => <Classroom />, '아이들이 기다려요!'],
  [/athlete|선수/, () => <SportsTrack />, '훈련은 여섯 시부터!'],
  [/youtuber|유튜|actor|배우|singer|가수|idol/, () => <Studio />, '카메라 켜졌어요!'],
  [/doctor|의사|nurse|간호/, () => <CheckupRoom />, '환자분들이 기다려요!'],
  [/police|경찰|fire|소방/, () => <Street />, '동네를 지켜 줘요!'],
]
export const firstDay: SceneDef = {
  id: 'firstDay', dur: 7.5, still: 4.4,
  draw: (t, cast, text) => {
    const w = WORK_AT.find(([re]) => re.test(text)), GIVE_T = 3.4, GOT = 3.8
    const me = act(t, { c: cast[0], path: [[0, -30], [1.6, 124]], carry: [6, 6], poses: [[1.6, STAND], [1.9, BOW(1)], [2.5, BOW(1)], [2.8, STAND], [GIVE_T, STAND], [GOT, GIVE], [GOT + 0.4, HOLD], [5.2, HOLD], [5.5, CHEER]], expr: [[0, 'normal'], [2.6, 'happy']], hold: t < 1.6 ? <Briefcase /> : t > GOT ? <IdCard /> : undefined })
    const boss = act(t, { c: { ...SUIT[0], age: 50 }, path: [[0, 206]], flip: true, poses: [[0, STAND], [1.5, WAVE], [2.6, WAVE], [GIVE_T, GIVE], [GOT, GIVE], [GOT + 0.4, STAND], [5.4, CLAP]], expr: [[0, 'happy']], hold: t > 2.8 && t < GOT ? <IdCard /> : undefined })
    return <g>{w ? w[1](t) : <Office />}{boss.el}{me.el}<Confetti t={t} t0={5.4} n={18} dur={2} />{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={GOT + 0.2 + d} x={140 + i * 10} y={104 - i * 5} />)}{say(t, me, 1.8, 3.1, '안녕하세요!')}{say(t, boss, 3.2, 5.0, w ? w[2] : '어서 와요, 기다렸어요!', 11)}{say(t, me, 5.5, 7.4, '열심히 하겠습니다!')}</g>
  },
}

// ── 계약: 악수 / 거절 ──
const dealOf = (id: string, yes: boolean): SceneDef => ({
  id, dur: 7, still: 5,
  draw: (t, cast) => {
    const TABLE_Y = GROUND - 40, DECIDE = 3.2, SLIDE = 1.2
    const shakeH: SidePose = { ...STAND, lean: 8, armN: [80 + 5 * Math.sin(t * 13), 8], armF: [-6, 10] }
    const me = act(t, { c: cast[0], path: yes ? [[0, 100], [4.3, 100], [4.7, 126]] : [[0, 100], [5.0, 100], [6.8, -30]], poses: yes ? [[0, STAND], [1.8, THINK], [DECIDE - 0.2, THINK], [DECIDE, { ...GIVE, lean: 16 }], [4.1, { ...GIVE, lean: 16 }], [4.3, STAND], [4.8, shakeH], [7, shakeH]] : [[0, STAND], [1.8, THINK], [DECIDE - 0.2, THINK], [DECIDE, NO], [4.4, NO], [4.7, BOW(0.6)], [5, STAND]], expr: yes ? [[0, 'normal'], [DECIDE, 'happy']] : [[0, 'normal'], [4.4, 'normal']], hold: yes && t > DECIDE - 0.1 && t < 4.2 ? <Pen /> : undefined })
    const su = act(t, { c: SUIT[0], path: yes ? [[0, 222], [4.3, 222], [4.7, 194]] : [[0, 222]], flip: true, poses: yes ? [[0, STAND], [0.8, STAND], [SLIDE, { ...GIVE, lean: 16 }], [1.7, STAND], [4.3, STAND], [4.8, shakeH], [7, shakeH]] : [[0, STAND], [0.8, STAND], [SLIDE, { ...GIVE, lean: 16 }], [1.7, STAND], [DECIDE + 0.4, STAND], [DECIDE + 0.9, SLUMP]], expr: [[0, 'happy'], ...(yes ? [] : [[DECIDE + 0.3, 'surprised'], [DECIDE + 1, 'sad']] as [number, 'surprised' | 'sad'][])] })
    const px = yes ? keys(t, [[SLIDE, 184], [SLIDE + 0.4, 158]]) : keys(t, [[SLIDE, 184], [SLIDE + 0.4, 152], [DECIDE + 0.4, 152], [DECIDE + 0.9, 184]])
    return <g><MeetingRoom /><ChartBoard x={160} y={GROUND} k={seg(t, 0.2, 1.4)} title="투자 제안" />{!yes || t < 4.3 ? su.el : null}{t < 4.3 ? me.el : null}<Table x={161} y={GROUND} w={86} h={40} color="#8A6A4A" /><g transform={`translate(${px} ${TABLE_Y}) scale(0.72 0.5)`}><Contract title="약속합시다" signed={yes ? seg(t, DECIDE, 3.9) : 0} stamp={yes && t > 4.0} /></g>{t >= 4.3 && <>{yes && su.el}{me.el}</>}{yes ? <><Bang t={t} t0={4.05} x={158} y={92} text="쾅!" size={18} dur={0.6} /><Confetti t={t} t0={4.8} n={20} dur={2} />{say(t, su, 0.4, 2.0, '함께 해 보시죠!')}{say(t, me, 2.1, 3.3, '음… 좋습니다!')}{say(t, me, 5.0, 6.9, '잘해 봅시다!')}</> : <><Gloom t={t} t0={DECIDE + 1.1} x={su.x} y={su.top - 4} />{say(t, su, 0.4, 2.0, '함께 해 보시죠!')}{say(t, me, DECIDE, 4.7, '이번엔 안 할게요.')}{say(t, su, 5.1, 6.9, '아쉽네요…')}</>}</g>
  },
})
export const dealYes = dealOf('dealYes', true), dealNo = dealOf('dealNo', false)

// ── 노년에도 계속 경영 ──
export const stillBoss: SceneDef = {
  id: 'stillBoss', dur: 7.5, still: 4.6,
  draw: (t, cast) => {
    const me = act(t, { c: cast[0], path: [[0, 112]], poses: [[0, HOLD], [1.6, HOLD], [2.4, STAND], [3.0, FLEX], [5.0, FLEX], [5.4, { ...STAND, lean: -4, armN: [150, 0], armF: [-30, 60] }]], expr: [[0, 'normal'], [1.4, 'surprised'], [2.8, 'happy']] })
    const st = act(t, { c: SUIT[1], path: [[0, 340], [1.2, 212]], flip: true, poses: [[1.2, STAND], [1.4, GIVE], [2.4, GIVE], [3.4, STAND], [3.8, CLAP]], expr: [[0, 'normal'], [3.2, 'happy']] })
    const s2 = act(t, { c: SUIT[0], path: [[0, 390], [1.6, 262]], flip: true, poses: [[1.6, STAND], [4.0, CLAP]], expr: [[0, 'normal'], [3.6, 'happy']] })
    return <g><CeoOffice name="우리 회사" /><Desk x={54} y={GROUND} w={70} h={40} lamp={false} />{at([36, GROUND - 40], <g strokeLinejoin="round"><path d="M-14 0 L-11 -9 H15 L18 0Z" fill="#3A2A1A" stroke={INK} strokeWidth="1.3" /><text x="2" y="-2.4" textAnchor="middle" fontSize="6" fill="#F2C230">대표</text></g>)}{s2.el}{st.el}{me.el}{t > 3.1 && t < 5 && [-1, 1].map((d) => <path key={d} d={`M${me.x + d * 26} ${me.top + 26} l${d * 8} -4 M${me.x + d * 26} ${me.top + 34} l${d * 9} 1`} stroke="#E2A92C" strokeWidth="2.4" strokeLinecap="round" />)}{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={3.2 + d} x={92 + i * 20} y={me.top - 4} />)}{say(t, st, 1.3, 2.9, '대표님, 이제 쉬셔야죠', 11)}{say(t, me, 3.1, 5.2, '무슨 소리, 아직 팔팔해!')}{say(t, me, 5.5, 7.4, '자, 회의 시작합시다!')}</g>
  },
}

// ── 노년 소일거리 ── 둘러앉아 봉투 붙이기 → 상자가 쌓임 → 봉투에 수고비
export const envelopes: SceneDef = {
  id: 'envelopes', dur: 8, still: 3.4,
  draw: (t, cast) => {
    const PAY = 5.4, fold = (o: number) => (x: number): SidePose => ({ ...SITTING, lean: 10, head: 14, armN: [60 + 8 * Math.sin(x * 6 + o), 26], armF: [56 - 8 * Math.sin(x * 6 + o), 28] })
    const me = act(t, { c: cast[0], path: [[0, 116]], seat: 28, flip: [[0, false], [PAY - 0.3, true], [6.3, false]], poses: [[0, fold(0)], [PAY - 0.4, fold(0)], [PAY - 0.1, { ...SITTING, armN: [78, 8], armF: [40, 40] }], [PAY + 0.6, { ...SITTING, armN: [60, 50], armF: [40, 50] }]], expr: [[0, 'normal'], [PAY - 0.3, 'happy']], hold: t > PAY + 0.1 ? <Envelope text="수고비" kind="money" open={seg(t, 6.2, 6.5)} /> : undefined })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 208]], seat: 28, flip: true, poses: [[0, fold(2)], [8, fold(2)]], expr: [[0, 'happy']] })
    const mg = act(t, { c: TEACHER, path: [[0, -40], [3.4, -40], [5.0, 66]], poses: [[5.0, STAND], [PAY - 0.1, GIVE], [PAY + 0.3, GIVE], [PAY + 0.7, STAND]], expr: [[0, 'happy']] })
    const n = Math.min(8, Math.floor(t * 1.6))
    return <g><SeniorHall /><SideChair x={112} y={GROUND} h={28} /><SideChair x={212} y={GROUND} h={28} back="right" />{mg.el}{fr.el}{me.el}<Table x={162} y={GROUND} w={70} h={40} />{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${162 + (i % 2) * 2} ${GROUND - 41 - i * 2.6})`}><path d="M-12 0 L-9 -2.6 H13 L10 0Z" fill={i % 2 ? '#F6E3BE' : '#FFFDF5'} stroke={INK} strokeWidth="0.8" /></g>)}{t > PAY - 0.1 && t < PAY + 0.1 && at(arc(seg(t, PAY - 0.1, PAY + 0.1), mg.hand, me.hand, 3), <Envelope text="수고비" kind="money" />)}{say(t, fr, 0.4, 2.4, '손이 참 빠르시네!')}{say(t, me, 2.6, 4.4, '이 정도쯤이야~')}{say(t, mg, 4.9, 6.2, '수고하셨어요!')}{say(t, me, 6.4, 7.9, '손주 과자 사 줘야지')}</g>
  },
}

// ── 평상 수다: 소문내기 / 다른 이야기 ──
const gossipOf = (id: string, talk: boolean): SceneDef => ({
  id, dur: 7.5, still: 3.4,
  draw: (t, cast) => {
    const SIT = 26, sit: SidePose = { ...SITTING, armN: [40, 50], armF: [34, 50] }, w: SidePose = { ...SITTING, lean: 14, armN: [70, 116], armF: [34, 50] }, gasp: SidePose = { ...SITTING, lean: -6, head: -8, armN: [70, 124], armF: [66, 120] }
    const laugh = (x: number): SidePose => ({ ...SITTING, lean: -4, head: -10 + 4 * Math.sin(x * 12), armN: [60, 60], armF: [50, 60] })
    const me = act(t, { c: cast[0], path: [[0, 150]], seat: SIT, flip: talk ? false : [[0, true], [2.4, false]], poses: talk ? [[0, sit], [0.5, w], [2.6, w], [3.0, sit], [4.4, laugh]] : [[0, sit], [2.2, sit], [2.5, { ...SITTING, head: -14, armN: [140, 6], armF: [34, 50] }], [4.2, { ...SITTING, head: -14, armN: [140, 6], armF: [34, 50] }], [4.6, laugh]], expr: [[0, talk ? 'tease' : 'normal'], [2.6, 'happy']] })
    const a = act(t, { c: { ...pal(cast, 1), age: 72 }, path: [[0, 206]], seat: SIT, flip: true, poses: talk ? [[0, sit], [2.5, sit], [2.7, gasp], [4.4, gasp], [4.7, w]] : [[0, sit], [4.4, sit], [4.7, laugh]], expr: talk ? [[0, 'normal'], [2.6, 'surprised']] : [[0, 'normal'], [4.4, 'happy']] })
    const b = act(t, { c: { ...pal(cast, 2), age: 70 }, path: [[0, 96]], seat: SIT, poses: talk ? [[0, sit], [3.0, sit], [3.2, gasp], [5, gasp]] : [[0, w], [2.2, w], [2.6, sit], [4.6, laugh]], expr: talk ? [[0, 'normal'], [3.1, 'surprised']] : [[0, 'tease'], [2.8, 'surprised'], [4.4, 'happy']] })
    return <g><Yard /><g strokeLinejoin="round">{[70, 154, 238].map((x) => <rect key={x} x={x - 4} y={GROUND - 20} width="8" height="24" fill="#8A5A34" stroke={INK} strokeWidth="1.8" />)}<path d={`M58 ${GROUND - 26} H250 L256 ${GROUND - 16} H52Z`} fill="#D9A868" stroke={INK} strokeWidth="2" /><rect x="52" y={GROUND - 16} width="204" height="6" fill="#B07A48" stroke={INK} strokeWidth="1.6" />{[90, 122, 154, 186, 218].map((x) => <path key={x} d={`M${x} ${GROUND - 26} L${x + (x - 154) * 0.06} ${GROUND - 16}`} stroke="#B07A48" strokeWidth="1.2" />)}</g>{b.el}{a.el}{me.el}{at([180, GROUND - 26], <g transform="scale(0.8)"><SnackPlate kind="persimmon" /></g>)}{talk ? <>{say(t, me, 0.4, 2.6, '있잖아, 그 집 말이야…', 11)}{say(t, a, 2.7, 4.3, '어머, 정말?!')}{t > 4.5 && [0, 1, 2].map((i) => <g key={i} opacity={seg(t, 4.5 + i * 0.4, 4.9 + i * 0.4)}><path d={`M${222 + i * 18} ${96 - i * 12} q8 -6 16 0`} fill="none" stroke="#C2452D" strokeWidth="2.4" strokeLinecap="round" /></g>)}{say(t, a, 4.6, 6.0, '옆집에도 말해야지', 11)}{say(t, b, 6.1, 7.4, '소문 참 빠르다…', 11)}</> : <>{say(t, b, 0.4, 2.2, '그 집 얘기 들었어?', 11)}{say(t, me, 2.4, 4.3, '저 감 좀 봐, 잘 익었네!')}{say(t, a, 4.7, 6.0, '호호, 하나 따 먹자!')}<Glow t={t} t0={5.6} x={154} y={74} /></>}</g>
  },
})
export const gossipTalk = gossipOf('gossipTalk', true), gossipQuiet = gossipOf('gossipQuiet', false)

// ── 장학금 전달식 ──
export const scholarGive: SceneDef = {
  id: 'scholarGive', dur: 7.5, still: 4.2,
  draw: (t, cast) => {
    const Y = 154, HAND = 2.8
    const kid: Cast = { outfit: { ...pal(cast, 2).outfit, wear: undefined }, age: 17 }
    const me = act(t, { c: cast[0], y: Y, path: [[0, 40], [1.8, 112]], carry: [70, 10], poses: [[1.8, GIVE], [HAND, GIVE], [HAND + 0.4, GIVE], [4.6, GIVE], [5.0, CLAP]], expr: [[0, 'happy']] })
    // 12-28: 받은 판이 손 없이 떠 있었음 → 두 손으로 가슴 앞에 들고 꾸벅, 끝까지 들고 있음
    const holdB: SidePose = { ...STAND, armN: [52, 40], armF: [46, 44] }, bowB: SidePose = { ...BOW(0.6), armN: [70, 24], armF: [64, 28] }
    const st = act(t, { c: kid, y: Y, path: [[0, 208]], flip: true, poses: [[0, STAND], [HAND - 0.6, STAND], [HAND, GIVE], [4.6, GIVE], [5.0, holdB], [5.3, bowB], [5.9, bowB], [6.2, holdB]], expr: [[0, 'normal'], [HAND, 'happy']] })
    const k = seg(t, 4.6, 5.0), x = t < HAND ? me.x + 42 : keys(t, [[HAND, me.x + 42], [4.6, me.x + 48]]), spot: [number, number] = [x + (st.hand[0] - 14 - x) * k, 106 + (st.hand[1] + 6 - 106) * k]
    return <g><Auditorium title="장학금 전달식" t={t} />{me.el}{t < 4.6 ? st.el : null}{at(spot, <BigCheck />, 1 - 0.4 * k)}{t < 4.6 ? null : st.el}<Bang t={t} t0={HAND + 0.1} x={160} y={62} text="짝짝짝!" size={18} dur={1.5} /><Confetti t={t} t0={HAND + 0.2} n={28} />{say(t, me, 0.6, 2.4, '꿈을 꼭 이루렴')}{say(t, st, 5.1, 7.4, '꼭 보답할게요!')}</g>
  },
}
// ── 책상에서 편지 쓰기 (장학금 사양) / 안내문을 서랍에 (건강검진 미루기) ──
const deskOf = (id: string, drawer: boolean): SceneDef => ({
  id, dur: 7, still: drawer ? 4 : 3,
  draw: (t, cast) => {
    const write = (x: number): SidePose => ({ ...SITTING, lean: 14, head: 16, armN: [64 + 3 * Math.sin(x * 10), 40 + 5 * Math.sin(x * 14)], armF: [58, 44] })
    const read: SidePose = { ...SITTING, head: 8, armN: [56, 62], armF: [52, 62] }, put: SidePose = { ...SITTING, lean: 26, head: 10, armN: [52, 6], armF: [40, 40] }
    const me = act(t, { c: cast[0], path: [[0, 120]], seat: 28, poses: drawer ? [[0, read], [2.4, read], [3.0, put], [4.2, put], [4.6, { ...SITTING, lean: -6, armN: [150, 100], armF: [146, 100] }]] : [[0, write], [3.6, write], [3.9, read], [4.6, read], [4.9, { ...SITTING, armN: [90, 6], armF: [50, 50] }]], expr: drawer ? [[0, 'surprised'], [1.4, 'sad'], [4.4, 'normal']] : [[0, 'normal'], [3.8, 'happy']], hold: !drawer && t < 3.7 ? <g transform="scale(0.9)"><Pen /></g> : undefined })
    const pull = keys(t, [[2.6, 0], [2.9, 12], [3.8, 12], [4.1, 0]])
    const paper = <g strokeLinejoin="round"><rect x="-9" y="-22" width="18" height="22" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.1" /><rect x="-9" y="-22" width="18" height="5" fill="#5DBB72" stroke={INK} strokeWidth="0.8" />{[-13, -10, -7].map((y) => <path key={y} d={`M-6 ${y} h12`} stroke="#B8B0A0" />)}</g>
    return <g><Study /><SideChair x={116} y={GROUND} h={28} color="#8A5A34" />{me.el}<Desk x={176} y={GROUND} w={84} h={40} lampOn />{drawer && <g transform={`translate(${190 - pull} ${GROUND - 33})`}><rect width="20" height="11" rx="1" fill="#D9A868" stroke={INK} strokeWidth="1.3" /><rect x="7" y="4" width="6" height="2" rx="1" fill={INK} /></g>}{drawer ? (t < 2.9 ? at(me.hand, paper) : t < 3.5 ? at([keys(t, [[2.9, me.hand[0]], [3.4, 186]]), keys(t, [[2.9, me.hand[1]], [3.4, GROUND - 22]])], <g opacity={1 - seg(t, 3.2, 3.5)}>{paper}</g>) : null) : t < 4.7 ? <g transform={`translate(158 ${GROUND - 41})`}><path d="M-12 0 L-8 -4 H12 L9 0Z" fill="#FFFDF5" stroke={INK} strokeWidth="1" /><path d={`M-6 -2.6 h${12 * seg(t, 0.2, 3.4)}`} stroke="#2E4A7A" strokeWidth="1" /></g> : at(arc(ease.in(seg(t, 4.9, 6.2)), [158, 104], [340, 30], 30), <Envelope text="답장" kind="gift" />, 1.2, t * 60)}{drawer ? <><Sweat t={t} t0={0.6} x={me.x + 20} y={me.top + 8} dur={1.8} />{say(t, me, 0.3, 2.3, '정밀 검진 안내…?')}{say(t, me, 2.6, 4.2, '…못 본 걸로 하자')}{say(t, me, 4.7, 6.9, '설마 별일 있겠어?')}</> : <>{say(t, me, 0.4, 2.6, '마음만 받겠습니다…', 11)}{say(t, me, 4.9, 6.8, '더 필요한 분께 가기를')}</>}</g>
  },
})
export const letterNo = deskOf('letterNo', false), drawerHide = deskOf('drawerHide', true)

// ── 모금함: 봉투 / 동전 / 지나가기 ──
const donateOf = (id: string, kind: 'big' | 'small' | 'skip'): SceneDef => ({
  id, dur: 7, still: kind === 'skip' ? 3 : 3.4,
  draw: (t, cast) => {
    const BOX = 206, DROP = 2.7, skip = kind === 'skip'
    const me = act(t, { c: cast[0], path: skip ? [[0, 30], [5.2, 360]] : [[0, 30], [1.8, 166]], carry: skip ? [48, 78] : undefined, poses: skip ? [[0, LOOK]] : [[1.8, STAND], [2.2, HOLD], [DROP, { ...GIVE, lean: 14, armN: [92, 4] }], [DROP + 0.5, { ...GIVE, lean: 14, armN: [92, 4] }], [3.8, STAND], [4.4, BOW(0.5)], [5.0, STAND], [5.3, WAVE]], expr: [[0, 'normal'], [skip ? 9 : DROP, 'happy']], hold: skip ? PHONE : kind === 'big' && t > 2.0 && t < DROP + 0.1 ? <Envelope text="마음" kind="money" /> : undefined })
    const v = act(t, { c: CUSTOMER, path: [[0, 262]], flip: true, poses: [[0, { ...STAND, armN: [90, 50] }], [DROP, { ...STAND, armN: [90, 50] }], ...(skip ? [[4.4, { ...STAND, armN: [90, 50] }], [4.9, SLUMP]] as PoseKey[] : [[DROP + 0.8, BOW(1)], [4.6, BOW(1)], [5, CLAP]] as PoseKey[])], expr: [[0, 'happy'], ...(skip ? [[4.6, 'sad']] as [number, 'sad'][] : [])], hold: t < (skip ? 4.6 : DROP + 0.4) ? <HandBell t={t} /> : undefined })
    const k = seg(t, DROP + 0.1, DROP + 0.5)
    return <g><Street />{v.el}{skip ? me.el : null}<DonationBox x={BOX} y={GROUND} full={0.3 + (skip ? 0 : kind === 'big' ? 0.6 : 0.1) * seg(t, DROP + 0.5, DROP + 1.4)} />{skip ? null : me.el}{kind === 'big' && k > 0 && k < 1 && at(arc(k, me.hand, [BOX, GROUND - 46], 14), <Envelope text="마음" kind="money" />, 1 - k * 0.3)}{kind === 'small' && [0, 0.16, 0.32].map((d) => { const q = seg(t, DROP + d, DROP + 0.4 + d); return q > 0 && q < 1 ? <g key={d}>{at(arc(q, me.hand, [BOX, GROUND - 47], 12), <circle r="3.4" fill="#F7CD45" stroke={INK} strokeWidth="1.1" />)}</g> : null })}{t < 2.6 && [0, 1].map((i) => <path key={i} d={`M${240 - i * 5} ${96 - i * 4} q-5 6 0 12`} stroke="#E2A92C" strokeWidth="1.8" fill="none" opacity={0.5 + 0.5 * Math.sin(t * 14)} />)}{skip ? <>{say(t, v, 0.3, 2.4, '따뜻한 마음 나눠요~', 11)}{say(t, me, 2.5, 3.9, '바쁘다, 바빠…')}{say(t, v, 4.7, 6.8, '다음엔 꼭 부탁드려요…', 11)}</> : <>{kind === 'small' ? <Bang t={t} t0={DROP + 0.4} x={BOX} y={90} text="짤랑!" size={16} /> : <Bang t={t} t0={DROP + 0.5} x={BOX} y={86} text="쏙!" size={18} />}<Glow t={t} t0={DROP + 0.7} x={BOX} y={92} n={kind === 'big' ? 6 : 3} />{kind === 'big' && <Confetti t={t} t0={DROP + 1} n={16} dur={2} />}{say(t, v, 0.3, 1.9, '따뜻한 마음 나눠요~', 11)}{say(t, v, DROP + 0.9, 5.0, kind === 'big' ? '어머, 이렇게나 많이!' : '정말 고맙습니다!', 11)}{say(t, me, 5.2, 6.9, kind === 'big' ? '좋은 데 써 주세요' : '작지만 받아 주세요')}</>}</g>
  },
})
export const donateBig = donateOf('donateBig', 'big'), donateSmall = donateOf('donateSmall', 'small'), donateSkip = donateOf('donateSkip', 'skip')

// ── 비밀 정보: 몰래 투자 / 거절 ──
const insiderOf = (id: string, use: boolean): SceneDef => ({
  id, dur: 7.5, still: use ? 5.4 : 4,
  draw: (t, cast) => {
    const S = 28, sit: SidePose = { ...SITTING, armN: [50, 44], armF: [46, 44] }, wh: SidePose = { ...SITTING, lean: 18, armN: [76, 112], armF: [46, 44] }
    if (use && t > 3.4) {
      const q = t - 3.4
      const me = act(t, { c: cast[0], path: [[0, 96]], seat: S, poses: [[0, (x) => ({ ...SITTING, lean: 16, head: 6, armN: [64 + 4 * Math.sin(x * 15), 26], armF: [60 + 4 * Math.cos(x * 15), 26] })], [5.6, (x) => ({ ...SITTING, lean: 16, head: 6, armN: [64 + 4 * Math.sin(x * 15), 26], armF: [60, 26] })], [5.9, { ...SITTING, lean: -4, armN: [50, 120], armF: [48, 110] }]], expr: [[0, 'surprised'], [5.8, 'tease']] })
      return <g><Study night={1} /><rect width="320" height="180" fill="#101830" opacity="0.42" /><SideChair x={92} y={GROUND} h={S} />{me.el}<Desk x={150} y={GROUND} w={80} h={40} lampOn /><LaptopSide x={138} y={GROUND - 40} glow={1} /><ScreenZoom x={238} y={78} k={ease.back(seg(q, 0.5, 0.9))} title="새벽 2:14" big={q > 1.8 ? '샀다!' : '사기'} sub={q > 1.8 ? '비밀 종목' : '정말 살까요?'} color={q > 1.8 ? '#D6453A' : '#2E6FD8'} /><Sweat t={t} t0={4.0} x={me.x + 20} y={me.top + 8} dur={2} />{say(t, me, 3.8, 5.3, '아무도 모르겠지?', 11)}{say(t, me, 5.7, 7.4, '이제 오르기만 해라…')}</g>
    }
    const me = act(t, { c: cast[0], path: use ? [[0, 104]] : [[0, 104], [4.4, 104], [6.6, -40]], seat: !use && t > 4.0 ? undefined : S, poses: use ? [[0, sit], [2, sit], [2.3, { ...SITTING, lean: 14, armN: [50, 118], armF: [46, 44] }]] : [[0, sit], [2.2, sit], [2.4, { ...SITTING, lean: -6, armN: [146, 100], armF: [142, 100] }], [3.8, { ...SITTING, lean: -6, armN: [146, 100], armF: [142, 100] }], [4.0, NO]], expr: [[0, 'normal'], [2.1, 'surprised'], [3.9, 'normal']] })
    const man = act(t, { c: SUIT[0], path: [[0, 216]], seat: S, flip: true, poses: [[0, sit], [0.5, wh], [2.6, wh], [3, sit]], expr: [[0, 'tease'], ...(use ? [] : [[4.2, 'surprised']] as [number, 'surprised'][])] })
    return <g><Cafe t={t} /><SideChair x={100} y={GROUND} h={S} /><SideChair x={220} y={GROUND} h={S} back="right" />{man.el}{me.el}<Table x={160} y={GROUND} w={64} h={40} />{at([146, GROUND - 40], <TeaCup t={t} />)}{at([176, GROUND - 40], <TeaCup t={t + 1} />)}{say(t, man, 0.4, 2.2, '이거 비밀인데… 곧 올라요', 10)}{use ? say(t, me, 2.3, 3.4, '정말요?!') : <><Exclaim t={t} t0={2.2} x={me.x} y={me.top - 14} />{say(t, me, 2.6, 4.2, '안 들려요, 안 들려!')}{say(t, me, 4.5, 6.4, '떳떳하게 벌래요')}{say(t, man, 6.0, 7.4, '쳇…')}</>}</g>
  },
})
export const insiderUse = insiderOf('insiderUse', true), insiderNo = insiderOf('insiderNo', false)

// ── 칭찬받은 자리: 다 같이 한 덕 / 내 덕 ──
const creditOf = (id: string, team: boolean): SceneDef => ({
  id, dur: 7.5, still: 4.6,
  draw: (t, cast) => {
    const me = act(t, { c: cast[0], path: [[0, 126]], flip: team ? [[0, false], [2.2, true], [4.4, false]] : false, poses: team ? [[0, STAND], [2.0, STAND], [2.4, { ...STAND, armN: [86, 4], armF: [40, 20] }], [4.2, { ...STAND, armN: [86, 4] }], [4.8, CHEER]] : [[0, STAND], [2.0, STAND], [2.4, { ...STAND, lean: -8, head: -14, armN: [46, 128], armF: [-30, 60] }], [7.5, { ...STAND, lean: -8, head: -14, armN: [46, 128], armF: [-30, 60] }]], expr: team ? [[0, 'happy']] : [[0, 'happy'], [2.2, 'tease']] })
    const boss = act(t, { c: SUIT[0], path: [[0, 252]], flip: true, poses: [[0, CLAP], [2.0, CLAP], [2.3, STAND], [4.6, team ? CLAP : THINK]], expr: [[0, 'happy']] })
    const mk = (i: number, x: number) => act(t, { c: pal(cast, i), path: [[0, x]], poses: [[0, CLAP], [2.2, CLAP], [2.8, STAND], ...(team ? [[4.4 + i * 0.1, CHEER]] as PoseKey[] : [[3.2 + i * 0.2, CROSS]] as PoseKey[])], expr: [[0, 'happy'], [2.6, 'surprised'], [3.6, team ? 'happy' : 'angry']] })
    const a = mk(1, 34), b = mk(2, 78)
    return <g><MeetingRoom /><ChartBoard x={190} y={GROUND} k={seg(t, 0, 1.2)} title="목표 달성!" />{boss.el}{a.el}{b.el}{me.el}{team ? <><Confetti t={t} t0={4.4} n={28} /><Glow t={t} t0={4.6} x={78} y={70} n={5} />{say(t, boss, 0.3, 2.0, '이번 일, 아주 훌륭해요!', 11)}{say(t, me, 2.3, 4.3, '우리 팀이 다 같이 했어요!', 11)}{say(t, b, 4.6, 7.2, '최고의 팀장감이야!', 11)}</> : <><Anger t={t} t0={3.6} t1={7.2} x={a.x + 16} y={a.top} /><Anger t={t} t0={3.8} t1={7.2} x={b.x + 16} y={b.top} />{say(t, boss, 0.3, 2.0, '이번 일, 아주 훌륭해요!', 11)}{say(t, me, 2.3, 4.2, '제가 혼자 다 했습니다!', 11)}{say(t, b, 4.4, 7.2, '밤새운 건 우리인데…?', 11)}{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={2.4 + d} x={112 + i * 16} y={me.top - 2} />)}</>}</g>
  },
})
export const creditTeam = creditOf('creditTeam', true), creditMe = creditOf('creditMe', false)

// ── 거스름돈: 돌려주기 / 챙기기 ──
const changeOf = (id: string, back: boolean): SceneDef => ({
  id, dur: 7.5, still: back ? 4 : 4.4,
  draw: (t, cast) => {
    const RET = 3.3
    const me = act(t, { c: cast[0], path: back ? [[0, 150]] : [[0, 150], [3.4, 150], [5.4, -40]], runner: !back, poses: back ? [[0, HOLD], [2.6, LOOK], [RET, GIVE], [RET + 0.5, GIVE], [4.2, STAND], [5.0, WAVE]] : [[0, HOLD], [1.8, LOOK], [2.4, { ...STAND, armN: [-6, 70], armF: [10, 20] }], [3.0, TIPTOE]], flip: back ? false : [[0, false], [3.0, true]], expr: back ? [[0, 'normal'], [1.0, 'surprised'], [RET, 'happy']] : [[0, 'normal'], [1.0, 'surprised'], [2.4, 'tease']], hold: t < (back ? RET + 0.1 : 2.5) ? <g transform="rotate(-10)"><Bill /><g transform="translate(4 -6) rotate(12)"><Bill /></g></g> : undefined })
    const boss = act(t, { c: STORE_BOSS, path: [[0, 262]], flip: true, poses: back ? [[0, STAND], [RET, GIVE], [RET + 0.5, HOLD], [4.4, BOW(0.7)], [5.2, STAND]] : [[0, STAND], [4.4, LOOK], [5.4, { ...STAND, armN: [150, 95], armF: [145, 95] }]], expr: back ? [[0, 'normal'], [RET, 'surprised'], [4.2, 'happy']] : [[0, 'normal'], [4.6, 'sad']] })
    const k = seg(t, RET + 0.1, RET + 0.5)
    return <g><Store />{boss.el}<StoreCounter x={228} y={GROUND} />{me.el}{back && k > 0 && k < 1 && at(arc(k, me.hand, boss.hand, 12), <Bill />, 1.1)}{back ? <><Exclaim t={t} t0={0.9} x={me.x} y={me.top - 14} />{say(t, me, 1.0, 2.8, '어? 만 원 더 주셨네')}{say(t, me, 3.0, 4.2, '이거 돌려드릴게요!')}{say(t, boss, 4.4, 6.0, '아이고, 정직도 하셔라!', 11)}<Glow t={t} t0={4.6} x={190} y={80} n={4} />{[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={5.2 + d} x={132 + i * 18} y={me.top - 2} />)}</> : <><Exclaim t={t} t0={0.9} x={me.x} y={me.top - 14} />{say(t, me, 1.0, 2.6, '어? 만 원 더 주셨네')}<Sweat t={t} t0={2.6} x={me.x + 18} y={me.top + 8} dur={2} />{say(t, me, 2.8, 4.4, '쉿… 얼른 나가자')}{t > 3.5 && t < 5.2 && <SpeedLines x={me.x + 26} y={110} />}{say(t, boss, 5.4, 7.4, '돈이 왜 안 맞지…?')}</>}</g>
  },
})
export const changeBack = changeOf('changeBack', true), changeKeep = changeOf('changeKeep', false)

// ── 지갑 줍기: 주인에게 / 내 품에 ──
const walletOf = (id: string, ret: boolean): SceneDef => ({
  id, dur: 7.5, still: ret ? 4.8 : 4,
  draw: (t, cast) => {
    const W = 138, GET = 1.9, HAND = 4.3
    const me = act(t, { c: cast[0], path: ret ? [[0, 20], [1.6, 120]] : [[0, 20], [1.6, 120], [4.8, 120], [6.8, 350]], poses: ret ? [[1.6, STAND], [GET, SQUAT], [GET + 0.5, HOLD], [2.8, WAVE], [3.8, WAVE], [HAND, GIVE], [HAND + 0.4, GIVE], [5.0, STAND], [5.6, HOLD]] : [[1.6, STAND], [GET, SQUAT], [GET + 0.5, HOLD], [2.7, TIPTOE], [3.8, TIPTOE], [4.2, { ...STAND, armN: [30, 118] }], [4.7, STAND]], flip: ret ? false : [[0, false], [2.7, true], [3.2, false]], expr: ret ? [[0, 'normal'], [2.6, 'happy']] : [[0, 'normal'], [2.6, 'surprised'], [4.0, 'tease']], hold: t > GET + 0.1 && t < (ret ? HAND + 0.1 : 4.3) ? <Wallet /> : undefined })
    const o = act(t, { c: CUSTOMER, path: ret ? [[0, 360], [2.6, 360], [4.0, 178]] : [[0, 360]], runner: true, flip: true, poses: [[4.0, STAND], [HAND, GIVE], [HAND + 0.5, HOLD], [5.0, BOW(1)], [5.7, BOW(1)], [6.1, CHEER]], expr: [[0, 'sad'], [HAND, 'happy']], hold: t > HAND + 0.1 && t < 6 ? <Wallet /> : undefined })
    return <g><Street />{t < GET + 0.1 && <Wallet x={W} y={GROUND} rot={-12} />}{t < GET && <Sparkle t={t} t0={0.6} x={W} y={GROUND - 14} />}{ret && o.el}{me.el}{ret ? <><Exclaim t={t} t0={1.6} x={me.x} y={me.top - 14} />{say(t, me, 2.5, 3.9, '저기요! 지갑이요!')}{say(t, o, 4.4, 6.0, '내 지갑! 살았다…')}<Glow t={t} t0={5.0} x={150} y={80} n={4} /><MoneyFly t={t} t0={5.8} x={140} y={96} n={2} />{say(t, me, 6.1, 7.4, '당연한 일인걸요!')}</> : <><Exclaim t={t} t0={1.6} x={me.x} y={me.top - 14} />{say(t, me, 2.6, 3.9, '…보는 사람 없지?')}<Sweat t={t} t0={2.8} x={me.x + 18} y={me.top + 8} dur={2.4} />{say(t, me, 4.2, 6.0, '오늘 운이 좋네, 히히')}<g opacity={0.9 * seg(t, 5.2, 5.8)}><g transform="translate(70 74)"><circle r="24" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" /><text y="-2" textAnchor="middle" fontSize="8" fill={INK}>주인은 지금</text><text y="9" textAnchor="middle" fontSize="8" fill="#C2452D">찾는 중…</text></g></g></>}</g>
  },
})
export const walletReturn = walletOf('walletReturn', true), walletKeep = walletOf('walletKeep', false)

// ── 정밀 검진: 이상 없음 ──
export const checkOk: SceneDef = {
  id: 'checkOk', dur: 7.5, still: 5.2,
  draw: (t, cast) => {
    const RES = 4.2
    const me = act(t, { c: cast[0], path: [[0, 126]], seat: t < 4.8 ? 28 : undefined, poses: [[0, { ...SITTING, lean: 4, armN: [40, 50], armF: [36, 50] }], [4.4, { ...SITTING, lean: 4, armN: [40, 50], armF: [36, 50] }], [4.8, STAND], [5.0, CHEER]], expr: [[0, 'sad'], [2.2, 'surprised'], [RES, 'happy']] })
    const doc = act(t, { c: { outfit: { ...TEACHER.outfit, outer: 'coat', outerColor: '#FFFFFF', topColor: '#7FCBE8' }, age: 48 }, path: [[0, 206], [0.6, 206], [1.0, 178], [2.6, 178], [3.0, 214]], flip: true, poses: [[1.0, STAND], [1.3, { ...GIVE, lean: 10, armN: [74, 6] }], [2.4, { ...GIVE, lean: 10, armN: [74, 6] }], [3.0, STAND], [3.3, HOLD], [7.5, HOLD]], expr: [[0, 'normal'], [RES, 'happy']], hold: t > 1.1 && t < 2.6 ? <g><circle r="3.4" fill="#D8DCE2" stroke={INK} strokeWidth="1.1" /><path d="M0 -3 Q-4 -16 -14 -18" stroke={INK} strokeWidth="1.8" fill="none" /></g> : t > 3.1 ? <g transform="translate(2 4)"><rect x="-8" y="-20" width="16" height="20" rx="1.4" fill="#C98B55" stroke={INK} strokeWidth="1.3" /><rect x="-6" y="-17" width="12" height="15" fill="#FFFDF5" />{[-13, -10, -7].map((y) => <path key={y} d={`M-4 ${y} l1.4 1.6 l2.4 -3 M2 ${y} h3`} stroke="#3E9A5E" strokeWidth="0.9" fill="none" />)}</g> : undefined })
    const beat = (x: number) => { const k = ((x - 1.3) * 1.6) % 1; const up = 20 * (k < 0.5 ? 1 : 0.7); return `M20 100 h22 l4 -4 l4 4 h6 l3 ${-up} l5 ${up + 12} l4 -12 h28` } // 12-28: 선이 화면(16~102) 밖 환자까지 나갔음
    return <g><CheckupRoom /><SideChair x={122} y={GROUND} h={28} color="#7FB7C8" />{doc.el}{me.el}{t > 1.2 && t < 3.0 && <g><rect x="16" y="66" width="86" height="52" rx="4" fill="#1E2A44" stroke={INK} strokeWidth="1.8" /><path d={beat(t)} stroke="#7FE0A8" strokeWidth="1.8" fill="none" strokeDasharray="150" strokeDashoffset={150 * (1 - seg(t, 1.3, 2.6))} strokeLinejoin="round" /><text x="24" y="80" fontSize="8" fill="#7FE0A8">두근두근</text></g>}{say(t, doc, 0.2, 1.2, '숨 크게 쉬세요~', 11)}<Bubble t={t} t0={3.1} t1={4.1} at={me.x} tail="right" y={me.top - 13} text="저… 괜찮은가요?" size={11} />{say(t, doc, RES + 0.1, 5.8, '아주 건강하십니다!')}{say(t, me, 5.9, 7.4, '휴, 다행이다!')}<Confetti t={t} t0={RES + 0.6} n={18} dur={2} /></g>
  },
}

// ── 소파에서 단체방 사진 구경 ──
export const phonePhotos: SceneDef = {
  id: 'phonePhotos', dur: 7, still: 3.4,
  draw: (t, cast) => {
    const look = (x: number): SidePose => ({ ...SITTING, lean: -2, head: 12, armN: [50, 76], armF: [48, 66 + 6 * Math.max(0, Math.sin(x * 4))] })
    const me = act(t, { c: cast[0], path: [[0, 82]], seat: 26, poses: [[0, look], [5.0, look], [5.4, { ...SITTING, lean: -10, head: -8, armN: [30, 40], armF: [20, 40] }]], expr: [[0, 'normal'], [1.6, 'happy'], [5.2, 'sad']], hold: PHONE })
    const n = Math.min(2, Math.floor(seg(t, 1.0, 4.6) * 3))
    return <g><LivingRoom night={0.6} /><Sofa x={86} y={GROUND} w={96} />{me.el}<g transform={`translate(240 92) scale(${ease.back(seg(t, 0.6, 1.0))})`} strokeLinejoin="round"><rect x="-56" y="-44" width="112" height="84" rx="9" fill="#2A2A30" stroke={INK} strokeWidth="2" /><rect x="-51" y="-39" width="102" height="74" rx="5" fill={['#F6E3BE', '#CFE7F5', '#F7D3E2'][n]} /><g transform="translate(0 30) scale(0.62)">{[-1, 0, 1].map((i) => <g key={i}>{act(t, { c: { ...pal(cast, i === 0 ? 2 : 1), age: cast[0].age }, y: 0, path: [[0, i * 46]], flip: i > 0, poses: [[0, n === 1 ? CHEER : n === 2 ? HOLD : WAVE]], expr: [[0, 'happy']] }).el}</g>)}</g><rect x="-51" y="-39" width="102" height="11" rx="4" fill="#5E8FC9" /><text y="-31" textAnchor="middle" fontSize="7" fill="#fff">동창회 단체방 ({n + 1}/3)</text></g>{say(t, me, 1.6, 3.4, '하하, 다들 그대로네!', 11)}{say(t, me, 5.3, 6.9, '나도 갈 걸 그랬나…')}</g>
  },
}

// ── 번지점프: 뛰기 / 사진 찍어 주기 ──
const bungeeOf = (id: string, jump: boolean): SceneDef => ({
  id, dur: 8, still: 3.4,
  draw: (t, cast) => {
    const JUMP = 2.2, X = 176, TOP = 80, SZ = 36
    const jc = jump ? cast[0] : pal(cast, 1), oc = jump ? pal(cast, 1) : cast[0]
    const drop = t < JUMP ? 0 : t < 3.2 ? ease.in(seg(t, JUMP, 3.2)) * 44 : 22 + 22 * Math.cos((t - 3.2) * 3.4) * Math.exp(-(t - 3.2) * 0.4)
    const y = TOP + drop, rot = t < JUMP ? 0 : keys(t, [[JUMP, 0], [JUMP + 0.5, 150], [3.2, 180]])
    const pose: SidePose = t < JUMP ? { ...STAND, lean: 6 + 3 * Math.sin(t * 16), armN: [70, 60], armF: [66, 60] } : { ...STAND, armN: [150 + 14 * Math.sin(t * 12), 6], armF: [140 - 14 * Math.sin(t * 12), 6], legN: [6, 12, 0], legF: [-4, 10, 0] }
    const jp = act(t, { c: jc, size: SZ, y: t < JUMP ? TOP : y - 8, path: [[0, X]], rot, poses: [[0, pose]], expr: [[0, 'sad'], [JUMP, 'surprised'], [4.6, 'happy']] })
    const ot = act(t, { c: oc, path: [[0, 62]], poses: [[0, WAVE], [1.4, WAVE], [1.7, { ...STAND, head: -16, armN: [96, 80], armF: [92, 80] }], [5.6, { ...STAND, head: -10, armN: [96, 80], armF: [92, 80] }], [5.9, CHEER]], expr: [[0, 'happy']], hold: t > 1.5 && t < 5.7 ? <g strokeLinejoin="round"><rect x="-8" y="-6" width="16" height="11" rx="2" fill="#3A3A44" stroke={INK} strokeWidth="1.2" /><circle cx="5" r="3.6" fill="#7FB7E8" stroke={INK} strokeWidth="1.1" /><rect x="-5" y="-8.6" width="6" height="3" fill="#5A5A64" stroke={INK} strokeWidth="0.8" /></g> : undefined })
    return (
      <g>
        <defs><linearGradient id="bjSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD0F2" /><stop offset="1" stopColor="#E4F4FA" /></linearGradient></defs>
        <rect width="320" height="180" fill="url(#bjSky)" />
        <g fill="#fff" stroke={INK} strokeWidth="1.4">{[[60, 26, 1], [262, 96, 0.7]].map(([cx, cy, s]) => <path key={cx} transform={`translate(${cx} ${cy}) scale(${s})`} d="M-22 8 a9 9 0 0 1 4 -17 a13 13 0 0 1 24 -2 a10 10 0 0 1 12 10 a6 6 0 0 1 -2 9z" />)}</g>
        <path d="M0 126 L34 84 L70 116 L112 72 L160 120 L214 82 L262 118 L320 78 V180 H0Z" fill="#A9CBD8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" /><path d="M0 146 Q60 112 120 142 T244 138 T320 134 V180 H0Z" fill="#8CC67A" stroke={INK} strokeWidth="1.8" />
        <path d="M118 180 Q150 152 206 156 T320 160 V180Z" fill="#7FBFE4" stroke={INK} strokeWidth="1.6" />{[[170, 168], [224, 172], [272, 168]].map(([x, yy]) => <path key={x} d={`M${x + 4 * Math.sin(t * 2)} ${yy} q7 -3 14 0`} stroke="#fff" strokeWidth="1.6" fill="none" />)}
        <path d="M0 162 Q50 150 112 160 L126 180 H0Z" fill="#79B565" stroke={INK} strokeWidth="1.8" />
        {/* 점프대: 트러스 다리 + 난간 */}
        <g strokeLinejoin="round" transform="translate(0 22)"><path d="M320 78 H214 L200 60 H320Z" fill="#B8433A" stroke={INK} strokeWidth="1.8" />{[222, 246, 270, 294].map((x) => <path key={x} d={`M${x} 62 L${x + 12} 77 L${x + 24} 62`} stroke="#7A2A24" strokeWidth="2" fill="none" />)}<rect x="160" y="57" width="160" height="6" rx="1" fill="#D9A868" stroke={INK} strokeWidth="1.8" />{[212, 240, 268, 296].map((x) => <path key={x} d={`M${x} 57 V34`} stroke={INK} strokeWidth="2.4" />)}<path d="M206 34 H320 M206 45 H320" stroke={INK} strokeWidth="3" /><path d="M206 34 H320 M206 45 H320" stroke="#F2C230" strokeWidth="1.4" /></g>
        {t > JUMP - 0.1 && <path d={t < 3.2 ? `M190 80 Q${206} ${90 + drop * 0.8} ${X} ${y - 6}` : `M190 80 L${X} ${y - 7}`} stroke={INK} strokeWidth="3" fill="none" />}{t > JUMP - 0.1 && <path d={t < 3.2 ? `M190 80 Q${206} ${90 + drop * 0.8} ${X} ${y - 6}` : `M190 80 L${X} ${y - 7}`} stroke="#F2708A" strokeWidth="1.4" fill="none" />}
        {jp.el}{ot.el}
        {t > JUMP + 0.2 && t < 3.2 && <g transform={`translate(${X} ${y}) rotate(90)`}><SpeedLines x={-30} y={0} len={24} /></g>}
        {[2.9, 4.2].map((s) => !jump && t > s && t < s + 0.16 && <rect key={s} width="320" height="180" fill="#fff" opacity="0.7" />)}
        <Bang t={t} t0={JUMP + 0.2} x={262} y={126} text="으아아!" size={24} dur={1.7} />
        {say(t, ot, 0.2, 1.5, jump ? '할 수 있어!' : '찍는다!')}{t < JUMP && say(t, jp, 1.0, JUMP, '셋 하면 뛴다…')}{say(t, ot, 5.8, 7.9, jump ? '진짜 뛰었어!' : '인생 사진 건졌다!')}
      </g>
    )
  },
})
export const bungeeJump = bungeeOf('bungeeJump', true), bungeeWatch = bungeeOf('bungeeWatch', false)

// ── 기타 배우기 ──
export const guitarPlay: SceneDef = {
  id: 'guitarPlay', dur: 7.5, still: 4.4,
  draw: (t, cast) => {
    const play = (x: number): SidePose => ({ ...SITTING, lean: -2, head: 8 + 5 * Math.sin(x * 4), armN: [34 + 9 * Math.sin(x * 9), 78], armF: [62, 40] })
    const c = cast[0], me = act(t, { c, path: [[0, 124]], seat: 26, poses: [[0, play], [2.0, play], [2.2, { ...SITTING, lean: -8, armN: [20, 60], armF: [62, 40] }], [3.0, play], [6.2, play], [6.5, { ...SITTING, head: -10, armN: [165, 4], armF: [62, 40] }]], expr: [[0, 'normal'], [2.1, 'surprised'], [3.0, 'happy']] })
    const fr = act(t, { c: pal(cast, 1), path: [[0, 232]], flip: true, poses: [[0, STAND], [2.0, STAND], [2.2, { ...STAND, armN: [146, 100], armF: [142, 100] }], [3.0, STAND], [3.4, CLAP]], expr: [[0, 'normal'], [2.1, 'surprised'], [3.4, 'happy']] })
    const mid = handAt(c, play(t), me.x, me.y)
    return <g><LivingRoom /><Sofa x={126} y={GROUND} w={100} />{fr.el}{me.el}<g transform={`translate(${me.x + 12} ${mid[1] + 1}) rotate(-20)`}><Guitar s={0.95} /></g><Notes t={t} t0={0.2} t1={2.0} x={150} y={82} n={2} /><Notes t={t} t0={3.1} t1={6.4} x={156} y={78} n={5} /><Bang t={t} t0={2.0} x={170} y={62} text="삐잉~" size={20} />{say(t, me, 0.3, 1.9, 'C코드가… 이거였나?', 11)}{say(t, fr, 3.6, 5.8, '오, 제법인데?')}{say(t, me, 6.3, 7.4, '앙코르?')}</g>
  },
}

// ── 보너스·용돈 ── 봉투를 받아 열어 보면 돈이 와르르
export const bonusPay: SceneDef = {
  id: 'bonusPay', dur: 6.5, still: 3.6,
  draw: (t, cast, text) => {
    const age = cast[0].age ?? 30, young = age < 20, old = age >= 60, GOT = 1.9, OPEN = 2.9
    const label = /용돈/.test(text) || young ? '용돈' : /투자/.test(text) ? '수익금' : '보너스'
    const env = (o: number) => <g transform="scale(1.3)"><Envelope text={label} kind={young ? 'money' : 'bonus'} open={o} /></g>
    const me = act(t, { c: cast[0], path: [[0, 126]], poses: [[0, STAND], [GOT - 0.2, GIVE], [GOT + 0.1, GIVE], [GOT + 0.5, HOLD], [OPEN + 0.2, HOLD], [OPEN + 0.5, CHEER], [6.5, CHEER]], expr: [[0, 'normal'], [GOT, 'surprised'], [OPEN + 0.2, 'happy']], hold: t > GOT ? env(seg(t, OPEN - 0.3, OPEN)) : undefined })
    const giver: Cast = young ? parentOf(cast[0]) : old ? { outfit: SUIT[1].outfit, age: 40 } : SUIT[0]
    const gv = act(t, { c: giver, path: [[0, 340], [1.4, 194]], flip: true, carry: [60, 20], poses: [[1.4, STAND], [GOT - 0.2, GIVE], [GOT + 0.1, GIVE], [GOT + 0.6, STAND], [OPEN + 0.4, CLAP]], expr: [[0, 'happy']], hold: t < GOT ? env(0) : undefined })
    return <g>{young ? (age < 9 ? <KidRoom /> : <TeenRoom />) : old ? <GrandRoom /> : <Office />}{gv.el}{me.el}{[0, 0.15, 0.3].map((d, i) => <Sparkle key={i} t={t} t0={OPEN + d} x={120 + i * 18} y={92 - i * 6} />)}{young && <MoneyFly t={t} t0={OPEN} x={140} y={100} n={3} />}{!young && <MoneyRain t={t} t0={OPEN + 0.3} n={14} />}{young && <Confetti t={t} t0={OPEN + 0.3} n={18} dur={2} />}{say(t, gv, 1.2, 2.6, young ? '착해서 주는 거야~' : '수고 많으셨어요!')}{say(t, me, OPEN + 0.5, 6.4, `${label}다!`, 14)}</g>
  },
}

// ── 방송 (유튜버 커리어 주사위) ── 오름·그대로·내림
const liveOf = (id: string, k: 'up' | 'same' | 'down'): SceneDef => ({
  id, dur: 7, still: 5,
  draw: (t, cast) => {
    const RES = 3.4
    const talk = (x: number): SidePose => ({ ...STAND, armN: [70 + 26 * Math.sin(x * 5), 50], armF: [60 - 22 * Math.sin(x * 4), 46], head: 4 * Math.sin(x * 3) })
    const me = act(t, { c: cast[0], path: [[0, 110]], poses: [[0, talk], [RES, talk], [RES + 0.4, k === 'up' ? CHEER : k === 'down' ? SLUMP : THINK]], expr: [[0, 'happy'], [RES + 0.2, k === 'up' ? 'happy' : k === 'down' ? 'sad' : 'normal']] })
    const col = k === 'up' ? '#D6453A' : k === 'down' ? '#2F6FC8' : '#5A6A7A', p = seg(t, RES - 1.2, RES + 0.3)
    const line = k === 'up' ? [[0, 20], [14, 16], [28, 18], [44, 6], [62, -14]] : k === 'down' ? [[0, -12], [14, -8], [28, -10], [44, 6], [62, 20]] : [[0, 4], [14, 2], [28, 6], [44, 3], [62, 4]]
    return <g><Studio />
      <g strokeLinejoin="round"><path d={`M176 ${GROUND} L186 96 M196 ${GROUND} L186 96 M186 ${GROUND} V96`} stroke={INK} strokeWidth="2.6" /><circle cx="186" cy="82" r="17" fill="none" stroke={INK} strokeWidth="7" /><circle cx="186" cy="82" r="17" fill="none" stroke="#FFF6D8" strokeWidth="4" /><rect x="180" y="72" width="12" height="20" rx="2" fill="#2A2A30" stroke={INK} strokeWidth="1.2" /><circle cx="186" cy="76" r="1.6" fill={Math.sin(t * 6) > 0 ? '#E0533F' : '#6A2A24'} /></g>
      {me.el}
      <g transform={`translate(262 82) scale(${ease.back(seg(t, 1.6, 2.0))})`} strokeLinejoin="round"><rect x="-44" y="-38" width="88" height="72" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" /><rect x="-44" y="-38" width="88" height="14" rx="6" fill="#E0533F" stroke={INK} strokeWidth="1.4" /><text y="-28" textAnchor="middle" fontSize="8" fill="#fff">내 방송 인기</text><path d={`M-32 -14 V26 H36`} stroke="#B8B0A0" strokeWidth="1.4" fill="none" /><polyline pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - p} points={line.map(([x, y]) => `${x - 30},${y + 2}`).join(' ')} fill="none" stroke={col} strokeWidth="3.4" strokeLinecap="round" />{t > RES && <text x="0" y="-13" textAnchor="middle" fontSize="11" fill={col}>{k === 'up' ? '대박! ▲' : k === 'down' ? '추락 ▼' : '그대로 ―'}</text>}</g>
      {t < RES && [0, 1, 2, 3].map((i) => { const q = (t * 0.7 + i * 0.25) % 1; return <path key={i} transform={`translate(${206 + 6 * Math.sin(q * 8 + i)} ${120 - q * 60})`} d="M0 -5 L1.5 -1.6 L5 -1.4 L2.2 0.9 L3.2 4.4 L0 2.4 L-3.2 4.4 L-2.2 0.9 L-5 -1.4 L-1.5 -1.6Z" fill="#F7CD45" opacity={1 - q} stroke={INK} strokeWidth="0.7" /> })}
      {k === 'up' && <Confetti t={t} t0={RES + 0.3} n={28} />}{k === 'down' && <Gloom t={t} t0={RES + 0.6} x={me.x} y={me.top - 4} />}
      {say(t, me, 0.2, 2.2, '여러분, 안녕하세요!')}{say(t, me, RES + 0.5, 6.9, k === 'up' ? '구독자가 터졌다!!' : k === 'down' ? '다들 어디 갔어…' : '꾸준히 해 보자!')}
    </g>
  },
})
export const liveUp = liveOf('liveUp', 'up'), liveSame = liveOf('liveSame', 'same'), liveDown = liveOf('liveDown', 'down')

// ── 장에 내다 팔기 (산나물·상추) ── 좌판에 앉아 있으면 손님이 와서 한 단 사 감
const Greens = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`} strokeLinejoin="round">{[-7, -2.4, 2.4, 7].map((x, i) => <path key={x} d={`M0 0 Q${x * 1.5} -7 ${x} ${-15 + (i % 2) * 2} Q${x * 0.4} -9 0 0Z`} fill={i % 2 ? '#8CC67A' : '#5DAA58'} stroke={INK} strokeWidth="1.1" />)}<path d="M-3 -2.4 H3" stroke="#C2452D" strokeWidth="2.2" /></g>
export const marketSell: SceneDef = {
  id: 'marketSell', dur: 8, still: 3.6,
  draw: (t, cast, text) => {
    const name = /상추/.test(text) ? '상추' : '산나물', TAKE = 3.2, PAY = 4.4, sit: SidePose = { ...SITTING, armN: [40, 50], armF: [36, 50] }, reach: SidePose = { ...SITTING, lean: 12, armN: [96, 6], armF: [40, 50] }
    const me = act(t, { c: cast[0], path: [[0, 96]], seat: 24, poses: [[0, { ...SITTING, armN: [150, 20], armF: [36, 50] }], [1.4, { ...SITTING, armN: [130, 40], armF: [36, 50] }], [1.8, sit], [TAKE - 0.4, sit], [TAKE, reach], [TAKE + 0.3, sit], [PAY - 0.3, sit], [PAY, reach], [PAY + 0.4, { ...SITTING, armN: [60, 60], armF: [40, 50] }], [6.6, { ...SITTING, head: -8, armN: [160, 6], armF: [36, 50] }]], expr: [[0, 'happy']], hold: t > PAY && t < 6.4 ? <Bill /> : undefined })
    const cu = act(t, { c: CUSTOMER, path: [[0, 350], [2.3, 190], [5.6, 190], [7.6, 350]], flip: t < 5.6, carry: [60, 40], poses: [[2.3, STAND], [2.6, { ...STAND, lean: 14, head: 10 }], [TAKE, { ...GIVE, lean: 14 }], [TAKE + 0.4, HOLD], [PAY - 0.3, HOLD], [PAY, { ...GIVE, lean: 14 }], [PAY + 0.4, STAND]], expr: [[0, 'normal'], [TAKE, 'happy']] })
    const Y = GROUND - 16
    return <g><Street />{cu.el}<SideChair x={92} y={GROUND} h={24} color="#5E8FC9" />{me.el}
      <g strokeLinejoin="round"><path d={`M118 ${GROUND} V${Y} M176 ${GROUND} V${Y}`} stroke={INK} strokeWidth="4" /><path d={`M108 ${Y} H186 L182 ${Y + 6} H112Z`} fill="#D9A868" stroke={INK} strokeWidth="1.8" />{[122, 146, 170].map((x, i) => <g key={x}>{[-6, 0, 6].map((d) => (i === 2 && d === 6 && t > TAKE ? null : <g key={d} transform={`translate(${x + d} ${Y - 6})`}><Greens s={0.8} /></g>))}<path d={`M${x - 11} ${Y - 8} H${x + 11} L${x + 8} ${Y} H${x - 8}Z`} fill="#C98B55" stroke={INK} strokeWidth="1.4" /><path d={`M${x - 10} ${Y - 5} H${x + 10}`} stroke="#8A5A34" strokeWidth="1" /></g>)}<g transform={`translate(147 ${GROUND - 4})`}><rect x="-34" y="-9" width="68" height="13" rx="1.4" fill="#FFFDF5" stroke={INK} strokeWidth="1.4" transform="rotate(-2)" /><text y="1" textAnchor="middle" fontSize="7" fill="#C2452D">{name} 한 단 삼천 원</text></g></g>
      {t > TAKE && at(t < TAKE + 0.25 ? arc(seg(t, TAKE, TAKE + 0.25), me.hand, cu.hand, 4) : cu.hand, <Greens />)}{t > PAY - 0.25 && t < PAY && at(cu.hand, <Bill />)}
      {say(t, me, 0.2, 1.9, `${name} 사세요~`)}{say(t, cu, 2.4, 3.9, '어머, 싱싱하네요!')}{say(t, me, 4.6, 6.2, '덤도 넣었어요!')}{say(t, me, 6.6, 7.9, '오늘 잘 팔리네!')}<Glow t={t} t0={6.6} x={146} y={Y - 30} />
    </g>
  },
}

// ── 사업 확장이 잘 안 됨 ── 직원이 서류를 들고 달려오고 → 그래프가 뚝 → 머리를 감쌈
export const bizFail: SceneDef = {
  id: 'bizFail', dur: 7, still: 4.6,
  draw: (t, cast) => {
    const D = 2.6, hug: SidePose = { ...SITTING, lean: 26, head: 20, armN: [128, 78], armF: [122, 76] }
    const me = act(t, { c: cast[0], path: [[0, 76]], seat: 28, poses: [[0, { ...SITTING, armN: [56, 40], armF: [50, 44] }], [D, { ...SITTING, armN: [56, 40], armF: [50, 44] }], [D + 0.5, hug], [5.4, hug], [5.8, { ...SITTING, lean: -4, armN: [150, 4], armF: [50, 44] }]], expr: [[0, 'happy'], [1.4, 'surprised'], [D + 0.5, 'sad'], [5.7, 'normal']] })
    const st = act(t, { c: SUIT[1], path: [[0, 350], [1.3, 184]], runner: true, flip: true, carry: [60, 40], poses: [[1.3, STAND], [1.6, GIVE], [D, GIVE], [D + 0.6, SLUMP]], expr: [[0, 'surprised'], [D + 0.4, 'sad']], hold: <g strokeLinejoin="round"><rect x="-7" y="-14" width="14" height="18" rx="1" fill="#FFFDF5" stroke={INK} strokeWidth="1.2" /><path d="M-4 -10 h8 M-4 -7 h8 M-4 -4 h5" stroke="#B8B0A0" /></g> })
    const p = seg(t, 1.9, D + 0.4)
    return <g><CeoOffice name="우리 회사" />{st.el}<SideChair x={72} y={GROUND} h={28} color="#5A3A2A" />{me.el}<Desk x={126} y={GROUND} w={70} h={40} lamp={false} /><LaptopSide x={122} y={GROUND - 40} glow={0.6} />
      <g transform={`translate(262 78) scale(${ease.back(seg(t, 1.6, 2.0))})`} strokeLinejoin="round"><rect x="-46" y="-38" width="92" height="74" rx="5" fill="#fff" stroke={INK} strokeWidth="2" /><rect x="-46" y="-38" width="92" height="14" rx="5" fill="#2E4A7A" stroke={INK} strokeWidth="1.4" /><text y="-28" textAnchor="middle" fontSize="8" fill="#fff">이번 달 매출</text><path d="M-36 -18 V28 H38" stroke="#B8B0A0" strokeWidth="1.4" fill="none" /><polyline pathLength="1" strokeDasharray="1 2" strokeDashoffset={1 - p} points="-34,-8 -20,-12 -6,-6 6,-10 18,14 34,24" fill="none" stroke="#2F6FC8" strokeWidth="3.4" strokeLinecap="round" />{t > D + 0.4 && <text x="18" y="-6" textAnchor="middle" fontSize="13" fill="#2F6FC8">뚝 ▼</text>}</g>
      <Exclaim t={t} t0={1.5} x={me.x} y={me.top - 14} /><Gloom t={t} t0={D + 0.7} x={me.x} y={me.top - 6} />{say(t, st, 0.9, 2.5, '대표님! 큰일이에요!')}{say(t, me, D + 0.7, 5.2, '이럴 수가…')}{say(t, me, 5.7, 6.9, '다시 해 보자!')}</g>
  },
}
