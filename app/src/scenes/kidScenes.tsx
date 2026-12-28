// 2차 콘티 묶음 A — 아이 장면 6개 (11-30, docs/17-scene-plan.md): 세뱃돈 · 이 빼고 동전 · 장래희망 발표 · 받아쓰기 100점 · 칭찬 스티커 · 줄넘기 2단 뛰기
// 11-30 8차 (사용자: "4개 다 많이 별로") 이·발표·받아쓰기·스티커·줄넘기를 다시 만듦:
// 실·연필·지우개·스티커·줄넘기 손잡이가 손이나 입에 정확히 닿게(poses.ts handAt·mouthAt·aimArm), 침대 위에 앉기, 그림이 얼굴을 가리지 않게, 책상 위 종이에 쓰기
import { Actor, FrontActor, GROUND, H, W, headH, type Cast, type SceneDef } from './Stage'
import { HanokRoom, KidClass, KidDesk, KidRoom } from './Backdrops9'
import { SchoolChair, SchoolYard } from './Backdrops4'
import { Bed } from './Backdrops5'
import { PaperZoom } from './Props5'
import { Cushion, Envelope } from './Props4'
import { Bang, Bubble, Sparkle } from './Fx'
import { Exclaim } from './Fx2'
import { Zzz } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { aimArm, bodyAt, kidSitFix, BOW, CHEER, CLAP, frontHandAt, gaitOf, handAt, mouthAt, SIT_LEGS, sitLift, STAND } from './poses'
import { atHome, pal, parentOf } from './people'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

/** 할머니·할아버지 (설날) */
const GRANDMA: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bun', hairColor: '#CFCAC2', top: 'hanbok', topColor: '#C77FA8', bottom: 'longskirt', bottomColor: '#5A3E5A', shoes: 'loafers', shoesColor: '#7A4A2A' }, age: 72 }
const GRANDPA: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#D8D4CC', top: 'hanbok', topColor: '#9AB8A0', bottom: 'pants', bottomColor: '#5A5A6A', shoes: 'loafers', shoesColor: '#2A2118' }, age: 74 }
/** 유치원·초등 선생님 */
const KID_TEACHER: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bob', hairColor: '#3A2A1A', top: 'shirt', topColor: '#FFFFFF', outer: 'cardigan', outerColor: '#F7A3C0', bottom: 'longskirt', bottomColor: '#5E8FC9', shoes: 'loafers', shoesColor: '#C2452D' }, age: 32 }

// ── 세뱃돈 ──
// 10차: 할머니·할아버지가 선 채로 세배를 받았음 → 방석에 앉아서 받음. 세뱃돈은 봉투로, 할머니 손 → 내 두 손에서 넘어감
// 큰절 → 할아버지 "아이고, 우리 강아지~" → 할머니가 봉투를 내밀며 "공부 열심히 해라~" → 두 손으로 받음 → 살짝 열어 봄(지폐) → 꾸벅 "감사합니다!"
export const sebae: SceneDef = {
  id: 'sebae', dur: 9.5, still: 4.9,
  draw: (t, cast) => {
    const me = { ...cast[0], outfit: { ...cast[0].outfit, wear: 'hanbok' as const } }
    const BOW_T = 0.8, UP = 2.8, GIVE = 4.2, TAKE = 5.0, PEEK = 5.8, THANK = 7.0
    const FLOOR = GROUND - 5, CUSH = FLOOR - 5
    const ME_X = 112, RX = 140, GM_X = 196, GP_X = 254 // 큰절은 ME_X에서, 받을 땐 RX로 한 걸음 (할머니 손이 닿게)
    const STEP = UP + 0.4, STEP_END = UP + 1.2
    const mx = keys(t, [[STEP, ME_X], [STEP_END, RX]], ease.linear)
    const stepping = t > STEP && t < STEP_END
    const sitFloor: SidePose = { lean: 4, head: 0, legN: [92, 160, 0], legF: [88, 158, 0], armN: [30, 50], armF: [24, 50] }
    const hipY = (c: Cast, p: SidePose) => CUSH - bodyAt(c, p, 50, 113, 0, 0)[1]
    const gmY = hipY(GRANDMA, sitFloor), gpY = hipY(GRANDPA, sitFloor)
    // 주고받는 자리: 둘 사이, 아이 가슴 높이
    const P: [number, number] = [RX + 22, FLOOR - headH(me) * 0.55]
    const gmRest: SidePose = { ...sitFloor, armN: [40, 70], armF: [34, 74] } // 무릎 위에 손
    const gmGive = aimArm(GRANDMA, { ...sitFloor, lean: 18, head: 8 }, GM_X, gmY, true, [P[0] + 4, P[1]])
    const gmPose = poseAt(t, [[0, gmRest], [GIVE - 0.4, gmRest], [GIVE, gmGive], [TAKE + 0.1, gmGive], [TAKE + 0.6, gmRest]])
    const gpPose = poseAt(t, [[0, { ...sitFloor, armN: [40, 70], armF: [34, 74] }], [UP, { ...sitFloor, armN: [40, 70], armF: [34, 74] }], [UP + 0.3, { ...sitFloor, lean: -4, head: -8, armN: [60, 30], armF: [40, 70] }], [GIVE, { ...sitFloor, lean: -4, head: -8, armN: [60, 30], armF: [40, 70] }], [GIVE + 0.3, { ...sitFloor, armN: [40, 70], armF: [34, 74] }]])
    // 나: 큰절(무릎 꿇고 엎드림) → 일어남 → 두 손을 내밀어 받음 → 열어 봄 → 꾸벅
    const big: SidePose = { ...BOW(1.5), legN: [70, 120, 0], legF: [66, 120, 0], armN: [100, 40], armF: [96, 44] }
    const ready: SidePose = { ...STAND, head: 4, armN: [20, 30], armF: [14, 34] }
    const take0 = aimArm(me, { ...STAND, lean: 8, head: 8 }, RX, FLOOR, false, [P[0] - 2, P[1] + 1])
    const take = aimArm(me, take0, RX, FLOOR, false, [P[0] - 4, P[1] + 2], true)
    const look0 = aimArm(me, { ...STAND, head: 18 }, RX, FLOOR, false, [RX + 14, FLOOR - headH(me) * 0.36])
    const look = aimArm(me, look0, RX, FLOOR, false, [RX + 12, FLOOR - headH(me) * 0.34], true)
    const meStill = poseAt(t, [[0, STAND], [BOW_T, STAND], [BOW_T + 0.6, big], [UP - 0.4, big], [UP, ready], [GIVE + 0.2, ready], [TAKE - 0.1, take], [TAKE + 0.3, take], [PEEK, look], [THANK, look], [THANK + 0.3, { ...look, lean: 30, head: 14 }], [THANK + 0.9, look]])
    const mePose = stepping ? gaitOf(me).pose(t) : meStill
    const expr = pick<Expr>(t, [[0, 'happy'], [PEEK + 0.2, 'surprised'], [PEEK + 0.8, 'happy']])
    const top = FLOOR - headH(me)
    const gmTop = mouthAt(GRANDMA, gmPose, GM_X, gmY, true)[1] - headH(GRANDMA) * 0.36
    const gpTop = mouthAt(GRANDPA, gpPose, GP_X, gpY, true)[1] - headH(GRANDPA) * 0.36
    const mine = t > TAKE
    const gh = handAt(GRANDMA, gmPose, GM_X, gmY, true)
    const peek = seg(t, PEEK, PEEK + 0.4) * (1 - seg(t, THANK - 0.2, THANK))
    const env = (open: number) => <g transform="scale(1.25)"><Envelope text="세뱃돈" kind="money" open={open} /></g>
    return (
      <g>
        <HanokRoom />
        <Cushion x={GM_X} y={FLOOR} c="#C2452D" w={34} />
        <Cushion x={GP_X} y={FLOOR} c="#2E6FD8" w={34} />
        <Actor c={GRANDPA} x={GP_X} y={gpY} flip pose={gpPose} expr="happy" noCane />
        <Actor c={GRANDMA} x={GM_X} y={gmY} flip pose={gmPose} expr="happy" noCane />
        {/* 할머니 손의 봉투 (내밀 때만, 받으면 내 손으로) */}
        {!mine && t > GIVE - 0.4 && <g transform={`translate(${gh[0]} ${gh[1] + 8})`}>{env(0)}</g>}
        <Actor c={me} x={mx} y={FLOOR} pose={mePose} expr={expr} noCane holding={mine ? <g transform="translate(0 8)">{env(peek)}</g> : undefined} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={PEEK + 0.4 + d} x={RX + 10 + i * 9} y={top + 6 - i * 4} />)}
        <Bubble t={t} t0={BOW_T + 0.6} t1={UP + 0.2} at={ME_X} y={top - 12} text="새해 복 많이 받으세요!" size={12} />
        <Bubble t={t} t0={UP + 0.3} t1={GIVE + 0.1} at={GP_X} tail="right" y={gpTop - 12} text="아이고, 우리 강아지~" size={12} />
        <Bubble t={t} t0={GIVE + 0.2} t1={THANK - 0.2} at={GM_X} tail="right" y={gmTop - 12} text="공부 열심히 해라~" size={12} />
        <Bubble t={t} t0={THANK} t1={9.4} at={RX} y={top - 12} text="감사합니다!" />
      </g>
    )
  },
}

