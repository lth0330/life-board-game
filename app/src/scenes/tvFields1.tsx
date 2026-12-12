// TV 속보 현장 (B안 12-12) ① 생명·IT 주식 12개. u = 현장 시작부터 초 (0 ~ F=4.6)
import { Actor, FrontActor, GROUND, W } from './Stage'
import { Bubble, Sparkle, Sweat } from './Fx'
import { Exclaim, Gloom, Puff } from './Fx2'
import { INK, ease, keys, pick, seg } from './kit'
import { CHEER, CLAP, HOLD_HEAD, SLUMP, STAND, gaitOf, run, aimArm } from './poses'
import type { ReactNode } from 'react'
import type { Expr } from '../art/Character'
import type { SidePose } from '../art/SideCharacter'
import { BOSS, Bench, CLEAN, CLERK, Camera, Crate, DEV, FANS, Floor, HandMic, LAB_F, LAB_M, LAB_OLD, Monitor, NewsCam, PHONE, PRESS, Pop, SUIT, SUIT_F, Sidewalk, Sky, Stamp, WORKER, WORKER2, WallScreen, Win, phoneLook, topOf, tween, won, type FieldFn } from './tvKit'

const S = 54 // 현장 사람 크기

/** 실험실 벽: 연한 민트 벽 · 위 수납장 · 선반의 플라스크 */
function LabWall({ tone = '#E3F1EC' }: { tone?: string }) {
  return (
    <g>
      <rect width={W} height={GROUND} fill={tone} />
      <path d="M0 40 H320" stroke="#C8DDD6" strokeWidth="1" />
      {/* 위 수납장 (왼쪽) */}
      <rect x="8" y="10" width="110" height="34" fill="#F4F6F2" stroke={INK} strokeWidth="1.4" />
      {[8, 45, 82].map((x) => <g key={x}><rect x={x + 2} y="12" width="33" height="30" fill="#EEF2EE" stroke="#B8C4BE" strokeWidth="1" /><path d={`M${x + 30} 24 v6`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" /></g>)}
      {/* 선반 + 플라스크·병 */}
      <path d="M10 72 H116" stroke="#8A8F9A" strokeWidth="3" />
      {[[18, '#9BE07A'], [36, '#F5B5D0'], [56, '#8EC5E8'], [76, '#F7D774'], [98, '#C9B8E8']].map(([x, c], i) => (
        <g key={i} transform={`translate(${x} 71)`}>
          {i % 2 ? <><path d="M-3 -16 H3 M-2 -16 V-9 L-7 -1 Q-8 0 -6 0 H6 Q8 0 7 -1 L2 -9 V-16" fill="#F4FAFF" stroke={INK} strokeWidth="1" /><path d="M-5 -3 H5 L6 -1 H-6Z" fill={String(c)} /></>
            : <><rect x="-4" y="-14" width="8" height="14" rx="1.5" fill="#F4FAFF" stroke={INK} strokeWidth="1" /><rect x="-4" y="-7" width="8" height="7" fill={String(c)} /><rect x="-3" y="-17" width="6" height="3" fill="#5A5A6A" /></>}
        </g>
      ))}
    </g>
  )
}

/** 현미경 (바닥 가운데 x, y) */
function Microscope({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="-10" y="-4" width="20" height="4" rx="1" fill="#E8ECF2" stroke={INK} strokeWidth="1.2" />
      <path d="M4 -4 Q8 -14 4 -24" stroke="#E8ECF2" strokeWidth="5" fill="none" /><path d="M4 -4 Q8 -14 4 -24" stroke={INK} strokeWidth="1" fill="none" />
      <rect x="-8" y="-13" width="12" height="2.4" fill="#5A5A6A" />
      <g transform="rotate(-24 0 -22)"><rect x="-3" y="-34" width="6" height="18" rx="1" fill="#F4F6FA" stroke={INK} strokeWidth="1.1" /><rect x="-2" y="-38" width="4" height="5" fill="#3A3F4C" /></g>
      <rect x="-2" y="-18" width="4" height="5" fill="#3A3F4C" />
    </g>
  )
}

/** DNA 이중 나선 (화면 안). fix = 고장 난 칸이 고쳐진 정도 0~1 */
function Helix({ u, fix, w = 118 }: { u: number; fix: number; w?: number }) {
  const n = 24
  const pts = Array.from({ length: n }, (_, i) => {
    const x = 8 + (i * (w - 16)) / (n - 1), a = i * 0.55 + u * 2
    return [x, 36 + Math.sin(a) * 15, 36 - Math.sin(a) * 15] as const
  })
  const bad = (i: number) => i >= 10 && i <= 13
  return (
    <g>
      {pts.map(([x, y1, y2], i) => <path key={i} d={`M${x} ${y1} V${y2}`} stroke={bad(i) ? (fix > 0.5 ? '#7FE0A8' : '#FF5A4A') : '#ffffff66'} strokeWidth="2" opacity={bad(i) && fix < 0.5 ? 0.4 + 0.6 * Math.abs(Math.sin(u * 8)) : 1} />)}
      <path d={`M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`} fill="none" stroke="#7FE0A8" strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${pts.map(([x, , y]) => `${x} ${y}`).join(' L')}`} fill="none" stroke="#F5B5D0" strokeWidth="2.6" strokeLinejoin="round" />
      {fix > 0 && fix < 1 && <rect x={pts[10][0] - 4} y={10} width={pts[13][0] - pts[10][0] + 8} height="52" fill="none" stroke="#FFE27A" strokeWidth="1.4" strokeDasharray="3 2" />}
    </g>
  )
}

// ─── 생명 ▲ 유전자 치료 기술 첫 성공: 실험실 큰 화면에서 DNA 고장 칸이 초록으로 고쳐짐 → 두 연구원 하이파이브
const geneCure: FieldFn = (u) => {
  const fix = seg(u, 0.7, 1.9)
  const AX = 102, BX = 138, Y = GROUND
  const turn = u > 2.3
  const five = seg(u, 2.35, 2.6) // 손바닥 마주치기
  // 손을 앞위로 뻗어 짝 → 그다음 두 팔 만세
  const hf = (k: number): SidePose => (u > 3.0 ? CHEER(u) : { ...STAND, lean: -3 * k, head: -10, armN: [30 + 85 * k, 0], armF: [-4, 10] })
  const a = turn ? hf(five) : { ...STAND, head: -8 }
  const b = turn ? hf(five) : { ...STAND, head: -8 }
  const meet: [number, number] = [(AX + BX) / 2, topOf(LAB_F, Y, S) - 4]
  return (
    <g>
      <LabWall />
      <WallScreen x={176} y={28} w={128} h={78}>
        <text x="6" y="10" fontSize="7" fill="#9AE0C0">유전자 교정 실험 #127</text>
        <Helix u={u} fix={fix} />
        {u > 1.9 && <g><rect x="22" y="60" width="84" height="14" rx="3" fill="#2E8A5A" /><text x="64" y="70.5" textAnchor="middle" fontSize="9" fill="#fff">교정 완료 ✓</text></g>}
        {u < 1.9 && <text x="64" y="72" textAnchor="middle" fontSize="8" fill={fix > 0 ? '#FFE27A' : '#FF8A7A'}>{fix > 0 ? `고치는 중… ${Math.round(fix * 100)}%` : '고장 난 유전자 발견'}</text>}
      </WallScreen>
      <Bench x={6} w={150} top={112} />
      <Microscope x={40} y={112} />
      <g transform="translate(118 112)"><rect x="-12" y="-10" width="24" height="10" rx="1" fill="#F4F6FA" stroke={INK} strokeWidth="1" />{[-8, -2, 4].map((x) => <rect key={x} x={x} y="-17" width="4" height="12" rx="2" fill="#F5B5D0" stroke={INK} strokeWidth=".8" />)}</g>
      <Bench x={176} w={136} top={120} color="#DDE6EA" />
      <Actor c={LAB_F} x={AX} size={S} pose={a} expr={pick<Expr>(u, [[0, 'normal'], [1.0, 'surprised'], [1.9, 'happy']])} />
      <Actor c={LAB_M} x={BX} size={S} pose={b} flip={turn} expr={pick<Expr>(u, [[0, 'normal'], [1.9, 'happy']])} />
      <Sparkle t={u} t0={2.55} x={meet[0]} y={meet[1] + 14} />
      <Sparkle t={u} t0={1.95} x={240} y={62} s={1.4} />
      <Stamp x={240} y={66} text="첫 성공" k={seg(u, 2.0, 2.4)} color="#2E8A5A" />
      <Bubble t={u} t0={2.6} t1={4.5} at={AX} y={topOf(LAB_F, Y, S) - 14} text="해냈어요!" size={12} />
    </g>
  )
}

// ─── 생명 ▲ 건강식품 해외 수출 대박: 항구 크레인이 '데굴 홍삼' 컨테이너를 배에 싣고, 배가 뱃고동 → 일꾼들 만세
const healthExport: FieldFn = (u) => {
  const lift = seg(u, 0.3, 1.0), move = ease.inOut(seg(u, 1.0, 2.2)), drop = seg(u, 2.2, 2.8)
  const cx = 104 + move * 146, cy = GROUND - lift * 92 + drop * 42 // 컨테이너 바닥
  const wave = (i: number) => Math.sin(u * 3 + i) * 1.5
  const cheer = u > 2.9
  return (
    <g>
      <Sky id="tvf-port" top="#8FCDF0" bottom="#D8F0FA" clouds={[[60, 22, 1], [190, 16, 0.8]]} />
      {/* 바다 + 배 */}
      <rect y="104" width={W} height={GROUND - 104} fill="#4F9AD0" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 90 - 20} ${112 + i * 9 + wave(i)} q10 -3 20 0 t20 0`} stroke="#ffffff88" strokeWidth="1.4" fill="none" />)}
      <g transform={`translate(0 ${Math.sin(u * 2) * 1})`}>
        <path d="M184 112 H316 L306 134 H196Z" fill="#2E4A7A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M190 120 H312" stroke="#E0533F" strokeWidth="3" />
        <text x="252" y="131" textAnchor="middle" fontSize="7" fill="#fff">DEGUL EXPRESS</text>
        <rect x="286" y="82" width="22" height="30" fill="#F4F0E8" stroke={INK} strokeWidth="1.4" />
        {[0, 1].map((r) => <rect key={r} x="290" y={86 + r * 10} width="14" height="5" fill="#8EC5E8" />)}
        <rect x="294" y="70" width="8" height="12" fill="#E0533F" stroke={INK} strokeWidth="1.2" />
        {/* 먼저 실린 컨테이너 */}
        {[[196, '#3E8A5A', '유럽행'], [222, '#5E8FC9', '미국행'], [196, '#C99A3A', '일본행']].map(([x, c, s], i) => (
          <g key={i}><rect x={Number(x)} y={i === 2 ? 82 : 96} width="24" height="15" fill={String(c)} stroke={INK} strokeWidth="1.2" />
            {[4, 8, 12, 16, 20].map((d) => <path key={d} d={`M${Number(x) + d} ${i === 2 ? 84 : 98} v11`} stroke="rgba(0,0,0,0.18)" strokeWidth="1" />)}
            <text x={Number(x) + 12} y={i === 2 ? 92 : 106} textAnchor="middle" fontSize="5.5" fill="#fff">{s}</text></g>
        ))}
      </g>
      {u > 2.9 && u < 4.2 && <text x="300" y={62 - seg(u, 2.9, 4.2) * 8} textAnchor="middle" fontSize="10" fill={INK} opacity={1 - seg(u, 3.8, 4.2)}>부우웅~</text>}
      {/* 부두 */}
      <rect y={GROUND - 4} width="190" height="4" fill="#8A8F9A" />
      <Sidewalk y={GROUND} color="#A9ACB2" />
      {/* 크레인: 다리 두 개 · 위 팔(배 위까지) · 움직이는 대차 · 줄 */}
      <g strokeLinejoin="round">
        <path d={`M92 ${GROUND} L100 20 M150 ${GROUND} L142 20`} stroke="#E8A93A" strokeWidth="5" />
        <path d={`M92 ${GROUND} L100 20 M150 ${GROUND} L142 20`} stroke={INK} strokeWidth="1" />
        {[60, 100].map((y) => <path key={y} d={`M${96 - y * 0.04} ${y} H${146 + y * 0.04}`} stroke="#E8A93A" strokeWidth="3" />)}
        <rect x="88" y="14" width="190" height="8" fill="#E8A93A" stroke={INK} strokeWidth="1.4" />
        {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${92 + i * 10} 14 l5 8`} stroke={INK} strokeWidth=".7" />)}
        <rect x="104" y="24" width="30" height="16" fill="#F4F0E8" stroke={INK} strokeWidth="1.2" /><rect x="108" y="27" width="22" height="7" fill="#8EC5E8" />
        <rect x={cx + 2} y="20" width="16" height="6" fill="#3A3F4C" stroke={INK} strokeWidth="1" />
        <path d={`M${cx + 6} 26 V${cy - 26} M${cx + 14} 26 V${cy - 26}`} stroke={INK} strokeWidth="1" />
        <path d={`M${cx - 2} ${cy - 21} L${cx + 10} ${cy - 27} L${cx + 22} ${cy - 21}`} stroke={INK} strokeWidth="1.2" fill="none" />
      </g>
      {/* 데굴 홍삼 컨테이너 */}
      <g>
        <rect x={cx - 2} y={cy - 21} width="24" height="21" fill="#C2453A" stroke={INK} strokeWidth="1.4" />
        {[2, 6, 10, 14, 18].map((d) => <path key={d} d={`M${cx + d} ${cy - 19} v17`} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />)}
        <rect x={cx} y={cy - 15} width="20" height="8" fill="#F7E8C8" />
        <text x={cx + 10} y={cy - 9} textAnchor="middle" fontSize="5.6" fill="#8A2A22">데굴 홍삼</text>
      </g>
      {/* 일꾼: 신호수(팔로 위·오른쪽 신호) · 동료 */}
      <Actor c={WORKER} x={52} size={S} pose={cheer ? CHEER(u) : u < 2.2 ? { ...STAND, head: -14, armN: [150 + Math.sin(u * 5) * 12, 6], armF: [-4, 10] } : { ...STAND, armN: [90, 0] }} expr={cheer ? 'happy' : 'normal'} />
      <Actor c={WORKER2} x={22} size={S} pose={cheer ? CHEER(u + 0.4) : { ...STAND, head: -10 }} expr={cheer ? 'happy' : 'normal'} />
      <Bubble t={u} t0={3.0} t1={4.5} at={52} y={topOf(WORKER, GROUND, S) - 14} text="수출 대박!" size={12} />
    </g>
  )
}

// ─── 생명 ▲ 노화 연구 큰 성과 발표: 기자회견장. 박사가 단상에서 발표, 옆 화면 그래프(보통 vs 신약), 기자들 플래시
const agingTalk: FieldFn = (u) => {
  const k = seg(u, 0.6, 2.0)
  const flash = (i: number) => u > 2.1 && Math.sin(u * 9 + i * 2.3) > 0.85
  return (
    <g>
      {/* 뒤 현수막 벽 */}
      <rect width={W} height={GROUND} fill="#2E4A7A" />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => <text key={`${r}${c}`} x={c * 60 + (r % 2) * 30} y={16 + r * 24} fontSize="7" fill="#ffffff22">데굴바이오</text>))}
      <rect x="68" y="8" width="150" height="16" rx="3" fill="#fff" />
      <text x="143" y="19.5" textAnchor="middle" fontSize="9" fill="#2E4A7A">노화 연구 결과 발표회</text>
      {/* 화면: 나이 들수록 → 노화 정도. 보통(회색) vs 신약(초록) */}
      <WallScreen x={186} y={32} w={120} h={74} bg="#F4F6FA">
        <text x="62" y="10" textAnchor="middle" fontSize="7.5" fill={INK}>노화 속도</text>
        <path d="M14 14 V64 H114" stroke={INK} strokeWidth="1" fill="none" />
        <text x="64" y="72" textAnchor="middle" fontSize="5.5" fill="#7A7468">나이 →</text>
        <path d="M14 60 Q60 46 110 18" fill="none" stroke="#9AA0AC" strokeWidth="2.4" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
        <path d="M14 60 Q60 56 110 50" fill="none" stroke="#2E8A5A" strokeWidth="2.8" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - seg(u, 1.1, 2.4)} />
        {k > 0.9 && <text x="96" y="24" fontSize="6" fill="#7A7468">보통</text>}
        {u > 2.4 && <text x="80" y="48" fontSize="7" fill="#2E8A5A">신약 ▼ 절반</text>}
      </WallScreen>
      {/* 무대 + 단상 */}
      <rect y="128" width={W} height={GROUND - 128} fill="#3A3F4C" />
      <path d="M0 128 H320" stroke={INK} strokeWidth="1.6" />
      <FrontActor c={LAB_OLD} x={108} y={150} size={48} expr={pick<Expr>(u, [[0, 'normal'], [2.4, 'happy']])} pose={u > 2.4 && u < 3.4 ? 'out' : 'idle'} />
      <g transform="translate(108 102)">
        {[-8, 0, 8].map((dx, i) => <g key={i} transform={`translate(${dx} 0) rotate(${dx * 2})`}><path d="M0 2 V-4" stroke="#3A3F4C" strokeWidth="1.4" /><rect x="-2.6" y="-10" width="5.2" height="7" rx="2.4" fill={['#E0533F', '#2E6FD8', '#F2C230'][i]} stroke={INK} strokeWidth=".8" /></g>)}
        <path d="M-26 0 H26 L22 50 H-22Z" fill="#E8E2D6" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="0" cy="20" r="8" fill="#2E8A5A" stroke={INK} strokeWidth="1.2" /><path d="M-4 20 Q0 12 4 20 Q0 26 -4 20" fill="#fff" />
      </g>
      {/* 기자들 (뒷모습) + 카메라 */}
      {[[36, 0], [74, 1], [246, 2]].map(([x, i]) => (
        <g key={i}>
          <FrontActor c={PRESS[i]} x={x} y={196} size={52} back />
          <g transform={`translate(${x + (i === 2 ? -10 : 10)} 104)`}><Camera /></g>
          <Pop x={x + (i === 2 ? -6 : 14)} y={100} on={flash(i)} />
        </g>
      ))}
      <NewsCam x={290} y={190} dir={-1} flash={Math.sin(u * 4) > 0} />
      <Bubble t={u} t0={0.4} t1={2.3} at={108} y={42} text="노화를 늦추는 데" size={11} />
      <Bubble t={u} t0={2.4} t1={4.5} at={108} y={42} text="성공했습니다!" size={12} />
    </g>
  )
}

/** 회의실 화이트보드: 시험 이름 줄마다 '실패' 도장이 차례로 */
const trialFail: FieldFn = (u) => {
  const rows = ['1차 시험 (쥐)', '2차 시험 (100명)', '3차 시험 (1천 명)']
  const at = [0.5, 1.2, 1.9]
  const BX = 150, FX = 54
  const pointT: [number, number] = [184, 60 + Math.min(2, Math.floor(Math.max(0, u - 0.3) / 0.7)) * 19]
  const mPose: SidePose = u < 2.3 ? aimArm(LAB_M, STAND, BX, GROUND, false, pointT, false, S) : HOLD_HEAD(u)
  return (
    <g>
      <rect width={W} height={GROUND} fill="#EDE8DE" />
      <Win x={14} y={20} w={56} h={52} glass="#BFD8E8"><path d="M14 60 L30 46 L44 56 L56 42 L70 56 V72 H14Z" fill="#9AB8A8" /></Win>
      {/* 화이트보드 */}
      <g>
        <rect x="170" y="26" width="140" height="88" rx="3" fill="#FFFFFF" stroke="#8A8F9A" strokeWidth="3" />
        <rect x="200" y="114" width="80" height="4" fill="#8A8F9A" />
        <rect x="214" y="111" width="10" height="3" fill="#2E6FD8" /><rect x="228" y="111" width="10" height="3" fill="#E0533F" />
        <text x="240" y="40" textAnchor="middle" fontSize="9" fill="#2E4A7A">신약 임상 시험 결과</text>
        <path d="M180 45 H300" stroke="#2E4A7A" strokeWidth="1" />
        {rows.map((r, i) => (
          <g key={i}>
            <text x="180" y={62 + i * 19} fontSize="8" fill={INK}>{r}</text>
            <Stamp x={278} y={59 + i * 19} text="실패" k={seg(u, at[i], at[i] + 0.35)} size={9} rot={-8} />
          </g>
        ))}
      </g>
      <Floor y={GROUND - 4} color="#CFC6B6" />
      {/* 회의 책상 + 서류 */}
      <Bench x={14} w={108} top={120} color="#B88A5A" legs="#6A4A2A" />
      <g transform="translate(40 120) rotate(-6)"><rect x="-10" y="-3" width="20" height="3" fill="#fff" stroke={INK} strokeWidth=".8" /></g>
      <Actor c={LAB_F} x={FX} size={S} pose={u < 2.2 ? { ...STAND, head: -10, armN: [40, 70] } : SLUMP} expr={u < 1.3 ? 'normal' : u < 2.2 ? 'surprised' : 'sad'} />
      <Actor c={LAB_M} x={BX} size={S} pose={mPose} expr={pick<Expr>(u, [[0, 'normal'], [1.3, 'surprised'], [2.3, 'sad']])} />
      <Sweat t={u} t0={1.4} x={BX + 10} y={topOf(LAB_M, GROUND, S) + 10} />
      <Gloom t={u} t0={2.5} x={FX + 8} y={topOf(LAB_F, GROUND, S) - 4} />
      <Bubble t={u} t0={2.5} t1={4.5} at={BX} y={topOf(LAB_M, GROUND, S) - 14} text="세 번 다…" size={12} />
    </g>
  )
}

/** 마트 진열대 상자 하나 (x = 왼쪽 아래) */
function Box({ x, y, c, label }: { x: number; y: number; c: string; label?: string }) {
  return <g><rect x={x} y={y - 16} width="15" height="16" rx="1" fill={c} stroke={INK} strokeWidth="1" /><rect x={x + 2} y={y - 12} width="11" height="6" fill="#fff" />{label && <text x={x + 7.5} y={y - 7.5} textAnchor="middle" fontSize="4" fill={c}>{label}</text>}</g>
}

// ─── 생명 ▼ 제품 안전성 논란 확산: 마트 직원이 '판매 중지' 종이를 붙이고 상자를 빼서 수레에 → 들고 있던 손님 놀람
const safetyRecall: FieldFn = (u) => {
  const CX = 214, SX = 62
  const signK = ease.back(seg(u, 0.5, 0.9))
  const taken = Math.floor(seg(u, 1.1, 2.9) * 6) // 빼낸 상자 수
  const reach: [number, number] = taken < 6 && u > 1.0 ? [166 - (taken % 3) * 17, 92] : [150, 66]
  const cPose = u < 0.4 ? STAND : aimArm(CLERK, STAND, CX, GROUND, true, u < 1.0 ? [150, 66] : reach, false, S)
  const hold = <g transform="translate(-2 6)"><Box x={-7} y={8} c="#3E9A5A" label="데굴 비타" /></g>
  return (
    <g>
      <rect width={W} height={GROUND} fill="#F4EEDC" />
      <rect y="0" width={W} height="12" fill="#E0533F" />
      <text x="160" y="9.5" textAnchor="middle" fontSize="7.5" fill="#fff">데굴마트 · 건강식품 코너</text>
      {/* 진열대 3단 */}
      <rect x="6" y="20" width="220" height={GROUND - 20} fill="#E2D8C4" stroke={INK} strokeWidth="1.6" />
      {[56, 92, 128].map((y) => <g key={y}><rect x="6" y={y} width="220" height="5" fill="#C9BCA2" stroke={INK} strokeWidth="1" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={14 + i * 30} y={y + 1} width="12" height="3.4" fill="#FFF6C8" />)}</g>)}
      {/* 위 칸·아래 칸: 다른 상품 */}
      {Array.from({ length: 12 }, (_, i) => <Box key={`a${i}`} x={10 + i * 18} y={56} c={['#E0A83A', '#C77FA8', '#5E8FC9'][Math.floor(i / 4)]} />)}
      {Array.from({ length: 12 }, (_, i) => <g key={`c${i}`}><rect x={12 + i * 18} y={112} width="10" height="16" rx="3" fill={['#F2C230', '#E0533F', '#8EC5E8'][Math.floor(i / 4)]} stroke={INK} strokeWidth="1" /><rect x={14 + i * 18} y={108} width="6" height="5" fill="#fff" stroke={INK} strokeWidth=".8" /></g>)}
      {/* 가운데 칸: 왼쪽은 다른 상품, 오른쪽 6개가 데굴 비타 */}
      {Array.from({ length: 6 }, (_, i) => <Box key={`b${i}`} x={10 + i * 18} y={92} c="#8A6AA8" />)}
      {Array.from({ length: 6 }, (_, i) => (5 - i) >= taken && <Box key={`v${i}`} x={118 + i * 17} y={92} c="#3E9A5A" label="데굴 비타" />)}
      {signK > 0 && <g transform={`translate(150 66) scale(${signK}) rotate(-4)`}><rect x="-30" y="-10" width="60" height="20" fill="#fff" stroke="#D2362F" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="9.5" fill="#D2362F">판매 중지</text></g>}
      <Floor y={GROUND - 2} color="#E6E0D2" />
      {/* 회수 수레 */}
      <g transform="translate(258 0)">
        <path d={`M-26 ${GROUND - 34} H26 L22 ${GROUND - 8} H-22Z`} fill="#C8CED8" stroke={INK} strokeWidth="1.4" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-20 + i * 10} ${GROUND - 34} V${GROUND - 8}`} stroke="#8A90A0" strokeWidth="1" />)}
        {Array.from({ length: taken }, (_, i) => <Box key={i} x={-22 + (i % 3) * 15} y={GROUND - 30 - Math.floor(i / 3) * 14} c="#3E9A5A" />)}
        <path d={`M26 ${GROUND - 34} L36 ${GROUND - 50}`} stroke={INK} strokeWidth="2" />
        <rect x="-26" y={GROUND - 30} width="52" height="10" fill="#F7E8C8" stroke={INK} strokeWidth="1" />
        <text y={GROUND - 22.5} textAnchor="middle" fontSize="7" fill="#D2362F">회수 상품</text>
        {[-18, 18].map((x) => <circle key={x} cx={x} cy={GROUND - 4} r="4" fill="#3A3F4C" />)}
      </g>
      <Actor c={CLERK} x={CX} size={S} pose={cPose} flip />
      <Actor c={SUIT_F} x={SX} size={S} pose={u < 1.0 ? { ...STAND, head: 6, armN: [50, 60] } : { ...STAND, head: -4, armN: [70, 40] }} holding={hold} expr={pick<Expr>(u, [[0, 'normal'], [0.9, 'surprised'], [2.0, 'sad']])} />
      <Exclaim t={u} t0={0.9} x={SX} y={topOf(SUIT_F, GROUND, S) - 6} />
      <Bubble t={u} t0={2.2} t1={4.5} at={SX} y={topOf(SUIT_F, GROUND, S) - 14} text="이거 먹었는데…" size={12} />
    </g>
  )
}

