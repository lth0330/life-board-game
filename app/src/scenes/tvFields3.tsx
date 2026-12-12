// TV 속보 현장 (B안 12-12) ③ 엔터 주식 6개 · 집값 6개. u = 현장 시작부터 초 (0 ~ F=4.6)
import { Actor, FrontActor, GROUND, W } from './Stage'
import { Bubble, Sparkle, Sweat } from './Fx'
import { Exclaim, Gloom } from './Fx2'
import { Zzz } from './Fx3'
import { INK, ease, keys, pick, seg } from './kit'
import { CHEER, CLAP, HOLD_HEAD, SLUMP, STAND, aimArm, gaitOf } from './poses'
import { LightStick } from './Props4'
import type { Expr } from '../art/Character'
import type { SidePose } from '../art/SideCharacter'
import { AgencyStreet, ModelHouse } from './tvNews'
import { CLERK, Cloud, FANS, Floor, PHONE, SUIT, SUIT_F, Sidewalk, Sky, WallScreen, Win, phoneLook, topOf, tween, won, type FieldFn } from './tvKit'
import { DEFAULT_OUTFIT } from '../engine/outfit'

const S = 54
const STICK_C = ['#F2708A', '#7FB7E8', '#F7D774', '#9BE07A']
const stick = (i: number, u: number) => <g transform="rotate(180) translate(0 -2)"><LightStick c={STICK_C[i % 4]} t={u} /></g>
/** 응원봉 흔들기 (가까운 팔 위로) */
const wave = (u: number, i: number, hop = false): SidePose => ({ ...STAND, head: -10, armN: [150 + Math.sin(u * 9 + i) * 18, 10], armF: [-4, 10], bob: hop ? -Math.abs(Math.sin(u * 7 + i)) * 4 : 0 })
/** 손에 드는 팻말 (막대 + 판) */
const picket = (text: string, c = '#fff') => <g transform="rotate(180)"><path d="M0 0 V22" stroke="#8A6A4A" strokeWidth="2" /><rect x="-15" y="22" width="30" height="18" rx="2" fill={c} stroke={INK} strokeWidth="1" /><text x="0" y="-33" transform="rotate(180)" textAnchor="middle" fontSize="6.5" fill="#D2362F">{text}</text></g>

/** 밤 공연장 바깥 (큰 아치 지붕 · 조명) */
function ArenaNight({ u }: { u: number }) {
  return (
    <g>
      <Sky id="tvf-arena" top="#1A1E44" bottom="#4A3A7A" />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={(i * 53) % 320} cy={6 + ((i * 29) % 40)} r={i % 3 ? 0.8 : 1.3} fill="#fff" opacity={i % 2 ? 0.9 : 0.6} />)}
      {[-1, 1].map((d) => <path key={d} d={`M${160 + d * 120} ${GROUND} L${160 + d * 70} 0 L${160 + d * 100} 0Z`} fill="#FFF6C8" opacity=".12" />)}{/* 조명은 고정 (화면 전체를 다시 그리지 않게) */}
      <path d={`M10 ${GROUND} V70 Q160 20 310 70 V${GROUND}Z`} fill="#3A3F5C" stroke={INK} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={30 + i * 32} cy={72 - Math.sin((i / 8) * Math.PI) * 26} r="2.4" fill={Math.sin(u * 6 + i) > 0 ? '#FFE27A' : '#F2708A'} />)}
    </g>
  )
}

/** 세계 지도 (단순한 대륙 모양). (0,0)~(w,h) */
function WorldMap({ w, h }: { w: number; h: number }) {
  const sx = w / 160, sy = h / 80
  return (
    <g transform={`scale(${sx} ${sy})`} fill="#3E8A6A" stroke="#2A6A4A" strokeWidth="1">
      <path d="M14 18 Q30 8 46 14 Q50 24 40 30 Q34 40 28 44 Q22 34 14 30Z" />{/* 북아메리카 */}
      <path d="M34 46 Q44 46 46 56 Q42 70 36 74 Q32 62 34 46Z" />{/* 남아메리카 */}
      <path d="M70 16 Q82 10 90 16 Q86 24 76 26 Q70 22 70 16Z" />{/* 유럽 */}
      <path d="M74 30 Q88 28 92 38 Q90 56 82 62 Q74 50 74 30Z" />{/* 아프리카 */}
      <path d="M92 12 Q120 6 140 16 Q142 30 128 34 Q118 40 104 34 Q94 26 92 12Z" />{/* 아시아 */}
      <path d="M124 54 Q138 50 144 58 Q138 66 126 64Z" />{/* 오세아니아 */}
    </g>
  )
}