/** 빠진 이 (작은 어금니 모양) */
function Tooth({ s = 1 }: { s?: number }) {
  return <path transform={`scale(${s})`} d="M-2.4 -2.2 Q-2.6 -4.6 0 -4.3 Q2.6 -4.6 2.4 -2.2 L1.9 2.4 Q1.5 3.6 0.9 2.4 L0 0.9 L-0.9 2.4 Q-1.5 3.6 -1.9 2.4Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.7" strokeLinejoin="round" />
}
/** 500원 동전 (은색) */
function Coin({ s = 1 }: { s?: number }) {
  return <g transform={`scale(${s})`}><circle r="5.4" fill="#D7D9DE" stroke={INK} strokeWidth="1" /><circle r="4.2" fill="none" stroke="#A9ADB5" strokeWidth="0.6" /><text y="1.6" textAnchor="middle" fontSize="3.8" fill="#5A5E66">500</text><path d="M-3 -3.4 Q-1 -4.6 1.6 -4.4" stroke="#FFFFFF" strokeWidth="0.8" fill="none" /></g>
}

// ── 이 빼고 동전 ──
// 엄마가 내 입에서 나온 실 끝을 쥐고 "하나, 둘, 셋!" → 실을 뒤로 홱 → 이가 입에서 실을 따라 엄마 손으로 (8차: 이가 반대쪽에서 나타났음)
// → 엄마가 이를 내 손에 → 밤, 침대에 누워 베개 밑에 이를 넣고 잠 → 창밖에서 반짝이(이요정)가 베개로 → 아침, 베개 밑에서 동전을 꺼내 침대 위에 앉아 번쩍 (8차: 바닥에 앉은 것처럼 보였음)
export const toothCoin: SceneDef = {
  id: 'toothCoin', dur: 11, still: 2.3,
  draw: (t, cast) => {
    const me = atHome(cast[0]), mom = parentOf(me)
    const PULL = 2.0, GIVE = 3.3, NIGHT = 4.6, TUCK = 5.3, SLEEP = 5.7, FAIRY = 6.0, MORNING = 7.4, FIND = 8.0, TAKE = 8.5, SIT = 8.8, SHOW = 9.3
    if (t < NIGHT) {
      const Y = GROUND - 4, ME_X = 118, MOM_X = 186
      const hh = headH(me), top = Y - hh
      // 내 자세: 눈 질끈 · 주먹 → 입 가림 → 손을 내밀어 이를 받음 → 이를 들고 봄
      const tense: SidePose = { ...STAND, head: -4, armN: [34, 80], armF: [28, 84] }
      const mouth0 = mouthAt(me, tense, ME_X, Y)
      const cover = aimArm(me, { ...STAND, head: 6 }, ME_X, Y, false, [mouth0[0] + 2, mouth0[1] + 2])
      const palm = aimArm(me, { ...STAND, head: 14 }, ME_X, Y, false, [ME_X + 16, top + hh * 0.72])
      const look = aimArm(me, { ...STAND, head: -4 }, ME_X, Y, false, [ME_X + 14, top + hh * 0.42])
      const mePose = poseAt(t, [[0, tense], [PULL + 0.1, tense], [PULL + 0.35, cover], [GIVE - 0.5, cover], [GIVE - 0.2, palm], [GIVE + 0.2, palm], [GIVE + 0.6, look]])
      const mouth = mouthAt(me, mePose, ME_X, Y)
      // 엄마 손: 실 끝 쥠(입 앞) → 뒤로 홱 → 이를 보여 줌 → 내 손바닥에
      const momBase: SidePose = { ...STAND, lean: 22, head: 16, armF: [30, 50] }
      const myPalm = handAt(me, palm, ME_X, Y)
      const mHold = aimArm(mom, momBase, MOM_X, Y, true, [mouth0[0] + 24, mouth0[1] + 3])
      const mYank = aimArm(mom, { ...momBase, lean: 6, head: 6 }, MOM_X, Y, true, [MOM_X + 12, mouth0[1] - 6])
      const mShow = aimArm(mom, { ...momBase, lean: 8, head: 0 }, MOM_X, Y, true, [MOM_X - 22, top + 2])
      const mGive = aimArm(mom, { ...momBase, lean: 26, head: 18 }, MOM_X, Y, true, [myPalm[0] + 6, myPalm[1] - 8])
      const momPose = poseAt(t, [[0, mHold], [PULL, mHold], [PULL + 0.14, mYank], [PULL + 0.6, mYank], [PULL + 1.0, mShow], [GIVE - 0.4, mShow], [GIVE, mGive], [GIVE + 0.25, mGive], [GIVE + 0.7, { ...momBase, lean: 6, head: 6, armN: [20, 40] }]])
      const mh = handAt(mom, momPose, MOM_X, Y, true)
      const fly = seg(t, PULL, PULL + 0.14)
      const mine = t > GIVE + 0.1
      const swing = 2.4 * Math.sin(t * 9) * (1 - seg(t, PULL + 0.2, PULL + 1.4))
      const tooth: [number, number] | null = t < PULL ? null : fly < 1 ? [mouth[0] + (mh[0] - mouth[0]) * fly, mouth[1] + (mh[1] + 8 - mouth[1]) * fly] : mine ? null : [mh[0] + swing, mh[1] + 8]
      const expr = pick<Expr>(t, [[0, 'sad'], [PULL, 'surprised'], [PULL + 0.9, 'happy']])
      return (
        <g>
          <KidRoom night={0.15} />
          <Actor c={mom} x={MOM_X} y={Y} flip pose={momPose} expr={t < PULL ? 'normal' : 'happy'} />
          <Actor c={me} x={ME_X} y={Y} pose={mePose} expr={expr} noCane holding={mine ? <g transform="translate(0 -5)"><Tooth s={1.3} /></g> : undefined} />
          {/* 실: 당기기 전엔 입 → 엄마 손 (조금 늘어짐), 뒤엔 엄마 손 → 이 */}
          {t < PULL && <path d={`M${mouth[0]} ${mouth[1]} Q${(mouth[0] + mh[0]) / 2} ${(mouth[1] + mh[1]) / 2 + 5} ${mh[0]} ${mh[1]}`} stroke="#FFFFFF" strokeWidth="1.6" fill="none" />}
          {t < PULL && <path d={`M${mouth[0]} ${mouth[1]} Q${(mouth[0] + mh[0]) / 2} ${(mouth[1] + mh[1]) / 2 + 5} ${mh[0]} ${mh[1]}`} stroke="#8A8F99" strokeWidth="0.5" fill="none" />}
          {tooth && <><path d={`M${mh[0]} ${mh[1]} L${tooth[0]} ${tooth[1] - 3}`} stroke="#8A8F99" strokeWidth="0.7" /><g transform={`translate(${tooth[0]} ${tooth[1]})`}><Tooth s={1.3} /></g></>}
          <Bang t={t} t0={PULL} x={mouth[0] + 20} y={mouth[1] - 12} text="쏙!" size={13} dur={0.8} />
          {[0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={PULL + 1.0 + d} x={mh[0] - 6 + i * 10} y={mh[1] + 2} s={0.7} />)}
          <Bubble t={t} t0={0.3} t1={1.3} at={MOM_X} tail="right" y={Y - headH(mom) - 12} text="하나, 둘…" />
          <Bubble t={t} t0={1.3} t1={PULL + 0.4} at={MOM_X} tail="right" y={Y - headH(mom) - 12} text="셋!" />
          <Bubble t={t} t0={PULL + 0.9} t1={NIGHT - 0.1} at={ME_X} y={top - 12} text="빠졌다!" />
        </g>
      )
    }
    // ── 밤 → 아침: 침대 (머리는 왼쪽 베개, 다리는 이불 속으로 오른쪽). 누울 땐 몸 전체를 눕힘(rot), 일어나 앉으면 엉덩이가 매트 위 ──
    const BX0 = 62, BX1 = 232, MT = GROUND - 30
    const night = t < MORNING - 0.4 ? 1 : 1 - seg(t, MORNING - 0.4, MORNING)
    const hh = headH(me), feetX = BX0 + 14 + hh, bodyY = MT - 11
    const lying = t < SIT
    const armUp = (t > NIGHT && t < TUCK) || (t > FIND && t < TAKE + 0.1)
    const liePose: SidePose = armUp ? { ...STAND, head: -4, armN: [172, 0], armF: [-2, 6] } : { ...STAND, head: -4, armN: [4, 6], armF: [-2, 6] }
    const sitHipX = BX0 + 26
    const sitBase: SidePose = { head: -6, legN: [90, 0, 0], legF: [88, 0, 0], armF: [40, 60] }
    const sitPose = poseAt(t, [[SIT, { ...sitBase, lean: -34, armN: [60, 70] }], [SIT + 0.35, { ...sitBase, lean: -4, armN: [60, 70] }], [SHOW, { ...sitBase, lean: -4, armN: [118, 30] }]])
    const sitY = MT + 3 - kidSitFix(me, sitBase)
    const expr = pick<Expr>(t, [[NIGHT, 'happy'], [SLEEP, 'sleep'], [MORNING + 0.2, 'normal'], [TAKE, 'surprised'], [SHOW, 'happy']])
    const pillowLift = armUp ? 4 : 0
    const holdTooth = t < TUCK
    const holdCoin = t > TAKE
    const hand = lying ? [BX0 + 20, MT - 8] : handAt(me, sitPose, sitHipX, sitY)
    // 이요정 반짝이: 창 → 베개
    const fk = seg(t, FAIRY, FAIRY + 0.9)
    const fx = keys(fk, [[0, 238], [1, BX0 + 18]], ease.inOut), fy = 50 + (MT - 50) * fk - Math.sin(fk * Math.PI) * 26
    // 이불: 누우면 어깨부터 발끝까지 몸 위를 넉넉히 덮고, 일어나 앉으면 허리 아래로 스르르 내려감 (8차: 앉아도 이불이 그대로였음)
    const fold = seg(t, SIT - 0.1, SIT + 0.4)
    const quiltX = BX0 + 14 + hh * 0.4 + (sitHipX + 4 - (BX0 + 14 + hh * 0.4)) * fold
    const quiltTop = MT - 11 - hh * 0.2 + (hh * 0.2 - 4) * fold
    return (
      <g>
        <KidRoom night={night} />
        <Bed x0={BX0} x1={BX1} top={MT} quilt="#F7D36A" pillow={false} />
        {/* 베개 (손을 넣으면 살짝 들림) */}
        <rect x={BX0 + 2} y={MT - 9 - pillowLift} width="30" height="11" rx="5.5" fill="#FFF3C0" stroke={INK} strokeWidth="1.6" transform={`rotate(${-pillowLift} ${BX0 + 32} ${MT})`} />
        {lying
          ? <Actor c={me} x={feetX} y={bodyY} rot={-90} pose={liePose} expr={expr} noCane holding={armUp && holdTooth ? <Tooth s={1.2} /> : armUp && holdCoin ? <Coin s={1.1} /> : undefined} />
          : <Actor c={me} x={sitHipX} y={sitY} pose={sitPose} expr={expr} noCane holding={holdCoin ? <Coin s={1.1} /> : undefined} />}
        {/* 이불: 누우면 가슴까지, 앉으면 허리 아래 */}
        <path d={`M${quiltX} ${MT + 2} Q${quiltX - 3} ${quiltTop} ${quiltX + 12} ${quiltTop - 1} H${BX1 - 14} Q${BX1 + 2} ${quiltTop} ${BX1} ${MT + 2} L${BX1 - 2} ${MT + 16} H${quiltX + 2}Z`} fill="#F7D36A" stroke={INK} strokeWidth="1.8" />
        {/* 접힌 이불 끝 (흰 안감) */}
        <path d={`M${quiltX} ${MT + 2} Q${quiltX - 3} ${quiltTop} ${quiltX + 12} ${quiltTop - 1} L${quiltX + 16} ${quiltTop + 3} Q${quiltX + 4} ${quiltTop + 4} ${quiltX + 4} ${MT + 2}Z`} fill="#FFF8E0" stroke={INK} strokeWidth="1.2" />
        <path d={`M${quiltX + 24} ${quiltTop + 5} H${BX1 - 20} M${quiltX + 34} ${(quiltTop + MT) / 2 + 3} H${BX1 - 30}`} stroke="#E8B84A" strokeWidth="1.2" />
        {t > SLEEP && t < MORNING - 0.4 && <Zzz t={t} t0={SLEEP + 0.1} x={BX0 + 30} y={MT - 30} />}
        {fk > 0 && fk < 1 && <g>{[0, 0.06, 0.12, 0.18].map((d, i) => { const k = Math.max(0, fk - d); return <circle key={i} cx={keys(k, [[0, 238], [1, BX0 + 18]], ease.inOut)} cy={50 + (MT - 50) * k - Math.sin(k * Math.PI) * 26} r={2.4 - i * 0.5} fill="#FFF3A6" opacity={1 - i * 0.22} /> })}<Sparkle t={t} t0={FAIRY} x={fx} y={fy} dur={0.9} s={0.6} /></g>}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={(i ? SHOW : FAIRY + 0.85) + d} x={(i ? hand[0] : BX0 + 18) - 8 + i * 8} y={(i ? hand[1] : MT - 8) - 6} s={0.8} />)}
        <Bubble t={t} t0={SHOW + 0.1} t1={10.9} at={sitHipX + 6} y={MT - headH(me) - 2} text="우와, 이요정이 왔다!" size={12} />
      </g>
    )
  },
}

