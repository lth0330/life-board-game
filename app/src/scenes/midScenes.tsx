// 2차 콘티 묶음 C — 중년·노년 장면 11개 (11-30, docs/17-scene-plan.md)
// 배우자와 여행 · 자녀 대성공(배너) · 건강검진 재검 · 배가 나옴 · 마라톤 완주 · 동기가 먼저 승진 · 골프 시작 · 조카 학원비 이야기 · 법적 공방(배너) · 거래처 부도 · 사탕 나눠 주기
// 11-30 8차 (사용자: 기준 미달) 다시 만듦: 물건은 손에서 손으로(aimArm), TV는 TV장 위에(공중에 뜨지 않게), 골프채는 팔 방향대로 휘두름,
// 배는 몸통 앞에 붙은 볼록한 배(bodyAt), 메달은 목에 걸어 줌, 서서 차 마시지 않고 상 앞에 앉기, 종이가 얼굴을 가리지 않게
import { Actor, FrontActor, GROUND, headH, partnerOf, type Cast, type SceneDef } from './Stage'
import { Bathroom, CheckupRoom, Courtroom, FinishArch, GolfRange, HeightScale } from './Backdrops11'
import { Seaside } from './Backdrops10'
import { CeoOffice, MeetingRoom } from './Backdrops6'
import { HanokRoom } from './Backdrops9'
import { Riverside } from './Backdrops7'
import { FamilyLiving } from './Backdrops13'
import { Phone, SideSofa } from './Props2'
import { Bouquet } from './Props3'
import { PaperZoom } from './Props5'
import { Cushion, LowTable, SideChair, TeaCup } from './Props4'
import { Stool } from './Props'
import { ParkBench } from './Nature'
import { Bang, Bubble, Hearts, Sparkle, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { Confetti, Flash } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { aimArm, bodyAt, CHEER, CLAP, earAt, frontHandAt, gaitOf, handAt, HOLD_HEAD, mouthAt, run, SIT_LEGS, sitLift, SLUMP, STAND } from './poses'
import { grandKids, grownKids, pal, SUIT } from './people'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

const DOCTOR: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#3A2A1A', top: 'shirt', topColor: '#CFE7F5', outer: 'gown', outerColor: '#FFFFFF', bottomColor: '#3A3A44', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 48 }
const JUDGE: Cast = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#A9AEB6', top: 'tie', topColor: '#FFFFFF', outer: 'gown', outerColor: '#2A2A3A', bottomColor: '#2A2A3A', shoes: 'loafers', shoesColor: '#2A2118', acc: 'glasses' }, age: 60 }
const OFFICIAL: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'pony', hairColor: '#2A1E17', top: 'sport', topColor: '#F2A33A', bottom: 'track', bottomColor: '#2E4A7A', shoes: 'sneakers', shoesColor: '#FFFFFF', hat: 'cap', hatColor: '#F2A33A' }, age: 30 }

/** 머리 꼭대기 y (앉거나 숙인 자세도) */
const headTop = (c: Cast, pose: SidePose, x: number, y: number, flip = false) => mouthAt(c, pose, x, y, flip)[1] - headH(c) * 0.36
/** 두 손을 한 점(물건)에 */
const bothHands = (c: Cast, p: SidePose, x: number, y: number, flip: boolean, at: [number, number]) => aimArm(c, aimArm(c, p, x, y, flip, at), x, y, flip, [at[0] + (flip ? 2 : -2), at[1] + 1], true)

// ── 배우자와 여행 ──
// 캐리어 손잡이를 잡고 둘이 바닷가로 → 캐리어를 세워 둠 → 배우자가 막대기로 모래에 하트 → 둘이 붙어 셀카 '찰칵'
// → 노을: 둘이 나란히 바다를 바라보는 뒷모습 「우리 또 오자」 (8차: 바다가 갑자기 분홍, 짐이 멀리 떨어져 있었음)
export const coupleTrip: SceneDef = {
  id: 'coupleTrip', dur: 11, still: 5.6,
  draw: (t, cast) => {
    const me = cast[0], pa = partnerOf(me)
    const STOP = 2.4, DRAW = 2.9, PHOTO = 4.8, SNAP = 5.6, SUNSET = 6.8, BACK = 7.6
    const Y = GROUND, g = gaitOf(me)
    const meX = keys(t, [[0, -88], [STOP, 98]], ease.linear), paX0 = meX + 70 // 12-28: 둘 사이를 벌려 얼굴이 겹치지 않게
    const walking = t < STOP
    const PA_X = 168
    const pull = (tt: number): SidePose => ({ ...g.pose(tt), armF: [-34, 8] })
    const heartAt: [number, number] = [140, Y + 10]
    const drawPath = seg(t, DRAW + 0.3, PHOTO - 0.5)
    const hp = (k: number): [number, number] => { const a = k * Math.PI * 2; return [heartAt[0] + 7 * Math.sin(a) ** 3, heartAt[1] - (6 * Math.cos(a) - 2.4 * Math.cos(2 * a) - Math.cos(3 * a))] }
    const tip = hp(drawPath)
    const drawP = aimArm(pa, { ...STAND, lean: 40, head: 26, legN: [30, 40, 0], legF: [24, 36, 0] }, PA_X, Y, true, [tip[0] + 6, tip[1] - 14])
    const selfie = aimArm(me, { ...STAND, head: -14 }, 124, Y, true, [124 - headH(me) * 0.42, Y - headH(me) * 1.02])
    const mePose: SidePose = walking ? pull(t) : poseAt(t, [[STOP, STAND], [PHOTO - 0.5, STAND], [PHOTO, selfie], [SNAP + 0.8, selfie], [SUNSET, STAND]])
    const meXX = t < PHOTO - 0.5 ? meX : keys(t, [[PHOTO - 0.5, 98], [PHOTO, 124]], ease.inOut)
    const paPose: SidePose = walking ? pull(t + 0.3) : poseAt(t, [[STOP, STAND], [DRAW, drawP], [PHOTO - 0.5, drawP], [PHOTO, { ...STAND, lean: -8, head: -10 }], [SUNSET, STAND]])
    const paX = walking ? paX0 : t < PHOTO - 0.5 ? PA_X : keys(t, [[PHOTO - 0.5, PA_X], [PHOTO, 162]], ease.inOut)
    const sunset = seg(t, SUNSET - 0.6, BACK + 1)
    const top = Y - headH(me)
    const sc = (x: number, yy: number, c: string, tilt = 0) => <g transform={`translate(${x} ${yy}) rotate(${tilt})`}><path d="M-2 0 V11 M2 0 V11" stroke="#5A5E66" strokeWidth="1.3" /><rect x="-4" y="-1" width="8" height="2.2" rx="1" fill="#3A3A44" /><rect x="-8" y="11" width="16" height="22" rx="3" fill={c} stroke={INK} strokeWidth="1.1" /><circle cx="-4.6" cy="34" r="1.6" fill={INK} /><circle cx="4.6" cy="34" r="1.6" fill={INK} /></g>
    const mh = handAt(me, mePose, meXX, Y, false, true), ph = handAt(pa, paPose, paX, Y, false, true)
    const hand = handAt(pa, paPose, PA_X, Y, true)
    if (t > BACK) {
      // 노을 앞 뒷모습: 나란히 바다를 봄 (캐리어는 옆에)
      return (
        <g>
          <Seaside sunset={1} t={t} />
          {sc(62, Y - 33, '#5E8FC9')}{sc(222, Y - 33, '#F7A3C0')}
          <FrontActor c={me} x={132} y={Y + 4} size={62} back />
          <FrontActor c={pa} x={174} y={Y + 4} size={62} back />
          <Hearts t={t} t0={BACK + 0.4} x={153} y={Y - headH(me) - 2} n={3} />
          <Bubble t={t} t0={BACK + 0.6} t1={10.9} at={170} tail="right" y={Y - headH(pa) - 14} text="우리 또 오자" />
        </g>
      )
    }
    return (
      <g>
        <Seaside sunset={sunset} t={t} />
        {/* 모래 위 하트 (막대기 끝이 지나간 만큼) */}
        {drawPath > 0 && <path d={Array.from({ length: Math.max(2, Math.ceil(drawPath * 40)) }, (_, i) => { const p = hp(i / 40); return `${i ? 'L' : 'M'}${p[0]} ${p[1]}` }).join(' ')} fill="none" stroke="#B8956A" strokeWidth="1.6" strokeLinecap="round" />}
        {walking ? sc(mh[0], mh[1], '#5E8FC9', -24) : sc(62, Y - 33, '#5E8FC9')}
        {walking ? sc(ph[0], ph[1], '#F7A3C0', -24) : sc(222, Y - 33, '#F7A3C0')}
        <Actor c={pa} x={paX} flip={!walking} pose={paPose} expr="happy" />
        {t > DRAW && t < PHOTO - 0.5 && <path d={`M${hand[0]} ${hand[1]} L${tip[0]} ${tip[1]}`} stroke="#8A5A34" strokeWidth="1.8" strokeLinecap="round" />}
        <Actor c={me} x={meXX} flip={t > PHOTO - 0.1} pose={mePose} expr={t > SNAP - 0.3 ? 'tease' : 'happy'} noCane caneLean holding={t > PHOTO && t < SUNSET - 0.2 ? <g transform="rotate(180) translate(0 -4)"><Phone /></g> : undefined} />
        <Flash t={t} t0={SNAP} power={0.5} />
        <Bang t={t} t0={SNAP} x={meXX - 44} y={top - 8} text="찰칵" size={12} color="#5E8FC9" dur={0.7} />
        <Bubble t={t} t0={0.6} t1={STOP} at={Math.max(30, meX)} y={top - 12} text="바다다~!" />
        <Bubble t={t} t0={DRAW + 0.4} t1={PHOTO - 0.4} at={PA_X} tail="right" y={Y - headH(pa) - 12} text="짠, 하트~" />
        <Bubble t={t} t0={PHOTO} t1={SNAP + 0.6} at={meXX + 10} y={top - 12} text="자, 김치~" />
      </g>
    )
  },
}