// ─── 엔터 ▲ 월드투어 매진 행진: 공연장 전광판 세계 지도에 도시마다 '매진' 표가 차례로 → 팬들 응원봉
const worldTour: FieldFn = (u) => {
  const cities: [string, number, number, number][] = [['서울', 126, 26, -1], ['도쿄', 140, 30, 1], ['파리', 76, 18, -1], ['뉴욕', 36, 24, 1], ['시드니', 136, 58, -1]]
  const fans = [0, 1, 2, 3]
  return (
    <g>
      <ArenaNight u={u} />
      <WallScreen x={64} y={30} w={192} h={84} bg="#0E1E3A">
        <g transform="translate(16 4)"><WorldMap w={160} h={76} /></g>
        <text x="96" y="10" textAnchor="middle" fontSize="7" fill="#FFE27A">데굴즈 월드투어</text>
        {cities.map(([name, x, y, d], i) => {
          const k = seg(u, 0.3 + i * 0.55, 0.6 + i * 0.55)
          return k > 0 && (
            <g key={name} transform={`translate(${16 + x} ${4 + y})`}>
              <circle r="2.4" fill="#FF4A3A" stroke="#fff" strokeWidth=".8" />
              <g transform={`translate(0 ${d > 0 ? 19 : 0}) scale(${ease.back(k)})`}><rect x="-14" y="-15" width="28" height="11" rx="2" fill="#D2362F" stroke="#fff" strokeWidth=".8" /><text y="-6.8" textAnchor="middle" fontSize="5.4" fill="#fff">{name} 매진</text></g>
            </g>
          )
        })}
      </WallScreen>
      <rect y={GROUND} width={W} height="22" fill="#2A2E44" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
      {fans.map((i) => <Actor key={i} c={FANS[i]} x={[26, 72, 250, 296][i]} size={50} flip={i >= 2} pose={u > 0.6 ? wave(u, i, u > 2.4) : STAND} holding={stick(i, u)} expr={u > 0.6 ? 'happy' : 'normal'} />)}
      <Bubble t={u} t0={2.6} t1={4.5} at={72} y={topOf(FANS[1], GROUND, 50) - 14} text="가는 곳마다 매진이래!" size={10} />
    </g>
  )
}

// ─── 엔터 ▲ 드라마 전 세계 1위: 광장 큰 화면에 드라마 장면 → '전 세계 시청 순위'에서 데굴 드라마가 1위로 → 지나가던 사람들 멈춰서 봄
const drama: FieldFn = (u) => {
  const rank = u < 1.4 ? 0 : seg(u, 1.4, 2.6)
  const rows = ['데굴 로맨스 (한국)', '바다의 왕 (미국)', '마법 학교 (영국)']
  const ord = rank < 0.5 ? [1, 2, 0] : [0, 1, 2] // 데굴 로맨스가 3위에서 1위로
  const AX = keys(u, [[0, -20], [1.2, 70]], ease.out), BX = keys(u, [[0.3, 340], [1.6, 230]], ease.out)
  return (
    <g>
      <Sky id="tvf-drama" top="#F2B88A" bottom="#F8E0C8" clouds={[[40, 20, 0.7]]} />
      {[[0, 26, 46], [270, 36, 50]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={GROUND - y} fill="#C8B8A8" stroke={INK} strokeWidth="1.4" />{Array.from({ length: 8 }, (_, r) => <rect key={r} x={x + 6} y={y + 8 + r * 13} width={w - 12} height="6" fill="#F4E0C8" />)}</g>)}
      <rect x="54" y="18" width="212" height={GROUND - 18} fill="#D8D2C6" stroke={INK} strokeWidth="2" />
      <WallScreen x={66} y={28} w={188} h={84} bg={u < 1.4 ? '#F7C8D8' : '#14203A'}>
        {u < 1.4 ? <g>
          {/* 드라마 장면: 벚꽃길 두 사람 */}
          <rect width="188" height="84" fill="#BFE4F7" /><rect y="58" width="188" height="26" fill="#9BD08A" />
          {[30, 160].map((x) => <g key={x}><path d={`M${x} 84 V44`} stroke="#7A5232" strokeWidth="4" /><circle cx={x} cy="36" r="18" fill="#F7C8D8" stroke="#E08AA8" strokeWidth="1" /></g>)}
          <FrontActor c={FANS[2]} x={80} y={80} size={30} expr="happy" noShadow />
          <FrontActor c={{ ...SUIT, age: 28 }} x={108} y={80} size={30} expr="happy" noShadow />
          <text x="94" y="12" textAnchor="middle" fontSize="7" fill="#7A3A5A">데굴 로맨스 12화</text>
        </g> : <g>
          <text x="94" y="14" textAnchor="middle" fontSize="8" fill="#FFE27A">전 세계 시청 순위</text>
          {rows.map((r, i) => {
            const y = 30 + ord[i] * 18
            return <g key={i} transform={`translate(0 ${y})`}><rect x="10" y="-10" width="168" height="15" rx="3" fill={i === 0 ? '#E04848' : '#2E3A5C'} /><text x="20" y="1" fontSize="8" fill="#fff">{ord[i] + 1}위</text><text x="44" y="1" fontSize="8" fill="#fff">{r}</text>{i === 0 && rank > 0.5 && <text x="168" y="1" textAnchor="end" fontSize="8" fill="#FFE27A">▲2</text>}</g>
          })}
        </g>}
      </WallScreen>
      <Sidewalk />
      <Actor c={FANS[0]} x={AX} size={S} pose={u < 1.2 ? gaitOf(FANS[0]).pose(u) : u < 2.6 ? { ...STAND, head: -16 } : CHEER(u)} expr={u > 2.6 ? 'happy' : 'normal'} />
      <Actor c={SUIT_F} x={BX} size={S} flip pose={u < 1.6 ? gaitOf(SUIT_F).pose(u) : u < 2.8 ? { ...STAND, head: -16 } : CLAP(u)} expr={u > 2.8 ? 'happy' : u > 1.6 ? 'surprised' : 'normal'} />
      <Sparkle t={u} t0={2.6} x={160} y={50} s={1.4} />
      <Bubble t={u} t0={2.8} t1={4.5} at={AX} y={topOf(FANS[0]) - 14} text="나 그거 다 봤어!" size={11} />
    </g>
  )
}