/** 아이 키에 맞는 의자·책상 높이 (8차: 6세는 책상이 턱까지 와서 낮게 앉은 것처럼 보였음) */
const furn = (c: Cast) => ((c.age ?? 8) < 8 ? { seat: 15, desk: 23 } : { seat: 22, desk: 30 })

// ── 장래희망 발표 ──
const DREAMS = [
  { job: '우주인', say: '우주인이에요!', why: '달에 꼭 갈 거예요!' },
  { job: '소방관', say: '소방관이에요!', why: '불을 끄고 사람을 구할래요!' },
  { job: '의사', say: '의사예요!', why: '아픈 사람을 고쳐 줄래요!' },
  { job: '요리사', say: '요리사예요!', why: '맛있는 걸 만들래요!' },
] as const
/** 크레파스로 그린 꿈 그림 (가운데가 원점, 64×48) */
function DreamArt({ job }: { job: string }) {
  const space = job === '우주인'
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x="-32" y="-24" width="64" height="48" rx="1.5" fill={space ? '#2B3566' : '#FFFDF5'} stroke={INK} strokeWidth="1.4" />
      {!space && <><circle cx="-24" cy="-16" r="4.4" fill="#F7C548" stroke="#E0A030" strokeWidth="0.8" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-24 + Math.cos(i * 0.785) * 6} ${-16 + Math.sin(i * 0.785) * 6} l${Math.cos(i * 0.785) * 2.6} ${Math.sin(i * 0.785) * 2.6}`} stroke="#F2A93B" strokeWidth="0.9" />)}<path d="M-31 15 Q-20 12 -8 15 T16 15 T31 14 V23 H-31Z" fill="#9BD17A" /><path d="M-31 15 Q-20 12 -8 15 T16 15 T31 14" stroke="#6FAF4E" strokeWidth="0.9" fill="none" /></>}
      {job === '의사' && <g>
        {/* 병원 (빨간 십자) */}
        <rect x="6" y="-12" width="22" height="28" fill="#FFFFFF" stroke="#7A8AA0" strokeWidth="1" /><rect x="14" y="-18" width="6" height="7" fill="#FFFFFF" stroke="#7A8AA0" strokeWidth="0.8" /><path d="M17 -16.6 v4 M15 -14.6 h4" stroke="#E0533F" strokeWidth="1.4" />
        {[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={9 + c * 10} y={-7 + r * 9} width="6" height="5" fill="#BFE4F7" stroke="#7A8AA0" strokeWidth="0.6" />))}<rect x="14" y="10" width="6" height="6" fill="#C98B55" />
        {/* 의사 선생님 (하얀 가운 · 청진기) */}
        <circle cx="-10" cy="-4" r="5.4" fill="#F7D9B8" stroke={INK} strokeWidth="0.9" /><path d="M-15.6 -5 Q-14 -11 -10 -10.4 Q-5 -11 -4.6 -5" fill="#3A2A1A" /><path d="M-12 -3.6 h0.1 M-8 -3.6 h0.1" stroke={INK} strokeWidth="1.4" /><path d="M-11.4 -1 q1.4 1.2 2.8 0" stroke="#E0533F" strokeWidth="0.8" fill="none" />
        <path d="M-17 15 L-15 3 Q-10 0.6 -5 3 L-3 15Z" fill="#FFFFFF" stroke="#7A8AA0" strokeWidth="1" /><path d="M-12.6 2.4 Q-13 9 -10 9.4 Q-7 9 -7.4 2.4" stroke="#5A5E66" strokeWidth="0.9" fill="none" /><circle cx="-10" cy="10" r="1.4" fill="#A9ADB5" stroke="#5A5E66" strokeWidth="0.6" />
      </g>}
      {job === '소방관' && <g>
        {/* 불 난 집 + 물줄기 + 소방차(사다리) */}
        <path d="M14 15 V-2 L22 -9 L30 -2 V15Z" fill="#F2D6A0" stroke="#8A5A34" strokeWidth="0.9" /><path d="M16 -4 Q18 -14 21 -8 Q23 -16 25 -6 Q28 -12 28 -2 Z" fill="#F2702A" /><path d="M18 -4 Q20 -9 21.6 -5 Q23 -10 25 -4Z" fill="#F7C548" />
        <path d="M-8 -6 Q4 -22 18 -6" stroke="#5EA8E0" strokeWidth="1.6" fill="none" strokeDasharray="2 1.5" />
        <rect x="-28" y="2" width="30" height="11" rx="1.5" fill="#E0533F" stroke={INK} strokeWidth="0.9" /><path d="M2 13 V5 Q2 2 -2 2 H-6 V13" fill="#E0533F" stroke={INK} strokeWidth="0.9" /><rect x="-4.6" y="4" width="5" height="4" fill="#BFE4F7" stroke={INK} strokeWidth="0.5" />
        <path d="M-26 1 L-8 -6 M-25 3 L-7 -4" stroke="#C9CED6" strokeWidth="0.9" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-23 + i * 4.4} ${-0.6 - i * 1.7} l0.9 2`} stroke="#C9CED6" strokeWidth="0.8" />)}
        {[-21, -6].map((wx) => <g key={wx}><circle cx={wx} cy="14" r="3.2" fill={INK} /><circle cx={wx} cy="14" r="1.2" fill="#C9CED6" /></g>)}
        <rect x="-20" y="5" width="12" height="3" fill="#FFFFFF" opacity="0.8" />
      </g>}
      {space && <g>
        {[[-26, -18], [-12, -20], [4, -16], [26, -6], [-28, 6], [20, 18], [-4, 20], [10, 4]].map(([sx, sy], i) => <path key={i} transform={`translate(${sx} ${sy}) scale(0.5)`} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#FFF3A6" />)}
        <circle cx="20" cy="-12" r="7" fill="#F7E08A" /><circle cx="23" cy="-14" r="6" fill="#2B3566" />
        <ellipse cx="-20" cy="12" rx="7" ry="7" fill="#7FCB8A" /><ellipse cx="-20" cy="12" rx="12" ry="2.6" fill="none" stroke="#F2A93B" strokeWidth="1" />
        <g transform="translate(2 2) rotate(30)"><path d="M0 -16 Q6 -8 5 8 H-5 Q-6 -8 0 -16Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.9" /><path d="M0 -16 Q3 -12 3.6 -9 H-3.6 Q-3 -12 0 -16Z" fill="#E0533F" /><circle cy="-3" r="2.4" fill="#7FCBE8" stroke={INK} strokeWidth="0.7" /><path d="M-5 4 L-9 10 L-5 8Z M5 4 L9 10 L5 8Z" fill="#E0533F" stroke={INK} strokeWidth="0.6" /><path d="M-3 8 Q0 16 3 8Z" fill="#F2A93B" /></g>
      </g>}
      {job === '요리사' && <g>
        {/* 요리사 (높은 모자) + 2단 케이크 */}
        <circle cx="-14" cy="-2" r="5.4" fill="#F7D9B8" stroke={INK} strokeWidth="0.9" /><path d="M-19 -6 Q-21 -14 -16 -13 Q-14 -18 -11 -13 Q-7 -14 -9 -6Z" fill="#FFFFFF" stroke="#7A8AA0" strokeWidth="0.9" /><path d="M-16 -1.6 h0.1 M-12 -1.6 h0.1" stroke={INK} strokeWidth="1.4" /><path d="M-15.4 1 q1.4 1.2 2.8 0" stroke="#E0533F" strokeWidth="0.8" fill="none" />
        <path d="M-21 15 L-19 5 Q-14 3 -9 5 L-7 15Z" fill="#FFFFFF" stroke="#7A8AA0" strokeWidth="1" /><path d="M-14 5 v8" stroke="#E0533F" strokeWidth="0.8" />
        <rect x="2" y="2" width="24" height="12" rx="1.5" fill="#F7D3E2" stroke="#C2678A" strokeWidth="0.9" /><rect x="6" y="-6" width="16" height="8" rx="1.5" fill="#FFF3E0" stroke="#C2678A" strokeWidth="0.9" /><path d="M2 6 Q6 9 10 6 T18 6 T26 6" stroke="#FFFFFF" strokeWidth="1.2" fill="none" />
        {[9, 14, 19].map((cx) => <g key={cx}><rect x={cx - 0.6} y="-11" width="1.2" height="5" fill="#7FB7E8" /><path d={`M${cx} -13.6 q1.2 1.4 0 2.6 q-1.2 -1.2 0 -2.6z`} fill="#F2A93B" /></g>)}<circle cx="11" cy="-6" r="1.4" fill="#E0533F" /><circle cx="17" cy="-6" r="1.4" fill="#E0533F" />
      </g>}
      <text x="31" y="-18" textAnchor="end" fontSize="4.4" fill={space ? '#FFF3A6' : '#5E8FC9'}>나의 꿈</text>
    </g>
  )
}

