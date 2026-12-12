// TV 속보 현장 (B안 12-12) ② 화학·의료 주식 12개. u = 현장 시작부터 초 (0 ~ F=4.6)
import { Actor, GROUND, W } from './Stage'
import { Bubble, Sparkle, SpeedLines, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { Zap } from './Fx3'
import { INK, ease, keys, pick, seg } from './kit'
import { CHEER, CLAP, HAND_MOUTH, HOLD_HEAD, STAND, aimArm, gaitOf, run } from './poses'
import type { Expr } from '../art/Character'
import type { SidePose } from '../art/SideCharacter'
import { BOSS, Bench, Cloud, Crate, FANS, Floor, HAZMAT, LAB_F, LAB_M, Monitor, SCRUB, SUIT, SUIT_F, Sidewalk, Sky, Stamp, WORKER, WORKER2, WallScreen, Win, topOf, tween, won, type FieldFn } from './tvKit'
import { DEFAULT_OUTFIT } from '../engine/outfit'

const S = 54
const PATIENT = { outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#B8B2AA', top: 'shirt', topColor: '#C9D8E8', outer: 'cardigan', outerColor: '#8A6A4A', bottom: 'pants', bottomColor: '#5A5A6A' }, age: 58 }

const carryBox = (label: string, c = '#C99A62') => <g transform="translate(-2 -10)"><rect x="-10" y="-8" width="22" height="16" fill={c} stroke={INK} strokeWidth="1" /><path d="M1 -8 v5" stroke="#E8D2A8" strokeWidth="2.4" /><text x="1" y="5" textAnchor="middle" fontSize="5.5" fill="#8A2A22">{label}</text></g>

/** 화학 공장 바깥: 둥근 탱크 · 굴뚝 · 관 · 철 구조물 */
function ChemPlant({ u, smoke = true }: { u: number; smoke?: boolean }) {
  return (
    <g>
      <Sky id="tvf-chem" top="#9CCDE8" bottom="#E2F0F6" clouds={[[150, 18, 0.8]]} />
      {/* 굴뚝 + 연기 */}
      <rect x="22" y="22" width="14" height={GROUND - 22} fill="#E8E2D6" stroke={INK} strokeWidth="1.4" />
      {[30, 44].map((y) => <rect key={y} x="22" y={y} width="14" height="5" fill="#E0533F" />)}
      {smoke && [0, 1, 2].map((i) => { const k = (u * 0.4 + i / 3) % 1; return <circle key={i} cx={29 + k * 30} cy={18 - k * 18} r={4 + k * 8} fill="#ffffff" opacity={0.8 * (1 - k)} /> })}
      {/* 둥근 탱크 두 개 */}
      {[[72, 82, 26], [128, 90, 20]].map(([x, y, r], i) => (
        <g key={i}>
          <path d={`M${x - r * 0.6} ${y + r * 0.7} L${x - r * 0.8} ${GROUND} M${x + r * 0.6} ${y + r * 0.7} L${x + r * 0.8} ${GROUND}`} stroke="#8A8F9A" strokeWidth="3" />
          <circle cx={x} cy={y} r={r} fill="#F4F4F6" stroke={INK} strokeWidth="1.6" />
          <path d={`M${x - r} ${y} Q${x} ${y + 6} ${x + r} ${y}`} stroke="#C8CCD4" strokeWidth="1.4" fill="none" />
          <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.25} ry={r * 0.15} fill="#fff" />
        </g>
      ))}
      {/* 원통 탱크 · 철 구조물 · 관 */}
      <rect x="164" y="60" width="34" height={GROUND - 60} fill="#DCE2EA" stroke={INK} strokeWidth="1.6" />
      <ellipse cx="181" cy="60" rx="17" ry="5" fill="#EEF2F6" stroke={INK} strokeWidth="1.4" />
      {[74, 94, 114].map((y) => <path key={y} d={`M164 ${y} H198`} stroke="#B8C0CC" strokeWidth="1.2" />)}
      <path d={`M210 ${GROUND} V54 M240 ${GROUND} V54 M210 54 H240 M210 80 H240 M210 106 H240 M210 54 L240 80 M240 80 L210 106`} stroke="#E07A2A" strokeWidth="2.4" fill="none" />
      <path d="M98 110 H164 M128 110 V100 M198 96 H210 M240 96 H262" stroke="#8A8F9A" strokeWidth="4" fill="none" />
      <path d="M98 110 H164 M198 96 H210 M240 96 H262" stroke="#C8CCD4" strokeWidth="1.6" fill="none" />
      {/* 담장 */}
      <rect y={GROUND - 14} width={W} height="14" fill="#B8B0A2" />
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 20} ${GROUND - 14} V${GROUND}`} stroke="rgba(42,33,24,0.2)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 14} H${W}`} stroke={INK} strokeWidth="1.2" />
    </g>
  )
}