/** 회사 본사 정문 (유리 외벽 · 회전문 · 간판) */
function Headquarters({ name, u }: { name: string; u: number }) {
  return (
    <g>
      <Sky id="tvf-hq" top="#A9C8E0" bottom="#DCE8F0" clouds={[[30, 20, 0.8]]} />
      <rect x="60" y="4" width="200" height={GROUND - 4} fill="#7FA6C4" stroke={INK} strokeWidth="2" />
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={66 + c * 32.5} y={10 + r * 15} width="29" height="12" fill={(r + c) % 3 ? '#A9CBE0' : '#BFDDF0'} stroke="#5A7A98" strokeWidth=".8" />))}
      <rect x="84" y="100" width="152" height="14" fill="#2E3A5C" stroke={INK} strokeWidth="1.4" />
      <text x="160" y="110.5" textAnchor="middle" fontSize="9" fill="#fff">{name}</text>
      {/* 회전문 */}
      <rect x="132" y="118" width="56" height={GROUND - 118} fill="#5A7A98" stroke={INK} strokeWidth="1.6" />
      <path d={`M160 118 V${GROUND}`} stroke={INK} strokeWidth="1.4" />
      <g transform={`translate(160 ${(118 + GROUND) / 2}) scale(${Math.cos(u * 1.4)} 1)`}><rect x="-24" y="-18" width="48" height="36" fill="#BFDDF0" opacity="0.6" /></g>
      {[[66, 118], [196, 118]].map(([x, y]) => <rect key={x} x={x} y={y} width="58" height={GROUND - y} fill="#A9CBE0" stroke={INK} strokeWidth="1.2" />)}
      <rect x="0" y="120" width="60" height={GROUND - 120} fill="#9AA8BA" stroke={INK} strokeWidth="1.2" />
      <rect x="260" y="110" width="60" height={GROUND - 110} fill="#B8AE9E" stroke={INK} strokeWidth="1.2" />
      <Sidewalk />
    </g>
  )
}