// ── 자녀 대성공 (배너) ──
// 부모님 집 거실, 소파에서 TV(TV장 위)를 봄 → 뉴스에 다 큰 자녀가 '올해의 청년상' 인터뷰 → 몸을 앞으로 깜짝
// → 화면 속 「엄마 아빠, 고마워요!」 → 눈물 닦기 「우리 애가…!」 → 박수 「장하다, 장해!」 (8차: TV가 공중에 갑자기 떴음)
export const kidSuccess: SceneDef = {
  id: 'kidSuccess', dur: 10, still: 4.6,
  draw: (t, cast) => {
    const me = cast[0], [kid] = grownKids(me)
    const NEWS = 1.6, SAY = 3.8, TEARS = 5.8, CLAP_T = 7.4
    const ME_X = 80, Y = GROUND - 4
    const lift = sitLift(me, 30)
    const watch: SidePose = { ...SIT_LEGS, lean: -4, head: 0, armN: [30, 50], armF: [24, 50] }
    const lean: SidePose = { ...SIT_LEGS, lean: 22, head: -4, armN: [60, 30], armF: [54, 34] }
    const wp: SidePose = { ...SIT_LEGS, lean: 8, head: 8, armF: [30, 50] }
    const wm = mouthAt(me, wp, ME_X, Y - lift)
    const wipe = aimArm(me, wp, ME_X, Y - lift, false, [wm[0] - 2, wm[1] - 8])
    const pose = poseAt(t, [[0, watch], [NEWS, watch], [NEWS + 0.6, lean], [TEARS, lean], [TEARS + 0.3, wipe], [CLAP_T - 0.2, wipe], [CLAP_T, { ...CLAP(t), ...SIT_LEGS }]])
    const expr = pick<Expr>(t, [[0, 'normal'], [NEWS + 0.5, 'surprised'], [TEARS, 'sad'], [CLAP_T, 'happy']])
    const top = headTop(me, pose, ME_X, Y - lift)
    const TX = 232, TY = Y - 40
    return (
      <g>
        <FamilyLiving />
        <SideSofa x={ME_X - 6} y={Y} color="#8A6A9A" pillow="#F2C230" />
        <Actor c={me} x={ME_X} y={Y - lift} pose={pose} expr={expr} noCane caneLean />
        {/* TV장 */}
        <g transform={`translate(${TX} ${Y})`}><rect x="-62" y="-40" width="124" height="40" rx="2" fill="#8A5A34" stroke={INK} strokeWidth="1.6" /><path d="M-62 -20 H62 M0 -40 V0" stroke={INK} strokeWidth="1" /><circle cx="-6" cy="-30" r="1.6" fill="#F2C230" /><circle cx="6" cy="-30" r="1.6" fill="#F2C230" /><rect x="-58" y="-44" width="116" height="4" fill="#A86B3C" stroke={INK} strokeWidth="1" /></g>
        {/* TV (TV장 위, 화면에 뉴스) */}
        <g transform={`translate(${TX} ${TY})`}>
          <path d="M-8 -4 V-10 M8 -4 V-10 M-18 -4 H18" stroke="#2A2A2A" strokeWidth="3" />
          <rect x="-64" y="-86" width="128" height="76" rx="3" fill="#2A2A2A" stroke={INK} strokeWidth="2" />
          <clipPath id="ks-tv"><rect x="-58" y="-80" width="116" height="64" /></clipPath>
          <g clipPath="url(#ks-tv)">
            {t < NEWS
              ? <g><rect x="-58" y="-80" width="116" height="64" fill="#3E5A7A" /><text y="-46" textAnchor="middle" fontSize="9" fill="#FFFFFF">9시 뉴스</text></g>
              : <g><rect x="-58" y="-80" width="116" height="64" fill="#CFE7F5" /><path d="M-58 -40 H58" stroke="#B9D6EA" strokeWidth="18" /><FrontActor c={kid} x={-6} y={10} size={50} expr="happy" pose={t > SAY && t < TEARS ? 'up' : 'idle'} /><rect x="30" y="-76" width="24" height="20" rx="2" fill="#F2C230" stroke={INK} strokeWidth="0.8" /><text x="42" y="-63" textAnchor="middle" fontSize="6" fill="#8A5A34">상</text></g>}
            {t > NEWS && <><rect x="-58" y="-30" width="116" height="14" fill="#2E6FD8" /><text x="-54" y="-20" fontSize="7" fill="#FFFFFF">올해의 청년상 · 우리 아이</text><rect x="-58" y="-80" width="22" height="9" fill="#E0533F" /><text x="-47" y="-73.4" textAnchor="middle" fontSize="5.6" fill="#fff">뉴스</text></>}
          </g>
        </g>
        {t > TEARS && t < CLAP_T && <Sweat t={t} t0={TEARS} x={ME_X + 14} y={top + 22} dur={1.4} />}
        <Exclaim t={t} t0={NEWS + 0.4} x={ME_X + 6} y={top - 4} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={CLAP_T + d} x={ME_X - 10 + i * 14} y={top - 6} />)}
        <Bubble t={t} t0={SAY} t1={TEARS} at={TX - 6} y={TY - 98} text="엄마 아빠, 고마워요!" size={12} />
        <Bubble t={t} t0={TEARS + 0.2} t1={CLAP_T} at={ME_X} y={top - 12} text="우리 애가…!" />
        <Bubble t={t} t0={CLAP_T + 0.2} t1={9.9} at={ME_X} y={top - 12} text="장하다, 장해!" />
      </g>
    )
  },
}