// 앞에 나와 꿈 그림을 가슴 앞에 들고 발표 (8차: 그림이 얼굴을 가렸음 → 가슴 아래로 들고, 크게 보기는 친구들 머리 위 빈 벽에)
export const dreamSpeech: SceneDef = {
  id: 'dreamSpeech', dur: 10, still: 4,
  draw: (t, cast) => {
    const me = atHome(cast[0]), a = atHome(pal(cast, 1)), b = atHome(pal(cast, 2))
    const F = furn(me)
    const d = DREAMS[(me.outfit.topColor.charCodeAt(2) || 0) % 4]
    const SAY = 1.9, REVEAL = 3.2, WHY = 4.7, CLAP_T = 5.0, NICE = 6.5, SHY = 8.0
    const Y = GROUND - 4, ME_X = 118, T_X = 30
    const hh = headH(me), top = Y - hh
    // 그림은 두 손으로 배 앞에 (턱 아래). 크기는 아이 키에 맞게 (그림 폭 = 키의 0.42)
    const artS = (hh * 0.42) / 64
    const holdAt: [number, number] = [ME_X + hh * 0.36, top + hh * 0.8]
    const hold = aimArm(me, aimArm(me, { ...STAND, head: -4 }, ME_X, Y, false, holdAt, true), ME_X, Y, false, [holdAt[0] + 2, holdAt[1]])
    const hug = aimArm(me, aimArm(me, { ...STAND, head: 12 }, ME_X, Y, false, [holdAt[0] - 4, holdAt[1]], true), ME_X, Y, false, [holdAt[0] - 2, holdAt[1]])
    const pose = poseAt(t, [[0, hold], [SHY - 0.2, hold], [SHY + 0.2, hug]])
    const hand = handAt(me, pose, ME_X, Y)
    const expr = pick<Expr>(t, [[0, 'normal'], [REVEAL, 'happy'], [SHY, 'tease']])
    const zoom = ease.back(seg(t, REVEAL, REVEAL + 0.35)) * (1 - seg(t, NICE + 0.6, NICE + 1))
    const seat = (c: Cast, x: number) => { const lift = sitLift(c, F.seat); const clapping = t > CLAP_T && t < NICE + 0.6; return <g key={x}><SchoolChair x={x + 4} y={Y} h={F.seat} /><Actor c={c} x={x} y={Y - lift} flip pose={clapping ? { ...CLAP(t + x), ...SIT_LEGS } : { ...SIT_LEGS, head: -6, armN: [40, 50], armF: [34, 50] }} expr={t > REVEAL ? 'happy' : 'normal'} noCane /><KidDesk x={x - 22} y={Y} h={F.desk} /></g> }
    return (
      <g>
        <KidClass board={<g fill="#FFFFFF"><text x="70" y="22" textAnchor="middle" fontSize="10">나의 꿈 발표</text><path d="M34 32 h72" stroke="#fff" strokeWidth="0.8" /><text x="70" y="48" textAnchor="middle" fontSize="7">커서 무엇이 되고 싶나요?</text></g>} />
        <Actor c={KID_TEACHER} x={T_X} y={Y} pose={t > CLAP_T && t < NICE + 0.6 ? CLAP(t) : { ...STAND, armN: [30, 70], armF: [24, 74] }} expr="happy" />
        {seat(a, 214)}{seat(b, 272)}
        <Actor c={me} x={ME_X} y={Y} pose={pose} expr={expr} noCane />
        {/* 들고 있는 꿈 그림 (가슴 아래, 손 사이) */}
        <g transform={`translate(${hand[0] + 3} ${hand[1] - 4}) scale(${artS})`}><DreamArt job={d.job} /></g>
        {/* 크게 보기 (친구들 머리 위 벽) + 그림 쪽 꼬리 */}
        {zoom > 0.01 && <g transform={`translate(248 50) scale(${zoom * 1.45})`}><path d="M-26 22 L-40 34 L-18 24Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect x="-35" y="-27" width="70" height="54" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" /><DreamArt job={d.job} /></g>}
        {[0, 0.2, 0.4].map((dd, i) => <Sparkle key={i} t={t} t0={CLAP_T + dd} x={ME_X - 10 + i * 14} y={top - 6} />)}
        <Bubble t={t} t0={0.3} t1={1.8} at={T_X} y={Y - headH(KID_TEACHER) - 12} text="다음 친구, 발표해 볼까?" size={11} />
        <Bubble t={t} t0={SAY} t1={REVEAL} at={ME_X} y={top - 12} text="제 꿈은…!" />
        <Bubble t={t} t0={REVEAL} t1={WHY} at={ME_X} y={top - 12} text={d.say} />
        <Bubble t={t} t0={WHY} t1={NICE} at={ME_X} y={top - 12} text={d.why} size={11} />
        <Bubble t={t} t0={NICE} t1={SHY} at={T_X} y={Y - headH(KID_TEACHER) - 12} text="멋진 꿈이구나!" />
        <Bubble t={t} t0={SHY + 0.1} t1={9.9} at={ME_X} y={top - 12} text="헤헤…" />
      </g>
    )
  },
}