// ─── 엔터 ▲ 신인 그룹 음원 싹쓸이: 음악 순위 화면 1~5위가 하나씩 '데굴즈' 노래로 바뀜 → 팬들 껑충
const chart: FieldFn = (u) => {
  const songs = ['데굴데굴', '첫눈 고백', '여름 파도', '달빛 버스', '굴러가']
  const others = ['파란 우산', '밤하늘', '너에게', '봄비', '나의 길']
  return (
    <g>
      <rect width={W} height={GROUND} fill="#2A2440" />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={30 + i * 56} cy={16} r="4" fill={['#F2708A', '#7FB7E8', '#F7D774'][i % 3]} opacity={0.5 + 0.5 * Math.sin(u * 5 + i)} />)}
      <WallScreen x={56} y={26} w={208} h={92} bg="#14102A">
        <text x="104" y="12" textAnchor="middle" fontSize="8" fill="#F7A3C0">데굴 음악 실시간 순위</text>
        {songs.map((s, i) => {
          const flip = seg(u, 0.3 + (4 - i) * 0.42, 0.55 + (4 - i) * 0.42) // 5위부터 1위로
          const mine = flip > 0.5
          return (
            <g key={i} transform={`translate(10 ${22 + i * 14}) scale(1 ${Math.abs(1 - flip * 2) || 0.05})`}>
              <rect y="-4" width="188" height="12" rx="2" fill={mine ? '#5A2E5A' : '#24203A'} />
              <text x="6" y="5.5" fontSize="7.5" fill="#FFE27A">{i + 1}</text>
              <text x="20" y="5.5" fontSize="7.5" fill="#fff">{mine ? `${s} - 데굴즈` : `${others[i]} - 다른 가수`}</text>
              {mine && <text x="182" y="5.5" textAnchor="end" fontSize="6.5" fill="#F7A3C0">NEW</text>}
            </g>
          )
        })}
      </WallScreen>
      <Floor y={GROUND - 2} color="#3A3458" line="rgba(255,255,255,0.08)" base="#2A2440" />
      {[0, 1, 2, 3].map((i) => <Actor key={i} c={FANS[i]} x={[26, 70, 250, 294][i]} size={48} flip={i >= 2} pose={u > 2.4 ? wave(u, i, true) : u > 0.6 ? { ...STAND, head: -14 } : STAND} holding={stick(i + 1, u)} expr={u > 2.4 ? 'happy' : u > 1.2 ? 'surprised' : 'normal'} />)}
      <Bubble t={u} t0={2.6} t1={4.5} at={70} y={topOf(FANS[1], GROUND, 48) - 14} text="1위부터 5위까지 다야!" size={10} />
    </g>
  )
}

/** 기획사 건물 앞 (간판 · 유리문 · 그룹 사진 큰 현수막). gone = 탈퇴 멤버 표시 정도 */
function AgencyHQ({ gone, u }: { gone: number; u: number }) {
  const members = [FANS[1], FANS[2], { ...FANS[1], outfit: { ...FANS[1].outfit, hair: 'curly', topColor: '#F2C230', acc: 'none' } }, FANS[0]]
  return (
    <g>
      <Sky id="tvf-ent" top="#B8C4D8" bottom="#E0E6EE" clouds={[[270, 22, 0.8]]} />
      <rect x="20" y="16" width="280" height={GROUND - 16} fill="#E8E2EE" stroke={INK} strokeWidth="2" />
      <rect x="110" y="94" width="100" height="14" rx="2" fill="#5A3A8A" />
      <text x="160" y="104" textAnchor="middle" fontSize="8.5" fill="#fff">데굴 엔터테인먼트</text>
      {/* 그룹 사진 현수막 (가슴 위까지만) */}
      <g transform="translate(70 24)">
        <defs><clipPath id="tvf-ban"><rect width="180" height="60" /></clipPath></defs>
        <rect width="180" height="60" fill="#F7E8F4" />
        <text x="90" y="10" textAnchor="middle" fontSize="7" fill="#5A3A8A">데굴즈 DEGULZ</text>
        <g clipPath="url(#tvf-ban)">{members.map((m, i) => (
          <g key={i} opacity={i === 2 ? 1 - gone * 0.5 : 1}>
            <FrontActor c={m} x={30 + i * 40} y={84} size={36} expr="happy" noShadow />
          </g>
        ))}</g>
        <rect width="180" height="60" fill="none" stroke={INK} strokeWidth="1.6" />
        {gone > 0 && <g transform={`translate(110 30) rotate(-18) scale(${ease.back(Math.min(1, gone * 1.4))})`}><rect x="-22" y="-7" width="44" height="14" fill="#2A2118" /><text y="3.5" textAnchor="middle" fontSize="8" fill="#fff">탈퇴</text></g>}
      </g>
      <rect x="130" y="110" width="60" height={GROUND - 110} fill="#A9CBE0" stroke={INK} strokeWidth="1.6" />
      <path d={`M160 110 V${GROUND}`} stroke={INK} strokeWidth="1.2" />
      {[30, 220].map((x) => <rect key={x} x={x} y="110" width="70" height="32" fill="#C8D8E8" stroke={INK} strokeWidth="1.2" />)}
      <Sidewalk />
      {Array.from({ length: 4 }, (_, i) => <path key={i} transform={`translate(${60 + i * 66} ${GROUND + 4 + (i % 2) * 6}) rotate(${i * 50 + u * 10})`} d="M0 -4 Q4 0 0 4 Q-4 0 0 -4Z" fill="#F7A3C0" opacity=".7" />)}
    </g>
  )
}