// ── 건강검진 재검 ──
// 검진복 입고 키·몸무게 → 의사 책상 앞 의자에 앉음 → 의사가 결과지를 보며 「음… 재검 받으셔야겠어요」 → 결과지를 건네받음
// → 결과지 크게 '재검' 빨간 도장 → 땀 「설마…」 (보험 있으면 「보험 들어 놔서 다행이다」) (8차: 의사가 내민 종이를 안 받았음)
export const checkup: SceneDef = {
  id: 'checkup', dur: 10, still: 5.4,
  draw: (t, cast, text) => {
    const me: Cast = { ...cast[0], outfit: { ...cast[0].outfit, outer: 'none', top: 'shirt', topColor: '#BFD8EE', bottom: 'pants', bottomColor: '#BFD8EE', acc: 'none' } }
    const insured = /보험/.test(text)
    const MEAS = 0.5, OFF = 2.0, SIT = 2.9, SAY = 3.3, GIVE = 4.8, ZOOM = 5.4, REACT = 7.0
    const Y = GROUND, SCALE_X = 60, STOOL_X = 132, DOC_X = 262, DESK_X = 200
    const g = gaitOf(me)
    const lift = sitLift(me, 26), ld = sitLift(DOCTOR, 30)
    const onScale = t < OFF
    const seated = t > SIT
    const meX = onScale ? SCALE_X : seated ? STOOL_X : keys(t, [[OFF, SCALE_X], [SIT, STOOL_X]], ease.linear)
    const meY = onScale ? Y - 6 : seated ? Y - lift : Y
    const sit: SidePose = { ...SIT_LEGS, lean: 4, armN: [40, 50], armF: [34, 50] }
    const meet: [number, number] = [DESK_X - 6, Y - lift - headH(me) * 0.32]
    const take = aimArm(me, { ...sit, lean: 10 }, STOOL_X, Y - lift, false, meet)
    const read = bothHands(me, { ...sit, head: 18 }, STOOL_X, Y - lift, false, [STOOL_X + 20, Y - lift - (headH(me) - 22) * 0.62])
    const react: SidePose = insured ? aimArm(me, { ...sit, head: -4 }, STOOL_X, Y - lift, false, [STOOL_X + 8, Y - lift - (headH(me) - 22) * 0.55]) : { ...HOLD_HEAD(t), ...SIT_LEGS }
    const pose: SidePose = onScale ? STAND : !seated ? g.pose(t) : poseAt(t, [[SIT, sit], [GIVE - 0.3, sit], [GIVE, take], [GIVE + 0.3, take], [GIVE + 0.7, read], [REACT, read], [REACT + 0.3, react]])
    const docSit: SidePose = { ...SIT_LEGS, lean: 6, head: 10 }
    const docRead = bothHands(DOCTOR, docSit, DOC_X, Y - ld, true, [DOC_X - 22, Y - ld - (headH(DOCTOR) - 22) * 0.6])
    const docGive = aimArm(DOCTOR, { ...docSit, lean: 16 }, DOC_X, Y - ld, true, [meet[0] + 4, meet[1]])
    const docPose = poseAt(t, [[0, docSit], [SAY - 0.4, docSit], [SAY, docRead], [GIVE - 0.3, docRead], [GIVE, docGive], [GIVE + 0.3, docGive], [GIVE + 0.7, docSit]])
    const expr = pick<Expr>(t, [[0, 'normal'], [ZOOM + 0.4, 'surprised'], [REACT, insured ? 'happy' : 'sad']])
    const zoom = ease.back(seg(t, ZOOM, ZOOM + 0.35)) * (1 - seg(t, REACT - 0.3, REACT))
    const top = headTop(me, pose, meX, meY)
    const sheet = <g transform="translate(0 2)"><rect x="-8" y="-12" width="16" height="20" rx="1" fill="#FFFDF7" stroke={INK} strokeWidth="0.9" />{[-8, -5, -2].map((ly) => <path key={ly} d={`M-6 ${ly} h12`} stroke="#B8B2AA" strokeWidth="0.6" />)}<circle cx="3" cy="3" r="3" fill="none" stroke="#E0533F" strokeWidth="0.8" /></g>
    const mine = t > GIVE + 0.15
    return (
      <g>
        <CheckupRoom />
        <HeightScale x={SCALE_X} y={Y} num={t > MEAS + 0.4 ? '172.4' : '---'} />
        {/* 의사 의자 · 책상 (모니터는 의사 쪽) */}
        <SideChair x={DOC_X + 6} y={Y} h={30} color="#5A6A7A" back="right" />
        <Actor c={DOCTOR} x={DOC_X} y={Y - ld} flip pose={docPose} expr={t > SAY ? 'normal' : 'happy'} holding={!mine && t > SAY - 0.4 ? sheet : undefined} />
        <g transform={`translate(${DESK_X} ${Y})`}><rect x="-30" y="-40" width="60" height="5" rx="1.5" fill="#E8E2D8" stroke={INK} strokeWidth="1.6" /><path d="M-26 -35 V0 M26 -35 V0" stroke={INK} strokeWidth="3" /><path d="M18 -40 V-46 M12 -46 H24" stroke="#2A2A2A" strokeWidth="2.4" /><path d="M10 -76 L28 -80 V-48 L10 -46Z" fill="#2A2A2A" stroke={INK} strokeWidth="1.2" /><path d="M12 -74 L26 -77 V-50 L12 -48Z" fill="#BFE6F7" /><rect x="-20" y="-44" width="14" height="4" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" /></g>
        {!onScale && <Stool x={STOOL_X + 2} y={Y} h={26} color="#7FB7A0" />}
        <Actor c={me} x={meX} y={meY} pose={pose} expr={expr} noCane caneLean holding={mine && t < REACT + 0.2 ? sheet : undefined} />
        <PaperZoom x={86} y={80} k={zoom} title="건강검진 결과" rows={[['혈압', '높음'], ['간 수치', '주의'], ['혈당', '정상']]} total="재검" totalLabel="판정" />
        {t > REACT && !insured && <Sweat t={t} t0={REACT} x={meX + 18} y={top + 14} dur={2} />}
        <Bubble t={t} t0={SAY} t1={GIVE + 0.6} at={DOC_X} tail="right" y={Y - ld - (headH(DOCTOR) - 22) - 12} text="음… 재검 받으셔야겠어요" size={11} />
        <Bubble t={t} t0={REACT + 0.2} t1={9.9} at={meX} y={top - 12} text={insured ? '보험 들어 놔서 다행이다' : '설마…'} size={12} />
      </g>
    )
  },
}