/** 책상 위에 눕혀 놓은 종이 (옆에서 살짝 위로 보임) + 쓴 글씨 줄. (x, y) = 책상 윗면 가운데 */
function DeskPaper({ x, y, ink = 0 }: { x: number; y: number; ink?: number }) {
  return (
    <g strokeLinejoin="round">
      <path d={`M${x - 15} ${y} L${x + 11} ${y} L${x + 13} ${y - 3} L${x - 12} ${y - 3}Z`} fill="#FFFDF7" stroke={INK} strokeWidth="0.8" />
      {ink > 0 && <path d={`M${x - 10} ${y - 1.6} h${16 * Math.min(1, ink)}`} stroke="#5A5E66" strokeWidth="0.7" strokeDasharray="1.6 0.8" />}
    </g>
  )
}
/** 연필 (끝 = 원점, 위로 비스듬히) */
function Pencil({ dir = 1 }: { dir?: number }) {
  return <g transform={`scale(${dir} 1) rotate(32)`}><rect x="-1" y="-13" width="2" height="11" fill="#F2C230" stroke={INK} strokeWidth="0.6" /><path d="M-1 -2 L0 0.6 L1 -2Z" fill="#F4D9A8" stroke={INK} strokeWidth="0.5" /><rect x="-1" y="-14.6" width="2" height="1.8" fill="#F28CB1" stroke={INK} strokeWidth="0.5" /></g>
}