// ─── 엔터 ▼ 간판 스타 탈퇴 소동: 기획사 앞 그룹 사진의 한 멤버에 '탈퇴' 띠 → 팬들이 '가지 마요' 팻말 들고 울음
const starLeave: FieldFn = (u) => {
  const gone = seg(u, 0.5, 1.1)
  return (
    <g>
      <AgencyHQ gone={gone} u={u} />
      <Actor c={FANS[0]} x={46} size={S} pose={u > 1.4 ? { ...STAND, head: -8, armN: [160, 4] } : { ...STAND, head: -12 }} holding={u > 1.4 ? picket('가지 마요') : undefined} expr={u > 1.2 ? 'sad' : 'normal'} />
      <Actor c={FANS[3]} x={100} size={S} pose={u > 1.2 ? HOLD_HEAD(u) : { ...STAND, head: -12 }} expr={u > 1.2 ? 'sad' : 'normal'} />
      <Actor c={FANS[2]} x={274} size={S} flip pose={u > 1.6 ? { ...STAND, head: -8, armN: [160, 4] } : { ...STAND, head: -12 }} holding={u > 1.6 ? picket('돌아와요') : undefined} expr={u > 1.4 ? 'sad' : 'normal'} />
      <Exclaim t={u} t0={1.0} x={100} y={topOf(FANS[3]) - 4} />
      <Gloom t={u} t0={2.0} x={48} y={topOf(FANS[0]) - 2} />
      <Bubble t={u} t0={1.6} t1={4.5} at={100} y={topOf(FANS[3]) - 14} text="말도 안 돼…!" size={12} />
    </g>
  )
}

/** 공연 포스터 (그 도시·날짜) */
function Poster({ x, city, date, c, cut }: { x: number; city: string; date: string; c: string; cut: number }) {
  return (
    <g transform={`translate(${x} 34)`}>
      <rect width="62" height="82" fill={c} stroke={INK} strokeWidth="1.6" />
      <circle cx="31" cy="28" r="14" fill="#ffffff55" />
      <path d="M24 34 Q31 16 38 34" fill="#fff" opacity=".6" />
      <text x="31" y="56" textAnchor="middle" fontSize="8" fill="#fff">데굴즈 콘서트</text>
      <text x="31" y="68" textAnchor="middle" fontSize="7" fill="#fff">{city}</text>
      <text x="31" y="78" textAnchor="middle" fontSize="6" fill="#ffffffcc">{date}</text>
      {cut > 0 && <g transform="translate(31 41) rotate(-28)"><rect x={-44 * cut} y="-8" width={88 * cut} height="16" fill="#fff" stroke="#D2362F" strokeWidth="1.6" />{cut > 0.8 && <text y="4" textAnchor="middle" fontSize="9" fill="#D2362F">취소</text>}</g>}
    </g>
  )
}