// ─── 생명 ▼ 연구 결과 조작 의혹: 본사 회전문에서 임원이 나오자 기자들이 마이크·카메라를 들이댐 → 손으로 얼굴 가리고 지나감
const fraud: FieldFn = (u) => {
  // 임원: 문 안(작게) → 앞으로 나옴 → 왼쪽으로 빠르게 걸어감
  const out = ease.out(seg(u, 0.2, 1.1))
  const size = 42 + out * 12
  const bx = u < 1.1 ? 160 : keys(u, [[1.1, 160], [4.6, 76]], ease.linear)
  const by = GROUND - 10 + out * 10
  const g = gaitOf(BOSS)
  const cover: SidePose = { ...g.pose(u), lean: 6, head: 10, armN: [120, 110] } // 가까운 손으로 얼굴 가림
  const mic = <g transform="rotate(-70) translate(0 -4)"><HandMic /></g>
  const flash = (i: number) => u > 1.0 && Math.sin(u * 11 + i * 2) > 0.8
  const rx = u < 1.1 ? 100 : Math.min(100, bx - 40) // 기자는 임원 앞에서 뒷걸음질
  return (
    <g>
      <Headquarters name="데굴바이오 본사" u={u} />
      <NewsCam x={292} dir={-1} flash={Math.sin(u * 4) > 0} />
      <Actor c={PRESS[0]} x={258} size={S} flip pose={u > 1.6 ? aimArm(PRESS[0], STAND, 258, GROUND, true, [232, topOf(PRESS[0]) + 16], false, S) : STAND} holding={<g transform="rotate(-90)"><Camera /></g>} />
      <Pop x={226} y={topOf(PRESS[0]) + 14} on={flash(0)} />
      <Actor c={BOSS} x={bx} y={by} size={size} pose={u < 0.2 ? STAND : cover} flip expr="sad" />
      <Actor c={PRESS[1]} x={rx} size={S} pose={u > 0.8 ? aimArm(PRESS[1], STAND, rx, GROUND, false, [rx + 26, topOf(PRESS[1]) + 18], false, S) : STAND} flip={false} holding={u > 0.8 ? mic : undefined} expr={u > 0.8 ? 'surprised' : 'normal'} />
      <Actor c={PRESS[2]} x={keys(u, [[1.4, 216], [4.6, 120]], ease.linear)} size={S} flip pose={u > 1.4 ? g.pose(u + 0.3) : STAND} holding={undefined} />
      <Pop x={bx + 10} y={by - size * 1.2} on={flash(2)} />
      <Sweat t={u} t0={2.4} x={bx + 6} y={by - size * 1.75} />
      <Bubble t={u} t0={1.0} t1={2.8} at={rx} y={topOf(PRESS[1]) - 14} text="조작이 사실입니까?" size={11} />
      <Bubble t={u} t0={3.0} t1={4.5} at={Math.max(40, bx)} y={by - size * 1.82 - 14} text="…" size={13} tail="right" />
    </g>
  )
}