// ── 받아쓰기 100점 ──
// 선생님이 단어를 부르면 책상 위 종이에 연필로 또박또박 (8차: 책상 아래에서 쓰는 것처럼 보였음 → 손·연필 끝이 종이에 닿게)
// → '다음 날' → 선생님이 채점한 받아쓰기를 건넴 → 크게: 동그라미 · 100 · 참 잘했어요 도장 → 일어나 만세
export const dictation: SceneDef = {
  id: 'dictation', dur: 10, still: 6.6,
  draw: (t, cast) => {
    const me = atHome(cast[0]), a = atHome(pal(cast, 1))
    const F = furn(me)
    const W1 = 0.3, W2 = 2.0, CUT = 4.0, GIVE = 5.3, SEE = 6.0, YAY = 7.8
    const Y = GROUND - 4, ME_X = 170, A_X = 262, T0 = 34
    const deskTop = Y - F.desk
    const writer = (c: Cast, x: number, phase: number) => {
      const lift = sitLift(c, F.seat)
      const base: SidePose = { ...SIT_LEGS, lean: 18, head: 24 }
      const writing = t > 0.6 && t < CUT - 0.3
      const tx = x - 24 + (writing ? 3 * Math.sin(t * 5 + phase) : 0), ty = deskTop - 2.4 + (writing ? 0.5 * Math.sin(t * 19 + phase) : 0)
      const p0 = aimArm(c, base, x, Y - lift, true, [tx, ty])
      const p = aimArm(c, p0, x, Y - lift, true, [tx + 7, ty - 1], true)
      return { lift, pose: p, hand: handAt(c, p, x, Y - lift, true) }
    }
    if (t < CUT + 0.4) {
      const m = writer(me, ME_X, 0), n = writer(a, A_X, 1.7)
      const white = seg(t, CUT - 0.4, CUT) * (1 - seg(t, CUT + 0.1, CUT + 0.4))
      const ink = seg(t, 0.6, CUT - 0.4)
      return (
        <g>
          <KidClass board={<g fill="#FFFFFF"><text x="70" y="20" textAnchor="middle" fontSize="10">받아쓰기</text><text x="70" y="40" textAnchor="middle" fontSize="8">{t < W2 ? '1.' : '1. 2.'}</text></g>} />
          <Actor c={KID_TEACHER} x={T0} y={Y} pose={{ ...STAND, armN: [30, 70], armF: [24, 74] }} expr="happy" holding={<g transform="rotate(-20)"><rect x="-6" y="-9" width="12" height="15" rx="1" fill="#F7F2E6" stroke={INK} strokeWidth="0.8" /></g>} />
          {[[n, a, A_X], [m, me, ME_X]].map(([s, c, x]) => {
            const st = s as ReturnType<typeof writer>, cc = c as Cast, xx = x as number
            return <g key={xx}>
              <SchoolChair x={xx + 4} y={Y} h={F.seat} />
              <Actor c={cc} x={xx} y={Y - st.lift} flip pose={st.pose} expr="normal" noCane />
              <KidDesk x={xx - 22} y={Y} h={F.desk} />
              <DeskPaper x={xx - 22} y={deskTop} ink={ink} />
              <g transform={`translate(${xx - 24 + (t > 0.6 && t < CUT - 0.3 ? 3 * Math.sin(t * 5 + (xx === ME_X ? 0 : 1.7)) : 0)} ${deskTop - 2.4})`}><Pencil dir={-1} /></g>
            </g>
          })}
          <Bubble t={t} t0={W1} t1={W2 - 0.2} at={T0} y={Y - headH(KID_TEACHER) - 12} text="1번, 사과!" />
          <Bubble t={t} t0={W2} t1={CUT - 0.4} at={T0} y={Y - headH(KID_TEACHER) - 12} text="2번, 나무!" />
          <rect width={W} height={H} fill="#FFFFFF" opacity={white} />
          {white > 0.3 && <text x={W / 2} y={H / 2 + 6} textAnchor="middle" fontSize="18" fill={INK} opacity={white}>다음 날</text>}
        </g>
      )
    }
    // ── 다음 날: 채점한 받아쓰기를 받음 ──
    const white = 1 - seg(t, CUT + 0.4, CUT + 0.8)
    const lift = sitLift(me, F.seat), la = sitLift(a, F.seat)
    const seated = t < YAY
    const sit: SidePose = { ...SIT_LEGS, lean: 6, head: 6, armN: [40, 50], armF: [34, 50] }
    const myTake = aimArm(me, { ...sit, head: 0 }, ME_X, Y - lift, true, [ME_X - 22, Y - lift - headH(me) * 0.5])
    const read = aimArm(me, { ...sit, head: 14 }, ME_X, Y - lift, true, [ME_X - 18, Y - lift - headH(me) * 0.36])
    const mePose = seated ? poseAt(t, [[CUT, sit], [GIVE - 0.3, sit], [GIVE, myTake], [GIVE + 0.3, myTake], [GIVE + 0.7, read]]) : CHEER(t)
    const tg = gaitOf(KID_TEACHER)
    const TX = ME_X - 50
    const tX = keys(t, [[CUT + 0.4, 60], [GIVE - 0.4, TX]], ease.linear)
    const walking = t > CUT + 0.4 && t < GIVE - 0.4
    const meHand = handAt(me, myTake, ME_X, Y - lift, true)
    const tGive = aimArm(KID_TEACHER, { ...STAND, lean: 14, head: 10 }, TX, Y, false, [meHand[0] - 10, meHand[1]])
    const tPose = walking ? tg.pose(t) : poseAt(t, [[GIVE - 0.4, STAND], [GIVE, tGive], [GIVE + 0.3, tGive], [GIVE + 0.7, STAND], [YAY, STAND], [YAY + 0.3, CLAP]])
    const mine = t > GIVE + 0.2
    const paper = <g transform="rotate(-8)"><rect x="-8" y="-16" width="16" height="20" rx="1" fill="#FFFDF7" stroke={INK} strokeWidth="0.9" />{[-12, -8, -4].map((ly) => <g key={ly}><path d={`M-6 ${ly} H3`} stroke="#B8B2AA" strokeWidth="0.6" /><circle cx="5" cy={ly} r="1.4" fill="none" stroke="#E0533F" strokeWidth="0.6" /></g>)}<text x="0" y="2" textAnchor="middle" fontSize="5" fill="#E0533F">100</text></g>
    const zoom = ease.back(seg(t, SEE, SEE + 0.35)) * (1 - seg(t, YAY - 0.3, YAY + 0.1))
    const meY = seated ? Y - lift : Y - Math.max(0, Math.sin(seg(t, YAY, YAY + 0.5) * Math.PI)) * 8
    const top = seated ? Y - lift - (headH(me) - 22) : Y - headH(me)
    return (
      <g>
        <KidClass board={<g fill="#FFFFFF"><text x="70" y="20" textAnchor="middle" fontSize="10">받아쓰기 나눠 줌</text><text x="70" y="40" textAnchor="middle" fontSize="7">틀린 낱말은 세 번씩</text></g>} />
        <SchoolChair x={A_X + 4} y={Y} h={F.seat} />
        <Actor c={a} x={A_X} y={Y - la} flip pose={t > YAY + 0.2 ? { ...CLAP(t), ...SIT_LEGS } : sit} expr={t > YAY ? 'happy' : 'normal'} noCane />
        <KidDesk x={A_X - 22} y={Y} h={F.desk} />
        {seated && <SchoolChair x={ME_X + 4} y={Y} h={F.seat} />}
        <Actor c={me} x={ME_X} y={meY} flip pose={mePose} expr={pick<Expr>(t, [[CUT, 'normal'], [SEE, 'surprised'], [SEE + 0.6, 'happy']])} noCane holding={mine ? paper : undefined} />
        {seated ? <KidDesk x={ME_X - 22} y={Y} h={F.desk} /> : <><SchoolChair x={ME_X + 10} y={Y} h={F.seat} /><KidDesk x={ME_X - 22} y={Y} h={F.desk} /></>}
        <Actor c={KID_TEACHER} x={tX} y={Y} pose={tPose} expr="happy" holding={!mine ? paper : undefined} />
        <PaperZoom x={70} y={86} k={zoom} title="받아쓰기" rows={[['1. 사과', '○'], ['2. 나무', '○'], ['3. 학교', '○']]} total="100" totalLabel="점수" />
        {zoom > 0.5 && <g transform="translate(96 108) rotate(-12)"><circle r="10" fill="#FFF0F4" stroke="#E0533F" strokeWidth="1.2" />{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={Math.cos(i * 0.785) * 10} cy={Math.sin(i * 0.785) * 10} rx="2.8" ry="1.7" fill="#F7A3C0" stroke="#E0533F" strokeWidth="0.4" transform={`rotate(${i * 45} ${Math.cos(i * 0.785) * 10} ${Math.sin(i * 0.785) * 10})`} />)}<text y="-1" textAnchor="middle" fontSize="4.6" fill="#E0533F">참 잘</text><text y="4.4" textAnchor="middle" fontSize="4.6" fill="#E0533F">했어요</text></g>}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={YAY + 0.1 + d} x={ME_X - 14 + i * 14} y={top - 6} />)}
        <Bubble t={t} t0={CUT + 0.9} t1={GIVE + 0.6} at={tX} y={Y - headH(KID_TEACHER) - 12} text="받아쓰기 나눠 줄게요~" size={12} />
        <Bubble t={t} t0={YAY + 0.1} t1={9.9} at={ME_X} tail="right" y={top - 12} text="백 점이다!" />
        <rect width={W} height={H} fill="#FFFFFF" opacity={white} />
        {white > 0.3 && <text x={W / 2} y={H / 2 + 6} textAnchor="middle" fontSize="18" fill={INK} opacity={white}>다음 날</text>}
      </g>
    )
  },
}

/** 지우개 (원점 = 가운데) */
function Eraser() {
  return <g><rect x="-4" y="-2.6" width="8" height="5.2" rx="1" fill="#FFFFFF" stroke={INK} strokeWidth="0.7" /><rect x="-4" y="-2.6" width="4.4" height="5.2" rx="1" fill="#5E8FC9" stroke={INK} strokeWidth="0.7" /></g>
}
const STAR = 'M0 -4 L1.2 -1.2 L4 -1.2 L1.8 0.6 L2.6 3.6 L0 1.8 L-2.6 3.6 L-1.8 0.6 L-4 -1.2 L-1.2 -1.2Z'