/** 원료값 전광판 (기둥 위). v = 지금 값, up = 오름(빨강) / 내림(파랑) */
function PriceBoard({ x, y, v, up, moving }: { x: number; y: number; v: number; up: boolean; moving: boolean }) {
  const c = up ? '#FF5A4A' : '#5A9BFF'
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 52 V${GROUND - y}`} stroke="#5A5F6A" strokeWidth="4" />
      <rect x="-44" y="-4" width="88" height="56" rx="3" fill="#1A1E28" stroke={INK} strokeWidth="2" />
      <text y="9" textAnchor="middle" fontSize="7.5" fill="#FFE27A">원료값 (1톤)</text>
      <text x="22" y="32" textAnchor="end" fontSize="17" fill={c}>{won(v)}</text>
      <text x="26" y="32" fontSize="7" fill="#C8CCD4">달러</text>
      {moving && <text y="47" textAnchor="middle" fontSize="9" fill={c}>{up ? '▲ 폭등' : '▼ 뚝'}</text>}
    </g>
  )
}

/** 탱크로리 (왼쪽을 봄). x = 차 가운데 */
function Tanker({ x, label = '원료' }: { x: number; label?: string }) {
  return (
    <g transform={`translate(${x} 0)`} strokeLinejoin="round">
      <rect x="-14" y={GROUND - 40} width="66" height="26" rx="12" fill="#E8ECF2" stroke={INK} strokeWidth="1.6" />
      <path d={`M-10 ${GROUND - 27} H48`} stroke="#5E8FC9" strokeWidth="3" />
      <text x="19" y={GROUND - 30} textAnchor="middle" fontSize="7" fill="#2E4A7A">{label}</text>
      <path d={`M-40 ${GROUND - 12} V${GROUND - 34} L-30 ${GROUND - 42} H-16 V${GROUND - 12}Z`} fill="#2E6FD8" stroke={INK} strokeWidth="1.6" />
      <path d={`M-37 ${GROUND - 33} L-29 ${GROUND - 39} H-20 V${GROUND - 30} H-37Z`} fill="#BFE0F5" stroke={INK} strokeWidth="1" />
      <rect x="-42" y={GROUND - 16} width="96" height="5" fill="#3A3F4C" />
      {[-28, 22, 40].map((cx) => <g key={cx}><circle cx={cx} cy={GROUND - 7} r="7" fill="#2E323C" stroke={INK} strokeWidth="1" /><circle cx={cx} cy={GROUND - 7} r="2.6" fill="#8A8F9A" /></g>)}
      <circle cx="-40" cy={GROUND - 20} r="2" fill="#FFE27A" />
    </g>
  )
}

// ─── 화학 ▲ 꿈의 배터리 소재 개발: 새 소재를 넣은 배터리가 '1분' 만에 꽉 참 → 연결한 장난감 차가 쌩 → 연구원이 소재 병을 번쩍
const battery: FieldFn = (u) => {
  const charge = ease.inOut(seg(u, 0.6, 1.8))
  const carX = u < 2.1 ? 150 : keys(u, [[2.1, 150], [2.9, 330]], ease.in)
  const RX = 84, FX = 34
  const press = aimArm(LAB_M, STAND, RX, GROUND, false, [118, 108], false, S)
  const flask = <g transform="translate(0 -2)"><path d="M-3 -12 H3 M-2 -12 V-6 L-7 2 Q-8 4 -6 4 H6 Q8 4 7 2 L2 -6 V-12" fill="#F4FAFF" stroke={INK} strokeWidth="1" /><path d="M-6 0 H6 L7 2 Q8 4 6 4 H-6 Q-8 4 -7 2Z" fill="#7FF0B0" /></g>
  const up = u > 2.8
  return (
    <g>
      <rect width={W} height={GROUND} fill="#ECE6F2" />
      <path d="M0 96 H320" stroke="#D8D0E2" strokeWidth="1" />
      <Win x={16} y={26} w={56} h={44} glass="#C8DCEC"><Cloud x={44} y={44} s={0.5} /></Win>
      <WallScreen x={178} y={26} w={124} h={66}>
        <text x="62" y="11" textAnchor="middle" fontSize="7" fill="#C8B8F0">새 소재 배터리 충전 시험</text>
        {/* 배터리 그림 */}
        <rect x="16" y="20" width="84" height="30" rx="4" fill="none" stroke="#fff" strokeWidth="2" />
        <rect x="100" y="29" width="6" height="12" rx="1" fill="#fff" />
        <rect x="19" y="23" width={78 * charge} height="24" rx="2" fill={charge < 1 ? '#F7D774' : '#5AF07A'} />
        <text x="58" y="40" textAnchor="middle" fontSize="11" fill={INK}>{Math.round(charge * 100)}%</text>
        <text x="62" y="61" textAnchor="middle" fontSize="8" fill={u > 1.8 ? '#5AF07A' : '#fff'}>{u > 1.8 ? '꽉 찼어요! 단 1분' : `충전 ${Math.floor(charge * 60)}초`}</text>
      </WallScreen>
      <Zap t={u} t0={0.6} t1={1.8} x={240} y={60} />
      <Bench x={100} w={150} top={112} color="#E4E0EA" />
      {/* 실험대 위: 충전기 (버튼) · 선 · 장난감 전기차 */}
      <rect x="110" y="100" width="20" height="12" rx="2" fill="#3A3F4C" stroke={INK} strokeWidth="1" />
      <circle cx="118" cy="104" r="2.4" fill={u > 0.5 ? '#5AF07A' : '#E0533F'} />
      {u < 2.1 && <path d={`M130 106 Q140 100 ${carX - 10} 106`} stroke={INK} strokeWidth="1.2" fill="none" />}
      <g transform={`translate(${carX} 112)`}>
        <path d="M-12 -4 V-9 Q-10 -14 -4 -14 H4 Q10 -14 12 -9 V-4Z" fill="#2E8AD8" stroke={INK} strokeWidth="1.2" />
        <path d="M-7 -9 L-4 -13 H4 L7 -9Z" fill="#BFE6F7" />
        {[-7, 7].map((cx) => <circle key={cx} cx={cx} cy="-3" r="3" fill="#2E323C" />)}
        {u > 2.1 && u < 2.9 && <SpeedLines x={-16} y={-8} len={14} />}
      </g>
      <Actor c={LAB_M} x={RX} size={S} pose={u < 0.9 ? press : up ? { ...STAND, head: -12, armN: [165 + Math.sin(u * 8) * 5, 4] } : { ...STAND, head: -6 }} holding={up ? flask : undefined} expr={pick<Expr>(u, [[0, 'normal'], [1.0, 'surprised'], [1.8, 'happy']])} />
      <Actor c={LAB_F} x={FX} size={S} pose={u > 1.9 ? CLAP(u) : { ...STAND, head: -4 }} expr={u > 1.9 ? 'happy' : 'normal'} />
      {up && <Sparkle t={u} t0={2.8} x={RX + 14} y={topOf(LAB_M) - 20} />}
      <Bubble t={u} t0={3.0} t1={4.5} at={RX} y={topOf(LAB_M) - 36} text="1분 만에 꽉!" size={12} />
    </g>
  )
}

// ─── 화학 ▲ 친환경 플라스틱 대량 수주: 사무실 창 너머 초록 병이 줄줄이 · 손님이 계약서에 서명 → 악수 · '1억 개 수주'
const ecoPlastic: FieldFn = (u) => {
  const BX = 128, CX = 196
  const sign = u > 0.6 && u < 1.6
  const shake = u > 1.9
  const hand: [number, number] = [(BX + CX) / 2, GROUND - 66 + (shake ? Math.sin(u * 14) * 2.4 : 0)]
  const bPose = shake ? aimArm(BOSS, STAND, BX, GROUND, false, hand, false, S) : STAND
  const cPose = shake ? aimArm(SUIT_F, STAND, CX, GROUND, true, [hand[0] + 1, hand[1]], false, S) : sign ? aimArm(SUIT_F, { ...STAND, lean: 14 }, CX, GROUND, true, [CX - 24 + Math.sin(u * 16) * 3, 118], false, S) : STAND
  const pos = (i: number) => (u * 40 + i * 36) % 252
  return (
    <g>
      <rect width={W} height={GROUND} fill="#EDE6D6" />
      {/* 공장이 보이는 큰 창 */}
      <rect x="14" y="26" width="200" height="64" fill="#DDE8E0" stroke="#F4F0E8" strokeWidth="4" />
      <rect x="14" y="26" width="200" height="64" fill="none" stroke={INK} strokeWidth="1.4" />
      <rect x="14" y="70" width="200" height="6" fill="#3A3F4C" />
      {Array.from({ length: 7 }, (_, i) => { const x = 14 + pos(i) * (200 / 252); return x < 206 && <g key={i} transform={`translate(${x} 70)`}><rect x="0" y="-16" width="9" height="16" rx="3" fill="#7FCB8A" stroke={INK} strokeWidth=".8" /><rect x="2.5" y="-19" width="4" height="4" fill="#2E8A5A" /><path d="M4.5 -10 q3 -3 0 -6 q-3 3 0 6" fill="#fff" /></g> })}
      <path d="M114 26 V90" stroke="#F4F0E8" strokeWidth="4" />
      {/* 액자: 회사 상장 */}
      <g transform="translate(248 32)"><rect width="52" height="38" fill="#fff" stroke="#B07A44" strokeWidth="3" /><circle cx="26" cy="16" r="8" fill="#7FCB8A" /><path d="M26 22 q6 -6 0 -12 q-6 6 0 12" fill="#2E8A5A" /><text x="26" y="33" textAnchor="middle" fontSize="5" fill={INK}>친환경 인증</text></g>
      <Floor y={GROUND - 4} color="#C8B89E" />
      {/* 계약 책상 */}
      <Bench x={136} w={52} top={118} color="#A87A4A" legs="#6A4A2A" />
      <g transform="translate(158 117) rotate(-4)"><rect x="-10" y="-2" width="20" height="3" fill="#fff" stroke={INK} strokeWidth=".7" />{u > 1.6 && <path d="M-4 -1 q3 -2 6 0" stroke="#2E4A9A" strokeWidth=".8" fill="none" />}</g>
      <Actor c={BOSS} x={BX} size={S} pose={bPose} expr={shake ? 'happy' : 'normal'} />
      <Actor c={SUIT_F} x={CX} size={S} pose={cPose} flip expr={shake ? 'happy' : 'normal'} holding={sign ? <g transform="rotate(30)"><rect x="-1" y="-10" width="2" height="12" fill="#2E4A9A" /></g> : undefined} />
      {/* 수주 현수막 */}
      {u > 2.2 && <g transform={`translate(260 96) scale(${ease.back(seg(u, 2.2, 2.6))})`}><rect x="-48" y="-12" width="96" height="24" rx="4" fill="#2E8A5A" stroke={INK} strokeWidth="1.6" /><text y="5" textAnchor="middle" fontSize="11" fill="#fff">1억 개 수주!</text></g>}
      <Bubble t={u} t0={0.3} t1={1.7} at={CX} y={topOf(SUIT_F) - 14} text="1억 개 주세요!" size={11} tail="right" />
      <Bubble t={u} t0={2.6} t1={4.5} at={BX} y={topOf(BOSS) - 14} text="잘 부탁드립니다!" size={11} />
    </g>
  )
}

// ─── 화학 ▲ 원료값 크게 내려: 공장 앞 전광판 값이 뚝뚝 · 원료 탱크로리 도착 → 공장장 만세
const rawDown: FieldFn = (u) => {
  const v = tween(980, 610, ease.inOut(seg(u, 0.3, 2.2)))
  const tx = keys(u, [[1.2, 380], [2.8, 236]], ease.out)
  const MX = 96
  return (
    <g>
      <ChemPlant u={u} />
      <PriceBoard x={274} y={32} v={v} up={false} moving={u > 0.3} />
      <Sidewalk color="#B5B0A6" />
      <Tanker x={tx} label="원료 가득" />
      <Actor c={WORKER} x={MX} size={S} pose={u < 2.3 ? { ...STAND, head: -14 } : CHEER(u)} expr={u < 1.2 ? 'normal' : u < 2.3 ? 'surprised' : 'happy'} />
      <Actor c={WORKER2} x={MX - 44} size={S} pose={u < 2.6 ? { ...STAND, head: -10 } : CLAP(u)} expr={u > 2.6 ? 'happy' : 'normal'} />
      <Bubble t={u} t0={2.6} t1={4.5} at={MX} y={topOf(WORKER) - 14} text="싸게 많이 만들자!" size={11} />
    </g>
  )
}

/** 공장 건물 (톱니 지붕 · 창 · 정문 셔터). fire = 불난 정도 0~1 */
function Factory({ u, fire = 0, x = 20, w = 200 }: { u: number; fire?: number; x?: number; w?: number }) {
  const teeth = Math.floor(w / 40)
  return (
    <g>
      <rect x={x} y="64" width={w} height={GROUND - 64} fill="#D8CDB8" stroke={INK} strokeWidth="2" />
      <path d={`M${x} 64 ${Array.from({ length: teeth }, (_, i) => `L${x + i * 40 + 30} 40 V64 L${x + i * 40 + 40} 64`).join(' ')} L${x + w} 64`} fill="#B8AC96" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      {Array.from({ length: teeth }, (_, i) => <path key={i} d={`M${x + i * 40 + 31} 42 V63`} stroke="#8EC5E8" strokeWidth="3" />)}
      <rect x={x + 8} y="70" width={w - 16} height="12" fill="#2E4A7A" />
      <text x={x + w / 2} y="79.5" textAnchor="middle" fontSize="8" fill="#fff">데굴화학 제1공장</text>
      {Array.from({ length: 4 }, (_, i) => {
        const wx = x + 14 + i * ((w - 28) / 4)
        return (
          <g key={i}>
            <rect x={wx} y="90" width="30" height="22" fill={fire > 0.2 ? '#FFB04A' : '#A9CBE0'} stroke={INK} strokeWidth="1.2" />
            <path d={`M${wx + 15} 90 V112`} stroke="#F4F0E8" strokeWidth="1.6" />
            {fire > 0.2 && <path d={`M${wx + 4} 112 Q${wx + 6 + Math.sin(u * 12 + i) * 3} ${100 - fire * 14} ${wx + 12} 104 Q${wx + 15} ${88 - fire * 18 + Math.sin(u * 9 + i) * 4} ${wx + 19} 104 Q${wx + 24} ${98 - fire * 12} ${wx + 26} 112Z`} fill="#FF6A2A" stroke="#C2361A" strokeWidth="1" />}
            {fire > 0.2 && <path d={`M${wx + 10} 112 Q${wx + 15} ${102 - fire * 8} ${wx + 20} 112Z`} fill="#FFE27A" />}
          </g>
        )
      })}
      <rect x={x + w / 2 - 22} y="120" width="44" height={GROUND - 120} fill="#9AA0AC" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${x + w / 2 - 22} ${124 + i * 6} H${x + w / 2 + 22}`} stroke="#7A808C" strokeWidth="1" />)}
    </g>
  )
}

