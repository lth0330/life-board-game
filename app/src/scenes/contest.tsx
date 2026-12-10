// 장면: 대회 (모든 나이, 10초, 11-30 2차 콘티 → 8차 다시 만듦). 사건 문장의 종목·결과대로
// 퀴즈 대회: 버저 달린 단상 셋(점수판), 사회자 「마지막 문제!」 → 먼저 누른 사람 '딩동!' 「일곱 가지!」 → 「정답!」 점수 +10
// 노래자랑: 조명 아래 마이크 들고 노래 (음표·관객 응원봉) → 종 「딩동댕~!」 / 입상 못 함 「땡!」
// 체육대회: 트랙 달리기 (나·친구 다른 줄), 결승 아치 · 테이프 → 결과대로 먼저/나중에 들어옴
// 결과 — 사회자(선생님)가 상을 들고 걸어와 직접 건넴: 1등 트로피·꽃가루 / 준우승 은메달 / 입상 못 함: 친구가 받고 나는 박수 + 머리 긁적
import { Actor, FrontActor, GROUND, headH, type Cast, type SceneDef } from './Stage'
import { Auditorium } from './Backdrops9'
import { SportsTrack } from './Backdrops8'
import { Mic } from './Props2'
import { Bang, Bubble, Sparkle } from './Fx'
import { Notes } from './Fx2'
import { Confetti } from './Fx3'
import { INK, ease, keys, pick, poseAt, seg } from './kit'
import { aimArm, CHEER, CLAP, frontHandAt, gaitOf, run, STAND } from './poses'
import { pal, TEACHER } from './people'
import type { SidePose } from '../art/SideCharacter'
import type { Expr } from '../art/Character'

/** 트로피(금) / 메달(은) — 손에 듦 (원점 = 손) */
function Prize({ gold }: { gold: boolean }) {
  return gold
    ? <g strokeLinejoin="round" transform="scale(1.35)"><rect x="-6" y="-4" width="12" height="4" fill="#8A5A34" stroke={INK} strokeWidth="0.8" /><path d="M-2 -4 V-9 H2 V-4" fill="#F2C230" stroke={INK} strokeWidth="0.8" /><path d="M-9 -24 H9 Q9 -10 0 -9 Q-9 -10 -9 -24Z" fill="#F2C230" stroke={INK} strokeWidth="1" /><path d="M-9 -21 Q-14 -20 -12 -15 Q-10 -12 -7 -14 M9 -21 Q14 -20 12 -15 Q10 -12 7 -14" stroke="#F2C230" strokeWidth="1.6" fill="none" /><path d="M-5 -21 Q-4 -15 -1 -12" stroke="#FFF3A6" strokeWidth="1.2" fill="none" /><text y="-14" textAnchor="middle" fontSize="5" fill="#8A5A34">1</text></g>
    : <g transform="scale(1.3)"><path d="M-4 -20 L0 -9 L4 -20" stroke="#5E8FC9" strokeWidth="2.4" fill="none" /><path d="M-4 -20 L0 -9" stroke="#E0533F" strokeWidth="1" /><circle cy="-5" r="5.4" fill="#C9CED6" stroke={INK} strokeWidth="1" /><circle cy="-5" r="3.6" fill="none" stroke="#A9ADB5" strokeWidth="0.6" /><text y="-3" textAnchor="middle" fontSize="5" fill="#5A6A7A">2</text></g>
}

