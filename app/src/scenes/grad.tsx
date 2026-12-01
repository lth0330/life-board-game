// 장면: 졸업 (좋은 일 11.5초, 11-28 다시 만듦). 학생(고등학교)·어른(대학)
// 단상 위 졸업생 셋이 정면을 봄 · 단상 아래 가족이 뒷모습으로 카메라를 듦 → "여기 보세요~" → "하나, 둘, 셋!"
// → 어른: 학사모를 하늘로 던짐 (찰칵) → 받아서 다시 씀 / 학생: 꽃다발 번쩍 → "졸업이다!" → 브이 찰칵 → 색종이
import { castAt, FrontActor, GROUND, H, isKid, W, type Cast, type SceneDef } from './Stage'
import { Bubble} from './Fx'
import { Confetti, Flash } from './Fx3'
import { Bouquet, Diploma, GradCap } from './Props3'
import { INK, ease, keys, pick, seg } from './kit'
import { frontHandAt } from './poses'
import { DEFAULT_OUTFIT } from '../engine/outfit'
import type { Expr, Pose } from '../art/Character'

const LOOK = 1.0, COUNT = 2.6, THROW = 3.8, SNAP1 = 4.8, CATCH = 6.0, SNAP2 = 8.6
const PARENT: Cast = { outfit: { ...DEFAULT_OUTFIT, gender: 'f', hair: 'bob', hairColor: '#5A4030', top: 'shirt', topColor: '#F4C7A1', outer: 'cardigan', outerColor: '#C97F7F', bottomColor: '#5A5A6A', shoes: 'loafers', shoesColor: '#8A5A34' }, age: 52 }
const STAGE_Y = GROUND - 26 // 단상 윗면
const SZ = 48 // 졸업생 크기 (정면)