// ── 칭찬 스티커 ──
// 짝꿍 책상에서 지우개가 떨어져 굴러옴 "앗, 지우개!" → 일어나 쪼그려 주워서 건넴 "여기 있어!" → "고마워!"
// → 선생님이 보고 다가와 별 스티커를 줌 "착하구나!" → 칭찬판 내 줄에 직접 붙임 (판 크게, 별이 하나 늘어남) "헤헤, 하나 더!"
export const sticker: SceneDef = {
  id: 'sticker', dur: 10, still: 3.8,
  draw: (t, cast) => {
    const me = atHome(cast[0]), a = atHome(pal(cast, 1))
    const F = furn(me)
    const DROP = 0.5, STAND_UP = 1.5, PICK = 2.7, GIVE = 3.5, THANK = 4.1, SEE = 4.3, T_GIVE = 6.0, GO = 6.6, STICK = 7.6
    const Y = GROUND - 4, SEAT_X = 104, A_X = 292, T_X0 = 36
    const deskA = A_X - 22, deskTop = Y - F.desk
    const la = sitLift(a, F.seat), lm = sitLift(me, F.seat)
    // 지우개 길: 짝꿍 책상 → 바닥에 툭 → 왼쪽으로 굴러감
    const ER_X = 206
    const er: [number, number] = t < DROP ? [deskA - 4, deskTop - 2.6] : t < DROP + 0.4 ? [keys(t, [[DROP, deskA - 4], [DROP + 0.4, deskA - 16]], ease.linear), keys(t, [[DROP, deskTop - 2.6], [DROP + 0.4, Y - 2.6]], ease.in)] : [keys(t, [[DROP + 0.4, deskA - 16], [DROP + 1.1, ER_X]], ease.out), Y - 2.6 - Math.abs(Math.sin(seg(t, DROP + 0.4, DROP + 0.8) * Math.PI)) * 4 * (1 - seg(t, DROP + 0.4, DROP + 0.8))]
    // 나: 앉아 있다가 일어나 지우개 쪽으로 → 쪼그려 줍기 → 짝꿍에게 건넴 → 선생님께 받음 → 칭찬판으로 가서 붙임
    const g = gaitOf(me)
    const PICK_X = ER_X - 14, BOARD_X = 246
    const slotX = 200 + 26 + 4 * 9, slotY = 30 + 18.5 + 24
    const meX = t < STAND_UP ? SEAT_X : t < PICK - 0.4 ? keys(t, [[STAND_UP, SEAT_X + 4], [PICK - 0.4, PICK_X]], ease.linear) : t < GO ? PICK_X : keys(t, [[GO, PICK_X], [STICK - 0.4, BOARD_X]], ease.linear)
    const seated = t < STAND_UP
    const walking = (t > STAND_UP && t < PICK - 0.4) || (t > GO && t < STICK - 0.4)
    const meY = seated ? Y - lm : Y
    const sitP: SidePose = { ...SIT_LEGS, lean: 4, armN: [40, 50], armF: [34, 50] }
    const squat = aimArm(me, { ...STAND, lean: 62, head: 18, legN: [24, 40, 0], legF: [18, 36, 0] }, PICK_X, Y, false, [ER_X, Y - 3]) // 허리 굽혀 줍기
    const aHand0 = handAt(a, { ...SIT_LEGS }, A_X, Y - la, true)
    const meet: [number, number] = [(PICK_X + aHand0[0]) / 2 + 4, Y - headH(me) * 0.5]
    const give = aimArm(me, { ...STAND, lean: 6 }, PICK_X, Y, false, meet)
    const aReach = aimArm(a, { ...SIT_LEGS, lean: 8 }, A_X, Y - la, true, [meet[0] + 6, meet[1]])
    const TX = PICK_X - 46
    const tg = gaitOf(KID_TEACHER)
    const tX = t < GO ? keys(t, [[SEE + 0.6, T_X0], [T_GIVE - 0.4, TX]], ease.linear) : TX
    const tWalk = t > SEE + 0.6 && t < T_GIVE - 0.4
    const recv: [number, number] = [PICK_X - 16, Y - headH(me) * 0.52]
    const meRecv = aimArm(me, { ...STAND, head: -8 }, PICK_X, Y, true, recv)
    const tHand = aimArm(KID_TEACHER, { ...STAND, lean: 16, head: 14 }, TX, Y, false, [recv[0] - 5, recv[1]])
    const reach = aimArm(me, { ...STAND, head: -22, lean: -4, bob: -3 }, BOARD_X, Y, false, [slotX, slotY])
    const mePose = seated ? poseAt(t, [[0, sitP], [DROP + 0.3, { ...sitP, head: 16 }]])
      : walking ? g.pose(t)
      : t < GO ? poseAt(t, [[PICK - 0.4, STAND], [PICK, squat], [PICK + 0.4, squat], [PICK + 0.8, STAND], [GIVE, give], [THANK + 0.2, give], [THANK + 0.6, STAND], [T_GIVE - 0.3, STAND], [T_GIVE, meRecv], [T_GIVE + 0.4, meRecv]])
      : poseAt(t, [[STICK - 0.4, STAND], [STICK - 0.1, reach], [STICK + 0.4, reach], [STICK + 0.8, STAND]])
    const meFlip = seated || (t > T_GIVE - 0.4 && t < GO)
    const holdEraser = t > PICK + 0.3 && t < GIVE + 0.25
    const holdStar = t > T_GIVE + 0.2 && t < STICK
    const aPose: SidePose = t < GIVE - 0.2 ? poseAt(t, [[0, { ...SIT_LEGS, armN: [70, 40], armF: [60, 50] }], [DROP - 0.1, { ...SIT_LEGS, armN: [70, 40], armF: [60, 50] }], [DROP + 0.1, { ...SIT_LEGS, armN: [40, 20], armF: [60, 50] }]]) : t < THANK + 0.6 ? aReach : t > STICK + 0.4 ? { ...CLAP(t), ...SIT_LEGS } : { ...SIT_LEGS, armN: [40, 50] as [number, number], armF: [34, 50] as [number, number] }
    const aHold = t > GIVE + 0.25 && t < THANK + 0.6
    const tPose = tWalk ? tg.pose(t) : poseAt(t, [[0, STAND], [T_GIVE - 0.4, STAND], [T_GIVE, tHand], [T_GIVE + 0.3, tHand], [T_GIVE + 0.7, STAND]])
    const praise = t > STICK ? 1 : 0
    const zoom = ease.back(seg(t, STICK + 0.2, STICK + 0.55)) * (1 - seg(t, 9.6, 9.9))
    const top = (seated ? meY - (headH(me) - 22) : Y - headH(me))
    return (
      <g>
        <KidClass praise={praise} board={<g fill="#FFFFFF"><text x="70" y="22" textAnchor="middle" fontSize="9">오늘의 약속</text><text x="70" y="40" textAnchor="middle" fontSize="7">친구를 도와줘요</text></g>} />
        <Actor c={KID_TEACHER} x={tX} y={Y} pose={tPose} expr={t > SEE ? 'happy' : 'normal'} holding={t < T_GIVE + 0.2 ? <path d={STAR} transform="scale(1.1)" fill="#F2C230" stroke={INK} strokeWidth="0.6" /> : undefined} />
        <SchoolChair x={A_X + 4} y={Y} h={F.seat} />
        <Actor c={a} x={A_X} y={Y - la} flip pose={aPose} expr={t > GIVE ? 'happy' : t > DROP ? 'surprised' : 'normal'} noCane holding={aHold ? <Eraser /> : undefined} />
        <KidDesk x={deskA} y={Y} h={F.desk} />
        {t < GIVE + 0.25 && !holdEraser && <g transform={`translate(${er[0]} ${er[1]}) rotate(${t > DROP ? (t - DROP) * 400 * (1 - seg(t, DROP + 0.4, DROP + 1.1)) : 0})`}><Eraser /></g>}
        <SchoolChair x={SEAT_X + 4} y={Y} h={F.seat} />
        <Actor c={me} x={meX} y={meY} flip={meFlip} pose={mePose} expr={t > T_GIVE ? 'happy' : 'normal'} noCane holding={holdEraser ? <Eraser /> : holdStar ? <path d={STAR} transform="scale(1.1)" fill="#F2C230" stroke={INK} strokeWidth="0.6" /> : undefined} />
        <KidDesk x={SEAT_X - 22} y={Y} h={F.desk} />
        <Exclaim t={t} t0={SEE} x={tX + 8} y={Y - headH(KID_TEACHER) - 4} />
        {/* 칭찬판 크게 (칠판 위): 내 줄에 별 하나 더 */}
        {zoom > 0.01 && <g transform={`translate(60 50) scale(${zoom * 0.88})`}>
          <rect x="-62" y="-32" width="124" height="64" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
          <rect x="-62" y="-32" width="124" height="13" rx="4" fill="#F28CB1" /><text y="-22" textAnchor="middle" fontSize="8" fill="#fff">칭찬 스티커</text>
          {[0, 1, 2].map((r) => <g key={r}><rect x="-58" y={-15 + r * 15} width="20" height="11" fill={r === 2 ? '#FFE08A' : '#FFF3C0'} stroke={INK} strokeWidth="0.6" /><text x="-48" y={-7 + r * 15} textAnchor="middle" fontSize="6.4" fill={INK}>{['지우', '하준', '나'][r]}</text>{Array.from({ length: r === 2 ? 5 : [6, 3][r] }, (_, i) => <path key={i} transform={`translate(${-30 + i * 11} ${-9.5 + r * 15}) scale(${r === 2 && i === 4 ? 1.2 * ease.back(seg(t, STICK + 0.4, STICK + 0.8)) : 1.1})`} d={STAR} fill={['#F2C230', '#E0533F', '#5E8FC9'][r]} stroke={INK} strokeWidth="0.5" />)}</g>)}
        </g>}
        {[0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={STICK + 0.5 + d} x={60 + 0.88 * 14 + i * 9} y={50 + 18 - 6 * i} s={0.8} />)}
        {[0, 0.2].map((d, i) => <Sparkle key={`b${i}`} t={t} t0={STICK + d} x={slotX - 4 + i * 8} y={slotY - 4} s={0.6} />)}
        <Bubble t={t} t0={DROP + 0.3} t1={PICK - 0.3} at={A_X} tail="right" y={Y - la - (headH(a) - 22) - 12} text="앗, 지우개!" />
        <Bubble t={t} t0={GIVE - 0.2} t1={THANK} at={meX} y={top - 12} text="여기 있어!" />
        <Bubble t={t} t0={THANK} t1={SEE + 0.8} at={A_X} tail="right" y={Y - la - (headH(a) - 22) - 12} text="고마워!" />
        <Bubble t={t} t0={SEE + 0.8} t1={GO} at={tX} y={Y - headH(KID_TEACHER) - 12} text="착하구나! 칭찬 스티커!" size={12} />
        <Bubble t={t} t0={STICK + 0.6} t1={9.9} at={meX + 12} tail="right" size={11} y={top - 10} text="헤헤, 하나 더!" />
      </g>
    )
  },
}