/** 퀴즈 단상: 앞면 번호 · 점수판 · 위에 버저 (사람은 단상 오른쪽 뒤에서 왼쪽을 봄). (x, y) = 바닥 가운데 */
function Podium({ x, y, num, score, lit, k = 1 }: { x: number; y: number; num: number; score: number; lit: boolean; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.85, k)} ${k})`} strokeLinejoin="round">
      <path d="M-16 0 L-14 -34 H14 L16 0Z" fill="#2E6FD8" stroke={INK} strokeWidth="1.6" />
      <path d="M-12 -4 L-11 -30" stroke="#5E9AF0" strokeWidth="2" />
      <rect x="-18" y="-38" width="36" height="5" rx="1.5" fill="#1E4A9A" stroke={INK} strokeWidth="1.4" />
      <rect x="-10" y="-30" width="20" height="11" rx="1.5" fill="#1A1A22" stroke={INK} strokeWidth="1" />
      <text y="-21.6" textAnchor="middle" fontSize="8" fill={lit ? '#FFE36A' : '#FF6A5A'}>{score}</text>
      <text y="-8" textAnchor="middle" fontSize="7" fill="#FFFFFF">{num}번</text>
      <rect x="2" y="-42" width="11" height="4" rx="1" fill="#5A5A64" stroke={INK} strokeWidth="0.9" />
      <ellipse cx="7.5" cy="-42.5" rx="4.6" ry="2.2" fill={lit ? '#FF8A7A' : '#E0533F'} stroke={INK} strokeWidth="0.9" />
      {lit && <circle cx="7.5" cy="-44" r="8" fill="#FFE36A" opacity="0.35" />}
    </g>
  )
}

/** 체육대회 결승 아치 (풍선 기둥 + '결승' 현수막) + 바닥 결승선 */
function FinishArch({ x, torn }: { x: number; torn: number }) {
  return (
    <g strokeLinejoin="round">
      <path d={`M${x - 3} 132 H${x + 3} L${x + 9} ${GROUND + 20} H${x + 3}Z`} fill="#FFFFFF" opacity="0.9" />
      {[x - 6, x + 30].map((px, i) => <g key={i}>{Array.from({ length: 8 }, (_, k) => <circle key={k} cx={px} cy={GROUND + 4 - i * 8 - k * 11} r="5.4" fill={['#E0533F', '#F2C230', '#5E8FC9'][k % 3]} stroke={INK} strokeWidth="0.9" />)}</g>)}
      <rect x={x - 18} y="40" width="60" height="16" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" transform={`translate(0 ${0})`} />
      <text x={x + 12} y="52" textAnchor="middle" fontSize="10" fill="#E0533F">결승</text>
      {/* 테이프: 두 기둥 사이 (끊어지면 양쪽으로 늘어짐) */}
      {torn <= 0
        ? <path d={`M${x - 6} ${GROUND - 46} L${x + 30} ${GROUND - 54}`} stroke="#E0533F" strokeWidth="2" />
        : <><path d={`M${x - 6} ${GROUND - 46} Q${x - 2} ${GROUND - 30 * torn - 20} ${x + 2 - 6 * torn} ${GROUND - 20 * torn - 26}`} stroke="#E0533F" strokeWidth="2" fill="none" /><path d={`M${x + 30} ${GROUND - 54} Q${x + 28} ${GROUND - 30 * torn - 24} ${x + 24 + 6 * torn} ${GROUND - 20 * torn - 30}`} stroke="#E0533F" strokeWidth="2" fill="none" /></>}
    </g>
  )
}

export const contest: SceneDef = {
  id: 'contest',
  dur: 10.5,
  still: 7.4,
  draw: (t, cast, text) => {
    const me = cast[0], r1 = pal(cast, 1), r2 = pal(cast, 2)
    const kind = /퀴즈/.test(text) ? 'quiz' : /노래|동요/.test(text) ? 'song' : 'sport'
    const place = /1등/.test(text) ? 1 : /준우승/.test(text) ? 2 : 0
    const name = text.match(/^(퀴즈 대회|체육대회|노래자랑|게이트볼 대회|운동회 달리기|동요 대회)/)?.[1] ?? (kind === 'quiz' ? '퀴즈 대회' : kind === 'song' ? '노래자랑' : '체육대회') // 12-11: 나이별 대회 이름
    const RESULT = 5.4, GIVE = 6.9
    const prizeGold = place !== 2
    const lines = place === 1 ? '1등이다!' : place === 2 ? '아깝다! 그래도 2등!' : '그래도 재밌었다!'
    const mcLine = kind === 'song' && place === 0 ? '아쉽지만 다음 기회에~' : place === 1 ? `${name} 1등은…!` : place === 2 ? '준우승은…!' : '1등은…!'
    const Y = GROUND
    // ── 상 건네기 (모든 종목 공통): 사회자가 상을 들고 받는 사람 앞까지 걸어와 손에서 손으로 ──
    const handover = (mc: Cast, mcX0: number, who: Cast, whoX: number, whoY: number, whoFlip: boolean, gold: boolean) => {
      const toX = whoX + (whoFlip ? -40 : 40)
      const g = gaitOf(mc)
      const mcX = keys(t, [[RESULT + 0.6, mcX0], [GIVE - 0.3, toX]], ease.linear)
      const walking = t > RESULT + 0.6 && t < GIVE - 0.3
      const meet: [number, number] = [(mcX + whoX) / 2, whoY - headH(who) * 0.55]
      const mcGive = aimArm(mc, { ...STAND, lean: 10 }, toX, Y, !whoFlip, meet)
      const recv = aimArm(who, { ...STAND, head: -6 }, whoX, whoY, whoFlip, [meet[0] + (whoFlip ? -2 : 2), meet[1]])
      const mcPose = walking ? g.pose(t) : t < RESULT + 0.6 ? poseAt(t, [[RESULT - 0.3, STAND], [RESULT, { ...STAND, armN: [130, 30] }]]) : poseAt(t, [[GIVE - 0.3, STAND], [GIVE, mcGive], [GIVE + 0.3, mcGive], [GIVE + 0.7, CLAP]])
      const flipMc = mcX0 > whoX
      const given = t > GIVE + 0.15
      return {
        mc: <Actor c={mc} x={mcX} y={Y} flip={flipMc} pose={mcPose} expr="happy" holding={!given && t > RESULT ? <Prize gold={gold} /> : t <= RESULT ? <Mic /> : undefined} />,
        recvPose: (after: SidePose): SidePose => poseAt(t, [[GIVE - 0.4, STAND], [GIVE, recv], [GIVE + 0.3, recv], [GIVE + 0.7, after]]),
        prize: given ? <Prize gold={gold} /> : undefined,
        mcX,
      }
    }
    const win: SidePose = { ...STAND, head: -10, armN: [118, 30], armF: [-4, 10] }
    const shy: SidePose = { ...STAND, head: 10, armN: [150, 110], armF: [-4, 10] }

    if (kind === 'sport') {
      // 트랙 달리기: 나는 앞줄, 친구는 뒷줄(조금 위). 결과대로 먼저/나중에 결승선
      const FINISH = 4.4, LINE = 130
      const meFirst = place === 1
      const lagMe = 0.6, lagR = 0.6
      // 이긴 쪽이 늘 26px 앞 (겹치지 않게), 결승선 지나 아치 밖에서 멈춤
      const lead = meFirst ? 1 : -1
      const endX = (first: boolean) => (first ? LINE + 120 : LINE + 50) // 이긴 쪽은 더 멀리 달려 나가 멈춤 → 사회자가 두 사람 사이로
      const meX = keys(t, [[0, 40 + lead * 13], [FINISH - 0.2, LINE + lead * 13], [FINISH + 0.6, endX(meFirst)]], ease.linear)
      const rX = keys(t, [[0, 40 - lead * 13], [FINISH - 0.2, LINE - lead * 13], [FINISH + 0.6, endX(!meFirst)]], ease.linear)
      const RY = Y - 8
      const torn = seg(t, FINISH - 0.15, FINISH + 0.4)
      const winner = place === 0 ? r1 : me
      const winnerX = place === 0 ? endX(true) : endX(meFirst)
      const h = handover(TEACHER, 340, winner, winnerX, place === 0 ? RY : Y, false, prizeGold)
      const meRun = t < FINISH + lagMe
      const meAfter: SidePose = place === 1 ? CHEER(t) : place === 2 ? win : t > GIVE + 0.5 ? CLAP(t) : { ...STAND, lean: 24, armN: [40, 4] as [number, number] }
      const mePose: SidePose = meRun ? run(t) : place > 0 ? (t < RESULT ? { ...STAND, lean: 26, head: -6, armN: [40, 4] as [number, number] } : h.recvPose(meAfter)) : (t < RESULT ? { ...STAND, lean: 26, head: -6, armN: [40, 4] as [number, number] } : t > 8.4 ? shy : meAfter)
      const rPose = t < FINISH + lagR ? run(t + 0.3) : place === 0 ? (t < RESULT ? STAND : h.recvPose(CHEER(t))) : t > GIVE + 0.5 ? CLAP(t) : STAND
      const top = Y - headH(me)
      return (
        <g>
          <SportsTrack cam={0} />
          <FinishArch x={LINE + 4 - Math.max(0, 0)} torn={torn} />
          <Actor c={r1} x={rX} y={RY} pose={rPose} expr="happy" noCane holding={place === 0 ? h.prize : undefined} />
          <Actor c={me} x={meX} y={Y} pose={mePose} expr={t > RESULT ? (place === 0 ? 'tease' : 'happy') : 'normal'} noCane holding={place > 0 ? h.prize : undefined} />
          {t > RESULT && h.mc}
          {place === 1 && <Confetti t={t} t0={GIVE + 0.3} n={26} dur={3} />}
          {place > 0 && [0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={GIVE + 0.5 + d} x={meX + 12 + i * 10} y={top - 10} />)}
          <Bubble t={t} t0={0.3} t1={2.2} at={meX} y={top - 12} text="으라차차!" />
          <Bubble t={t} t0={RESULT} t1={GIVE} at={h.mcX} tail="right" y={Y - headH(TEACHER) - 12} text={place === 2 ? '아깝게 2등!' : place === 1 ? '1등 축하해!' : '1등 축하해!'} size={12} />
          <Bubble t={t} t0={GIVE + 0.6} t1={10.4} at={meX} y={top - 12} text={lines} size={12} />
        </g>
      )
    }

    const MC_X = 44
    // 앞모습 사람에게 상 건네기 (8차: 퀴즈·노래는 정면을 보게)
    const frontGive = (who: Cast, whoX: number, gold: boolean) => {
      const toX = whoX - 46
      const g = gaitOf(TEACHER)
      const mcX = keys(t, [[RESULT + 0.6, MC_X], [GIVE - 0.3, toX]], ease.linear)
      const walking = t > RESULT + 0.6 && t < GIVE - 0.3
      const hand = frontHandAt(who, whoX, Y, 'l', 'down', 60)
      const mcGive = aimArm(TEACHER, { ...STAND, lean: 10 }, toX, Y, false, [hand[0] - 3, hand[1] - 4])
      const mcPose = walking ? g.pose(t) : t < RESULT + 0.6 ? poseAt(t, [[RESULT - 0.3, STAND], [RESULT, { ...STAND, armN: [130, 30] }]]) : poseAt(t, [[GIVE - 0.3, STAND], [GIVE, mcGive], [GIVE + 0.3, mcGive], [GIVE + 0.7, CLAP]])
      const given = t > GIVE + 0.15
      const up = t > GIVE + 0.6
      const ph = up ? frontHandAt(who, whoX, Y, 'r', 'up', 60) : hand
      return {
        mc: <Actor c={TEACHER} x={mcX} y={Y} pose={mcPose} expr="happy" holding={!given && t > RESULT ? <Prize gold={gold} /> : t <= RESULT ? <Mic /> : undefined} />,
        pose: (up ? 'right' : 'idle') as 'right' | 'idle',
        prize: given ? <g transform={`translate(${ph[0]} ${ph[1] + (up ? 4 : 2)})`}><Prize gold={gold} /></g> : null,
        mcX,
      }
    }
    if (kind === 'quiz') {
      // 단상 셋: 나(1번) · 친구(2번) · 친구(3번) — 정면, 단상 뒤에 서서 버저를 누름
      const PX = [130, 200, 270]
      const BUZZ = 2.4, ANS = 2.8, OK = 4.0
      const who = place === 1 ? 0 : 1
      const people = [me, r1, r2]
      const base = [92, 88, 85]
      const winnerIdx = place === 0 ? 1 : 0
      const score = (i: number) => base[i] + (i === who && t > OK ? 10 : 0) - (place === 2 && i === 0 ? 8 : 0)
      const h = frontGive(people[winnerIdx], PX[winnerIdx], prizeGold)
      const lit = (i: number) => i === who && t > BUZZ && t < OK + 0.8
      const fpose = (i: number) => (t > BUZZ - 0.15 && t < BUZZ + 0.5 && i === who ? 'table' : t > RESULT && i === winnerIdx ? h.pose : 'idle') as 'table' | 'right' | 'idle'
      const fexpr = (i: number) => pick<Expr>(t, [[0, 'normal'], [BUZZ, i === who ? 'surprised' : 'normal'], [OK, i === who ? 'happy' : 'normal'], [RESULT, i === winnerIdx ? 'happy' : i === 0 && place === 0 ? 'tease' : 'happy']])
      const top = Y - headH(me, 60)
      return (
        <g>
          <Auditorium title={name} t={t} />
          {people.map((c, i) => <g key={i}>
            <FrontActor c={c} x={PX[i]} y={Y} size={60} expr={fexpr(i)} pose={fpose(i)} />
            <Podium x={PX[i]} y={Y} num={i + 1} score={score(i)} lit={lit(i)} k={Math.min(1, (headH(c, 60) * 0.4) / 42)} />
          </g>)}
          {h.prize}
          {h.mc}
          {t < RESULT && <g transform={`translate(${MC_X + 12} ${Y - 70})`}><rect x="-6" y="-8" width="12" height="15" rx="1" fill="#FFF3C0" stroke={INK} strokeWidth="0.8" /><text y="2" textAnchor="middle" fontSize="7" fill="#E0533F">Q</text></g>}
          <Bang t={t} t0={BUZZ} x={PX[who] + 22} y={Y - 52} text="딩동!" size={13} color="#5E8FC9" dur={0.8} />
          {place === 1 && <Confetti t={t} t0={GIVE + 0.3} n={26} dur={3} />}
          {place > 0 && [0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={GIVE + 0.5 + d} x={PX[0] + 10 + i * 10} y={top - 10} />)}
          <Bubble t={t} t0={0.3} t1={BUZZ} at={MC_X} y={Y - headH(TEACHER) - 12} text="마지막 문제! 무지개는 몇 색?" size={11} />
          <Bubble t={t} t0={ANS} t1={OK} at={PX[who]} y={Y - headH(people[who], 60) - 12} text="일곱 가지!" size={12} />
          <Bubble t={t} t0={OK} t1={RESULT} at={MC_X} y={Y - headH(TEACHER) - 12} text="정답! 10점!" />
          <Bubble t={t} t0={RESULT} t1={GIVE} at={h.mcX} y={Y - headH(TEACHER) - 12} text={mcLine} size={12} />
          <Bubble t={t} t0={GIVE + 0.6} t1={10.4} at={PX[0]} y={top - 12} text={lines} size={12} />
        </g>
      )
    }

    // ── 노래자랑: 정면, 스탠드 마이크(입 아래 옆쪽 → 얼굴을 가리지 않음) → 종 ──
    const ME_X = 182, BELL = 4.6
    const h = frontGive(me, ME_X, prizeGold)
    const hh = headH(me, 60), kid = (me.age ?? 30) < 8
    const chinY = Y - hh + hh * (kid ? 0.52 : 0.4)
    const MIC: [number, number] = [ME_X + 10, chinY + 6]
    const singPose = (Math.floor(t * 1.6) % 2 ? 'left' : 'right') as 'left' | 'right'
    const fpose = t < BELL ? singPose : place > 0 && t > RESULT ? h.pose : 'idle'
    const top = Y - hh
    const bellText = place > 0 ? '딩동댕~!' : '땡!'
    return (
      <g>
        <Auditorium title={name} t={t} />
        <path d={`M${ME_X} 14 L${ME_X - 34} ${Y + 4} H${ME_X + 34}Z`} fill="#FFF3A6" opacity="0.22" />
        <ellipse cx={ME_X} cy={Y + 2} rx="34" ry="5" fill="#FFF3A6" opacity="0.35" />
        {/* 실로폰 종 */}
        <g transform={`translate(${MC_X + 34} ${Y})`}><path d="M-10 0 L-6 -30 M10 0 L6 -30" stroke="#8A5A34" strokeWidth="2" /><rect x="-14" y="-36" width="28" height="7" rx="1" fill="#C98B55" stroke={INK} strokeWidth="1" />{[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-12 + k * 5} y={-38 + k * 0.4} width="4" height={9 - k} rx="0.8" fill={['#E0533F', '#F2C230', '#7FCB8A', '#5E8FC9', '#B07FD0'][k]} stroke={INK} strokeWidth="0.5" />)}</g>
        {t < RESULT + 0.6 || place === 0 ? <Actor c={TEACHER} x={MC_X} y={Y} pose={t > BELL - 0.3 && t < BELL + 0.6 ? { ...STAND, lean: 10, armN: [70, 30] } : STAND} expr="happy" holding={<Mic />} /> : h.mc}
        <FrontActor c={me} x={ME_X} y={Y} size={60} pose={fpose} expr={t < BELL ? 'happy' : place === 0 ? 'tease' : 'happy'} />
        {/* 스탠드 마이크: 받침 · 대 · 마이크 머리 (입 아래 옆) */}
        {t < RESULT + 0.4 && <g strokeLinecap="round"><path d={`M${MIC[0] + 6} ${Y} L${MIC[0] - 6} ${Y} M${MIC[0]} ${Y} V${MIC[1] + 14} L${MIC[0] - 3} ${MIC[1] + 3}`} stroke={INK} strokeWidth="2.6" fill="none" /><path d={`M${MIC[0]} ${Y} V${MIC[1] + 14} L${MIC[0] - 3} ${MIC[1] + 3}`} stroke="#9AA4AE" strokeWidth="1.2" fill="none" /><g transform={`translate(${MIC[0] - 3} ${MIC[1]}) rotate(-30)`}><rect x="-1.6" y="0" width="3.2" height="6" rx="1" fill="#3A3434" stroke={INK} strokeWidth="0.7" /><circle cy="-1.4" r="2.6" fill="#B7B2AA" stroke={INK} strokeWidth="0.8" /></g></g>}
        {place > 0 && h.prize}
        <Notes t={t} t0={0.5} t1={BELL} x={ME_X + 22} y={top - 4} n={4} />
        {t < BELL + 1 && Array.from({ length: 6 }, (_, i) => { const lx = 30 + i * 52, sw = Math.sin(t * 5 + i) * 14; return <g key={i} transform={`translate(${lx} ${GROUND + 24}) rotate(${sw})`}><rect x="-1.4" y="-16" width="2.8" height="12" rx="1" fill="#3A3A44" /><rect x="-2.2" y="-26" width="4.4" height="11" rx="2" fill={['#F2708A', '#7FCBE8', '#F2C230'][i % 3]} opacity="0.9" /></g> })}
        <Bang t={t} t0={BELL} x={MC_X + 34} y={Y - 56} text={bellText} size={14} color={place > 0 ? '#5E8FC9' : '#E0533F'} dur={1.1} />
        {place === 1 && <Confetti t={t} t0={GIVE + 0.3} n={26} dur={3} />}
        {place > 0 && [0, 0.2].map((d, i) => <Sparkle key={i} t={t} t0={GIVE + 0.5 + d} x={ME_X - 12 + i * 10} y={top - 10} />)}
        <Bubble t={t} t0={0.6} t1={BELL - 0.2} at={ME_X} y={top - 12} text="랄라라~♪" />
        <Bubble t={t} t0={RESULT} t1={GIVE} at={place > 0 ? h.mcX : MC_X} y={Y - headH(TEACHER) - 12} text={place > 0 ? mcLine : '아쉽지만 다음 기회에~'} size={12} />
        <Bubble t={t} t0={place > 0 ? GIVE + 0.6 : GIVE} t1={10.4} at={ME_X} y={top - 12} text={lines} size={12} />
      </g>
    )
  },
}