// ─── 엔터 ▼ 콘서트 줄줄이 취소: 공연장 벽 포스터에 직원이 '취소' 띠를 하나씩 붙임 → 표를 든 팬 시무룩
const concertCancel: FieldFn = (u) => {
  const at = [0.4, 1.4, 2.4]
  const px = [40, 128, 216]
  const which = Math.min(2, Math.floor(u / 1.0))
  const sx = keys(u, [[0, 110], [0.3, 104], [1.0, 104], [1.3, 192], [2.0, 192], [2.3, 280]], ease.inOut)
  const walking = (u > 1.0 && u < 1.3) || (u > 2.0 && u < 2.3)
  const staff = { ...CLERK, outfit: { ...CLERK.outfit, outerColor: '#3A3A44', hat: 'cap', hatColor: '#3A3A44' } }
  const ticket = <g transform="rotate(-80) translate(0 2)"><rect x="-8" y="-4" width="16" height="8" rx="1" fill="#F7D774" stroke={INK} strokeWidth=".8" /><path d="M3 -4 V4" stroke={INK} strokeWidth=".6" strokeDasharray="1 1" /></g>
  return (
    <g>
      <rect width={W} height={GROUND} fill="#4A4458" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0 ${20 + i * 18} H320`} stroke="#3E384A" strokeWidth="1" />)}
      <rect x="0" y="0" width={W} height="20" fill="#2A2438" />
      <text x="160" y="14" textAnchor="middle" fontSize="8" fill="#F7A3C0">데굴 아레나</text>
      {px.map((x, i) => <Poster key={i} x={x} city={['서울', '부산', '광주'][i]} date={['5월 3일', '5월 10일', '5월 17일'][i]} c={['#5A3A8A', '#2E6FD8', '#E0533F'][i]} cut={seg(u, at[i], at[i] + 0.4)} />)}
      <Floor y={GROUND - 2} color="#6A6478" line="rgba(255,255,255,0.08)" base="#3A3448" />
      <Actor c={staff} x={sx} size={S} flip={false} pose={walking ? gaitOf(staff).pose(u) : u > 0.25 ? aimArm(staff, { ...STAND, head: -10 }, sx, GROUND, true, [px[which] + 34, 76], false, S) : STAND} />
      <Actor c={FANS[3]} x={keys(u, [[0, -24], [1.2, 30]], ease.out)} size={S} pose={u < 1.2 ? gaitOf(FANS[3]).pose(u) : u < 2.8 ? { ...STAND, head: -10, armN: [100, 30] } : { ...STAND, head: 14, armN: [30, 30] }} holding={ticket} expr={u > 1.8 ? 'sad' : 'normal'} />
      <Gloom t={u} t0={3.0} x={32} y={topOf(FANS[3]) - 2} />
      <Bubble t={u} t0={3.0} t1={4.5} at={30} y={topOf(FANS[3]) - 16} text="표 샀는데…" size={12} />
    </g>
  )
}

/** 소리 파형 (화면 안). seed로 모양 */
function Wave({ x, y, w, c, seed }: { x: number; y: number; w: number; c: string; seed: number }) {
  return <g>{Array.from({ length: Math.floor(w / 3) }, (_, i) => { const h = 3 + Math.abs(Math.sin(i * 0.7 + seed) * 9 + Math.sin(i * 0.23) * 4); return <rect key={i} x={x + i * 3} y={y - h} width="2" height={h * 2} fill={c} /> })}</g>
}

// ─── 엔터 ▼ 표절 논란 확산: 큰 화면에 '새 노래'와 '옛날 노래' 파형을 겹쳐 보니 똑같음 → 지나가던 사람들 폰 보며 수군수군 · 댓글 수 폭발
const plagiarism: FieldFn = (u) => {
  const slide = ease.inOut(seg(u, 0.6, 1.6)) // 아래 파형이 위로 겹쳐 올라옴
  const comments = tween(120, 48000, ease.in(seg(u, 1.6, 3.6)))
  const AX = 56, BX = 104, CX = 286
  return (
    <g>
      <Sky id="tvf-plag" top="#B8C0CC" bottom="#DCE0E6" />
      <rect x="30" y="16" width="260" height={GROUND - 16} fill="#C8C2B6" stroke={INK} strokeWidth="2" />
      <WallScreen x={46} y={28} w={228} h={78}>
        <text x="8" y="12" fontSize="6.5" fill="#FF8A7A">새 노래 '데굴데굴'</text>
        <Wave x={8} y={26} w={210} c="#FF8A7A" seed={1} />
        <text x="8" y={52 - slide * 26 + 12} fontSize="6.5" fill="#7FB0FF" opacity={1 - slide * 0.6}>10년 전 노래 '굴러굴러'</text>
        <g transform={`translate(0 ${54 - slide * 28})`} opacity="0.75"><Wave x={8} y={0} w={210} c="#7FB0FF" seed={1} /></g>
        {slide > 0.95 && <g><rect x="96" y="52" width="110" height="18" rx="4" fill="#D2362F" /><text x="151" y="64.5" textAnchor="middle" fontSize="9" fill="#fff">똑같다? 99% 겹침</text></g>}
      </WallScreen>
      <rect x="170" y="112" width="56" height="16" rx="3" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <text x="198" y="123" textAnchor="middle" fontSize="7" fill="#D2362F">댓글 {won(comments)}</text>
      <Sidewalk />
      <Actor c={FANS[0]} x={AX} size={S} pose={u < 1.8 ? { ...STAND, head: -14 } : phoneLook(FANS[0], STAND, AX, GROUND, false, S)} holding={u > 1.8 ? PHONE : undefined} expr={u > 1.6 ? 'surprised' : 'normal'} />
      <Actor c={FANS[1]} x={BX} size={S} flip pose={u < 1.8 ? { ...STAND, head: -14 } : { ...STAND, lean: -8, head: 4, armN: [80, 90] }} expr={u > 1.8 ? 'tease' : 'normal'} />
      <Actor c={SUIT} x={CX} size={S} flip pose={phoneLook(SUIT, STAND, CX, GROUND, true, S)} holding={PHONE} expr={u > 2.4 ? 'surprised' : 'normal'} />
      <Bubble t={u} t0={1.9} t1={3.2} at={BX} y={topOf(FANS[1]) - 14} text="완전 똑같잖아" size={11} tail="right" />
      <Bubble t={u} t0={3.2} t1={4.5} at={AX} y={topOf(FANS[0]) - 14} text="벌써 난리 났어" size={11} />
    </g>
  )
}

// ─── 집값 ▲ 청약 경쟁 수백 대 1: 견본주택 앞 긴 줄이 한 걸음씩 · 전광판 경쟁률이 쭉쭉
const subscription: FieldFn = (u) => {
  const rate = tween(12, 312, ease.in(seg(u, 0.4, 3.0)))
  const step = Math.floor(u / 0.9) + ease.inOut(seg(u % 0.9, 0, 0.5))
  const q = [SUIT, FANS[2], SUIT_F, FANS[1], { ...SUIT, outfit: { ...SUIT.outfit, outer: 'coat', outerColor: '#8A6A4A' } }, FANS[0]]
  return (
    <g>
      <ModelHouse u={u} />
      <g transform="translate(238 30)"><rect x="-4" y="0" width="76" height="34" rx="3" fill="#1A1E28" stroke={INK} strokeWidth="1.8" /><text x="34" y="10" textAnchor="middle" fontSize="6.5" fill="#FFE27A">청약 경쟁률</text><text x="34" y="27" textAnchor="middle" fontSize="13" fill="#FF6A5A">{rate} : 1</text></g>
      {q.map((c, i) => {
        const x = 150 + i * 30 - step * 6
        const moving = (u % 0.9) < 0.5
        return <Actor key={i} c={c} x={x} size={48} flip pose={moving ? gaitOf(c).pose(u + i * 0.3) : STAND} expr={i === 2 ? 'happy' : 'normal'} />
      })}
      <Bubble t={u} t0={2.6} t1={4.5} at={180} y={44} text="300 대 1이래!" size={11} tail="right" />
    </g>
  )
}

// ─── 집값 ▲ 금리 내리자 집 사려는 줄: 은행 금리판이 4.5% → 3.1% · '대출 상담' 창구 앞 줄이 계속 길어짐
const rateDown: FieldFn = (u) => {
  const r = 4.5 - 1.4 * ease.inOut(seg(u, 0.3, 1.8))
  const q = [SUIT_F, FANS[1], SUIT, FANS[2], { ...SUIT, outfit: { ...SUIT.outfit, outer: 'padding', outerColor: '#5A7A5A' } }]
  const teller = { ...CLERK, outfit: { ...CLERK.outfit, outer: 'jacket', outerColor: '#2E4A7A', bottomColor: '#2E4A7A' } }
  return (
    <g>
      <rect width={W} height={GROUND} fill="#EEE8DC" />
      <rect y="0" width={W} height="12" fill="#2E4A7A" />
      <text x="160" y="9.5" textAnchor="middle" fontSize="7.5" fill="#fff">데굴은행</text>
      <g transform="translate(150 22)"><rect width="120" height="44" rx="3" fill="#1A1E28" stroke={INK} strokeWidth="2" />
        <text x="60" y="12" textAnchor="middle" fontSize="7" fill="#C8CCD4">집 살 때 대출 금리</text>
        <text x="60" y="34" textAnchor="middle" fontSize="17" fill="#7FB0FF">{r.toFixed(1)}% {u > 0.4 ? '▼' : ''}</text></g>
      {/* 창구: 칸막이 유리 · 번호 */}
      <rect x="0" y="74" width="96" height={GROUND - 74} fill="#E8E2D6" />
      <Actor c={teller} x={42} size={S} flip={false} pose={u > 1.8 ? { ...STAND, armN: [80, 30] } : STAND} expr={u > 2.4 ? 'surprised' : 'happy'} />
      <rect x="0" y="108" width="96" height={GROUND - 108} fill="#B88A5A" stroke={INK} strokeWidth="1.4" />
      <rect x="0" y="74" width="96" height="34" fill="#C8E0EE" opacity=".35" stroke={INK} strokeWidth="1" />
      <rect x="10" y="78" width="60" height="12" rx="2" fill="#2E4A7A" /><text x="40" y="87" textAnchor="middle" fontSize="7" fill="#fff">대출 상담</text>
      <Win x={250} y={78} w={48} h={34} glass="#C8DCEC"><Cloud x={274} y={92} s={0.4} /></Win>
      <Floor y={GROUND - 2} color="#D8CFC0" />
      {q.map((c, i) => {
        const x = keys(u, [[0.3 + i * 0.6, 340], [1.4 + i * 0.6, 118 + i * 34]], ease.out)
        const walking = u > 0.3 + i * 0.6 && u < 1.3 + i * 0.6
        return u > 0.3 + i * 0.6 && <Actor key={i} c={c} x={x} size={S} flip pose={walking ? gaitOf(c).pose(u) : STAND} expr={i === 0 ? 'happy' : 'normal'} />
      })}
      <Bubble t={u} t0={2.6} t1={4.5} at={186} y={topOf(SUIT) - 14} text="이자 싸졌을 때 사자!" size={10} tail="right" />
    </g>
  )
}

/** 지하철 노선도 판. k = 새 노선이 그려진 정도 */
function SubwayMap({ k }: { k: number }) {
  const stations: [number, number][] = [[14, 20], [44, 20], [74, 40], [104, 40], [134, 60]]
  return (
    <g>
      <rect width="148" height="74" rx="3" fill="#fff" stroke={INK} strokeWidth="1.6" />
      <path d="M6 30 H142" stroke="#2E8A5A" strokeWidth="3" /><path d="M60 4 V70" stroke="#E0A83A" strokeWidth="3" /><path d="M6 56 Q70 48 142 62" stroke="#2E6FD8" strokeWidth="3" fill="none" />
      <path d={`M${stations.map(([x, y]) => `${x} ${y}`).join(' L')}`} stroke="#9A5AC8" strokeWidth="4" fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} strokeLinejoin="round" />
      {stations.map(([x, y], i) => k > i / 4 && <circle key={i} cx={x} cy={y} r={i === 3 ? 4 : 2.6} fill="#fff" stroke="#9A5AC8" strokeWidth="1.6" />)}
      {k > 0.8 && <g><rect x="88" y="24" width="38" height="11" rx="2" fill="#9A5AC8" /><text x="107" y="32" textAnchor="middle" fontSize="6" fill="#fff">우리 동네역</text></g>}
      <text x="74" y="70" textAnchor="middle" fontSize="6" fill="#9A5AC8">데굴선 (새 노선)</text>
    </g>
  )
}

// ─── 집값 ▲ 새 지하철 노선 발표: 동네 게시판 노선도에 새 보라색 노선이 우리 동네역까지 그려짐 → 부동산 사장이 가격표를 올려 붙임 · 주민 만세
const subway: FieldFn = (u) => {
  const k = ease.inOut(seg(u, 0.4, 2.0))
  const price = u < 2.6 ? '3억' : '4억'
  const AX = 196, RX = 270
  return (
    <g>
      <Sky id="tvf-sub" top="#9CCDE8" bottom="#E4F2F8" clouds={[[60, 18, 0.8], [250, 14, 0.6]]} />
      {[[0, 40], [56, 30]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="52" height={GROUND - y} fill="#E4DED2" stroke={INK} strokeWidth="1.4" />{Array.from({ length: 9 }, (_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x + 5 + c * 15} y={y + 8 + r * 11} width="10" height="5" fill="#9EB6C8" />))}</g>)}
      {/* 게시판 */}
      <g transform="translate(118 28)"><path d={`M8 74 V${GROUND - 28} M140 74 V${GROUND - 28}`} stroke="#6A4A2A" strokeWidth="4" /><SubwayMap k={k} /></g>
      {/* 부동산 가게 (오른쪽) */}
      <rect x="236" y="70" width="84" height={GROUND - 70} fill="#EDE6D8" stroke={INK} strokeWidth="1.6" />
      <rect x="232" y="64" width="92" height="14" fill="#2E6A4A" stroke={INK} strokeWidth="1.2" />
      <text x="278" y="74" textAnchor="middle" fontSize="7.5" fill="#fff">데굴 부동산</text>
      <rect x="244" y="84" width="56" height="34" fill="#B9D3E2" stroke={INK} strokeWidth="1.2" />
      <g transform={`translate(272 101) rotate(${u > 2.6 ? 3 : -2}) scale(${u > 2.6 ? ease.back(seg(u, 2.6, 2.9)) : 1})`}><rect x="-24" y="-14" width="48" height="28" fill="#fff" stroke={INK} strokeWidth=".9" /><text y="-4" textAnchor="middle" fontSize="6" fill={INK}>32평 아파트</text><text y="9" textAnchor="middle" fontSize="11" fill={u > 2.6 ? '#D2362F' : INK}>{price}</text></g>
      <Sidewalk />
      <Actor c={{ ...SUIT, outfit: { ...SUIT.outfit, outer: 'vest', outerColor: '#2E6A4A' } }} x={RX} size={S} flip pose={u > 2.2 && u < 2.9 ? aimArm(SUIT, STAND, RX, GROUND, true, [276, 100], false, S) : STAND} expr={u > 2.6 ? 'happy' : 'normal'} />
      <Actor c={FANS[2]} x={AX} size={S} flip pose={u < 2.0 ? { ...STAND, head: -16 } : CHEER(u)} expr={u > 2.0 ? 'happy' : 'normal'} />
      <Actor c={{ outfit: { ...DEFAULT_OUTFIT, hair: 'short', hairColor: '#C9C4BC', top: 'shirt', topColor: '#E8D8B8', outer: 'cardigan', outerColor: '#7A8A5A', bottomColor: '#5A5A6A' }, age: 66 }} x={96} size={S} pose={{ ...STAND, head: -12 }} expr={u > 2.0 ? 'happy' : 'normal'} />
      <Bubble t={u} t0={2.2} t1={4.5} at={AX} y={topOf(FANS[2]) - 14} text="우리 동네에 역이!" size={11} tail="right" />
    </g>
  )
}

// ─── 집값 ▼ 대출 이자 크게 올라: 집 식탁에서 은행 편지를 열어 보니 이자가 크게 오름 → 머리 감싸기 · 배우자 걱정
const rateUp: FieldFn = (u) => {
  const AX = 120, BX = 182
  const open = seg(u, 0.4, 1.0)
  const zoom = ease.back(seg(u, 1.0, 1.4)) * (1 - seg(u, 3.4, 3.7))
  const fee = tween(80, 140, ease.out(seg(u, 1.6, 2.4)))
  const read: SidePose = aimArm(SUIT, { ...STAND, head: 10 }, AX, GROUND, false, [AX + 14, GROUND - 74], false, S)
  return (
    <g>
      <rect width={W} height={GROUND} fill="#F2E6D0" />
      <path d="M0 96 H320" stroke="#E0D0B4" strokeWidth="1" />
      <Win x={22} y={26} w={60} h={48} glass="#2A3A5A">{Array.from({ length: 5 }, (_, i) => <rect key={i} x={26 + i * 11} y={50 - (i % 3) * 6} width="8" height={24 + (i % 3) * 6} fill="#3A4A6A" />)}</Win>
      {/* 벽시계 (밤 9시) · 냉장고 */}
      <g transform="translate(150 40)"><circle r="12" fill="#fff" stroke={INK} strokeWidth="1.6" /><path d="M0 0 V-8 M0 0 H-6" stroke={INK} strokeWidth="1.6" strokeLinecap="round" /></g>
      <rect x="264" y="40" width="44" height={GROUND - 40} rx="3" fill="#E8ECF2" stroke={INK} strokeWidth="1.6" /><path d={`M264 86 H308 M300 56 V76 M300 94 V120`} stroke={INK} strokeWidth="1.4" />
      <Floor y={GROUND - 2} color="#C8A87A" line="rgba(42,33,24,0.15)" />
      {/* 식탁 */}
      <path d={`M128 120 V${GROUND} M196 120 V${GROUND}`} stroke="#7A5232" strokeWidth="4" />
      <rect x="118" y="114" width="88" height="7" rx="1.5" fill="#B07A44" stroke={INK} strokeWidth="1.4" />
      <g transform="translate(176 113)"><rect x="-5" y="-8" width="10" height="8" rx="1.5" fill="#fff" stroke={INK} strokeWidth="1" /><path d="M5 -6 q4 0 4 3 q0 2 -4 2" fill="none" stroke={INK} strokeWidth="1" /></g>
      <Actor c={SUIT} x={AX} size={S} pose={u < 2.6 ? read : HOLD_HEAD(u)} holding={u < 2.6 ? <g transform={`rotate(${-90 + open * 0}) translate(0 -2)`}><rect x="-9" y="-6" width="18" height="12" fill="#fff" stroke={INK} strokeWidth=".8" />{open < 0.5 && <path d="M-9 -6 L0 1 L9 -6" fill="none" stroke={INK} strokeWidth=".8" />}</g> : undefined} expr={pick<Expr>(u, [[0, 'normal'], [1.4, 'surprised'], [2.6, 'sad']])} />
      <Actor c={SUIT_F} x={BX} size={S} flip pose={u < 2.8 ? { ...STAND, head: 4 } : { ...STAND, armN: [80, 60], lean: 6 }} expr={u > 1.8 ? 'sad' : 'normal'} />
      {zoom > 0.01 && <g transform={`translate(262 64) scale(${zoom}) rotate(3)`}>
        <rect x="-46" y="-34" width="92" height="68" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <text y="-22" textAnchor="middle" fontSize="7.5" fill="#2E4A7A">데굴은행 · 대출 이자 안내</text>
        <text x="-40" y="-6" fontSize="6.5" fill={INK}>금리</text><text x="40" y="-6" textAnchor="end" fontSize="6.5" fill="#D2362F">3.1% → 6.2%</text>
        <path d="M-40 2 H40" stroke="#ccc" strokeWidth="1" />
        <text x="-40" y="18" fontSize="7" fill={INK}>한 달 이자</text><text x="40" y="18" textAnchor="end" fontSize="10" fill="#D2362F">{fee}만 원 ▲</text>
      </g>}
      <Sweat t={u} t0={2.0} x={AX + 10} y={topOf(SUIT) + 8} />
      <Gloom t={u} t0={2.8} x={AX} y={topOf(SUIT) - 4} />
      <Bubble t={u} t0={3.0} t1={4.5} at={AX} y={topOf(SUIT) - 16} text="이자가 왜 이렇게…" size={11} />
    </g>
  )
}

// ─── 집값 ▼ 빈집 늘고 매물 쏟아져: 부동산 창문에 '급매' 종이가 하나둘 계속 늘어남 → 지나가던 사람 멈춰서 봄
const glut: FieldFn = (u) => {
  const count = Math.min(8, 1 + Math.floor(u / 0.4))
  const walkEnd = 1.6
  const x = keys(u, [[0, 300], [walkEnd, 214]], ease.linear)
  return (
    <g>
      <AgencyStreet u={u} count={count} />
      <Actor c={SUIT} x={x} size={56} flip pose={u < walkEnd ? gaitOf(SUIT).pose(u) : { ...STAND, head: -6 }} expr={u > walkEnd + 0.4 ? 'sad' : 'normal'} />
      <Exclaim t={u} t0={walkEnd + 0.1} x={214} y={44} text="!" />
      <Bubble t={u} t0={walkEnd + 0.7} t1={4.5} at={214} y={42} text="급매가 이렇게 많아?" size={11} tail="right" />
    </g>
  )
}

// ─── 집값 ▼ 집 사려는 사람 뚝: 텅 빈 견본주택 · 풍선 바람 빠짐 · 직원 혼자 하품 · 낙엽만 굴러감
const noBuyers: FieldFn = (u) => {
  const SX = 172
  const yawn = u > 1.4 && u < 2.6
  return (
    <g>
      <ModelHouse u={u} empty />
      {Array.from({ length: 3 }, (_, i) => { const p = (u * 0.3 + i * 0.33) % 1; return <path key={i} transform={`translate(${330 - p * 360} ${150 + Math.sin(p * 12 + i) * 4}) rotate(${p * 720})`} d="M0 -4 Q4 0 0 4 Q-4 0 0 -4Z" fill={i % 2 ? '#C98B3A' : '#A8642E'} stroke={INK} strokeWidth=".6" /> })}
      <Actor c={{ ...CLERK, outfit: { ...CLERK.outfit, outer: 'jacket', outerColor: '#2E4A7A' } }} x={SX} size={S} flip pose={yawn ? { ...STAND, head: -14, armN: [140, 120] } : u > 2.6 ? SLUMP : STAND} expr={yawn ? 'sleep' : 'sad'} />
      <Zzz t={u} t0={2.6} x={SX + 6} y={topOf(CLERK) - 6} />
      <Bubble t={u} t0={2.8} t1={4.5} at={SX} y={topOf(CLERK) - 16} text="오늘도 아무도 없네…" size={11} tail="right" />
    </g>
  )
}

export const FIELDS3: Record<string, FieldFn> = {
  '월드투어 매진 행진': worldTour,
  '드라마 전 세계 1위': drama,
  '신인 그룹 음원 싹쓸이': chart,
  '간판 스타 탈퇴 소동': starLeave,
  '콘서트 줄줄이 취소': concertCancel,
  '표절 논란 확산': plagiarism,
  '청약 경쟁 수백 대 1': subscription,
  '금리 내리자 집 사려는 줄': rateDown,
  '새 지하철 노선 발표': subway,
  '대출 이자 크게 올라': rateUp,
  '빈집 늘고 매물 쏟아져': glut,
  '집 사려는 사람 뚝': noBuyers,
}