// ─── IT ▲ 새 AI 서비스 대히트: 빌딩 광고판의 AI 캐릭터 · 다운로드 수가 쭉 → 거리 사람들이 폰에 말 걸고 대답 들음
const aiHit: FieldFn = (u) => {
  const dl = tween(12, 1000, ease.in(seg(u, 0.2, 2.6)))
  const blink = Math.sin(u * 3) > 0.92
  const AX = 74, BX = 168, CX = 246
  const pA = phoneLook(FANS[1], STAND, AX, GROUND, false, S)
  const pB = phoneLook(FANS[2], STAND, BX, GROUND, true, S)
  return (
    <g>
      <Sky id="tvf-ai" top="#9ED4F2" bottom="#E0F2FA" clouds={[[290, 18, 0.7]]} />
      {[[0, 40, 38], [282, 30, 38]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={GROUND - y} fill="#B8C2CE" stroke={INK} strokeWidth="1.4" />{Array.from({ length: 8 }, (_, r) => <rect key={r} x={x + 5} y={y + 8 + r * 13} width={w - 10} height="6" fill="#DCE6F0" />)}</g>)}
      <rect x="38" y="6" width="244" height={GROUND - 6} fill="#D8D2C6" stroke={INK} strokeWidth="2" />
      {/* 광고판 */}
      <g transform="translate(48 26)">
        <rect width="224" height="72" rx="4" fill="#2A2E5A" stroke={INK} strokeWidth="2.4" />
        <defs><linearGradient id="tvf-aibg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5A4AC8" /><stop offset="1" stopColor="#2E8AD8" /></linearGradient></defs>
        <rect x="3" y="3" width="218" height="66" rx="2" fill="url(#tvf-aibg)" />
        {/* AI 캐릭터 얼굴 */}
        <g transform={`translate(44 40) translate(0 ${Math.sin(u * 3) * 2})`}>
          <path d="M0 -30 V-38" stroke="#fff" strokeWidth="2" /><circle cy="-40" r="3.4" fill="#FFE27A" stroke={INK} strokeWidth="1" />
          <rect x="-26" y="-30" width="52" height="44" rx="16" fill="#F4F6FA" stroke={INK} strokeWidth="1.8" />
          <rect x="-18" y="-20" width="36" height="22" rx="10" fill="#2A2E5A" />
          {blink ? <path d="M-11 -9 h7 M4 -9 h7" stroke="#7FF0E0" strokeWidth="2" /> : <><ellipse cx="-7" cy="-9" rx="3" ry="4" fill="#7FF0E0" /><ellipse cx="7" cy="-9" rx="3" ry="4" fill="#7FF0E0" /></>}
          <path d="M-5 -2 Q0 2 5 -2" stroke="#7FF0E0" strokeWidth="1.6" fill="none" />
          <circle cx="-17" cy="6" r="3" fill="#F7A3C0" opacity=".7" /><circle cx="17" cy="6" r="3" fill="#F7A3C0" opacity=".7" />
        </g>
        <text x="146" y="22" textAnchor="middle" fontSize="12" fill="#fff">AI 비서 '데굴이'</text>
        <text x="146" y="38" textAnchor="middle" fontSize="7.5" fill="#D8E4FF">무엇이든 물어보세요</text>
        <rect x="96" y="46" width="100" height="22" rx="11" fill="#ffffff22" />
        <text x="146" y="61" textAnchor="middle" fontSize="10" fill="#FFE27A">다운로드 {dl >= 1000 ? '1,000만' : `${won(dl)}만`} ▲</text>
      </g>
      {/* 1층 가게 유리 */}
      {[44, 108, 172, 236].map((x) => <rect key={x} x={x} y="104" width="40" height={GROUND - 104} fill="#A9CBE0" stroke={INK} strokeWidth="1.2" />)}
      <Sidewalk />
      <Actor c={FANS[1]} x={AX} size={S} pose={u < 1.2 ? { ...pA, head: 0 } : pA} holding={PHONE} expr={u > 2.4 ? 'happy' : 'normal'} />
      <Actor c={FANS[2]} x={BX} size={S} pose={pB} flip holding={PHONE} expr={u > 1.6 ? 'happy' : 'normal'} />
      <Actor c={SUIT} x={CX} size={S} pose={u > 2.6 ? CLAP(u) : { ...STAND, head: -12 }} flip expr={u > 2.6 ? 'happy' : 'surprised'} />
      <Bubble t={u} t0={0.5} t1={1.9} at={AX} y={topOf(FANS[1]) - 14} text="내일 날씨 알려 줘" size={10} />
      {u > 2.0 && u < 3.3 && <g transform={`translate(${AX + 30} ${topOf(FANS[1]) + 6})`}><rect x="-30" y="-9" width="60" height="16" rx="8" fill="#5A4AC8" stroke={INK} strokeWidth="1.4" /><path d="M-22 7 L-26 14 L-16 7" fill="#5A4AC8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" /><text y="3" textAnchor="middle" fontSize="8" fill="#fff">맑음이에요 ☀</text></g>}
      <Bubble t={u} t0={3.2} t1={4.5} at={CX} y={topOf(SUIT) - 14} text="나도 깔아야지!" size={11} tail="right" />
    </g>
  )
}