// ── 줄넘기 2단 뛰기 ──
// 앞모습: 두 손에 손잡이, 줄이 머리 위 → 앞 → 발밑 → 뒤로 돌고 줄이 발밑을 지날 때 폴짝 (8차: 줄이 거의 안 보이고 뛰는 게 없었음)
// → 2단 시도: 발에 걸림 "앗!" → 친구 "다시 해 봐!" → 높이 뛰며 줄이 두 번 (잔상) "휙휙!" → 만세 "됐다! 2단 뛰기!" · 친구 박수
export const jumpRope: SceneDef = {
  id: 'jumpRope', dur: 9.5, still: 6.2,
  draw: (t, cast) => {
    const me = cast[0], a = pal(cast, 1)
    const TRY = 2.4, CAUGHT = 2.9, RESET = 4.1, BIG = 5.7, LAND = 6.3, YAY = 6.5
    const ME_X = 140, A_X = 250, SZ = 60
    // 줄 각도 φ (0 = 머리 위, π = 발밑) · 뛰는 높이
    let phi = 0, jump = 0
    if (t < TRY) { phi = 2.5 * Math.PI * t; jump = 6 * Math.max(0, -Math.cos(phi)) ** 1.5 }
    else if (t < CAUGHT) { const k = seg(t, TRY, CAUGHT); phi = 3 * Math.PI * k; jump = 13 * Math.sin(Math.PI * k) }
    else if (t < RESET) { phi = Math.PI }
    else if (t < RESET + 0.3) { phi = Math.PI * (1 - seg(t, RESET, RESET + 0.3)) }
    else if (t < BIG) { phi = 2.5 * Math.PI * (t - RESET - 0.3); jump = 6 * Math.max(0, -Math.cos(phi)) ** 1.5 }
    else if (t < LAND) { const k = seg(t, BIG, LAND); phi = 4 * Math.PI * k; jump = 24 * Math.sin(Math.PI * k) }
    else phi = Math.PI
    const y = GROUND - jump
    const hh = headH(me, SZ), top = y - hh
    const done = t > YAY
    const arms = done ? 'up' : 'down'
    const L = frontHandAt(me, ME_X, y, 'l', arms, SZ), R = frontHandAt(me, ME_X, y, 'r', arms, SZ)
    const hy = (L[1] + R[1]) / 2
    const ropeAt = (p: number, op = 1, w = 2.6) => {
      const hi = top - 8, lo = GROUND + 3
      const c = (hi + lo) / 2, amp = (lo - hi) / 2
      let apex = c - amp * Math.cos(p)
      if (t > CAUGHT && t < RESET) apex = GROUND + 1 // 발에 걸려 바닥에
      const cy = apex
      // 8차: 줄이 몸에 너무 붙었음 → 양옆으로 넉넉히 벌어진 고리 (손 → 바깥 → 꼭대기/바닥 → 바깥 → 손)
      const ww = 30
      const c2 = (cy - hy) * 0.75 + hy
      return <path d={`M${L[0]} ${L[1]} C${ME_X - ww} ${c2} ${ME_X - ww * 0.7} ${cy} ${ME_X} ${cy} C${ME_X + ww * 0.7} ${cy} ${ME_X + ww} ${c2} ${R[0]} ${R[1]}`} stroke="#E0533F" strokeWidth={w} fill="none" opacity={op} strokeLinecap="round" />
    }
    const front = Math.sin(phi) > 0
    const ghosts = t > BIG && t < LAND ? [0.6, 1.2] : []
    const handle = (p: [number, number]) => <rect x={p[0] - 1.8} y={p[1] - 5} width="3.6" height="8" rx="1.6" fill="#F2C230" stroke={INK} strokeWidth="0.8" />
    const expr = pick<Expr>(t, [[0, 'happy'], [CAUGHT, 'surprised'], [RESET, 'normal'], [BIG, 'surprised'], [LAND, 'happy']])
    return (
      <g>
        <SchoolYard dusk={0} />
        <Actor c={a} x={A_X} flip pose={t > YAY ? CLAP(t) : t > CAUGHT + 0.6 && t < RESET + 0.6 ? { ...STAND, armN: [70, 40] } : STAND} expr={t > CAUGHT && t < RESET ? 'normal' : 'happy'} noCane />
        <ellipse cx={ME_X} cy={GROUND + 1} rx={14 - jump * 0.2} ry="3.4" fill="rgba(42,33,24,0.18)" />
        {done ? ropeAt(Math.PI, 1) : <>{ghosts.map((g2, i) => <g key={i}>{ropeAt(phi - g2, 0.25, 2)}</g>)}{!front && ropeAt(phi)}</>}
        <FrontActor c={me} x={ME_X} y={y} size={SZ} expr={expr} pose={done ? 'up' : 'idle'} noShadow />
        {!done && front && ropeAt(phi)}
        {handle(L)}{handle(R)}
        <Bang t={t} t0={BIG + 0.15} x={ME_X + 48} y={top + 30} text="휙휙!" size={13} color="#E0533F" dur={0.8} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={YAY + d} x={ME_X - 16 + i * 16} y={top - 6} />)}
        <Bubble t={t} t0={CAUGHT} t1={CAUGHT + 0.9} at={ME_X} y={top - 12} text="앗!" />
        <Bubble t={t} t0={CAUGHT + 0.9} t1={RESET + 0.6} at={A_X} tail="right" y={GROUND - headH(a) - 12} text="다시 해 봐!" />
        <Bubble t={t} t0={YAY + 0.1} t1={9.4} at={ME_X} y={GROUND - hh - 12} text="됐다! 2단 뛰기!" size={12} />
      </g>
    )
  },
}