/** 소방차 (왼쪽을 봄) + 물줄기. x = 차 가운데 */
function FireTruck({ x, spray, u }: { x: number; spray: boolean; u: number }) {
  return (
    <g transform={`translate(${x} 0)`} strokeLinejoin="round">
      {spray && Array.from({ length: 9 }, (_, i) => {
        const k = ((u * 1.6 + i / 9) % 1)
        const px = -30 - k * 130, py = GROUND - 56 - Math.sin(k * Math.PI) * 50 + k * 30
        return <circle key={i} cx={px} cy={py} r={2.4 + k * 1.6} fill="#8ED0FF" opacity={0.9 - k * 0.4} />
      })}
      {spray && <path d={`M-30 ${GROUND - 56} Q-95 ${GROUND - 120} -160 ${GROUND - 70}`} stroke="#8ED0FF" strokeWidth="3" fill="none" opacity=".7" />}
      <rect x="-22" y={GROUND - 46} width="74" height="34" rx="2" fill="#D93A32" stroke={INK} strokeWidth="1.6" />
      {[-14, 4, 22].map((dx) => <rect key={dx} x={dx} y={GROUND - 40} width="14" height="14" rx="1" fill="#B82A22" stroke={INK} strokeWidth=".8" />)}
      <path d={`M-18 ${GROUND - 50} H48 M-18 ${GROUND - 54} H48`} stroke="#C8CCD4" strokeWidth="2" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-16 + i * 9} ${GROUND - 54} V${GROUND - 50}`} stroke="#C8CCD4" strokeWidth="1.4" />)}
      <path d={`M-48 ${GROUND - 12} V${GROUND - 38} L-38 ${GROUND - 48} H-22 V${GROUND - 12}Z`} fill="#D93A32" stroke={INK} strokeWidth="1.6" />
      <path d={`M-45 ${GROUND - 37} L-37 ${GROUND - 45} H-26 V${GROUND - 34} H-45Z`} fill="#BFE0F5" stroke={INK} strokeWidth="1" />
      <rect x="-36" y={GROUND - 52} width="10" height="4" rx="1" fill={Math.sin(u * 14) > 0 ? '#3A8AFF' : '#FF3A2A'} stroke={INK} strokeWidth=".8" />
      <path d={`M-30 ${GROUND - 56} L-22 ${GROUND - 46}`} stroke="#3A3F4C" strokeWidth="3" />
      <rect x="-50" y={GROUND - 16} width="104" height="5" fill="#3A3F4C" />
      {[-34, 20, 38].map((cx) => <g key={cx}><circle cx={cx} cy={GROUND - 7} r="7" fill="#2E323C" stroke={INK} strokeWidth="1" /><circle cx={cx} cy={GROUND - 7} r="2.6" fill="#8A8F9A" /></g>)}
    </g>
  )
}

// ─── 화학 ▼ 공장 화재로 생산 멈춤: 공장 창에서 불·검은 연기 → 일꾼들 대피 → 소방차가 물을 뿌림 · 정문에 '생산 중단'
const fire: FieldFn = (u) => {
  const f = seg(u, 0.1, 0.9)
  const truck = keys(u, [[1.0, 400], [2.0, 274]], ease.out)
  const w1 = keys(u, [[0.6, 120], [2.6, -30]], ease.linear), w2 = keys(u, [[0.9, 132], [3.0, -10]], ease.linear)
  return (
    <g>
      <Sky id="tvf-fire" top="#C8B8A8" bottom="#E8DCD0" />
      <Factory u={u} fire={f * (1 - seg(u, 3.6, 4.6) * 0.6)} x={10} w={210} />
      {/* 검은 연기 */}
      {Array.from({ length: 6 }, (_, i) => { const k = (u * 0.35 + i / 6) % 1; return <circle key={i} cx={40 + (i % 3) * 60 + k * 20} cy={60 - k * 60} r={(8 + k * 18) * f} fill="#4A4448" opacity={0.75 * (1 - k)} /> })}
      <Sidewalk color="#A8A49C" />
      {u > 2.4 && <g transform={`translate(115 140) rotate(-3) scale(${ease.back(seg(u, 2.4, 2.8))})`}><rect x="-30" y="-10" width="60" height="20" fill="#FFF6C8" stroke="#D2362F" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="9.5" fill="#D2362F">생산 중단</text></g>}
      <FireTruck x={truck} spray={u > 2.0} u={u} />
      <Actor c={WORKER2} x={w2} size={S} flip pose={run(u + 0.3)} expr="surprised" />
      <Actor c={WORKER} x={w1} size={S} flip pose={run(u)} expr="surprised" />
      <Bubble t={u} t0={0.8} t1={2.4} at={Math.max(30, w1)} y={topOf(WORKER) - 14} text="불이야! 다 나와요!" size={11} tail="right" />
    </g>
  )
}

/** 고깔 (x = 바닥 가운데) */
const Cone = ({ x }: { x: number }) => <g transform={`translate(${x} ${GROUND})`}><path d="M-7 0 L-2 -20 H2 L7 0Z" fill="#FF8A2A" stroke={INK} strokeWidth="1" /><path d="M-4.4 -9 H4.4 M-3 -15 H3" stroke="#fff" strokeWidth="2" /><rect x="-9" y="-2" width="18" height="2.4" fill="#E06A1A" /></g>

// ─── 화학 ▼ 유해 물질 유출 사고: 공장 관이 터져 보라색 물이 강으로 번짐 → 방호복 일꾼이 '출입 금지' 줄 · 지나가던 사람 코 막기
const leak: FieldFn = (u) => {
  const spread = ease.out(seg(u, 0.4, 2.6))
  const tape = seg(u, 1.4, 2.4)
  const HX = keys(u, [[0.6, -20], [1.4, 60]], ease.out)
  return (
    <g>
      <Sky id="tvf-leak" top="#B8C8D0" bottom="#DDE6E8" />
      <Factory u={u} x={150} w={170} />
      {/* 강 (멀리) */}
      <path d="M0 112 Q80 106 150 112 V132 Q80 128 0 134Z" fill="#7FB8D8" />
      <path d={`M150 ${112} Q${150 - spread * 80} 110 ${150 - spread * 150} 116 V130 Q${150 - spread * 70} 132 150 130Z`} fill="#9A5AC8" opacity=".85" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${20 + i * 40} ${120 + (i % 2) * 6} q6 -2 12 0`} stroke="#ffffff88" strokeWidth="1.2" fill="none" />)}
      {/* 터진 관 */}
      <path d="M152 118 H128 V122" stroke="#8A8F9A" strokeWidth="7" fill="none" />
      <path d="M152 118 H128 V122" stroke="#C8CCD4" strokeWidth="2.4" fill="none" />
      <path d="M124 122 l3 4 l4 -3 l4 3" stroke={INK} strokeWidth="1.2" fill="none" />
      {[0, 1, 2].map((i) => { const k = (u * 2 + i / 3) % 1; return <circle key={i} cx={128 - k * 6} cy={124 + k * 8} r="2" fill="#9A5AC8" /> })}
      <path d="M0 134 H320" stroke="#7A8A70" strokeWidth="1" />
      <rect y="134" width={W} height={GROUND - 134} fill="#9AB08A" />
      <Sidewalk color="#B5AEA2" />
      {/* 고깔 + 출입 금지 줄 */}
      <Cone x={186} /><Cone x={300} />
      {tape > 0 && <g><path d={`M186 ${GROUND - 16} L${186 + tape * 114} ${GROUND - 15}`} stroke="#F2D23A" strokeWidth="5" /><path d={`M186 ${GROUND - 16} L${186 + tape * 114} ${GROUND - 15}`} stroke={INK} strokeWidth="5" strokeDasharray="5 5" opacity=".7" />
        {tape > 0.6 && <text x="243" y={GROUND - 13} textAnchor="middle" fontSize="4.6" fill="#fff">출입 금지</text>}</g>}
      <Actor c={HAZMAT} x={186 + tape * 114 + 8} size={S} flip pose={aimArm(HAZMAT, STAND, 186 + tape * 114 + 8, GROUND, true, [186 + tape * 114, GROUND - 16], false, S)} />
      <Actor c={{ ...HAZMAT, outfit: { ...HAZMAT.outfit, gender: 'f', hair: 'bun' } }} x={164} size={S} flip pose={u > 0.8 ? aimArm(HAZMAT, STAND, 164, GROUND, true, [130, 118], false, S) : STAND} />
      <Actor c={FANS[2]} x={HX} size={S} pose={u < 1.4 ? gaitOf(FANS[2]).pose(u) : HAND_MOUTH} expr={u > 1.5 ? 'sad' : 'normal'} />
      <Exclaim t={u} t0={1.5} x={HX} y={topOf(FANS[2]) - 4} />
      <Bubble t={u} t0={2.0} t1={4.5} at={HX} y={topOf(FANS[2]) - 14} text="이게 무슨 냄새야!" size={11} />
    </g>
  )
}