// ── 배가 나오기 시작했다 ──
// 욕실에서 바지 단추를 잠그려는데 안 잠김 → 단추가 '팅!' 튕겨 나감 「어? 단추가…」 → 체중계에 올라가니 숫자가 쑥쑥 (크게 70.5kg ▲5)
// → 내려와 볼록 나온 배를 툭툭 (출렁) → 「…내일부터 운동」 (8차: 파란 공 같은 배 · 너무 작은 체중계)
export const belly: SceneDef = {
  id: 'belly', dur: 9, still: 5,
  draw: (t, cast) => {
    const me = cast[0]
    const POP = 1.3, STEP = 2.6, READ = 3.2, OFF = 4.8, PAT = 5.6, SIGH = 6.8
    const Y = GROUND, ME0 = 86, SC_X = 200
    const g = gaitOf(me)
    const meX = t < STEP ? ME0 : t < STEP + 0.6 ? keys(t, [[STEP, ME0], [STEP + 0.6, SC_X]], ease.linear) : t < OFF ? SC_X : keys(t, [[OFF, SC_X], [OFF + 0.6, 132]], ease.linear)
    const walking = (t > STEP && t < STEP + 0.6) || (t > OFF && t < OFF + 0.6)
    const onScale = t > STEP + 0.6 && t < OFF
    const meY = onScale ? Y - 5 : Y
    const flip = t > OFF
    const waist = bodyAt(me, STAND, 62, 112, ME0, Y)
    const button = (tt: number): SidePose => bothHands(me, { ...STAND, head: 26 }, ME0, Y, false, [waist[0] + 1 + Math.sin(tt * 14), waist[1] - 1])
    const look: SidePose = { ...STAND, head: 26 }
    const belly0 = bodyAt(me, STAND, 64, 106, 132, Y, true)
    const pat = (tt: number): SidePose => aimArm(me, { ...STAND, head: 18 }, 132, Y, true, [belly0[0] - 8, belly0[1] + 2 * Math.sin(tt * 12)])
    const pose: SidePose = walking ? g.pose(t) : poseAt(t, [[0, button], [POP, button], [POP + 0.3, { ...STAND, head: 22, armN: [30, 70], armF: [26, 74] }], [STEP, STAND], [STEP + 0.6, look], [OFF, look], [OFF + 0.6, STAND], [PAT, pat], [SIGH - 0.2, pat], [SIGH, SLUMP]])
    const expr = pick<Expr>(t, [[0, 'normal'], [POP, 'surprised'], [READ + 0.8, 'surprised'], [PAT, 'sad']])
    const num = !onScale ? 0 : 65.5 * ease.out(seg(t, STEP + 0.6, READ + 0.8)) + 5 * ease.inOut(seg(t, READ + 0.3, READ + 1.2))
    const top = Y - headH(me)
    // 볼록 나온 배: 몸통 앞(배꼽 쪽)에 붙어 있음. 툭툭 치면 출렁
    const bp = bodyAt(me, pose, 61, 98, meX, meY, flip)
    const wob = t > PAT && t < SIGH ? 1 + 0.08 * Math.sin(t * 24) : 1
    const shirt = me.outfit.outer !== 'none' && me.outfit.outer !== 'vest' ? me.outfit.outerColor : me.outfit.topColor
    const dir = flip ? -1 : 1
    const btn = seg(t, POP, POP + 0.8)
    return (
      <g>
        <Bathroom />
        {/* 체중계 (발판 + 숫자 창) */}
        <g transform={`translate(${SC_X} ${Y})`}><rect x="-20" y="-6" width="40" height="6" rx="2.5" fill="#F7F9FB" stroke={INK} strokeWidth="1.4" /><rect x="-7" y="-5" width="14" height="4" rx="1" fill="#2A2A2A" /><text y="-1.8" textAnchor="middle" fontSize="3.4" fill="#7FFFA0">{num.toFixed(1)}</text></g>
        <Actor c={me} x={meX} y={meY} flip={flip} pose={pose} expr={expr} noCane />
        {/* 9차: 붙인 공 대신 가슴 아래부터 허리까지 몸 앞선이 둥글게 나온 배 (옷 색, 바깥 선만) */}
        {(() => { const p1 = bodyAt(me, pose, 59, 86, meX, meY, flip), p2 = bodyAt(me, pose, 61, 114, meX, meY, flip), c = bodyAt(me, pose, 61 + 13 * wob, 102, meX, meY, flip)
          const d = `M${p1[0]} ${p1[1]} Q${c[0]} ${c[1] - 6} ${c[0]} ${c[1]} Q${c[0]} ${c[1] + 8} ${p2[0]} ${p2[1]}`
          return <g><path d={`${d} Z`} fill={shirt} /><path d={d} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" /><path d={`M${(p1[0] + c[0]) / 2 + dir} ${c[1] - 5} q${dir * 2} 3 ${dir * 1} 6`} stroke="rgba(255,255,255,0.45)" strokeWidth="1.6" fill="none" strokeLinecap="round" /></g> })()}
        {/* 튕겨 나간 단추 */}
        {btn > 0 && btn < 1 && <circle cx={waist[0] + 4 + 40 * btn} cy={waist[1] - 30 * Math.sin(btn * Math.PI) + 40 * btn * btn} r="2" fill="#C9A27A" stroke={INK} strokeWidth="0.7" />}
        <Bang t={t} t0={POP} x={waist[0] + 22} y={waist[1] - 16} text="팅!" size={12} dur={0.7} />
        {/* 체중계 숫자 크게 */}
        {onScale && <g transform="translate(262 52)"><rect x="-38" y="-18" width="76" height="34" rx="5" fill="#2A2A2A" stroke={INK} strokeWidth="1.8" /><text x="-4" y="7" textAnchor="middle" fontSize="16" fill="#7FFFA0">{num.toFixed(1)}</text><text x="26" y="7" textAnchor="middle" fontSize="8" fill="#7FFFA0">kg</text>{t > READ + 1 && <text x="0" y="28" textAnchor="middle" fontSize="9" fill="#E0533F">▲ 5kg</text>}</g>}
        <Exclaim t={t} t0={READ + 1} x={SC_X} y={top - 8} />
        <Bang t={t} t0={PAT + 0.2} x={bp[0] + dir * 26} y={bp[1] + 6} text="출렁" size={11} color="#5E8FC9" dur={0.8} />
        <Gloom t={t} t0={SIGH} x={meX} y={top - 22} />
        <Bubble t={t} t0={POP + 0.3} t1={STEP} at={ME0} y={top - 12} text="어? 단추가…" />
        <Bubble t={t} t0={SIGH + 0.2} t1={8.9} at={meX} y={top - 58} text="…내일부터 운동" />
      </g>
    )
  },
}

// ── 마라톤 완주 ──
// 번호표 달고 헉헉 달림, 울타리 뒤 친구 응원 「힘내! 거의 다 왔어!」 → 결승 테이프를 끊음 · 꽃가루 → 숨 고르기
// → 진행 요원이 다가와 메달을 목에 걸어 줌 → 메달을 들어 깨물며 「해냈다!」 (8차: 결승 아치 안에 사람들이 겹쳤음)
export const marathon: SceneDef = {
  id: 'marathon', dur: 10.5, still: 6.6,
  draw: (t, cast) => {
    // 9차: 원피스로 뛰면 옷이 이상해짐 → 마라톤 옷(운동복 상의 · 반바지 · 운동화)으로
    const me: Cast = { ...cast[0], outfit: { ...cast[0].outfit, top: 'sport', topColor: '#E0533F', outer: 'none', bottom: 'shorts', bottomColor: '#2A2A3A', shoes: 'sneakers', shoesColor: '#FFFFFF', acc: 'none', acc2: 'none', acc3: 'none', hat: 'none' } }
    const fan = pal(cast, 1)
    const TAPE = 4.2, MEDAL = 6.4, BITE = 7.8
    const ARCH = 190, STOP_X = 246, OFF_X = 292
    const Y = GROUND
    const meX = t < TAPE ? keys(t, [[0, -30], [TAPE, ARCH]], ease.linear) : keys(t, [[TAPE, ARCH], [TAPE + 0.9, STOP_X]], ease.out)
    const running = t < TAPE + 0.7
    const pant: SidePose = { ...STAND, lean: 26, head: -10, armN: [40, 4], armF: [30, 6] }
    const mouth = mouthAt(me, { ...STAND, head: -6 }, STOP_X, Y)
    const bite = aimArm(me, { ...STAND, head: -6 }, STOP_X, Y, false, [mouth[0] + 3, mouth[1] + 4])
    const pose: SidePose = running ? run(t * 0.8) : poseAt(t, [[TAPE + 0.7, pant], [MEDAL - 0.6, pant], [MEDAL - 0.2, { ...STAND, head: 6 }], [BITE, { ...STAND, head: 6 }], [BITE + 0.3, bite]])
    const expr = pick<Expr>(t, [[0, 'sad'], [TAPE, 'happy'], [BITE, 'tease']])
    const top = Y - headH(me)
    // 진행 요원: 메달을 들고 다가와 내 목에 걸어 줌
    const og = gaitOf(OFFICIAL)
    const oX = keys(t, [[MEDAL - 1.2, 340], [MEDAL - 0.4, OFF_X]], ease.linear)
    const oWalk = t > MEDAL - 1.2 && t < MEDAL - 0.4
    const neck = bodyAt(me, { ...STAND, head: 6 }, 52, 74, STOP_X, Y)
    const hang = bothHands(OFFICIAL, { ...STAND, lean: 14 }, OFF_X, Y, true, [neck[0] + 4, neck[1] - 6])
    const oPose = oWalk ? og.pose(t) : poseAt(t, [[MEDAL - 0.4, STAND], [MEDAL - 0.1, hang], [MEDAL + 0.3, hang], [MEDAL + 0.7, CLAP]])
    const worn = t > MEDAL + 0.15
    const medalDisc = (x: number, yy: number) => <g transform={`translate(${x} ${yy})`}><circle r="5" fill="#F2C230" stroke={INK} strokeWidth="1" /><circle r="3.2" fill="none" stroke="#C9A24A" strokeWidth="0.8" /><text y="1.8" textAnchor="middle" fontSize="4.4" fill="#8A5A34">완</text></g>
    // 목에 건 메달: 목 양쪽에서 가슴(깨물 땐 손)까지 리본
    const chest = bodyAt(me, pose, 58, 96, meX, Y)
    const hand = handAt(me, pose, meX, Y)
    const disc: [number, number] = t > BITE ? [hand[0], hand[1] - 3] : chest
    const nk = bodyAt(me, pose, 50, 74, meX, Y)
    const bib = bodyAt(me, pose, 58, 92, meX, Y)
    return (
      <g>
        <Riverside />
        {/* 응원 울타리 (뒤쪽) + 친구 */}
        {/* 응원하는 친구: 정면으로 두 팔을 번갈아 흔듦 (9차) */}
        <FrontActor c={fan} x={100} y={Y - 12} size={52} expr="happy" pose={t > TAPE ? 'up' : Math.floor(t * 3) % 2 ? 'left' : 'right'} />
        <g>{[20, 70, 120, 170].map((px) => <path key={px} d={`M${px} ${Y - 10} V${Y - 34}`} stroke="#9AA4AE" strokeWidth="2.4" />)}<path d={`M20 ${Y - 30} H170 M20 ${Y - 20} H170`} stroke="#E0533F" strokeWidth="1.6" /></g>
        <FinishArch x={ARCH} tape={t < TAPE} />
        {t > TAPE && t < TAPE + 2 && <path d={`M${ARCH - 40} ${Y - 40} q8 ${8 + seg(t, TAPE, TAPE + 0.6) * 20} 16 ${20 + seg(t, TAPE, TAPE + 0.6) * 10} M${ARCH + 40} ${Y - 40} q-8 ${8 + seg(t, TAPE, TAPE + 0.6) * 20} -16 ${20 + seg(t, TAPE, TAPE + 0.6) * 10}`} stroke="#E0533F" strokeWidth="2" strokeDasharray="6 3" fill="none" />}
        <Actor c={me} x={meX} pose={pose} expr={expr} noCane />
        {/* 번호표 (가슴) */}
        {!worn && <g transform={`translate(${bib[0]} ${bib[1]})`}><rect x="-5" y="-4" width="10" height="8" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><text y="2.4" textAnchor="middle" fontSize="4.4" fill="#E0533F">27</text></g>}
        {worn && <g><path d={`M${nk[0] - 4} ${nk[1]} L${disc[0]} ${disc[1] - 3} L${nk[0] + 5} ${nk[1] - 1}`} stroke="#2E6FD8" strokeWidth="1.8" fill="none" />{medalDisc(disc[0], disc[1])}</g>}
        {t > MEDAL - 1.2 && <Actor c={OFFICIAL} x={oX} flip pose={oPose} expr="happy" holding={!worn ? <g><path d="M-5 -14 L0 -4 L5 -14" stroke="#2E6FD8" strokeWidth="1.6" fill="none" />{medalDisc(0, 0)}</g> : undefined} />}
        {t < TAPE && <Sweat t={t} t0={1} x={meX - 16} y={top + 14} dur={3} />}
        <Confetti t={t} t0={TAPE} n={24} dur={2.6} />
        {[0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={BITE + 0.3 + d} x={disc[0] + 8 + i * 8} y={disc[1] - 8} />)}
        <Bubble t={t} t0={0.6} t1={TAPE - 0.8} at={100} tail="right" y={Y - 12 - headH(fan, 52) - 12} text="힘내! 거의 다 왔어!" size={12} />
        <Bubble t={t} t0={TAPE + 0.8} t1={MEDAL - 0.4} at={STOP_X} y={top - 12} text="헉헉… 완주다!" />
        <Bubble t={t} t0={MEDAL - 0.3} t1={BITE} at={OFF_X} tail="right" y={Y - headH(OFFICIAL) - 12} text="완주 축하드려요!" size={12} />
        <Bubble t={t} t0={BITE + 0.4} t1={10.4} at={STOP_X} y={top - 12} text="해냈다!" />
      </g>
    )
  },
}

// ── 동기가 먼저 승진 ──
// 회의실 화이트보드에 '인사 발령 · 과장 승진: 입사 동기' → 깜짝 「어…? 동기가 먼저?」 → 부장님이 동기에게 꽃다발을 손에서 손으로 → 「감사합니다!」
// → 나도 박수 치다가 표정이 굳음 · 먹구름 「…축하해」
export const colleaguePromo: SceneDef = {
  id: 'colleaguePromo', dur: 9.5, still: 4,
  draw: (t, cast) => {
    const me = cast[0], mate = SUIT[1], boss = SUIT[0], other = pal(cast, 1)
    const READ = 0.4, GIVE = 2.8, CLAP_T = 3.8, STIFF = 6.0
    const ME_X = 70, MATE_X = 222, BOSS_X = 280, Y = GROUND
    const pose = poseAt(t, [[0, { ...STAND, head: -12 }], [CLAP_T - 0.2, { ...STAND, head: -12 }], [CLAP_T, CLAP], [STIFF, CLAP], [STIFF + 0.3, { ...STAND, armN: [30, 60], armF: [24, 60] }]])
    const expr = pick<Expr>(t, [[0, 'normal'], [READ + 0.8, 'surprised'], [CLAP_T, 'happy'], [STIFF, 'sad']])
    const top = Y - headH(me)
    const meet: [number, number] = [(MATE_X + BOSS_X) / 2, Y - headH(mate) * 0.5]
    const bGive = aimArm(boss, { ...STAND, lean: 10 }, BOSS_X, Y, true, meet)
    const mTake = bothHands(mate, { ...STAND, lean: 6 }, MATE_X, Y, false, [meet[0] - 4, meet[1] + 2])
    const mHug = bothHands(mate, { ...STAND, head: -4 }, MATE_X, Y, false, [MATE_X + 10, Y - headH(mate) * 0.52])
    const bossPose = poseAt(t, [[0, STAND], [GIVE - 0.4, STAND], [GIVE, bGive], [GIVE + 0.4, bGive], [GIVE + 0.8, CLAP]])
    const matePose = poseAt(t, [[0, STAND], [GIVE - 0.4, STAND], [GIVE, mTake], [GIVE + 0.4, mTake], [GIVE + 0.8, mHug]])
    const mine = t > GIVE + 0.2
    return (
      <g>
        <MeetingRoom />
        {/* 화이트보드 위 인사 발령 종이 */}
        <g transform="translate(160 26)"><rect width="60" height="42" fill="#FFFDF5" stroke={INK} strokeWidth="1" /><rect width="60" height="10" fill="#C2452D" /><text x="30" y="8" textAnchor="middle" fontSize="6" fill="#fff">인사 발령</text><text x="30" y="22" textAnchor="middle" fontSize="6" fill={INK}>과장 승진</text><text x="30" y="34" textAnchor="middle" fontSize="6" fill={INK}>입사 동기 ○○○</text></g>
        <Actor c={other} x={142} pose={t > GIVE ? CLAP(t + 0.4) : STAND} expr="happy" />
        <Actor c={boss} x={BOSS_X} flip pose={bossPose} expr="happy" holding={!mine ? <Bouquet /> : undefined} />
        <Actor c={mate} x={MATE_X} pose={matePose} expr="happy" holding={mine ? <Bouquet /> : undefined} />
        <Actor c={me} x={ME_X} pose={pose} expr={expr} noCane />
        <Confetti t={t} t0={GIVE + 0.3} n={16} dur={2} />
        <Gloom t={t} t0={STIFF + 0.3} x={ME_X} y={top - 22} />
        <Bubble t={t} t0={READ + 0.8} t1={GIVE} at={ME_X} y={top - 12} text="어…? 동기가 먼저?" size={12} />
        <Bubble t={t} t0={GIVE - 0.3} t1={GIVE + 1} at={BOSS_X} tail="right" y={Y - headH(boss) - 12} text="승진 축하해!" size={12} />
        <Bubble t={t} t0={GIVE + 1} t1={STIFF} at={MATE_X} y={Y - headH(mate) - 12} text="감사합니다!" />
        <Bubble t={t} t0={STIFF + 0.4} t1={9.4} at={ME_X} y={top - 58} text="…축하해" />
      </g>
    )
  },
}

// ── 골프 시작 ──
// 새 골프 가방(가격표 180만) 옆 타석 → 공을 보고 자세 → 백스윙 · 휘두름: 골프채가 두 손에 쥐인 채 팔 방향대로 돈다 (8차: 채가 사라지고 자세가 이상했음)
// → 첫 번째는 공 위를 스침 '휙~' 「어? 헛스윙…」 → 두 번째 '딱!' 공이 멀리 → 「나이스 샷!」
export const golf: SceneDef = {
  id: 'golf', dur: 9.5, still: 5.2,
  draw: (t, cast) => {
    // 9차: 골프 옷(흰 모자 · 카라 티 · 면바지/치마 · 장갑)
    const me: Cast = { ...cast[0], outfit: { ...cast[0].outfit, hat: 'cap', hatColor: '#FFFFFF', top: 'shirt', topColor: '#BFE4F7', outer: 'none', bottom: cast[0].outfit.gender === 'f' ? 'skirt' : 'pants', bottomColor: '#F2E6CC', shoes: 'sneakers', shoesColor: '#FFFFFF', acc: 'none', acc2: 'none', acc3: 'none' } }
    const MISS = 2.0, HIT = 4.4, NICE = 6.2
    const ME_X = 116, Y = GROUND - 4
    const BALL: [number, number] = [ME_X + 30, Y - 6]
    const base: SidePose = { ...STAND, lean: 28, head: 26, legN: [10, 14, 0], legF: [6, 12, 0] }
    // 어깨 위치 → 공까지 거리로 팔+채 길이를 정함
    const S = bodyAt(me, base, 50, 79, ME_X, Y)
    const toBall = Math.hypot(BALL[0] - S[0], BALL[1] - S[1]), th0 = Math.atan2(BALL[0] - S[0], BALL[1] - S[1])
    const R = Math.min(22, toBall * 0.45), L = toBall - R
    // 스윙 각도 θ (0 = 아래, + = 앞): 자세 → 뒤로 높이 → 공 → 앞으로 높이
    const swingTh = (t0: number, tt: number) => {
      const k = seg(tt, t0 - 1.0, t0 + 0.5)
      if (k < 0.6) return th0 + (-2.5 - th0) * ease.inOut(k / 0.6)
      return -2.5 + 5.1 * ease.in((k - 0.6) / 0.4)
    }
    const th = t < MISS - 1.0 ? th0 : t < MISS + 0.5 ? swingTh(MISS, t) : t < HIT - 1.0 ? th0 : t < HIT + 0.5 ? swingTh(HIT, t) : 2.6
    const wrist = th < th0 ? -0.6 * Math.min(1, (th0 - th) / 2.5) : 0.5 * Math.min(1, (th - th0) / 2.5)
    const lift = t > MISS - 0.2 && t < MISS + 0.2 ? 5 : 0 // 첫 번째는 손이 살짝 떠서 공 위를 스침
    const H: [number, number] = [S[0] + R * Math.sin(th), S[1] + R * Math.cos(th) - lift]
    const head: [number, number] = [H[0] + L * Math.sin(th + wrist), H[1] + L * Math.cos(th + wrist)]
    const finish = seg(t, HIT + 0.1, HIT + 0.6) // 피니시: 몸을 펴고 뒷발 뒤꿈치를 듦
    const swingPose = bothHands(me, { ...base, head: 26 - 36 * finish, lean: 28 - 22 * finish, legF: [6 - 24 * finish, 12 + 40 * finish, 40 * finish] }, ME_X, Y, false, H)
    const pose = t > NICE ? CHEER(t) : swingPose
    const expr = pick<Expr>(t, [[0, 'normal'], [MISS + 0.2, 'surprised'], [HIT - 1, 'normal'], [HIT + 0.4, 'happy']])
    const top = Y - headH(me)
    const fly = seg(t, HIT, HIT + 1.6)
    return (
      <g>
        <GolfRange />
        {/* 새 골프 가방 (가격표) */}
        <g transform={`translate(32 ${Y})`}><rect x="-9" y="-46" width="18" height="46" rx="6" fill="#2E4A7A" stroke={INK} strokeWidth="1.2" /><rect x="-9" y="-30" width="18" height="6" fill="#F2C230" />{[-4, 0, 4].map((dx, i) => <g key={dx}><path d={`M${dx} -46 L${dx + i - 1} -58`} stroke="#9AA4AE" strokeWidth="1.6" /><rect x={dx + i - 3} y="-62" width="5" height="4" rx="1" fill="#3A3A44" /></g>)}<g transform="translate(10 -36) rotate(10)"><rect width="18" height="9" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" /><text x="9" y="6.6" textAnchor="middle" fontSize="4.6" fill="#E0533F">180만</text></g></g>
        {/* 공 (티 위) → 날아감 */}
        {t < HIT ? <g><path d={`M${BALL[0]} ${Y} V${BALL[1] + 2}`} stroke="#F2C230" strokeWidth="1.4" /><circle cx={BALL[0]} cy={BALL[1]} r="2.4" fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /></g>
          : fly < 1 && <g><circle cx={BALL[0] + fly * 180} cy={BALL[1] - Math.sin(fly * Math.PI) * 90} r={2.4 - fly} fill="#FFFFFF" stroke={INK} strokeWidth="0.6" /><path d={`M${BALL[0]} ${BALL[1]} Q${BALL[0] + fly * 90} ${BALL[1] - 100 * fly} ${BALL[0] + fly * 180} ${BALL[1] - Math.sin(fly * Math.PI) * 90}`} stroke="#FFFFFF" strokeWidth="1" strokeDasharray="3 3" fill="none" /></g>}
        <Actor c={me} x={ME_X} y={Y} pose={pose} expr={expr} noCane />
        {/* 골프채: 두 손 → 채 머리 (팔 방향대로) */}
        {t < NICE && <g strokeLinecap="round"><path d={`M${H[0]} ${H[1]} L${head[0]} ${head[1]}`} stroke={INK} strokeWidth="3.2" /><path d={`M${H[0]} ${H[1]} L${head[0]} ${head[1]}`} stroke="#C9CED6" strokeWidth="1.6" /><g transform={`translate(${head[0]} ${head[1]}) rotate(${-(th + wrist) * 57.3})`}><path d="M-1 -1 h7 v4 h-7z" fill="#3A3A44" stroke={INK} strokeWidth="0.8" /></g><circle cx={H[0]} cy={H[1]} r="3" fill="#FFFFFF" stroke={INK} strokeWidth="1" /></g>}
        {t > NICE && <g transform={`translate(${ME_X + 24} ${Y}) rotate(-78)`}><path d="M0 0 L36 0" stroke={INK} strokeWidth="3" /><path d="M0 0 L36 0" stroke="#C9CED6" strokeWidth="1.4" /><path d="M-1 -1 v5 h-6 v-4z" fill="#3A3A44" /></g>}
        <Bang t={t} t0={MISS} x={BALL[0] + 14} y={BALL[1] - 22} text="휙~" size={12} color="#9AA4AE" dur={0.7} />
        <Bang t={t} t0={HIT} x={BALL[0] + 16} y={BALL[1] - 26} text="딱!" size={15} color="#2E8A5A" dur={0.8} />
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={HIT + 1.4 + d} x={290 + i * 6} y={60 + i * 8} />)}
        <Bubble t={t} t0={MISS + 0.4} t1={HIT - 1.1} at={ME_X} y={top - 12} text="어? 헛스윙…" />
        <Bubble t={t} t0={NICE} t1={9.4} at={ME_X} y={top - 12} text="나이스 샷!" />
      </g>
    )
  },
}

// ── 조카 학원비 이야기 (자녀 없음) ──
// 명절 한옥 거실, 상(과일·전)을 사이에 두고 방석에 앉음 → 형제가 학원비 고지서를 가슴 앞에 들고 한숨 「학원비만 한 달에 이백이야…」
// → 나는 찻잔을 입에 대고 홀짝 「그렇게나…?」 → 뒤로 기대며 「(속으로) 나는 홀가분~」 (8차: 종이가 얼굴을 가리고 서서 차를 마셨음)
export const nephewTuition: SceneDef = {
  id: 'nephewTuition', dur: 10.5, still: 3.4,
  draw: (t, cast) => {
    const me = cast[0], sib = pal(cast, 1)
    const SIGH = 0.6, SIP = 3.6, THINK = 5.6
    const FLOOR = GROUND - 5, CUSH = FLOOR - 5
    const ME_X = 248, SIB_X = 74
    const sitFloor: SidePose = { lean: 4, head: 0, legN: [92, 160, 0], legF: [88, 158, 0], armN: [30, 50], armF: [24, 50] }
    const hipFix = (c: Cast, p: SidePose) => CUSH - bodyAt(c, p, 50, 113, 0, 0)[1]
    const sy = hipFix(sib, sitFloor), my = hipFix(me, sitFloor)
    const bill: [number, number] = [SIB_X + 18, mouthAt(sib, sitFloor, SIB_X, sy)[1] + headH(sib) * 0.12]
    const sibPose = bothHands(sib, { ...sitFloor, head: 22 }, SIB_X, sy, false, bill)
    const m0 = mouthAt(me, { ...sitFloor, head: -6 }, ME_X, my, true)
    const sip = aimArm(me, { ...sitFloor, head: -6 }, ME_X, my, true, [m0[0] - 2, m0[1] + 3])
    const holdCup = aimArm(me, { ...sitFloor }, ME_X, my, true, [ME_X - 16, m0[1] + headH(me) * 0.3])
    const relax: SidePose = { ...holdCup, lean: -12, head: -10 }
    const pose = poseAt(t, [[0, holdCup], [SIP - 0.3, holdCup], [SIP, sip], [SIP + 0.8, sip], [SIP + 1.1, holdCup], [THINK, holdCup], [THINK + 0.4, relax]])
    const top = headTop(me, pose, ME_X, my, true)
    const sTop = headTop(sib, sibPose, SIB_X, sy)
    return (
      <g>
        <HanokRoom />
        <Cushion x={SIB_X} y={FLOOR} c="#C2452D" w={30} />
        <Cushion x={ME_X} y={FLOOR} c="#2E6FD8" w={30} />
        <Actor c={sib} x={SIB_X} y={sy} pose={sibPose} expr="sad" noCane holding={<g transform="translate(2 2)"><rect x="-9" y="-12" width="18" height="16" rx="1" fill="#FFFDF7" stroke={INK} strokeWidth="0.9" /><text y="-6" textAnchor="middle" fontSize="3.6" fill="#C2452D">학원비</text><path d="M-6 -2 h12 M-6 1 h9" stroke="#B8B2AA" strokeWidth="0.6" /></g>} />
        <Actor c={me} x={ME_X} y={my} flip pose={pose} expr={t > THINK ? 'tease' : 'normal'} noCane holding={<g transform="scale(1.2)"><TeaCup t={t} /></g>} />
        {/* 명절 상: 과일·전 접시 */}
        <LowTable x={162} y={FLOOR} w={96} h={24} />
        <g transform={`translate(146 ${FLOOR - 24})`}><ellipse rx="12" ry="3" fill="#FFFFFF" stroke={INK} strokeWidth="1" />{[-6, 0, 6].map((dx) => <circle key={dx} cx={dx} cy={-3} r="3.4" fill="#E0533F" stroke={INK} strokeWidth="0.6" />)}</g>
        <g transform={`translate(178 ${FLOOR - 24})`}><ellipse rx="12" ry="3" fill="#FFFFFF" stroke={INK} strokeWidth="1" />{[-6, 0, 6].map((dx) => <ellipse key={dx} cx={dx} cy={-2} rx="4" ry="2" fill="#F2C88A" stroke={INK} strokeWidth="0.6" />)}</g>
        <Sweat t={t} t0={SIGH} x={SIB_X - 14} y={sTop + 14} dur={2.4} />
        <Bubble t={t} t0={SIGH} t1={SIP} at={SIB_X} y={sTop - 12} text="학원비만 한 달에 이백이야…" size={11} />
        <Bubble t={t} t0={SIP + 0.4} t1={THINK + 0.2} at={ME_X} tail="right" y={top - 12} text="그렇게나…? 힘들겠다" size={12} />
        {/* 9차: 왜 좋은 일인지 — 자녀가 없어 학원비 걱정 대신 내 시간·여행을 떠올림 (생각 구름 그림) */}
        {(() => { const k = ease.back(seg(t, THINK + 0.3, THINK + 0.7)) * (1 - seg(t, THINK + 2.2, THINK + 2.5)); if (k <= 0.01) return null; return <g transform={`translate(196 50) scale(${k})`}>
          {[[-30, 0, 16], [-12, -10, 18], [10, -10, 18], [28, 0, 16], [10, 10, 17], [-12, 10, 17]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />)}
          <rect x="-38" y="-14" width="76" height="28" fill="#FFFFFF" />
          <circle cx="34" cy="34" r="4" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><circle cx="40" cy="44" r="2.6" fill="#FFFFFF" stroke={INK} strokeWidth="1" />
          <g clipPath="url(#nt-c)"><clipPath id="nt-c"><rect x="-34" y="-16" width="68" height="34" rx="6" /></clipPath><rect x="-34" y="-16" width="68" height="20" fill="#A9DCF5" /><rect x="-34" y="4" width="68" height="8" fill="#4E9AD6" /><rect x="-34" y="12" width="68" height="6" fill="#F2DCA8" /><circle cx="22" cy="-8" r="5" fill="#FFE27A" /><g transform="translate(-12 -6) rotate(-10)"><path d="M-10 0 H10 L12 -2 L10 2 H-10Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.7" /><path d="M-2 0 L-6 -6 H-3 L3 0 L-3 6 H-6Z" fill="#E0533F" stroke={INK} strokeWidth="0.5" /></g><path d="M12 12 V2 M12 2 q-6 -2 -9 1 M12 2 q6 -2 9 1 M12 2 q-3 -5 -7 -5 M12 2 q3 -5 7 -5" stroke="#4E8A3A" strokeWidth="1.4" fill="none" /></g>
        </g> })()}
        {[0, 0.2, 0.4].map((d, i) => <Sparkle key={i} t={t} t0={THINK + 1 + d} x={ME_X - 18 + i * 12} y={top + 4} s={0.7} />)}
        <Bubble t={t} t0={THINK + 2.4} t1={10.4} at={ME_X} tail="right" y={top - 12} text="나는 그 돈으로 여행 가야지~" size={11} dashed />
      </g>
    )
  },
}

// ── 법적 공방 (배너) ──
// 법정: 높은 판사석 뒤 판사(앞모습), 양쪽 원고·피고석 탁자 뒤에 선 두 사람 → 「제 말이 맞습니다!」 「아닙니다, 판사님!」
// → 판사가 법봉 '땅땅땅!' 「판결을 선고하겠습니다」 → 둘 다 손을 모으고 「두근두근…」 (배너는 판결 전이라 결과는 사건 창에서)
export const lawsuit: SceneDef = {
  id: 'lawsuit', dur: 10.5, still: 6.4,
  draw: (t, cast, text) => {
    // 9차 (사용자: 누가 이겼는지까지): 배너 글 '… · 원고 승소 / 피고 승소'. 나 = 원고(소송을 건 사람)
    const me = cast[0], other = pal(cast, 1)
    const iWin = !/피고 승소/.test(text)
    const ARGUE = 0.6, HIS = 2.4, PRE = 4.0, GAVEL = 4.8, VERDICT = 5.8
    const ME_X = 54, O_X = 266, Y = GROUND
    const argue = (tt: number): SidePose => ({ ...STAND, lean: 8, armN: [90 + 20 * Math.sin(tt * 6), 30], armF: [-4, 10] })
    const pray = (c: Cast, x: number, flip: boolean) => bothHands(c, { ...STAND, head: 8 }, x, Y, flip, [x + (flip ? -8 : 8), Y - headH(c) * 0.56])
    const after = (win: boolean): SidePose | ((tt: number) => SidePose) => (win ? CHEER : SLUMP)
    const mePose = poseAt(t, [[0, STAND], [ARGUE, argue], [HIS - 0.2, argue], [HIS, STAND], [PRE, STAND], [PRE + 0.3, pray(me, ME_X, false)], [VERDICT, pray(me, ME_X, false)], [VERDICT + 0.3, after(iWin)]])
    const oPose = poseAt(t, [[0, STAND], [HIS, argue], [PRE - 0.4, argue], [PRE, STAND], [PRE + 0.3, pray(other, O_X, true)], [VERDICT, pray(other, O_X, true)], [VERDICT + 0.3, after(!iWin)]])
    const bang = t > GAVEL && t < GAVEL + 1.0 && Math.sin(seg(t, GAVEL, GAVEL + 1.0) * Math.PI * 6) > 0
    const JY = 88
    const gh = frontHandAt(JUDGE, 160, JY, 'r', 'up', 46)
    const top = Y - headH(me), otop = Y - headH(other)
    const table = (x: number, label: string) => <g transform={`translate(${x} ${Y})`}><rect x="-28" y="-40" width="56" height="40" fill="#A86B3C" stroke={INK} strokeWidth="1.6" /><path d="M-24 -34 H24" stroke="#8A5A34" strokeWidth="1" /><rect x="-32" y="-44" width="64" height="6" fill="#C98B55" stroke={INK} strokeWidth="1.2" /><rect x="-12" y="-56" width="24" height="10" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text y="-48.6" textAnchor="middle" fontSize="5.6" fill={INK}>{label}</text><rect x="4" y="-47" width="16" height="3" fill="#FFFDF5" stroke={INK} strokeWidth="0.5" /></g>
    const meExpr = pick<Expr>(t, [[0, 'angry'], [HIS, 'surprised'], [PRE, 'normal'], [VERDICT + 0.2, iWin ? 'happy' : 'sad']])
    const oExpr = pick<Expr>(t, [[0, 'normal'], [HIS, 'angry'], [PRE, 'normal'], [VERDICT + 0.2, iWin ? 'sad' : 'happy']])
    const vk = ease.back(seg(t, VERDICT, VERDICT + 0.35))
    const winX = iWin ? ME_X : O_X, loseX = iWin ? O_X : ME_X, loseTop = iWin ? otop : top
    return (
      <g>
        <Courtroom />
        <FrontActor c={JUDGE} x={160} y={JY} size={46} expr="normal" pose={bang ? 'right' : 'idle'} />
        <rect x="104" y="62" width="112" height={GROUND - 102} fill="#8A5A34" stroke={INK} strokeWidth="2" />
        <rect x="100" y="58" width="120" height="8" fill="#A86B3C" stroke={INK} strokeWidth="1.6" />
        <rect x="126" y="48" width="28" height="10" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="0.8" /><text x="140" y="55.4" textAnchor="middle" fontSize="5.4" fill={INK}>재판장</text>
        <ellipse cx="188" cy="57" rx="7" ry="2" fill="#6A4428" stroke={INK} strokeWidth="0.8" />
        <g transform={`translate(${bang ? gh[0] : 188} ${bang ? gh[1] : 50}) rotate(${bang ? -30 : 0})`}><rect x="-1.4" y="0" width="2.8" height="10" fill="#8A5A34" stroke={INK} strokeWidth="0.5" /><rect x="-5" y="-3" width="10" height="5" rx="1.5" fill="#6A4428" stroke={INK} strokeWidth="0.7" /></g>
        <Actor c={me} x={ME_X} pose={mePose} expr={meExpr} noCane caneLean />
        <Actor c={other} x={O_X} flip pose={oPose} expr={oExpr} noCane caneLean />
        {table(ME_X + 26, '원고')}{table(O_X - 26, '피고')}
        <Bang t={t} t0={GAVEL} x={222} y={60} text="땅땅땅!" size={14} color="#8A5A34" dur={1.0} />
        {/* 판결 팻말 (판사석 앞) */}
        {vk > 0.01 && <g transform={`translate(160 108) scale(${vk})`}><rect x="-40" y="-14" width="80" height="26" rx="3" fill="#FFFDF5" stroke={INK} strokeWidth="1.6" /><text y="-3" textAnchor="middle" fontSize="7" fill={INK}>판결</text><text y="9" textAnchor="middle" fontSize="10" fill="#C2452D">{iWin ? '원고 승소' : '피고 승소'}</text></g>}
        {t > VERDICT + 0.2 && <Confetti t={t} t0={VERDICT + 0.2} n={14} dur={2} />}
        <Gloom t={t} t0={VERDICT + 0.5} t1={VERDICT + 1.4} x={loseX} y={loseTop - 22} />
        {t > PRE && t < VERDICT && <Sweat t={t} t0={PRE} x={ME_X + 18} y={top + 14} dur={1.8} />}
        <Bubble t={t} t0={ARGUE} t1={HIS} at={ME_X} y={top - 12} text="제 말이 맞습니다!" size={12} />
        <Bubble t={t} t0={HIS + 0.2} t1={PRE - 0.1} at={O_X} tail="right" y={otop - 12} text="아닙니다, 판사님!" size={12} />
        <Bubble t={t} t0={PRE} t1={VERDICT} x={252} y={20} text="판결을 선고하겠습니다" size={12} />
        <Bubble t={t} t0={VERDICT + 0.5} t1={10.4} at={winX} tail={iWin ? 'left' : 'right'} y={(iWin ? top : otop) - 12} text="이겼다!" />
        <Bubble t={t} t0={VERDICT + 1.4} t1={10.4} at={loseX} tail={iWin ? 'right' : 'left'} y={loseTop - 12} text="이럴 수가…" size={12} />
      </g>
    )
  },
}

// ── 거래처 부도 ──
// 사장실 책상에서 일하다 전화 '따르릉' → 수화기 들고 「여보세요?」 → 「…부도요?!」 벌떡 → 미수금 장부 크게 '부도' 빨간 도장 → 머리 감쌈 · 먹구름 「돈 받을 데가…」
export const bizBankrupt: SceneDef = {
  id: 'bizBankrupt', dur: 9.5, still: 3.6,
  draw: (t, cast) => {
    const me = cast[0]
    const RING = 0.4, PICK = 1.0, SHOCK = 2.6, STAMP = 4.0, HOLD = 5.6
    const ME_X = 96, Y = GROUND
    const lift = sitLift(me, 30)
    const sp: SidePose = { ...SIT_LEGS, head: 4, armF: [30, 50] }
    const e0 = earAt(me, sp, ME_X, Y - lift)
    const call = aimArm(me, sp, ME_X, Y - lift, false, [e0[0] - headH(me) * 0.06, e0[1] + 4])
    const stand = t > SHOCK
    const SX = ME_X + 6
    const e1 = earAt(me, { ...STAND, head: 4 }, SX, Y)
    const callUp = aimArm(me, { ...STAND, head: 4 }, SX, Y, false, [e1[0] - headH(me) * 0.06, e1[1] + 4])
    const fh = mouthAt(me, { ...STAND, head: 22, lean: 8 }, SX, Y)
    const despair = bothHands(me, { ...STAND, head: 22, lean: 8 }, SX, Y, false, [fh[0] - 1, fh[1] - headH(me) * 0.16])
    const pose: SidePose = !stand ? poseAt(t, [[0, { ...SIT_LEGS, lean: 10, armN: [60, 40], armF: [54, 40] }], [PICK, call]]) : poseAt(t, [[SHOCK, callUp], [HOLD - 0.2, callUp], [HOLD + 0.2, despair]])
    const expr = pick<Expr>(t, [[0, 'normal'], [SHOCK, 'surprised'], [HOLD, 'sad']])
    const ax = stand ? SX : ME_X, ay = stand ? Y : Y - lift
    const top = stand ? Y - headH(me) : headTop(me, pose, ME_X, Y - lift)
    const zoom = ease.back(seg(t, STAMP, STAMP + 0.35))
    const hand = handAt(me, pose, ax, ay)
    return (
      <g>
        <CeoOffice />
        <SideChair x={stand ? ME_X - 14 : ME_X - 4} y={Y} h={30} color="#5A3A22" />
        {/* 사장 책상: 명패 · 전화기 · 서류 */}
        <rect x="130" y={Y - 40} width="96" height="5" rx="1.5" fill="#6A4428" stroke={INK} strokeWidth="1.8" />
        <rect x="134" y={Y - 35} width="88" height="35" fill="#7A5232" stroke={INK} strokeWidth="1.4" />
        <g transform={`translate(196 ${Y - 40})`}><path d="M-12 0 L-10 -6 H10 L12 0Z" fill="#3A2A1A" stroke={INK} strokeWidth="0.8" /><text y="-1.4" textAnchor="middle" fontSize="3.6" fill="#F2C230">대표이사</text></g>
        <g transform={`translate(146 ${Y - 40})`}><rect x="-8" y="-5" width="16" height="5" rx="1.5" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" />{t < PICK && <path d="M-7 -6 Q0 -10 7 -6" stroke="#2A2A2A" strokeWidth="3" fill="none" />}</g>
        <g transform={`translate(172 ${Y - 40})`}>{[0, 1, 2].map((i) => <rect key={i} x={-9 + i} y={-2 - i * 2} width="18" height="2" fill="#FFFDF5" stroke={INK} strokeWidth="0.5" />)}</g>
        {t > PICK && t < HOLD && <path d={`M146 ${Y - 44} Q${(146 + hand[0]) / 2} ${Y - 70} ${hand[0]} ${hand[1] + 4}`} stroke="#2A2A2A" strokeWidth="0.9" fill="none" />}
        <Actor c={me} x={ax} y={ay} pose={pose} expr={expr} noCane caneLean holding={t > PICK && t < HOLD ? <g transform="rotate(200) translate(0 -1)"><path d="M-2.4 -2 L-2 10 Q-2 13 1 13 H4 V9 H1.4 L1.4 -2Z" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" /><path d="M-2.4 -2 Q-2 -6 1 -6 H4 V-2Z" fill="#2A2A2A" stroke={INK} strokeWidth="0.8" /></g> : undefined} />
        <Bang t={t} t0={RING} x={150} y={Y - 64} text="따르릉" size={12} color="#5E8FC9" dur={0.7} />
        {zoom > 0.01 && <g transform={`translate(240 70) scale(${zoom}) rotate(-3)`}><rect x="-42" y="-38" width="84" height="76" fill="#FFFDF7" stroke={INK} strokeWidth="1.6" /><text y="-24" textAnchor="middle" fontSize="8" fill={INK}>거래처 미수금</text>{[['○○상사', '3,200만'], ['△△유통', '1,500만']].map(([a, b], i) => <g key={i}><text x="-34" y={-8 + i * 12} fontSize="6" fill={INK}>{a}</text><text x="34" y={-8 + i * 12} textAnchor="end" fontSize="6" fill={INK}>{b}</text></g>)}<g transform="translate(6 24) rotate(-12)"><rect x="-22" y="-10" width="44" height="18" fill="none" stroke="#E0533F" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="11" fill="#E0533F">부 도</text></g></g>}
        {t > SHOCK && <Sweat t={t} t0={SHOCK} x={SX + 18} y={top + 14} dur={2.4} />}
        <Gloom t={t} t0={HOLD + 0.3} x={SX} y={top - 22} />
        <Bubble t={t} t0={PICK + 0.2} t1={SHOCK} at={ME_X} y={top - 12} text="여보세요?" />
        <Bubble t={t} t0={SHOCK} t1={HOLD} at={SX} y={top - 12} text="…부도요?!" />
        <Bubble t={t} t0={HOLD + 0.4} t1={9.4} at={SX} y={top - 58} text="돈 받을 데가…" />
      </g>
    )
  },
}

// ── 사탕 나눠 주기 (자녀 없음) ──
// 강변 벤치에 앉은 나, 아이 둘이 뛰어옴 → 손짓 「얘들아, 사탕 먹을래?」 → 주머니에서 사탕 봉지 → 한 명씩 손에서 손으로 사탕
// → 「고맙습니다!」 꾸벅 → 사탕 들고 뛰어감 → 흐뭇 「허허, 귀엽기도 하지」 (8차: 주고받는 게 작아서 안 보였고 아이 둘이 겹쳤음)
export const candy: SceneDef = {
  id: 'candy', dur: 9.5, still: 4.4,
  draw: (t, cast) => {
    const me = cast[0], [k1, k2] = grandKids()
    const PASS = 0.4, CALL = 1.8, BAG = 3.0, G1 = 3.8, G2 = 4.6, THANK = 5.4, RUN = 6.6
    const ME_X = 96, Y = GROUND
    const lift = sitLift(me, 15) // 벤치 앉는 판 높이 (9차: 의자보다 높이 떠 있었음)
    const K1 = 166, K2 = 210
    const k1X = t < RUN ? keys(t, [[PASS, 340], [CALL + 0.8, K1]], ease.out) : keys(t, [[RUN, K1], [RUN + 1.6, 380]], ease.in)
    const k2X = t < RUN ? keys(t, [[PASS + 0.2, 370], [CALL + 1.0, K2]], ease.out) : keys(t, [[RUN + 0.1, K2], [RUN + 1.7, 410]], ease.in)
    const base: SidePose = { ...SIT_LEGS, lean: 6, armN: [30, 50], armF: [24, 50] }
    const m1: [number, number] = [(ME_X + K1) / 2 + 2, Y - lift - (headH(me) - 22) * 0.4]
    const give1 = aimArm(me, { ...base, lean: 18 }, ME_X, Y - lift, false, m1)
    const give2 = aimArm(me, { ...base, lean: 22 }, ME_X, Y - lift, false, [m1[0] + 8, m1[1] + 2])
    const bag = aimArm(me, { ...base, head: 10 }, ME_X, Y - lift, false, [ME_X + 12, Y - lift - (headH(me) - 22) * 0.36])
    const wave: SidePose = { ...base, armN: [150 + 14 * Math.sin(t * 9), 20] }
    const pose = poseAt(t, [[0, base], [CALL - 0.2, base], [CALL, wave], [BAG - 0.3, wave], [BAG, bag], [G1 - 0.3, bag], [G1, give1], [G1 + 0.4, give1], [G2 - 0.2, give2], [G2 + 0.4, give2], [THANK, { ...base, lean: -4, armN: [40, 100], armF: [30, 50] }]])
    const kidReach = (c: Cast, x: number, at: [number, number]) => aimArm(c, { ...STAND, lean: 10 }, x, Y, true, at)
    const kidPose = (c: Cast, x: number, give: number, i: number): SidePose => t < CALL + 0.8 + i * 0.2 || t > RUN + i * 0.1 ? run(t + i * 0.3) : t > give - 0.3 && t < give + 0.5 ? kidReach(c, x, i ? [m1[0] + 10, m1[1] + 2] : [m1[0] + 2, m1[1]]) : t > THANK && t < THANK + 0.8 ? { ...STAND, lean: 34, head: 10 } : STAND
    const candyIcon = <g transform="scale(1.3)"><circle r="3" fill="#F28CB1" stroke={INK} strokeWidth="0.6" /><path d="M-3 0 L-6 -2.4 V2.4Z M3 0 L6 -2.4 V2.4Z" fill="#F7D3E2" stroke={INK} strokeWidth="0.5" /><path d="M-1.4 -1.4 Q0 -2.4 1.4 -1.4" stroke="#FFFFFF" strokeWidth="0.6" fill="none" /></g>
    const bagIcon = <g><path d="M-6 -10 H6 L7 4 H-7Z" fill="#F7E3A0" stroke={INK} strokeWidth="0.9" /><path d="M-6 -10 L-4 -13 H4 L6 -10" fill="#E8C877" stroke={INK} strokeWidth="0.8" /><circle cx="-2" cy="-4" r="1.6" fill="#F28CB1" /><circle cx="2" cy="-2" r="1.6" fill="#7FCBE8" /></g>
    const top = Y - lift - (headH(me) - 22)
    const myHold = t > BAG - 0.1 && t < G2 + 0.3 ? ((t > G1 - 0.3 && t < G1 + 0.2) || (t > G2 - 0.3 && t < G2 + 0.2) ? candyIcon : bagIcon) : undefined
    return (
      <g>
        <Riverside />
        <ParkBench x={ME_X + 6} y={Y} w={60} />
        <Actor c={me} x={ME_X} y={Y - lift} pose={pose} expr={t > THANK ? 'happy' : 'normal'} noCane caneLean holding={myHold} />
        <Actor c={k2} x={k2X} flip={t < RUN} pose={kidPose(k2, K2, G2, 1)} expr="happy" holding={t > G2 + 0.15 ? candyIcon : undefined} />
        <Actor c={k1} x={k1X} flip={t < RUN} pose={kidPose(k1, K1, G1, 0)} expr="happy" holding={t > G1 + 0.15 ? candyIcon : undefined} />
        <Bubble t={t} t0={CALL} t1={BAG + 0.4} at={ME_X} y={top - 12} text="얘들아, 사탕 먹을래?" size={12} />
        <Bubble t={t} t0={THANK} t1={RUN + 0.4} at={k1X} tail="right" y={Y - headH(k1) - 12} text="고맙습니다!" />
        <Bubble t={t} t0={RUN + 0.6} t1={9.4} at={ME_X} y={top - 12} text="허허, 귀엽기도 하지" size={12} />
      </g>
    )
  },
}