/** 반도체 칩 상자 (작은 검은 칩이 줄줄이) */
function ChipTray({ x, y }: { x: number; y: number }) {
  return <g><rect x={x} y={y - 7} width="22" height="7" rx="1" fill="#E8ECF2" stroke={INK} strokeWidth="1" />{[3, 9, 15].map((d) => <rect key={d} x={x + d} y={y - 6} width="4.6" height="4" fill="#2E323C" />)}</g>
}

/** 클린룸 (하얀 벽 · 노란 불빛 창 · 공기 필터) + 컨베이어 */
function CleanRoom({ u, speed }: { u: number; speed: number }) {
  const off = (u * speed) % 30
  return (
    <g>
      <rect width={W} height={GROUND} fill="#F0F0F6" />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 42 + 4} y="2" width="34" height="8" fill="#E2E4EC" stroke="#C8CCD8" strokeWidth="1" />)}
      <rect x="6" y="20" width="96" height="50" fill="#FFF2C8" stroke="#C8CCD8" strokeWidth="2" />
      <path d="M54 20 V70" stroke="#C8CCD8" strokeWidth="2" />
      <Floor y={GROUND - 4} color="#DCDCE6" />
      {/* 컨베이어: 다리 · 벨트 · 바퀴 */}
      <g>
        {[20, 140, 260].map((x) => <path key={x} d={`M${x} 128 V${GROUND}`} stroke="#8A8F9A" strokeWidth="4" />)}
        <rect x="0" y="118" width={W} height="10" rx="3" fill="#3A3F4C" stroke={INK} strokeWidth="1.4" />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i * 30 - off + 15} cy="123" r="3" fill="#8A8F9A" />)}
      </g>
    </g>
  )
}