/** 계산기 (손에 듦) */
const Calc = <g transform="translate(0 -4)"><rect x="-6" y="-9" width="12" height="16" rx="1.6" fill="#3A3F4C" stroke={INK} strokeWidth=".9" /><rect x="-4.4" y="-7.4" width="8.8" height="4" fill="#BFE6B0" />{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-4.4 + c * 3.2} y={-2 + r * 2.8} width="2.2" height="1.8" fill="#C8CCD4" />))}</g>

// ─── 화학 ▼ 원료값 폭등: 공장 앞 전광판 값이 쭉쭉 오름 → 사장이 계산기를 두드리다 진땀
const rawUp: FieldFn = (u) => {
  const v = tween(610, 1450, ease.in(seg(u, 0.3, 2.4)))
  const MX = 120
  const pose: SidePose = u < 2.4 ? { ...aimArm(BOSS, STAND, MX, GROUND, false, [MX + 12, GROUND - 64], false, S), head: u < 1.2 ? -18 : 14, armF: [50, 70] } : HOLD_HEAD(u)
  return (
    <g>
      <ChemPlant u={u} smoke={u < 2.4} />
      <PriceBoard x={250} y={32} v={v} up moving={u > 0.3} />
      <Sidewalk color="#B5B0A6" />
      <Actor c={BOSS} x={MX} size={S} pose={pose} holding={u < 2.4 ? Calc : undefined} expr={pick<Expr>(u, [[0, 'normal'], [1.0, 'surprised'], [2.4, 'sad']])} />
      <Sweat t={u} t0={1.4} x={MX + 10} y={topOf(BOSS) + 8} />
      <Sweat t={u} t0={2.2} x={MX - 6} y={topOf(BOSS) + 10} />
      <Gloom t={u} t0={2.6} x={MX} y={topOf(BOSS) - 4} />
      <Bubble t={u} t0={2.6} t1={4.5} at={MX} y={topOf(BOSS) - 16} text="남는 게 없겠어…" size={12} />
    </g>
  )
}

