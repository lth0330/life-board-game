// 추첨기 두 가지 (12-11 사용자: 룰렛이 행사장 같음 → 추첨기, 합격 추첨과 복권 추첨은 서로 다르게, 더 꼼꼼하게)
// ① Roulette (이름은 예전 그대로): 대학 합격·감독 도전. 손잡이로 돌리는 팔각 나무 추첨통.
//    꾹 누르는 동안 통이 돌고, 떼면 천천히 멈추며 아래 구멍으로 공 하나가 떨어짐. 결과는 게임이 이미 정함
// ② LottoDraw: 복권. 큰 유리 공 안 번호 공 1~9가 바람에 날리고, 위 관으로 하나씩 올라옴 (번호 3개 + 보너스 1개)
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as RPointerEvent, type KeyboardEvent as RKeyboardEvent } from 'react'
import { sfx } from '../sound'
import { LOTTO_MAX, lottoRank } from '../engine/game'
import { won } from '../ui/format'

type Ball = { x: number; y: number; vx: number; vy: number; ok: boolean; n: number }
type Box = { cx: number; cy: number; lim: number; r: number }

// 공 움직임: 중력·바람(energy)·벽이 도는 힘(spin, 한 장면당 각도)·공끼리 부딪힘
function step(bs: Ball[], box: Box, energy = 0, spin = 0) {
  const { cx, cy, lim, r } = box
  for (const b of bs) {
    b.vy += 0.07
    if (energy > 0) {
      if (b.y > cy + lim * 0.3) { b.vy -= energy * Math.random() * 0.62; b.vx += (Math.random() - 0.5) * energy * 0.9 }
      b.vx += (Math.random() - 0.5) * energy * 0.35; b.vy += (Math.random() - 0.5) * energy * 0.35
    }
    b.vx *= 0.992; b.vy *= 0.992
    const sp = Math.hypot(b.vx, b.vy); if (sp > 3.4) { b.vx *= 3.4 / sp; b.vy *= 3.4 / sp }
    b.x += b.vx; b.y += b.vy
    const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy)
    if (d > lim) {
      const nx = dx / d, ny = dy / d, tx = -ny, ty = nx
      b.x = cx + nx * lim; b.y = cy + ny * lim
      let vn = b.vx * nx + b.vy * ny, vt = b.vx * tx + b.vy * ty
      if (vn > 0) vn = -vn * 0.6
      if (spin) vt += (spin * (lim + r) - vt) * 0.3 // 도는 통 벽이 공을 끌고 올라감
      else vt *= 0.95
      b.vx = vn * nx + vt * tx; b.vy = vn * ny + vt * ty
    }
  }
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    const a = bs[i], c = bs[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 0.01
    if (d < r * 2) {
      const nx = dx / d, ny = dy / d, push = (r * 2 - d) / 2
      a.x -= nx * push; a.y -= ny * push; c.x += nx * push; c.y += ny * push
      const rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny
      if (rel < 0) { const k = rel * 0.85; a.vx += k * nx; a.vy += k * ny; c.vx -= k * nx; c.vy -= k * ny }
    }
  }
}
const along = (pts: [number, number][], t: number): [number, number] => {
  const u = Math.min(1, Math.max(0, t)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
}
const useSvgId = () => useId().replace(/[^a-zA-Z0-9]/g, '')
const INK = '#2A2118'

// ───────── ① 팔각 나무 추첨통 (합격 추첨) ─────────
const DC = { x: 60, y: 54 }, DR = 38, APO = DR * Math.cos(Math.PI / 8), DBR = 4.3
const DBOX: Box = { cx: DC.x, cy: DC.y, lim: APO - DBR - 2.2, r: DBR }
const OCT = Array.from({ length: 8 }, (_, k) => { const a = (Math.PI / 8) + (k * Math.PI) / 4; return [DR * Math.cos(a), DR * Math.sin(a)] })
const octPath = (s = 1) => OCT.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * s).toFixed(2)} ${(y * s).toFixed(2)}`).join(' ') + 'Z'
const DROP: [number, number][] = [[60, 92], [60, 101], [60, 106], [66, 107], [74, 107], [80, 107]]
const OMAX = 0.085, FRAME = 1000 / 60
export function Roulette({ title, chance, ok, who, manual, onDone }: { title: string; chance: number; ok: boolean; who: string; manual: boolean; onDone: () => void }) {
  const id = useSvgId()
  const [phase, setPhase] = useState<'ready' | 'mix' | 'slow' | 'out' | 'stopped'>('ready')
  const okN = Math.max(0, Math.min(20, Math.round(chance * 20)))
  const balls = useRef<Ball[] | null>(null)
  if (!balls.current) {
    const cols = Array.from({ length: 20 }, (_, i) => i < okN)
    for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]] }
    const bs = cols.map((c, i) => ({ x: DC.x - 18 + (i % 5) * 9 + Math.random(), y: DC.y + 2 + Math.floor(i / 5) * 6, vx: 0, vy: 0, ok: c, n: i }))
    for (let k = 0; k < 300; k++) step(bs, DBOX)
    balls.current = bs
  }
  const els = useRef<(SVGGElement | null)[]>([])
  const drum = useRef<SVGGElement | null>(null), outEl = useRef<SVGGElement | null>(null)
  const S = useRef({ phase: 'ready', th: 0, w: 0, t0: 0, th0: 0, D: 0, T: 1, outAt: 0, out: -1, tickAt: 0, lastTh: 0 })
  const doneRef = useRef(onDone); doneRef.current = onDone
  const go = (ph: typeof phase) => { S.current.phase = ph; setPhase(ph) }
  const press = useCallback(() => { if (S.current.phase === 'ready') go('mix') }, [])
  const release = useCallback(() => {
    const s = S.current
    if (s.phase !== 'mix') return
    // 지금 빠르기에서 천천히 줄어 구멍(아래 면)이 정확히 아래에 오도록 멈출 각도를 정함
    const w0 = Math.max(s.w, 0.035), minD = (w0 * (1500 / FRAME)) / 3
    const end = Math.ceil((s.th + minD) / (Math.PI * 2)) * Math.PI * 2
    s.th0 = s.th; s.D = end - s.th; s.T = Math.min(3200, Math.max(1000, ((3 * s.D) / w0) * FRAME)); s.t0 = performance.now()
    go('slow')
  }, [])
  useEffect(() => {
    let raf = 0
    const loop = (now: number) => {
      const s = S.current, bs = balls.current!
      if (s.phase === 'mix') { s.w = Math.min(OMAX, s.w + 0.0035); s.th += s.w }
      else if (s.phase === 'slow') {
        const t = (now - s.t0) / s.T
        if (t >= 1) {
          s.th = s.th0 + s.D; s.w = 0
          if (now - s.t0 > s.T + 350) {
            const want = okN === 0 ? false : okN === 20 ? true : ok
            let best = -1, bd = 1e9
            bs.forEach((b, i) => { const d = Math.hypot(b.x - 60, b.y - 92); if (b.ok === want && d < bd) { bd = d; best = i } })
            s.out = best < 0 ? 0 : best; s.outAt = now; sfx('pop'); go('out')
          }
        } else { s.th = s.th0 + s.D * (1 - (1 - t) ** 3); s.w = (s.D * 3 * (1 - t) ** 2 * FRAME) / s.T }
      } else s.w = 0
      step(s.out >= 0 ? bs.filter((_, i) => i !== s.out) : bs, DBOX, 0, s.w)
      if (s.w > 0.01 && s.th - s.lastTh > Math.PI / 4) { s.lastTh = s.th; sfx('tick') } // 팔각 모서리마다 딸깍
      drum.current?.setAttribute('transform', `translate(${DC.x} ${DC.y}) rotate(${((s.th * 180) / Math.PI).toFixed(2)})`)
      bs.forEach((b, i) => { const e = els.current[i]; if (e) e.setAttribute('transform', `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})`) })
      if (s.out >= 0) {
        const b = bs[s.out], t = (now - s.outAt) / 1000
        const [x, y] = t <= 0.25 ? along([[b.x, b.y], DROP[0]], t / 0.25) : along(DROP, (t - 0.25) / 0.75)
        outEl.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(Math.max(0, t - 0.4) * 700).toFixed(0)})`)
        if (s.phase === 'out' && t >= 1) { go('stopped'); sfx(ok ? 'fanfare' : 'lose'); setTimeout(() => doneRef.current(), 1900) }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [ok, okN])
  useEffect(() => { // AI·다른 사람은 잠깐 돌리고 저절로 멈춤
    if (manual) return
    const a = setTimeout(press, 500), b = setTimeout(release, 2100)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [manual, press, release])
  const s = S.current, bs = balls.current
  const outOk = s.out >= 0 ? bs[s.out].ok : ok
  const pct = Math.round(chance * 100)
  const hold = manual && (phase === 'ready' || phase === 'mix')
  const handlers = hold ? {
    onPointerDown: (e: RPointerEvent) => { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); press() },
    onPointerUp: release, onPointerCancel: release, onLostPointerCapture: release,
    onKeyDown: (e: RKeyboardEvent) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press() } },
    onKeyUp: (e: RKeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') release() },
  } : {}
  const ball = (g: boolean) => (
    <>
      <circle r={DBR} fill={`url(#${id}${g ? 'g' : 'r'})`} stroke={INK} strokeWidth="0.9" />
      <ellipse cx="-1.4" cy="-1.7" rx="1.5" ry="1" fill="#fff" opacity=".9" />
    </>
  )
  return (
    <div className="roulette-pop" role="dialog" aria-label={`${title}: ${phase === 'stopped' ? (ok ? '성공' : '실패') : '추첨'}`}>
      <b className="jua">{title}</b>
      <span className="roulette-sub">{who}</span>
      <span className="roulette-legend"><i className="ok" />성공 <b>{pct}%</b><i className="no" />실패 <b>{100 - pct}%</b></span>
      <span className="roulette-sub">공 20개 중 초록 <b>{okN}개</b></span>
      <button className={`draw-wrap drum ${phase}`} disabled={!hold} {...handlers} aria-label="꾹 누르면 통이 돌고, 떼면 공이 나와요" onContextMenu={(e) => e.preventDefault()}>
        <svg viewBox="0 0 120 124" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3B57A" /><stop offset="1" stopColor="#A9713F" /></linearGradient>
            <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7A3" /><stop offset=".5" stopColor="#E0A93B" /><stop offset="1" stopColor="#9C6A1C" /></linearGradient>
            <radialGradient id={`${id}gl`} cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".75" /><stop offset=".7" stopColor="#D8EEF4" stopOpacity=".55" /><stop offset="1" stopColor="#A9D3DF" stopOpacity=".7" /></radialGradient>
            <radialGradient id={`${id}g`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#B8F0C2" /><stop offset=".5" stopColor="#5DBB72" /><stop offset="1" stopColor="#2F8A47" /></radialGradient>
            <radialGradient id={`${id}r`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#FFD0C4" /><stop offset=".5" stopColor="#F07A62" /><stop offset="1" stopColor="#C2453A" /></radialGradient>
          </defs>
          <ellipse cx="60" cy="118" rx="46" ry="4" fill={INK} opacity=".18" />
          {/* 받침 다리 (통 뒤) */}
          <path d="M60 54 L26 114 h9 L60 66 L85 114 h9z" fill={`url(#${id}w)`} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="16" y="112" width="88" height="7" rx="2.5" fill="#B37B45" stroke={INK} strokeWidth="1.6" />
          <path d="M19 114.5 h82" stroke="#E3B57A" strokeWidth="1" opacity=".7" />
          {/* 통 뒷판 (유리) */}
          <g ref={drum} transform={`translate(${DC.x} ${DC.y})`}>
            <path d={octPath()} fill={`url(#${id}gl)`} />
          </g>
          {/* 공 */}
          <g>{bs.map((b, i) => (s.out === i ? null : <g key={i} ref={(e) => { els.current[i] = e }} transform={`translate(${b.x} ${b.y})`}>{ball(b.ok)}</g>))}</g>
          {/* 통 앞 테두리: 나무 틀·놋쇠 못·나오는 구멍·손잡이 (같이 돎) */}
          <DrumFront id={id} drumRef={drum} />
          {/* 받는 접시 */}
          <path d="M50 104 q0 7 7 7 h26 q7 0 7 -7z" fill="#C98F55" stroke={INK} strokeWidth="1.5" />
          <path d="M53 105 q1 4 5 4 h24 q4 0 5 -4" fill="#7A3B2E" opacity=".55" />
          {s.out >= 0 && <g ref={outEl}>{ball(outOk)}</g>}
          {phase === 'stopped' && <circle cx="80" cy="107" r="8" fill="none" stroke={outOk ? '#5DBB72' : '#F07A62'} strokeWidth="2" className="jar-ring" />}
        </svg>
      </button>
      {/* 12-14 사용자: 추첨할 때 화면 깜빡임 → 누르면 안내 글이 없어지고 결과 땐 버튼이 바뀌어 창 높이가 바뀌며 창 전체가 위아래로 튀었음. 아래 칸 높이를 고정 */}
      <div className={`roulette-foot${manual ? ' manual' : ''}`}>
      {phase === 'stopped'
        ? <button className={`jua roulette-result ${ok ? 'ok' : 'no'}`} onClick={onDone}>{ok ? '성공!' : '아쉬워요…'}</button>
        : manual
          ? <>
              <button className="wide big roulette-btn" disabled={!hold} {...handlers} onContextMenu={(e) => e.preventDefault()}>
                {phase === 'ready' ? '👆 꾹 눌러서 돌리기' : phase === 'mix' ? '돌리는 중… 떼면 멈춰요' : '공이 나오는 중…'}
              </button>
              <span className="roulette-hint" style={{ visibility: phase === 'ready' ? 'visible' : 'hidden' }}>누르고 있는 동안 통이 돌고, 손을 떼면 공이 하나 나와요</span>
            </>
          : <span className="roulette-hint">{who} 차례 · 추첨 중…</span>}
      </div>
    </div>
  )
}
// 앞 테두리는 통과 같이 돌아야 해서 뒷판 g의 transform을 그대로 따라감 (MutationObserver 대신 매 장면 복사)
function DrumFront({ id, drumRef }: { id: string; drumRef: React.RefObject<SVGGElement | null> }) {
  const g = useRef<SVGGElement | null>(null)
  useEffect(() => {
    let raf = 0
    const loop = () => { const t = drumRef.current?.getAttribute('transform'); if (t && g.current) g.current.setAttribute('transform', t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [drumRef])
  return (
    <>
      <g ref={g} transform={`translate(${DC.x} ${DC.y})`}>
        <path d={octPath()} fill="none" stroke={INK} strokeWidth="8.4" strokeLinejoin="round" />
        <path d={octPath()} fill="none" stroke={`url(#${id}w)`} strokeWidth="5.6" strokeLinejoin="round" />
        <path d={octPath(0.93)} fill="none" stroke={INK} strokeWidth="0.9" opacity=".55" />
        {OCT.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="2" fill={`url(#${id}b)`} stroke={INK} strokeWidth="0.8" />)}
        {/* 나오는 구멍 (아래 면 가운데, 통이 0도일 때 아래) */}
        <rect x="-6" y={APO - 3.5} width="12" height="7" rx="2" fill={`url(#${id}b)`} stroke={INK} strokeWidth="1.1" />
        <rect x="-3.4" y={APO - 1.6} width="6.8" height="3.4" rx="1.4" fill={INK} />
        {/* 손잡이 */}
        <path d="M0 0 L0 -24" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M0 0 L0 -24" stroke={`url(#${id}b)`} strokeWidth="3" strokeLinecap="round" />
        <circle cx="0" cy="-26" r="4.4" fill="#C2453A" stroke={INK} strokeWidth="1.3" />
        <circle cx="-1.3" cy="-27.4" r="1.3" fill="#fff" opacity=".7" />
        <circle r="6" fill={`url(#${id}b)`} stroke={INK} strokeWidth="1.3" />
        <circle r="2" fill="#7A5418" />
      </g>
      {/* 유리 반짝임 (돌지 않음) */}
      <path d={`M${DC.x - 25} ${DC.y - 14} q4 -12 16 -17`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".75" />
      <circle cx={DC.x - 27} cy={DC.y - 5} r="1.6" fill="#fff" opacity=".75" />
    </>
  )
}

// ───────── ② 복권 추첨기 (번호 공 1~9) ─────────
export { LOTTO_MAX }
export const lottoColor = (n: number) => (n <= 2 ? '#F7C531' : n <= 4 ? '#5CB8EA' : n <= 6 ? '#F2685A' : n <= 8 ? '#A3A3A3' : '#8CCB3E')
const LC = { x: 60, y: 60 }, LR = 37, LBR = 6
const LBOX: Box = { cx: LC.x, cy: LC.y, lim: LR - LBR - 1.6, r: LBR }
const PIPE: [number, number][] = [[60, 25], [60, 14], [62, 8], [70, 6], [104, 6], [112, 6]]
export function LottoBall({ n, size = 34, dim = false, hit = false }: { n: number; size?: number; dim?: boolean; hit?: boolean }) {
  return <span className={`lotto-ball${dim ? ' dim' : ''}${hit ? ' hit' : ''}`} style={{ width: size, height: size, fontSize: size * 0.5, '--c': lottoColor(n) } as React.CSSProperties}>{n}</span>
}
// drawn: 나올 번호 4개(앞 3개 본 번호, 마지막 보너스). mine: 내 표(없으면 null). rows: 표를 산 사람들 결과 (끝나고 보여 줌)
export type LottoRow = { name: string; nums: number[]; rank: number; prize: number; me: boolean }
export function LottoDraw({ round, drawn, mine, rows = [], onDone }: { round: number; drawn: number[]; mine: number[] | null; rows?: LottoRow[]; onDone: () => void }) {
  const id = useSvgId()
  const balls = useRef<Ball[] | null>(null)
  if (!balls.current) {
    const bs = Array.from({ length: LOTTO_MAX }, (_, i) => ({ x: LC.x - 16 + (i % 4) * 11, y: LC.y + 10 + Math.floor(i / 4) * 8, vx: 0, vy: 0, ok: true, n: i + 1 }))
    for (let k = 0; k < 300; k++) step(bs, LBOX)
    balls.current = bs
  }
  const [got, setGot] = useState(0) // 나온 공 수
  const [busy, setBusy] = useState(-1) // 관을 지나는 공 번호
  const els = useRef<(SVGGElement | null)[]>([]), outEl = useRef<SVGGElement | null>(null)
  const S = useRef({ start: 0, k: 0, pullAt: 0, pulled: new Set<number>(), energy: 0, skip: false })
  const doneRef = useRef(onDone); doneRef.current = onDone
  useEffect(() => {
    let raf = 0
    const MIX0 = 2000, MIX = 1300, PULL = 900
    S.current.start = performance.now()
    const loop = (now: number) => {
      const s = S.current, bs = balls.current!
      const t = now - s.start
      s.energy = s.k < 4 ? Math.min(1, t / 400) : Math.max(0, s.energy - 0.02)
      // k번째 공: 섞은 뒤 관으로
      const due = MIX0 + s.k * (MIX + PULL)
      if (s.skip && s.k < 4) { drawn.forEach((n) => s.pulled.add(n)); s.k = 4; s.pullAt = 0; setGot(5); setBusy(-1) }
      if (s.k < 4 && !s.pullAt && t > due) { s.pullAt = now; setBusy(drawn[s.k]); sfx('pop') }
      if (s.pullAt && now - s.pullAt > PULL) { s.pulled.add(drawn[s.k]); s.pullAt = 0; s.k++; setGot(s.k); setBusy(-1); sfx('coin'); if (s.k === 4) setTimeout(() => setGot(5), 700) }
      step(bs.filter((b) => !s.pulled.has(b.n) && !(s.pullAt && b.n === drawn[s.k])), LBOX, s.energy)
      if (s.energy > 0.3 && Math.random() < 0.12) sfx('tick')
      bs.forEach((b, i) => { const e = els.current[i]; if (e) e.setAttribute('transform', `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})`) })
      if (s.pullAt) {
        const b = bs[drawn[s.k] - 1], u = (now - s.pullAt) / PULL
        const [x, y] = u < 0.3 ? along([[b.x, b.y], PIPE[0]], u / 0.3) : along(PIPE, (u - 0.3) / 0.7)
        outEl.current?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [drawn])
  const done = got >= 5
  const rank = mine && done ? lottoRank(mine, drawn) : -1
  useEffect(() => { if (done && rank > 0) sfx('fanfare'); else if (done && mine) sfx('lose') }, [done, rank, mine])
  // 12-11 점검: 닫기를 누를 때까지 게임이 멈춰 있었음(남의 차례에도) → 다 뽑고 6초 뒤 저절로 닫힘
  useEffect(() => { if (!done) return; const t = setTimeout(() => doneRef.current(), 6000); return () => clearTimeout(t) }, [done])
  const bs = balls.current
  const shown = drawn.slice(0, Math.min(got, 4))
  const numBall = (n: number) => (
    <>
      <circle r={LBR} fill={`url(#${id}n${n})`} stroke={INK} strokeWidth="0.9" />
      <circle r="3.5" fill="#fff" />
      <text y="1.9" textAnchor="middle" fontSize="5.2" fontFamily="Jua, sans-serif" fill={INK}>{n}</text>
      <ellipse cx="-2.4" cy="-3.2" rx="1.6" ry="1" fill="#fff" opacity=".75" />
    </>
  )
  return (
    <div className="roulette-pop lotto-pop" role="dialog" aria-label={`제${round}회 복권 추첨`}>
      <b className="jua">제{round}회 복권 추첨</b>
      <span className="roulette-sub">번호 3개 + 보너스 1개가 나와요</span>
      <div className={`draw-wrap lotto ${done ? 'done' : 'mix'}`}>
        <svg viewBox="0 0 120 132" aria-hidden="true">
          <defs>
            <radialGradient id={`${id}gl`} cx=".38" cy=".32" r=".8"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".85" /><stop offset=".65" stopColor="#DDF1F7" stopOpacity=".6" /><stop offset="1" stopColor="#9FCFE0" stopOpacity=".8" /></radialGradient>
            <linearGradient id={`${id}ch`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8E9AA6" /><stop offset=".35" stopColor="#F4F7FA" /><stop offset=".6" stopColor="#B7C2CC" /><stop offset="1" stopColor="#6F7B87" /></linearGradient>
            <linearGradient id={`${id}base`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D5FA0" /><stop offset="1" stopColor="#22396B" /></linearGradient>
            <linearGradient id={`${id}gold`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A3" /><stop offset="1" stopColor="#C8901F" /></linearGradient>
            {Array.from({ length: LOTTO_MAX }, (_, i) => (
              <radialGradient key={i} id={`${id}n${i + 1}`} cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={lottoColor(i + 1)} /><stop offset="1" stopColor={lottoColor(i + 1)} stopOpacity=".8" /></radialGradient>
            ))}
          </defs>
          <ellipse cx="60" cy="127" rx="40" ry="3.6" fill={INK} opacity=".18" />
          {/* 받침대 */}
          <path d="M30 128 L36 104 h48 l6 24z" fill={`url(#${id}base)`} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="33" y="101" width="54" height="5" rx="2" fill={`url(#${id}gold)`} stroke={INK} strokeWidth="1.3" />
          {[44, 52, 60, 68, 76].map((x) => <rect key={x} x={x - 1.6} y="110" width="3.2" height="11" rx="1.6" fill="#16264A" />)}
          {[40, 60, 80].map((x, i) => <circle key={x} cx={x} cy="124.5" r="1.6" className={`lotto-lamp l${i}`} fill="#FFD45C" stroke={INK} strokeWidth=".6" />)}
          <rect x="50" y="94" width="20" height="8" fill={`url(#${id}ch)`} stroke={INK} strokeWidth="1.3" />
          {/* 관 (공이 올라가는 길) */}
          <path d="M60 25 V14 Q60 6 68 6 H114" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M60 25 V14 Q60 6 68 6 H114" fill="none" stroke="#E8F6FA" strokeWidth="8.4" strokeLinecap="round" />
          <path d="M58 24 V14 Q58 8 64 5.5" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".9" />
          {/* 유리 공 */}
          <circle cx={LC.x} cy={LC.y} r={LR + 3.4} fill="none" stroke={INK} strokeWidth="6.6" />
          <circle cx={LC.x} cy={LC.y} r={LR + 3.4} fill="none" stroke={`url(#${id}ch)`} strokeWidth="4.2" />
          <circle cx={LC.x} cy={LC.y} r={LR} fill={`url(#${id}gl)`} />
          <ellipse cx={LC.x} cy={LC.y + LR - 2} rx="9" ry="2.4" fill="#16264A" opacity=".35" />
          <g>{bs.map((b, i) => (S.current.pulled.has(b.n) || busy === b.n ? null : <g key={b.n} ref={(e) => { els.current[i] = e }} transform={`translate(${b.x} ${b.y})`}>{numBall(b.n)}</g>))}</g>
          <path d={`M${LC.x - 26} ${LC.y - 12} q5 -15 20 -21`} stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" opacity=".8" />
          <circle cx={LC.x - 28} cy={LC.y - 1} r="1.8" fill="#fff" opacity=".8" />
          <rect x="52" y="20" width="16" height="7" rx="2" fill={`url(#${id}ch)`} stroke={INK} strokeWidth="1.3" />
          {busy > 0 && <g ref={outEl}>{numBall(busy)}</g>}
        </svg>
      </div>
      <div className="lotto-row" aria-live="polite">
        {[0, 1, 2].map((i) => <span key={i} className="lotto-slot">{shown[i] ? <LottoBall n={shown[i]} /> : null}</span>)}
        <span className="lotto-plus">+</span>
        <span className="lotto-slot bonus">{shown[3] ? <LottoBall n={shown[3]} /> : null}<i>보너스</i></span>
      </div>
      {mine && (
        <div className="lotto-mine">
          <span>내 번호</span>
          {mine.map((n) => <LottoBall key={n} n={n} size={28} dim={done && !drawn.slice(0, 3).includes(n) && !(rank === 2 && n === drawn[3])} hit={done && (drawn.slice(0, 3).includes(n) || (rank === 2 && n === drawn[3]))} />)}
        </div>
      )}
      {done && rows.some((r) => !r.me) && (
        <ul className="lotto-rows">
          {rows.filter((r) => !r.me).map((r, i) => <li key={i}><b>{r.name}</b> {r.nums.join('·')} <span className={r.rank ? 'good' : 'muted'}>{r.rank ? `${r.rank}등 +${won(r.prize)}` : '꽝'}</span></li>)}
        </ul>
      )}
      {done
        ? <button className={`jua roulette-result ${rank > 0 ? 'ok' : 'no'}`} onClick={onDone}>{!mine ? '닫기' : rank > 0 ? `${rank}등 당첨! +${won(rows.find((r) => r.me)?.prize ?? 0)}` : '꽝… 다음 기회에'}</button>
        : <button className="ghost-btn lotto-skip" onClick={() => { S.current.skip = true }}>건너뛰기</button>}
    </div>
  )
}