// ─── IT ▲ 반도체 주문 폭주: 클린룸 화면에 주문 수가 치솟고 '주문 폭주!' → 벨트가 빨라지고 상자가 쌓임
const chipOrder: FieldFn = (u) => {
  const speed = 30 + seg(u, 1.0, 2.4) * 90
  const pos = (i: number) => (u * speed * 0.9 + i * 46) % 320
  const orders = tween(1200, 98000, ease.in(seg(u, 0.3, 2.6)))
  const piled = Math.floor(seg(u, 1.6, 4.2) * 6)
  return (
    <g>
      <CleanRoom u={u} speed={speed} />
      <WallScreen x={166} y={28} w={140} h={62}>
        <text x="8" y="12" fontSize="7.5" fill="#9AB8E0">오늘 주문 (개)</text>
        <text x="132" y="38" textAnchor="end" fontSize="20" fill={u > 1.8 ? '#FF6A5A' : '#fff'}>{won(orders)}</text>
        {u > 1.8 && Math.sin(u * 10) > -0.3 && <g><rect x="8" y="46" width="124" height="15" rx="3" fill="#E04848" /><text x="70" y="57" textAnchor="middle" fontSize="9" fill="#fff">주문 폭주! 밤새 만들어요</text></g>}
      </WallScreen>
      {/* 방진복 일꾼 (벨트 뒤, 다리는 벨트에 가림) */}
      <Actor c={CLEAN} x={96} size={S} pose={u < 1.8 ? aimArm(CLEAN, STAND, 96, GROUND, false, [116, 114], false, S) : { ...aimArm(CLEAN, STAND, 96, GROUND, false, [118 + Math.sin(u * 14) * 6, 114], false, S), lean: 8 }} expr={u > 1.8 ? 'surprised' : 'normal'} />
      <Actor c={{ ...CLEAN, outfit: { ...CLEAN.outfit, gender: 'f', hair: 'bun' } }} x={190} size={S} flip pose={aimArm(CLEAN, STAND, 190, GROUND, true, [172 + Math.sin(u * (u > 1.8 ? 14 : 5)) * 5, 114], false, S)} expr={u > 1.8 ? 'surprised' : 'normal'} />
      <rect x="0" y="118" width={W} height="10" rx="3" fill="#3A3F4C" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 7 }, (_, i) => <ChipTray key={i} x={pos(i) - 22} y={118} />)}
      {/* 끝에 쌓이는 출고 상자 */}
      {Array.from({ length: piled }, (_, i) => <Crate key={i} x={264 + (i % 2) * 26} y={GROUND - Math.floor(i / 2) * 18} w={24} h={18} label="출고" />)}
      <Sweat t={u} t0={2.2} x={106} y={topOf(CLEAN) + 6} />
      <Bubble t={u} t0={2.4} t1={4.5} at={96} y={topOf(CLEAN) - 14} text="손이 모자라요!" size={11} />
    </g>
  )
}

// ─── IT ▲ 스마트폰 판매 신기록: 매장 앞 긴 줄 · 문이 열리고 첫 손님이 상자를 들고 나와 만세 · 판매 수 신기록
const phoneRecord: FieldFn = (u) => {
  const sold = tween(98, 130, seg(u, 1.6, 3.4))
  const out = ease.out(seg(u, 0.8, 1.8))
  const sz = 44 + out * 10
  const fx = 200 + out * 26, fy = GROUND - 8 + out * 8
  const g = gaitOf(FANS[3])
  const box = <g transform="scale(1.7) translate(-6 -10)"><rect width="12" height="16" rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1" /><rect x="3" y="3" width="6" height="10" rx="1" fill="#2E323C" /></g>
  return (
    <g>
      <Sky id="tvf-phone" top="#A0D2F0" bottom="#E4F4FA" />
      <rect x="6" y="20" width="308" height={GROUND - 20} fill="#F4F4F6" stroke={INK} strokeWidth="2" />
      <rect x="6" y="20" width="308" height="20" fill="#2A2E38" />
      <text x="160" y="34" textAnchor="middle" fontSize="10" fill="#fff">데굴폰 스토어</text>
      {/* 큰 포스터 */}
      <g transform="translate(16 48)"><rect width="84" height="64" rx="3" fill="#2E6FD8" stroke={INK} strokeWidth="1.6" />
        <rect x="30" y="8" width="24" height="44" rx="5" fill="#1E2A44" stroke="#fff" strokeWidth="1.4" /><rect x="33" y="13" width="18" height="34" rx="2" fill="#8EC5E8" />
        <text x="42" y="61" textAnchor="middle" fontSize="7" fill="#fff">데굴폰 X 출시</text></g>
      {/* 판매 수 판 */}
      <g transform="translate(244 48)"><rect width="62" height="44" rx="3" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <text x="31" y="12" textAnchor="middle" fontSize="7" fill="#7A7468">첫날 판매</text>
        <text x="31" y="32" textAnchor="middle" fontSize="13" fill="#E04848">{sold}만 대</text></g>
      <Stamp x={275} y={104} text="신기록" k={seg(u, 3.2, 3.6)} size={11} />
      {/* 유리문 (열림) */}
      <rect x="170" y="56" width="60" height={GROUND - 56} fill="#FFF6D8" stroke={INK} strokeWidth="1.6" />
      <rect x={170 - out * 0} y="56" width={30 - out * 22} height={GROUND - 56} fill="#A9CBE0" opacity=".85" stroke={INK} strokeWidth="1" />
      <rect x={200 + out * 22} y="56" width={30 - out * 22} height={GROUND - 56} fill="#A9CBE0" opacity=".85" stroke={INK} strokeWidth="1" />
      <Sidewalk />
      {/* 줄 선 사람들 (문 쪽을 봄) */}
      {[0, 1, 2].map((i) => <Actor key={i} c={[SUIT, FANS[0], DEV][i]} x={118 - i * 34} size={S} pose={u > 2.0 ? CLAP(u + i) : { ...STAND, head: -4 }} expr={u > 2.0 ? 'happy' : 'normal'} />)}
      {/* 첫 손님: 문에서 나와(작게 → 크게) 상자를 머리 위로 */}
      <Actor c={FANS[3]} x={fx} y={fy} size={sz} pose={u < 1.8 ? g.pose(u) : CHEER(u)} holding={u > 0.8 ? box : undefined} expr="happy" />
      <Bubble t={u} t0={2.0} t1={4.5} at={fx} y={fy - sz * 1.9 - 18} text="1등으로 샀다!" size={11} tail="right" />
    </g>
  )
}