/** 강당: 벽 · 커튼 · '졸업식' 현수막 · 꽃 장식 · 단상 */
function Hall() {
  return (
    <g>
      <rect width={W} height={H} fill="#F4ECDD" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40 + 12} 0 V${STAGE_Y}`} stroke="#EADFC9" strokeWidth="6" />)}
      {/* 벽 판 · 몰딩 · 학교 깃발 · 무대 조명 */}
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 40 + 20} y="72" width="24" height={STAGE_Y - 80} rx="2" fill="none" stroke="#E3D2B4" strokeWidth="1.4" />)}
      <rect y="64" width={W} height="4" fill="#EBDDC2" stroke="rgba(42,33,24,0.3)" strokeWidth="0.8" />
      {[66, 254].map((fx, i) => <g key={fx} transform={`translate(${fx} ${STAGE_Y})`}><path d="M0 0 V-84" stroke="#C9A06A" strokeWidth="2.4" /><circle cy="-86" r="2.6" fill="#F2C230" stroke={INK} strokeWidth="1" /><path d={`M1 -80 H${i ? -24 : 24} V-54 Q${i ? -12 : 12} -50 1 -54Z`} fill={i ? '#2A4A8A' : '#B03A3A'} stroke={INK} strokeWidth="1.2" /><circle cx={i ? -12 : 12} cy="-67" r="5" fill="none" stroke="#FFE27A" strokeWidth="1.4" /><path d={`M${i ? -12 : 12} -70 v6 M${i ? -15 : 9} -67 h6`} stroke="#FFE27A" strokeWidth="1" /><path d={`M${i ? -24 : 24} -80 l${i ? -3 : 3} 4 M${i ? -24 : 24} -54 l${i ? -3 : 3} 4`} stroke="#F2C230" strokeWidth="1.2" /><rect x="-4" y="-4" width="8" height="4" fill="#8A8F98" stroke={INK} strokeWidth="0.8" /></g>)}
      {/* 무대 조명 (10차: 졸업생 머리 바로 위에 떠 있어 모자처럼 보였음 → 천장에서 줄로 매달고 양옆으로) */}
      {[64, 256].map((lx) => <g key={lx} transform={`translate(${lx} 30)`}><path d="M0 -18 V0" stroke={INK} strokeWidth="1" /><path d="M-6 0 H6 L4 7 H-4Z" fill="#3A3434" stroke={INK} strokeWidth="1" /><ellipse cy="7.4" rx="3.6" ry="1.3" fill="#FFF3A6" /><path d="M-4 8 L-16 40 H16 L4 8Z" fill="#FFF3A6" opacity="0.18" /></g>)}
      <path d="M0 0 Q34 50 6 120 L0 120Z M320 0 Q286 50 314 120 L320 120Z" fill="#B03A3A" stroke={INK} strokeWidth="2" />
      <path d="M4 12 Q22 50 4 112 M12 18 Q26 54 8 100 M316 12 Q298 50 316 112 M308 18 Q294 54 312 100" stroke="#8A2A2A" strokeWidth="1.2" fill="none" />
      <path d="M2 64 Q14 60 22 66 M318 64 Q306 60 298 66" stroke="#F2C230" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M0 0 H320 V10 Q300 16 280 10 Q260 16 240 10 Q220 16 200 10 Q180 16 160 10 Q140 16 120 10 Q100 16 80 10 Q60 16 40 10 Q20 16 0 10Z" fill="#C2452D" stroke={INK} strokeWidth="1.8" />
      <g transform="translate(160 18)">
        <path d="M-40 0 L-34 -8 M40 0 L34 -8" stroke={INK} strokeWidth="0.9" />
        <rect x="-52" y="0" width="104" height="24" rx="4" fill="#2A4A8A" stroke={INK} strokeWidth="2" />
        <rect x="-49" y="3" width="98" height="18" rx="3" fill="none" stroke="#FFE27A" strokeWidth="0.8" />
        <text textAnchor="middle" y="17" fontSize="14" fill="#FFE27A">졸업식</text>
      </g>
      {/* 꽃 장식 기둥 */}
      {[44, 276].map((x) => <g key={x} transform={`translate(${x} ${STAGE_Y})`}><path d="M-6 0 L-4 -22 H4 L6 0Z" fill="#E9D3A8" stroke={INK} strokeWidth="1.6" />{[[-7, -28], [0, -33], [7, -28], [0, -25]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r="5" fill={['#F2708A', '#FFE27A', '#F7A3B8', '#fff'][i]} stroke={INK} strokeWidth="1" />)}</g>)}
      {/* 단상 */}
      <rect x="20" y={STAGE_Y} width="280" height="8" fill="#C98B55" stroke={INK} strokeWidth="2" />
      <rect x="24" y={STAGE_Y + 8} width="272" height={GROUND - STAGE_Y - 8} fill="#A8784A" stroke={INK} strokeWidth="2" />
      {[80, 160, 240].map((x) => <path key={x} d={`M${x} ${STAGE_Y + 8} V${GROUND}`} stroke="#8A5A34" strokeWidth="1.4" />)}
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${30 + i * 21} ${STAGE_Y + 12 + (i % 3) * 4} q5 -1 10 0`} stroke="#946238" strokeWidth="0.8" fill="none" />)}
      <path d={`M20 ${STAGE_Y + 2} H300`} stroke="#E0A86A" strokeWidth="1" />
      {/* 무대 앞 학교 문장 */}
      <g transform={`translate(160 ${STAGE_Y + 17})`}><circle r="7" fill="#F2C230" stroke={INK} strokeWidth="1.2" /><circle r="4.6" fill="#2A4A8A" /><path d="M0 -3 l0.9 2 l2.1 0.2 l-1.6 1.4 l0.5 2.1 l-1.9 -1.1 l-1.9 1.1 l0.5 -2.1 l-1.6 -1.4 l2.1 -0.2z" fill="#FFE27A" /></g>
      {/* 계단 (단상 왼쪽) */}
      {[0, 1].map((k) => <rect key={k} x={6 + k * 6} y={STAGE_Y + 8 + k * 9} width={18 - k * 6} height={GROUND - STAGE_Y - 8 - k * 9} fill="#B8874F" stroke={INK} strokeWidth="1.4" />)}
      <rect y={GROUND} width={W} height={H - GROUND} fill="#8A6A4A" />
      {[GROUND + 7, GROUND + 15].map((fy, r) => <g key={fy}><path d={`M0 ${fy} H${W}`} stroke="rgba(42,33,24,0.2)" strokeWidth="1" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 60 + (r % 2) * 30 + 10} ${fy - 7} V${fy}`} stroke="rgba(42,33,24,0.16)" strokeWidth="1" />)}</g>)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2.2" />
    </g>
  )
}

/** 카메라 (뒤에서 본 모습) */
const Camera = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x="-12" y="-8" width="24" height="15" rx="2.5" fill="#3A3434" stroke={INK} strokeWidth="1.6" /><rect x="-9" y="-12" width="7" height="4" rx="1" fill="#3A3434" stroke={INK} strokeWidth="1.2" /><rect x="4" y="-5" width="6" height="5" rx="1" fill="#BFE4F7" /></g>

export const grad: SceneDef = {
  id: 'grad',
  dur: 11.5,
  still: SNAP1 + 0.1,
  draw: (t, cast, text) => {
    const uni = !/고등학교/.test(text) && !isKid(cast[0]) && (cast[0].age ?? 30) >= 18
    const capOn = (i: number) => uni && (t < THROW + i * 0.08 || t > CATCH + 0.3 + i * 0.1)
    const dress = (c: Cast, i: number): Cast => (uni ? { ...c, outfit: { ...c.outfit, outer: 'gown', outerColor: '#2A2A44', hat: capOn(i) ? 'grad' : 'none', acc: 'none' } } : { ...c, outfit: { ...c.outfit, hat: 'none' } })
    const xs = [160, 108, 212] // 나는 가운데
    const people = [cast[0], castAt(cast, 1), castAt(cast, 2)].map((c, i) => dress(c, i))
    const pose = (i: number): Pose => (t > THROW - 0.1 && t < CATCH ? 'up' : t > SNAP2 - 0.6 ? (i === 2 ? 'left' : 'right') : 'idle')
    const jump = (i: number) => (t > THROW && t < THROW + 0.8 ? -Math.sin(seg(t, THROW + i * 0.05, THROW + 0.6 + i * 0.05) * Math.PI) * 10 : 0)
    const expr = (i: number) => pick<Expr>(t, [[0, 'happy'], [THROW, i === 0 ? 'happy' : 'happy'], [CATCH, 'happy'], [SNAP2, i === 0 ? 'happy' : 'happy']])
    const height = SZ * 1.88
    // 날아가는 학사모 (어른만). 10차: 48에서 멈춰 머리 앞에 떠 있었음 → 머리 위 하늘로
    const cap = (i: number) => {
      const k = seg(t, THROW + i * 0.08, CATCH + i * 0.1)
      return { x: xs[i] + (i - 1) * 14 * Math.sin(k * Math.PI), y: STAGE_Y - height + 2 - Math.sin(k * Math.PI) * 34, r: k * 720 }
    }
    // 가족 (단상 아래, 뒷모습): 카메라를 들고 찍음
    const py = keys(t, [[0, H + 70], [LOOK, H + 46]], ease.out)
    const camUp = t > LOOK
    const headTop = STAGE_Y - height
    return (
      <g>
        <Hall />
        {people.map((c, i) => (
          <g key={i} transform={`translate(0 ${jump(i)})`}>
            <FrontActor c={c} x={xs[i]} y={STAGE_Y} size={SZ} expr={expr(i)} pose={pose(i)} />
            {pose(i) === 'idle' && <g transform={`translate(${xs[i] + SZ * 0.3} ${STAGE_Y - height * 0.42})`}>{uni ? <g transform="scale(1.2)"><Diploma /></g> : <g transform="scale(1.05)"><Bouquet /></g>}</g>}
          </g>
        ))}
        {uni && people.map((_, i) => { const p = cap(i); return !capOn(i) && <GradCap key={i} x={p.x} y={p.y} rot={p.r} /> })}
        {/* 10차: 꽃다발이 머리 위 허공에 떠 던진 것처럼 보였음 → 번쩍 든 오른손에 쥠 */}
        {!uni && pose(0) === 'up' && people.map((c, i) => { const [hx, hy] = frontHandAt(c, xs[i], STAGE_Y, 'r', 'up', SZ); return <g key={i} transform={`translate(${hx} ${hy + 6 + jump(i)}) scale(1.1)`}><Bouquet /></g> })}
        {/* 사진 찍는 가족: 뒷모습 */}
        <FrontActor c={PARENT} x={262} y={py} size={66} pose={camUp ? 'up' : 'idle'} back />
        {camUp && <Camera x={262} y={py - 66 * 1.88 + 2} />}
        <Flash t={t} t0={SNAP1} />
        <Flash t={t} t0={SNAP2} />
        <clipPath id="gr-clip"><rect y="44" width="320" height="136" /></clipPath>
        <g clipPath="url(#gr-clip)"><Confetti t={t} t0={SNAP2 + 0.2} dur={2.4} /></g>
        <Bubble t={t} t0={LOOK + 0.2} t1={COUNT} at={276} tail="left" y={112} text="여기 보세요~" size={13} />
        <Bubble t={t} t0={COUNT} t1={THROW} at={276} tail="left" y={112} text="하나, 둘, 셋!" size={13} />
        <Bubble t={t} t0={SNAP1} t1={SNAP1 + 0.8} at={276} tail="left" y={112} text="찰칵!" />
        <Bubble t={t} t0={CATCH + 0.6} t1={SNAP2 - 0.5} at={xs[0] + 6} y={Math.max(headTop - 10, 56)} text="졸업이다!" />
        <Bubble t={t} t0={SNAP2} t1={SNAP2 + 1.0} at={276} tail="left" y={112} text="찰칵!" />
      </g>
    )
  },
}