/** 진료실 벽 (연한 하늘색) + 손 씻는 곳 */
function ClinicWall({ tone = '#E2EEF4' }: { tone?: string }) {
  return (
    <g>
      <rect width={W} height={GROUND} fill={tone} />
      <rect y="92" width={W} height="4" fill="#C8DCE6" />
      {/* 손 씻는 곳: 거울 · 수도꼭지 · 세면대 · 아래 장 */}
      <g transform="translate(290 0)">
        <rect x="-14" y="56" width="28" height="30" rx="3" fill="#CFE6F2" stroke="#8A9AA8" strokeWidth="2" /><path d="M-8 64 l8 -6 M-8 72 l14 -12" stroke="#ffffffaa" strokeWidth="1.4" />
        <path d="M0 98 V92 H7 V95" stroke="#8A8F9A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M-18 98 H18 Q16 108 0 108 Q-16 108 -18 98Z" fill="#F4F6FA" stroke={INK} strokeWidth="1.2" />
        <rect x="-18" y="108" width="36" height={GROUND - 112} fill="#E8E2D6" stroke={INK} strokeWidth="1.2" /><path d={`M0 108 V${GROUND - 4}`} stroke={INK} strokeWidth="1" /><path d="M-4 120 v6 M4 120 v6" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** 폐 사진 (엑스레이 한 장). clear = 깨끗한 정도 */
function Xray({ x, y, clear, label }: { x: number; y: number; clear: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="56" height="62" rx="2" fill="#1A2230" stroke="#E8F4FF" strokeWidth="2" />
      <path d="M28 8 V50" stroke="#C8D8E8" strokeWidth="3" />
      {[16, 24, 32, 40].map((yy) => <path key={yy} d={`M8 ${yy} Q28 ${yy - 6} 48 ${yy}`} stroke="#C8D8E888" strokeWidth="1.4" fill="none" />)}
      <path d="M26 12 Q10 14 8 34 Q8 50 24 50Z M30 12 Q46 14 48 34 Q48 50 32 50Z" fill="#6A8AA8" opacity=".55" />
      <circle cx="18" cy="30" r={7 * (1 - clear)} fill="#F4F8FF" opacity={0.9 * (1 - clear)} />
      <circle cx="38" cy="36" r={5 * (1 - clear)} fill="#F4F8FF" opacity={0.9 * (1 - clear)} />
      <text x="28" y="59" textAnchor="middle" fontSize="6" fill="#C8D8E8">{label}</text>
    </g>
  )
}

// ─── 의료 ▲ 신약 임상 대성공: 진료실 판독기에 '약 먹기 전' 폐 사진 → '석 달 뒤' 깨끗한 사진 → 환자 만세 · 의사 웃음
const drugWin: FieldFn = (u) => {
  const after = seg(u, 0.9, 1.3)
  const DX = 120, PX = 210
  return (
    <g>
      <ClinicWall />
      {/* 사진 판독기 (벽 · 불 켜짐) */}
      <g transform="translate(18 28)"><rect width="136" height="76" rx="3" fill="#F4F6FA" stroke={INK} strokeWidth="1.8" /><rect x="4" y="4" width="128" height="68" fill="#E8F4FF" /></g>
      <Xray x={28} y={34} clear={0} label="먹기 전" />
      {after > 0 && <g opacity={after}><Xray x={92} y={34} clear={seg(u, 1.2, 2.2)} label="석 달 뒤" /></g>}
      <Floor y={GROUND - 4} color="#D8DCDC" />
      <Bench x={150} w={60} top={118} color="#E8E4DC" />
      <Monitor x={170} y={118} w={30} h={20}><text x="15" y="13" textAnchor="middle" fontSize="6" fill="#5AF07A">완치 ✓</text></Monitor>
      <Actor c={LAB_M} x={DX} size={S} pose={u < 2.2 ? aimArm(LAB_M, STAND, DX, GROUND, true, [124, 72], false, S) : { ...STAND, head: -4 }} flip={u < 2.2} expr={u > 1.6 ? 'happy' : 'normal'} />
      <Actor c={PATIENT} x={PX} size={S} flip pose={u < 2.4 ? { ...STAND, head: -6 } : CHEER(u)} expr={u < 1.6 ? 'normal' : u < 2.4 ? 'surprised' : 'happy'} />
      <Bubble t={u} t0={1.4} t1={2.6} at={DX} y={topOf(LAB_M) - 14} text="깨끗해졌어요!" size={11} />
      <Bubble t={u} t0={2.8} t1={4.5} at={PX} y={topOf(PATIENT) - 14} text="새 약 덕분이에요!" size={11} tail="right" />
      <Sparkle t={u} t0={2.2} x={124} y={60} />
    </g>
  )
}

/** 수술 로봇: 받침 기둥 + 팔 3개 (끝에 집게). t로 팔이 움직임 */
function SurgeryRobot({ x, u }: { x: number; u: number }) {
  const arms = [-1, 0, 1].map((i) => {
    const a = Math.sin(u * 2.4 + i * 1.7) * 10
    const sx = x + i * 22, sy = 40
    const ex = sx + Math.sin(((i * 20 + a) * Math.PI) / 180) * 24, ey = sy + 28
    const tx = ex + i * -6 + Math.sin(u * 3 + i) * 4, ty = 98 + Math.sin(u * 4 + i) * 3
    return { sx, sy, ex, ey, tx, ty, i }
  })
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect x={x - 40} y="22" width="80" height="16" rx="6" fill="#F4F6FA" stroke={INK} strokeWidth="1.6" />
      <circle cx={x} cy="30" r="4" fill="#5ED0E8" stroke={INK} strokeWidth="1" />
      <path d={`M${x + 52} ${GROUND} V30 H${x + 40}`} stroke="#C8CCD4" strokeWidth="8" fill="none" />
      <path d={`M${x + 52} ${GROUND} V30 H${x + 40}`} stroke={INK} strokeWidth="1" fill="none" />
      {arms.map(({ sx, sy, ex, ey, tx, ty, i }) => (
        <g key={i}>
          <path d={`M${sx} ${sy} L${ex} ${ey} L${tx} ${ty}`} stroke="#E8ECF2" strokeWidth="6" fill="none" />
          <path d={`M${sx} ${sy} L${ex} ${ey} L${tx} ${ty}`} stroke={INK} strokeWidth="1" fill="none" />
          <circle cx={ex} cy={ey} r="3.4" fill="#5E8FC9" stroke={INK} strokeWidth="1" />
          <path d={`M${tx - 2} ${ty} l-1 5 M${tx + 2} ${ty} l1 5`} stroke="#8A8F9A" strokeWidth="1.4" />
        </g>
      ))}
    </g>
  )
}

// ─── 의료 ▲ 새 수술 로봇 승인: 수술실에서 로봇 팔이 연습 인형을 꿰맴 → 화면 '정확도 99.9%' → '승인' 도장 → 의료진 박수
const robot: FieldFn = (u) => {
  const acc = Math.min(99.9, 90 + seg(u, 0.4, 1.8) * 9.9)
  return (
    <g>
      <rect width={W} height={GROUND} fill="#D8ECE6" />
      {/* 수술 조명 */}
      <g transform="translate(150 0)"><path d="M0 0 V14" stroke="#8A8F9A" strokeWidth="3" /><ellipse cy="18" rx="26" ry="7" fill="#F4F6FA" stroke={INK} strokeWidth="1.4" /><ellipse cy="20" rx="18" ry="3.6" fill="#FFF6C8" /></g>
      <WallScreen x={232} y={30} w={76} h={54} bg="#0E2A24">
        <text x="38" y="12" textAnchor="middle" fontSize="6" fill="#9AE0C0">시험 수술 정확도</text>
        <text x="38" y="32" textAnchor="middle" fontSize="14" fill="#5AF07A">{acc.toFixed(1)}%</text>
        <path d={`M6 44 ${Array.from({ length: 12 }, (_, i) => `L${6 + i * 6} ${44 - (i % 3 === 1 ? 6 : 0) * (Math.sin(u * 6 + i) > 0 ? 1 : 0.5)}`).join(' ')}`} stroke="#5AF07A" strokeWidth="1" fill="none" />
      </WallScreen>
      <Floor y={GROUND - 4} color="#B8D0C8" line="rgba(42,33,24,0.08)" />
      {/* 수술대 + 연습 인형 */}
      <g>
        <path d={`M150 118 V${GROUND} M134 ${GROUND} H166`} stroke="#8A8F9A" strokeWidth="5" />
        <rect x="92" y="108" width="116" height="10" rx="3" fill="#5FA88A" stroke={INK} strokeWidth="1.4" />
        <ellipse cx="112" cy="102" rx="10" ry="7" fill="#F2D8B8" stroke={INK} strokeWidth="1.2" />
        <path d="M120 104 Q150 92 196 104 V108 H120Z" fill="#7FC4E8" stroke={INK} strokeWidth="1.2" />
        <text x="160" y="104" textAnchor="middle" fontSize="5" fill="#2E4A7A">연습 인형</text>
      </g>
      <SurgeryRobot x={150} u={u} />
      <Actor c={SCRUB} x={52} size={S} pose={u < 2.2 ? { ...STAND, head: -6, armN: [40, 70] } : CLAP(u)} expr={u > 2.2 ? 'happy' : 'normal'} />
      <Actor c={{ ...SCRUB, outfit: { ...SCRUB.outfit, gender: 'm', hair: 'short' } }} x={260} size={S} flip pose={u < 2.2 ? { ...STAND, head: -6 } : CLAP(u + 0.4)} expr={u > 2.2 ? 'happy' : 'normal'} />
      <Stamp x={270} y={58} text="승인" k={seg(u, 2.0, 2.4)} color="#2E8A5A" size={14} />
      <Bubble t={u} t0={2.6} t1={4.5} at={52} y={topOf(SCRUB) - 14} text="이제 진짜 수술에!" size={11} />
    </g>
  )
}

// ─── 의료 ▲ 건강검진 손님 폭발: 검진센터 대기 번호가 쭉쭉 · 번호표 기계에서 표가 계속 · 문으로 사람이 계속 들어옴 → 간호사 진땀
const checkupRush: FieldFn = (u) => {
  const num = tween(101, 186, seg(u, 0.2, 3.6))
  const people = [SUIT, FANS[0], PATIENT, SUIT_F, FANS[1]] // 폰에서 무겁지 않게 5명
  const NX = 44
  return (
    <g>
      <rect width={W} height={GROUND} fill="#F2EEE4" />
      <rect y="0" width={W} height="10" fill="#2E8A5A" />
      <g transform="translate(140 26)"><rect width="112" height="40" rx="3" fill="#1A1E28" stroke={INK} strokeWidth="2" /><text x="56" y="12" textAnchor="middle" fontSize="7" fill="#9AE0C0">데굴 건강검진센터 · 대기 번호</text><text x="56" y="34" textAnchor="middle" fontSize="18" fill="#FF8A5A">{num}</text></g>
      <text x="196" y="78" textAnchor="middle" fontSize="7" fill="#7A7468">대기 {Math.max(0, num - 96)}명</text>
      {/* 입구 문 (오른쪽) */}
      <rect x="270" y="56" width="44" height={GROUND - 56} fill="#A9CBE0" stroke={INK} strokeWidth="1.6" />
      <path d={`M292 56 V${GROUND}`} stroke={INK} strokeWidth="1.2" />
      <Floor y={GROUND - 4} color="#DCD6C8" />
      {/* 접수대 + 번호표 기계 */}
      <rect x="10" y="112" width="70" height={GROUND - 112} fill="#E8E2D6" stroke={INK} strokeWidth="1.6" />
      <rect x="6" y="108" width="78" height="6" rx="2" fill="#B88A5A" stroke={INK} strokeWidth="1.2" />
      <text x="45" y="134" textAnchor="middle" fontSize="8" fill="#2E8A5A">접수</text>
      <g transform="translate(98 0)"><rect x="-8" y="96" width="16" height={GROUND - 96} fill="#E0533F" stroke={INK} strokeWidth="1.2" /><rect x="-5" y="100" width="10" height="6" fill="#fff" />
        {[0, 1, 2].map((i) => { const k = (u * 1.4 + i / 3) % 1; return <rect key={i} x="-3" y={108 + k * 10} width="6" height="5" fill="#fff" stroke={INK} strokeWidth=".5" opacity={1 - k} /> })}</g>
      {/* 줄 (왼쪽을 봄) · 문에서 계속 들어옴 */}
      {people.map((c, i) => {
        const x = keys(u, [[i * 0.5, 300], [i * 0.5 + 1.4, 128 + i * 26]], ease.out)
        const walking = u > i * 0.5 && u < i * 0.5 + 1.3
        return u > i * 0.5 && <Actor key={i} c={c} x={x} size={S} flip pose={walking ? gaitOf(c).pose(u) : STAND} expr={i > 3 ? 'surprised' : 'normal'} />
      })}
      <Actor c={SCRUB} x={NX} y={GROUND} size={S} pose={u < 2.0 ? { ...STAND, armN: [90, 20] } : { ...STAND, armN: [150, 10] }} expr={u > 2.0 ? 'surprised' : 'normal'} />
      <Sweat t={u} t0={1.6} x={NX + 10} y={topOf(SCRUB) + 6} />
      <Sweat t={u} t0={2.8} x={NX - 6} y={topOf(SCRUB) + 10} />
      <Bubble t={u} t0={2.2} t1={4.5} at={NX} y={topOf(SCRUB) - 14} text="다음 분~ 또 다음 분~" size={10} />
    </g>
  )
}

/** 약국: 뒤 약장 · 앞 계산대 */
function Pharmacy({ pulled }: { pulled: number }) {
  const colors = ['#E0533F', '#2E6FD8', '#F2C230', '#7FCB8A', '#C77FA8']
  return (
    <g>
      <rect width={W} height={GROUND} fill="#EEF4EA" />
      <rect x="0" y="0" width={W} height="12" fill="#2E8A5A" />
      <text x="160" y="9.5" textAnchor="middle" fontSize="7.5" fill="#fff">데굴 약국</text>
      <rect x="20" y="20" width="200" height="94" fill="#F4F0E8" stroke={INK} strokeWidth="1.6" />
      {[44, 68, 92].map((y) => <path key={y} d={`M20 ${y} H220`} stroke={INK} strokeWidth="1.2" />)}
      {[0, 1, 2, 3].map((r) => Array.from({ length: 11 }, (_, i) => {
        const hot = r === 1 && i >= 6 // 문제의 약 (데굴 진통제)
        if (hot && i - 6 < pulled) return null
        return <g key={`${r}${i}`}><rect x={24 + i * 18} y={24 + r * 24} width="14" height="18" rx="1" fill={hot ? '#9A5AC8' : colors[(r + i) % 5]} stroke={INK} strokeWidth=".8" /><rect x={26 + i * 18} y={28 + r * 24} width="10" height="5" fill="#fff" /></g>
      }))}
      <g transform="translate(266 30)"><rect x="-20" y="0" width="40" height="40" rx="3" fill="#fff" stroke={INK} strokeWidth="1.4" /><rect x="-4" y="8" width="8" height="24" fill="#2E8A5A" /><rect x="-12" y="16" width="24" height="8" fill="#2E8A5A" /></g>
    </g>
  )
}

// ─── 의료 ▼ 약 부작용 논란: 손님이 두드러기 난 얼굴로 약 상자를 내밀고 → 약사가 같은 약을 약장에서 빼냄 · '판매 중단'
const sideEffect: FieldFn = (u) => {
  const CX = keys(u, [[0, 340], [1.0, 236]], ease.out)
  const PX = 120
  const pulled = Math.floor(seg(u, 2.0, 3.6) * 5)
  const give = u > 1.1 && u < 2.0
  const box = <g transform="translate(-4 -6)"><rect width="10" height="13" rx="1" fill="#9A5AC8" stroke={INK} strokeWidth=".8" /><rect x="2" y="3" width="6" height="4" fill="#fff" /></g>
  const spots = (x: number, y: number) => [[-3, 0], [2, 3], [5, -2], [0, 6], [-5, 5]].map(([dx, dy], i) => <circle key={i} cx={x + dx} cy={y + dy} r="1.4" fill="#E0533F" opacity=".75" />)
  return (
    <g>
      <Pharmacy pulled={pulled} />
      <Floor y={GROUND - 4} color="#D8D6CC" />
      <Actor c={LAB_F} x={PX} size={S} flip={u < 2.0} pose={u < 2.0 ? (give ? aimArm(LAB_F, STAND, PX, GROUND, false, [170, 104], false, S) : STAND) : aimArm(LAB_F, { ...STAND, head: -10 }, PX, GROUND, true, [132 + (pulled % 5) * 18, 60], false, S)} expr={u > 1.2 ? 'surprised' : 'normal'} />
      {/* 계산대 (약사 허리 가림) */}
      <rect x="90" y="110" width="120" height={GROUND - 110} fill="#E8E2D6" stroke={INK} strokeWidth="1.6" />
      <rect x="86" y="106" width="128" height="6" rx="2" fill="#B88A5A" stroke={INK} strokeWidth="1.2" />
      {u > 1.0 && <g transform="translate(176 106)">{box}</g>}
      <Actor c={FANS[1]} x={CX} size={S} flip pose={u < 1.0 ? gaitOf(FANS[1]).pose(u) : u < 1.4 ? aimArm(FANS[1], STAND, CX, GROUND, true, [180, 102], false, S) : { ...STAND, armN: [150, 100] }} holding={u < 1.0 ? box : undefined} expr="sad" />
      {spots(CX - 8, topOf(FANS[1]) + 26)}
      <Exclaim t={u} t0={1.3} x={PX} y={topOf(LAB_F) - 4} />
      <Bubble t={u} t0={0.9} t1={2.2} at={CX} y={topOf(FANS[1]) - 14} text="이 약 먹고 두드러기가…" size={10} tail="right" />
      {u > 2.4 && <g transform={`translate(196 56) rotate(4) scale(${ease.back(seg(u, 2.4, 2.8))})`}><rect x="-26" y="-10" width="52" height="20" fill="#fff" stroke="#D2362F" strokeWidth="2" /><text y="4" textAnchor="middle" fontSize="8.5" fill="#D2362F">판매 중단</text></g>}
      <Bubble t={u} t0={2.6} t1={4.5} at={PX} y={topOf(LAB_F) - 14} text="이 약은 다 빼야겠어요" size={10} />
    </g>
  )
}

/** 짐 트럭 (짐칸이 왼쪽, 뒤 문 열림). x = 짐칸 왼쪽 끝 */
function Truck({ x, label, n }: { x: number; label: string; n: number }) {
  return (
    <g transform={`translate(${x} 0)`} strokeLinejoin="round">
      <rect x="0" y={GROUND - 74} width="92" height="62" fill="#F4F4F6" stroke={INK} strokeWidth="1.8" />
      <rect x="3" y={GROUND - 71} width="86" height="56" fill="#5A5F6A" />
      {Array.from({ length: n }, (_, i) => <Crate key={i} x={48 - (i % 3) * 22} y={GROUND - 15 - Math.floor(i / 3) * 16} w={21} h={16} label="회수" color="#D8C098" />)}
      <rect x="-4" y={GROUND - 74} width="4" height="62" fill="#E8ECF2" stroke={INK} strokeWidth="1" />
      <text x="46" y={GROUND - 78} textAnchor="middle" fontSize="7" fill={INK}>{label}</text>
      <path d={`M92 ${GROUND - 12} V${GROUND - 46} L104 ${GROUND - 56} H124 V${GROUND - 12}Z`} fill="#E8A93A" stroke={INK} strokeWidth="1.6" />
      <path d={`M96 ${GROUND - 44} L105 ${GROUND - 52} H120 V${GROUND - 40} H96Z`} fill="#BFE0F5" stroke={INK} strokeWidth="1" />
      <rect x="-4" y={GROUND - 16} width="130" height="5" fill="#3A3F4C" />
      {[18, 74, 108].map((cx) => <g key={cx}><circle cx={cx} cy={GROUND - 7} r="7" fill="#2E323C" stroke={INK} strokeWidth="1" /><circle cx={cx} cy={GROUND - 7} r="2.6" fill="#8A8F9A" /></g>)}
    </g>
  )
}

// ─── 의료 ▼ 의료기기 대량 리콜: 병원 창고 앞 '회수 차량' 트럭에 일꾼들이 '리콜' 상자를 계속 싣고, 창고에도 산더미
const recall: FieldFn = (u) => {
  const loaded = Math.min(9, 3 + Math.floor(u / 0.6))
  const walkers = [WORKER, WORKER2]
  return (
    <g>
      <Sky id="tvf-recall" top="#B8D0E2" bottom="#E4EEF4" />
      <rect x="0" y="30" width="170" height={GROUND - 30} fill="#E8E2D6" stroke={INK} strokeWidth="2" />
      <rect x="10" y="38" width="150" height="14" fill="#2E8A5A" />
      <text x="85" y="48" textAnchor="middle" fontSize="8" fill="#fff">데굴메디 물류 창고</text>
      <rect x="20" y="62" width="100" height={GROUND - 62} fill="#5A5F6A" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M20 ${62 + i * 6} H120`} stroke="#8A8F9A" strokeWidth="1.4" />)}
      {Array.from({ length: 12 }, (_, i) => <Crate key={i} x={24 + (i % 4) * 23} y={GROUND - Math.floor(i / 4) * 17} w={22} h={17} label="리콜" color="#D8C098" />)}
      <g transform="translate(138 74)"><rect x="-14" y="0" width="28" height="34" fill="#fff" stroke={INK} strokeWidth="1.2" /><text y="10" textAnchor="middle" fontSize="5.5" fill="#D2362F">혈압계</text><text y="18" textAnchor="middle" fontSize="5.5" fill="#D2362F">전량 회수</text><path d="M-8 24 h16 M-8 28 h12" stroke="#8A8F9A" strokeWidth="1" /></g>
      <Sidewalk color="#B5B0A6" />
      <Truck x={196} label="회수 차량" n={loaded} />
      {walkers.map((c, i) => {
        const p = ((u + i * 1.1) % 2.2) / 2.2 // 창고 → 트럭 → 창고
        const toTruck = p < 0.5
        const x = toTruck ? 130 + (p / 0.5) * 56 : 186 - ((p - 0.5) / 0.5) * 56
        return <Actor key={i} c={c} x={x} size={S} flip={!toTruck} pose={toTruck ? { ...gaitOf(c).pose(u * 1.2 + i), armN: [70, 40], armF: [64, 40] } : gaitOf(c).pose(u * 1.2 + i)} holding={toTruck ? carryBox('리콜', '#D8C098') : undefined} />
      })}
      <Bubble t={u} t0={2.4} t1={4.5} at={150} y={topOf(WORKER) - 14} text="끝이 안 보여…" size={11} />
    </g>
  )
}

// ─── 의료 ▼ 보험 적용 제외 발표: 병원 수납 창구 · 계산서에서 '보험 할인' 줄이 지워지고 금액이 5배 → 환자 깜짝
const insurance: FieldFn = (u) => {
  const PX = 210, CX = 96
  const cut = seg(u, 1.0, 1.6)
  const total = tween(60000, 300000, ease.out(seg(u, 1.4, 2.4)))
  const zoom = ease.back(seg(u, 0.4, 0.8))
  return (
    <g>
      <ClinicWall tone="#EAF0F4" />
      <rect x="40" y="18" width="110" height="14" rx="2" fill="#2E6FD8" />
      <text x="95" y="28" textAnchor="middle" fontSize="8" fill="#fff">수납 · 계산하는 곳</text>
      <Win x={196} y={22} w={50} h={44} glass="#C8DCEC" />
      <Floor y={GROUND - 4} color="#D4D8DA" />
      <Actor c={{ ...LAB_F, outfit: { ...LAB_F.outfit, outer: 'vest', outerColor: '#2E6FD8' } }} x={CX} size={S} flip={false} pose={u < 2.6 ? STAND : { ...STAND, lean: 18, head: 8 }} expr={u > 2.6 ? 'sad' : 'normal'} />
      <rect x="40" y="110" width="110" height={GROUND - 110} fill="#E8E2D6" stroke={INK} strokeWidth="1.6" />
      <rect x="36" y="104" width="118" height="7" rx="2" fill="#F4F6FA" stroke={INK} strokeWidth="1.2" />
      <Actor c={PATIENT} x={PX} size={S} flip pose={u < 2.2 ? { ...STAND, head: 6, armN: [60, 60] } : HOLD_HEAD(u)} expr={u < 1.8 ? 'normal' : 'surprised'} />
      {/* 계산서 크게 */}
      {zoom > 0 && <g transform={`translate(262 70) scale(${zoom}) rotate(3)`}>
        <rect x="-40" y="-40" width="80" height="80" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <text y="-28" textAnchor="middle" fontSize="7.5" fill="#2E6FD8">진료비 계산서</text>
        <text x="-34" y="-14" fontSize="6.5" fill={INK}>검사·치료</text><text x="34" y="-14" textAnchor="end" fontSize="6.5" fill={INK}>300,000</text>
        <text x="-34" y="0" fontSize="6.5" fill="#2E8A5A">보험 할인</text><text x="34" y="0" textAnchor="end" fontSize="6.5" fill="#2E8A5A">-240,000</text>
        {cut > 0 && <path d={`M-36 -2 H${-36 + cut * 72}`} stroke="#D2362F" strokeWidth="2" />}
        {cut > 0.9 && <text x="0" y="10" textAnchor="middle" fontSize="6" fill="#D2362F">보험 안 돼요</text>}
        <path d="M-34 16 H34" stroke={INK} strokeWidth="1" />
        <text x="-34" y="30" fontSize="7" fill={INK}>낼 돈</text><text x="34" y="30" textAnchor="end" fontSize="9" fill={u > 1.4 ? '#D2362F' : INK}>{won(total)}원</text>
      </g>}
      <Exclaim t={u} t0={2.0} x={PX} y={topOf(PATIENT) - 4} text="!!" />
      <Bubble t={u} t0={2.4} t1={4.5} at={PX} y={topOf(PATIENT) - 14} text="다섯 배라고요?" size={11} tail="right" />
    </g>
  )
}

export const FIELDS2: Record<string, FieldFn> = {
  '꿈의 배터리 소재 개발': battery,
  '친환경 플라스틱 대량 수주': ecoPlastic,
  '원료값 크게 내려': rawDown,
  '공장 화재로 생산 멈춤': fire,
  '유해 물질 유출 사고': leak,
  '원료값 폭등': rawUp,
  '신약 임상 대성공': drugWin,
  '새 수술 로봇 승인': robot,
  '건강검진 손님 폭발': checkupRush,
  '약 부작용 논란': sideEffect,
  '의료기기 대량 리콜': recall,
  '보험 적용 제외 발표': insurance,
}