/** 사무실 책상 하나 (모니터 화면 red = 해킹) */
function HackDesk({ x, red, u }: { x: number; red: boolean; u: number }) {
  return (
    <g>
      <Bench x={x - 34} w={68} top={116} color="#D8CDB8" legs="#7A6A5A" />
      <Monitor x={x} y={116} w={40} h={26} bg={red ? '#3A0A0A' : '#1E2A44'}>
        {red ? <g>
          <circle cx="20" cy="11" r="6" fill="#FF4A3A" opacity={0.6 + 0.4 * Math.sin(u * 10)} />
          <circle cx="17.6" cy="10" r="1.4" fill="#3A0A0A" /><circle cx="22.4" cy="10" r="1.4" fill="#3A0A0A" /><path d="M17 14 h6" stroke="#3A0A0A" strokeWidth="1.2" />
          <text x="20" y="23.5" textAnchor="middle" fontSize="5.5" fill="#FF8A7A">해킹 경고</text>
        </g> : <g>{[5, 10, 15, 20].map((y) => <path key={y} d={`M4 ${y} h${18 + (y * 7) % 14}`} stroke="#7FB0FF" strokeWidth="1.4" />)}</g>}
      </Monitor>
      <rect x={x - 12} y="112" width="24" height="4" rx="1" fill="#E8ECF2" stroke={INK} strokeWidth=".8" />
    </g>
  )
}

// ─── IT ▼ 대규모 해킹 사태: 사무실 모니터가 하나씩 빨간 경고 · 천장 경광등 · 직원들 놀라 뛰어감
const hack: FieldFn = (u) => {
  const redAt = [0.5, 0.9, 1.3]
  const alarm = u > 1.4
  const DX = 150
  return (
    <g>
      <rect width={W} height={GROUND} fill={alarm && Math.sin(u * 8) > 0 ? '#E8D4D0' : '#E4E2DA'} />
      <Win x={16} y={22} w={70} h={52} glass="#B8D0E2"><g>{[[18, 50], [34, 40], [52, 56], [70, 36]].map(([x, y], i) => <rect key={i} x={x} y={y} width="14" height={74 - y} fill="#8AA0B8" />)}</g></Win>
      <WallScreen x={120} y={14} w={180} h={60} bg={alarm ? '#3A0A0A' : '#1E2A44'}>
        {alarm ? <g><text x="90" y="26" textAnchor="middle" fontSize="13" fill="#FF6A5A">⚠ 보안 경고</text><text x="90" y="44" textAnchor="middle" fontSize="8" fill="#FFB0A0">고객 정보 1,000만 건 유출 의심</text></g>
          : <text x="90" y="34" textAnchor="middle" fontSize="9" fill="#9AB8E0">데굴소프트 · 업무 화면</text>}
      </WallScreen>
      {/* 천장 경광등 */}
      <g transform="translate(100 4)"><rect x="-8" y="0" width="16" height="6" fill="#3A3F4C" /><path d="M-6 6 Q0 16 6 6Z" fill={alarm ? '#FF3A2A' : '#9A5A5A'} stroke={INK} strokeWidth="1" />
        {alarm && <path d={`M0 12 L${Math.cos(u * 9) * 60} ${40} L${Math.cos(u * 9) * 60 + 20} 40Z`} fill="#FF3A2A" opacity=".18" />}</g>
      <Floor y={GROUND - 4} color="#C8C2B6" />
      {[60, DX, 240].map((x, i) => <HackDesk key={x} x={x} red={u > redAt[i]} u={u} />)}
      {/* 앞 직원: 모니터 보다 일어나 놀람 → 머리 감싸기 */}
      <Actor c={DEV} x={DX + 26} size={S} flip pose={u < 1.0 ? aimArm(DEV, STAND, DX + 26, GROUND, true, [DX + 10, 108], false, S) : u < 2.0 ? { ...STAND, lean: -6, head: -6, armN: [60, 40] } : HOLD_HEAD(u)} expr={u < 0.6 ? 'normal' : u < 2.0 ? 'surprised' : 'sad'} />
      {/* 뛰어가는 직원 */}
      <Actor c={SUIT_F} x={keys(u, [[1.4, 340], [3.6, -30]], ease.linear)} size={S} flip pose={run(u)} expr="surprised" />
      <Exclaim t={u} t0={0.6} x={DX + 26} y={topOf(DEV) - 6} text="!!" />
      <Bubble t={u} t0={2.2} t1={4.5} at={DX + 26} y={topOf(DEV) - 14} text="다 뚫렸어요!" size={12} tail="right" />
    </g>
  )
}

/** 서버 선반 하나: 불빛이 초록 → 빨강/꺼짐 */
function Rack({ x, dead, u }: { x: number; dead: number; u: number }) {
  return (
    <g>
      <rect x={x} y="24" width="52" height={GROUND - 24} rx="2" fill="#2A2E38" stroke={INK} strokeWidth="1.8" />
      {Array.from({ length: 10 }, (_, r) => {
        const y = 32 + r * 12
        const off = dead > 0 && r / 10 < dead
        return (
          <g key={r}>
            <rect x={x + 4} y={y} width="44" height="9" rx="1" fill="#3A3F4C" stroke="#1A1E26" strokeWidth=".8" />
            {[0, 1, 2].map((c) => <circle key={c} cx={x + 9 + c * 5} cy={y + 4.5} r="1.4" fill={off ? (c === 0 && Math.sin(u * 9 + r) > 0 ? '#FF3A2A' : '#3A2A2A') : (Math.sin(u * 13 + r * 2 + c) > -0.2 ? '#5AF07A' : '#2A5A3A')} />)}
            <path d={`M${x + 26} ${y + 4.5} h18`} stroke="#1A1E26" strokeWidth="2" />
          </g>
        )
      })}
    </g>
  )
}

// ─── IT ▼ 서버 먹통에 이용자 이탈: 서버실 선반 불이 위에서부터 꺼지고 연기 → 접속자 그래프 뚝 → 기술자 머리 감싸기
const serverDown: FieldFn = (u) => {
  const d = (i: number) => seg(u, 0.5 + i * 0.35, 1.3 + i * 0.35)
  const users = tween(312, 4, ease.in(seg(u, 1.0, 2.8)))
  const TX = keys(u, [[0.9, -20], [2.0, 150]], ease.linear)
  return (
    <g>
      <rect width={W} height={GROUND} fill="#2E3440" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 60} 0 V18`} stroke="#4A5260" strokeWidth="6" />)}
      <path d="M0 18 H320" stroke="#4A5260" strokeWidth="4" />
      {[14, 74, 196, 256].map((x, i) => <Rack key={x} x={x} dead={d(i)} u={u} />)}
      <Puff t={u} t0={1.3} x={100} y={40} />
      <Puff t={u} t0={1.9} x={228} y={34} dir={-1} />
      <Puff t={u} t0={2.5} x={40} y={30} />
      {/* 가운데 벽 화면: 접속자 수 */}
      <WallScreen x={132} y={28} w={56} h={46} bg="#101620">
        <text x="28" y="10" textAnchor="middle" fontSize="5.5" fill="#9AB8E0">접속자 (만 명)</text>
        <text x="28" y="27" textAnchor="middle" fontSize="12" fill={users < 100 ? '#FF6A5A' : '#5AF07A'}>{users}</text>
        <path d={`M4 34 L14 33 L22 34 L30 ${34 + seg(u, 1.0, 2.8) * 4} L40 ${36 + seg(u, 1.4, 2.8) * 6} L52 ${36 + seg(u, 1.8, 2.8) * 8}`} stroke="#FF6A5A" strokeWidth="1.4" fill="none" />
      </WallScreen>
      <Floor y={GROUND - 2} color="#5A6270" line="rgba(255,255,255,0.08)" base="#3A404C" />
      <Actor c={DEV} x={TX} size={S} pose={u < 2.0 ? run(u) : u < 2.4 ? { ...STAND, lean: -6, head: -16 } : HOLD_HEAD(u)} expr={u < 2.0 ? 'surprised' : 'sad'} />
      <Sweat t={u} t0={2.5} x={162} y={topOf(DEV) + 8} />
      <Bubble t={u} t0={2.5} t1={4.5} at={150} y={topOf(DEV) - 14} text="다 꺼졌어!" size={12} />
    </g>
  )
}

/** 지게차 (오른쪽을 봄 = 갈퀴가 왼쪽). x = 차 가운데, 운전석은 비워 두고 위에 지붕 틀 */
function Forklift({ x, lift = 0, children }: { x: number; lift?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* 갈퀴 기둥 + 갈퀴 */}
      <path d={`M-34 ${GROUND - 70} V${GROUND - 4}`} stroke="#3A3F4C" strokeWidth="4" />
      <g transform={`translate(0 ${-lift})`}>
        <path d={`M-34 ${GROUND - 6} H-58`} stroke="#3A3F4C" strokeWidth="3.4" strokeLinecap="round" />
        {children}
      </g>
      {/* 몸통 */}
      <path d={`M-30 ${GROUND - 34} H18 L26 ${GROUND - 24} V${GROUND - 10} H-30Z`} fill="#F2C230" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="4" y={GROUND - 44} width="22" height="20" rx="2" fill="#E0A82A" stroke={INK} strokeWidth="1.4" />
      <path d={`M-26 ${GROUND - 34} V${GROUND - 72} H10 V${GROUND - 44}`} stroke={INK} strokeWidth="2.4" fill="none" />
      <rect x="-24" y={GROUND - 48} width="10" height="14" rx="2" fill="#3A3F4C" />{/* 의자 */}
      <path d={`M-18 ${GROUND - 34} L-4 ${GROUND - 46}`} stroke={INK} strokeWidth="2" />{/* 운전대 */}
      <circle cx="-4" cy={GROUND - 46} r="4" fill="none" stroke={INK} strokeWidth="1.6" />
      {[-18, 14].map((cx) => <g key={cx}><circle cx={cx} cy={GROUND - 8} r="8" fill="#2E323C" stroke={INK} strokeWidth="1.2" /><circle cx={cx} cy={GROUND - 8} r="3" fill="#8A8F9A" /></g>)}
      <circle cx="0" cy={GROUND - 76} r="3" fill="#FF8A2A" stroke={INK} strokeWidth="1" />
    </g>
  )
}

// ─── IT ▼ 반도체 재고 산더미: 창고 상자가 천장까지 · 지게차가 또 상자를 가져옴 → 둘 데가 없음 · 관리자 한숨
const chipStock: FieldFn = (u) => {
  const fx = keys(u, [[0, 360], [1.8, 238]], ease.out)
  const lift = keys(u, [[1.8, 0], [2.6, 30]], ease.inOut)
  const wob = u > 2.6 && u < 3.6 ? Math.sin(u * 20) * (1 - seg(u, 2.6, 3.6)) * 2 : 0
  const MX = 70
  const clip = <g><rect x="-6" y="-8" width="12" height="16" rx="1" fill="#C99A62" stroke={INK} strokeWidth=".8" /><rect x="-4" y="-5" width="8" height="11" fill="#fff" /></g>
  return (
    <g>
      <rect width={W} height={GROUND} fill="#D2C8B4" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40} 0 V${GROUND}`} stroke="#C2B8A2" strokeWidth="2" />)}
      {Array.from({ length: 4 }, (_, i) => <g key={i} transform={`translate(${30 + i * 80} 4)`}><path d="M0 0 V8" stroke={INK} strokeWidth="1" /><path d="M-8 8 H8 L5 14 H-5Z" fill="#5A5A6A" /><ellipse cy="15" rx="5" ry="2" fill="#FFF6C8" /></g>)}
      {/* 선반 틀 + 천장까지 상자 */}
      <g transform={`translate(${wob} 0)`}>
        {[100, 150, 200].map((x) => <path key={x} d={`M${x} 18 V${GROUND}`} stroke="#3E6AA8" strokeWidth="3" />)}
        {[60, 104].map((y) => <path key={y} d={`M96 ${y} H204`} stroke="#E07A2A" strokeWidth="3" />)}
        {Array.from({ length: 4 }, (_, c) => Array.from({ length: 7 }, (_, r) => <Crate key={`${c}${r}`} x={98 + c * 26} y={GROUND - r * 20} w={25} h={20} label={r % 2 ? '반도체' : '재고'} />))}
      </g>
      {Array.from({ length: 3 }, (_, r) => <Crate key={`l${r}`} x={4} y={GROUND - r * 20} w={28} h={20} label="반도체" />)}
      <Floor y={GROUND - 2} color="#A8A294" base="#8A8474" />
      <path d={`M0 ${GROUND + 6} H320`} stroke="#F2C230" strokeWidth="2.4" strokeDasharray="10 8" />
      <Forklift x={fx} lift={lift}><Crate x={-58} y={GROUND - 7} w={24} h={20} label="반도체" /><Crate x={-58} y={GROUND - 27} w={24} h={20} label="재고" /></Forklift>
      <Actor c={WORKER} x={fx - 14} y={GROUND - 30} size={44} pose={{ legN: [80, 80, 0], legF: [76, 80, 0], lean: 2, armN: [60, 30], armF: [50, 30] }} expr={u > 2.6 ? 'surprised' : 'normal'} />
      <Actor c={BOSS} x={MX} size={S} pose={u < 1.6 ? { ...aimArm(BOSS, STAND, MX, GROUND, false, [MX + 10, 112], false, S), head: 6 } : { ...aimArm(BOSS, STAND, MX, GROUND, false, [MX + 10, 112], false, S), head: -24 }} holding={undefined} expr={u > 2.6 ? 'sad' : 'normal'} />
      <g transform={`translate(${MX + 10} 112)`}>{clip}</g>
      <Gloom t={u} t0={2.8} x={MX + 4} y={topOf(BOSS) - 2} />
      <Bubble t={u} t0={2.8} t1={4.5} at={MX} y={topOf(BOSS) - 16} text="둘 데가 없어…" size={12} />
    </g>
  )
}

export const FIELDS1: Record<string, FieldFn> = {
  '유전자 치료 기술 첫 성공': geneCure,
  '건강식품 해외 수출 대박': healthExport,
  '노화 연구 큰 성과 발표': agingTalk,
  '임상 시험 줄줄이 실패': trialFail,
  '제품 안전성 논란 확산': safetyRecall,
  '연구 결과 조작 의혹': fraud,
  '새 AI 서비스 대히트': aiHit,
  '반도체 주문 폭주': chipOrder,
  '스마트폰 판매 신기록': phoneRecord,
  '대규모 해킹 사태': hack,
  '서버 먹통에 이용자 이탈': serverDown,
  '반도체 재고 산더미': chipStock,
}
