import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { sfx } from '../sound'
import { KeyHint, rand, shuffle, useGoal, useKeys } from './MiniGames'
import { Bar, Dots, Fb, L3, LX, useClock, useRounds, type GameProps } from './jobKit'

// 직업 게임 두 번째 묶음 (12-14 사용자): 직업마다 게임 2개. 첫 승진 시험은 JobGames.tsx 게임, 두 번째 승진 시험은 여기 게임
// 업무 칸에서는 둘 중 아무거나. 지금 있는 게임과 겹치지 않는 조작으로, 대부분 시간에 덜 쫓기게

/** 꾹 누르고 있는 동안 계속 (사다리 등) */
function useHold() {
  const held = useRef<Record<string, boolean>>({})
  const bind = (k: string) => ({
    onPointerDown: (e: { preventDefault: () => void; currentTarget: Element; pointerId: number }) => { e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); held.current[k] = true },
    onPointerUp: () => { held.current[k] = false },
    onPointerCancel: () => { held.current[k] = false },
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  })
  return { held, bind }
}
/** 매 프레임 (dt 초) */
function useFrame(fn: (dt: number, t: number) => void, on = true) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    if (!on) return
    let raf = 0
    let last = performance.now()
    let t = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      ref.current(dt, t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on])
}

// ── 운동선수: 양궁 ──
// 조준점이 흔들림. 꾹 누르면 숨을 참아 덜 흔들리지만 숨이 다하면 더 흔들림. 떼면 쏨. 3발 (바람은 겨눌 수 없어서 뺌)
function Archery({ level, onDone }: GameProps) {
  const SHOTS = 3
  const amp = LX(level, [34, 42, 50]) // 흔들림 (과녁 반지름 90)
  const judge = useGoal(L3(level, [23, 25, 26]), L3(level, [27, 28, 28]), '점', '3발 합계 (30점 만점)')
  const [shots, setShots] = useState<{ x: number; y: number; p: number }[]>([])
  const [aim, setAim] = useState({ x: 0, y: 0 })
  const [hold, setHold] = useState(false)
  const [breath, setBreath] = useState(1)
  const [show, setShow] = useState(false)
  const holdRef = useRef(false)
  const breathRef = useRef(1)
  const aimRef = useRef({ x: 0, y: 0 })
  const seed = useMemo(() => Math.random() * 10, [])
  useFrame((dt, t) => {
    if (show) return
    if (holdRef.current) breathRef.current = Math.max(0, breathRef.current - dt / 2.2)
    const f = holdRef.current ? (breathRef.current > 0 ? 0.5 : 1.7) : 1
    const tt = t + seed
    const a = { x: amp * f * (Math.sin(tt * 1.3) * 0.8 + Math.sin(tt * 3.7) * 0.3), y: amp * f * (Math.sin(tt * 1.7 + 1) * 0.8 + Math.sin(tt * 2.9) * 0.3) }
    aimRef.current = a
    setAim(a)
    setBreath(breathRef.current)
  })
  const down = () => { if (show || shots.length >= SHOTS) return; holdRef.current = true; setHold(true) }
  const up = () => {
    if (!holdRef.current) return
    holdRef.current = false
    setHold(false)
    const { x, y } = aimRef.current
    const d = Math.hypot(x, y)
    const p = Math.max(0, 10 - Math.floor(d / 7))
    const next = [...shots, { x, y, p }]
    setShots(next)
    setShow(true)
    sfx(p >= 8 ? 'pop' : p ? 'step' : 'bad')
    setTimeout(() => {
      if (next.length >= SHOTS) { onDone(...judge(next.reduce((a, s) => a + s.p, 0))); return }
      breathRef.current = 1
      setShow(false)
    }, 1100)
  }
  useKeys({ Space: down }, { Space: up })
  const last = show ? shots[shots.length - 1] : null
  return (
    <div className="mini-body">
      <div className="arch-top"><span>🏹 {Math.min(shots.length + (show ? 0 : 1), SHOTS)}/{SHOTS}발 · 합계 {shots.reduce((a, s) => a + s.p, 0)}점</span><b>가운데 10점</b></div>
      <svg className="arch-target" viewBox="-80 -80 160 160" aria-hidden="true">
        {[10, 8, 6, 4, 2].map((k, i) => <circle key={k} r={70 - i * 14} fill={['#fff', '#222', '#3A7BE0', '#E0503A', '#F5D020'][i]} stroke="#555" strokeWidth="1" />)}
        <circle r="4" fill="#222" />
        {shots.map((s, k) => <g key={k} transform={`translate(${s.x} ${s.y})`}><circle r="5" fill="#2A2118" stroke="#fff" strokeWidth="2" /></g>)}
        {!show && <g transform={`translate(${aim.x} ${aim.y})`}><circle r="10" fill="none" stroke="#1F7A3A" strokeWidth="3" /><path d="M-16 0H16M0 -16V16" stroke="#1F7A3A" strokeWidth="2" /></g>}
      </svg>
      <div className="tank"><span>😮‍💨 숨</span><i><b style={{ width: `${breath * 100}%`, background: breath > 0 ? '#8FD694' : '#E0503A' }} /></i></div>
      <p className="center paper-why">{last ? `${last.p}점!` : hold ? (breath > 0 ? '숨 참는 중… 떼면 쏴요' : '숨이 차요! 흔들려요') : '꾹 눌러 숨을 참으면 덜 흔들려요. 가운데 왔을 때 떼요'}</p>
      <button className="wide big hold-btn" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); down() }} onPointerUp={up} onContextMenu={(e) => e.preventDefault()}>{hold ? '…떼면 발사!' : '꾹 눌러 숨 참기'}</button>
      <KeyHint>스페이스바를 누르고 있다가 떼요</KeyHint>
    </div>
  )
}

// ── 감독: 선수 교체 ──
// 경기 중 선수 5명 체력이 따로 줄어듦. 지친 선수를 누르면 벤치에서 가장 쌩쌩한 선수와 바뀜. 벤치는 쉬면서 회복
// 1초마다: 20% 밑으로 떨어진 선수가 없으면 1점
function Subs({ level, onDone }: GameProps) {
  const T = 15
  const drain = LX(level, [5.5, 7, 8.5])
  const rates = useMemo(() => Array.from({ length: 7 }, () => drain * (0.6 + Math.random() * 0.8)), [drain])
  const judge = useGoal(L3(level, [9, 10, 11]), L3(level, [12, 13, 13]), '초', `지친 선수 없이 버틴 시간 (${T}초 중)`)
  const sta = useRef<number[]>(Array.from({ length: 7 }, (_, k) => (k < 5 ? 55 + rand(45) : 70 + rand(30))))
  const field = useRef<number[]>([0, 1, 2, 3, 4])
  const bench = useRef<number[]>([5, 6])
  const okSec = useRef(0)
  const lastSec = useRef(0)
  const cool = useRef(0)
  const [, draw] = useState(0)
  const t = useClock(T, () => onDone(...judge(okSec.current)))
  useFrame((dt) => {
    for (const k of field.current) sta.current[k] = Math.max(0, sta.current[k] - rates[k] * dt)
    for (const k of bench.current) sta.current[k] = Math.min(100, sta.current[k] + 9 * dt)
    cool.current = Math.max(0, cool.current - dt)
    draw((n) => n + 1)
  })
  const sec = Math.floor(t)
  if (sec > lastSec.current) { lastSec.current = sec; if (field.current.every((k) => sta.current[k] >= 20)) okSec.current++ }
  const sub = (slot: number) => {
    if (cool.current > 0) return
    const out = field.current[slot]
    const best = [...bench.current].sort((a, b) => sta.current[b] - sta.current[a])[0]
    field.current = field.current.map((k, i) => (i === slot ? best : k))
    bench.current = bench.current.map((k) => (k === best ? out : k))
    cool.current = 0.6
    sfx('step')
  }
  useKeys(Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`Digit${n}`, () => sub(n - 1)])))
  const P = ['🏃', '🏃‍♀️', '⛹️', '🤾', '🏃‍♂️', '⛹️‍♀️', '🤸']
  const bar = (k: number) => <i className="sub-bar"><b style={{ width: `${sta.current[k]}%`, background: sta.current[k] < 20 ? '#E0503A' : sta.current[k] < 45 ? '#F2C230' : '#5BBF6A' }} /></i>
  return (
    <div className="mini-body">
      <div className="arch-top"><span>⏱️ {Math.max(0, Math.ceil(T - t))}초</span><b>버틴 시간 {okSec.current}초</b></div>
      <div className="sub-field">
        {field.current.map((k, i) => (
          <button key={i} className={`sub-p${sta.current[k] < 20 ? ' tired' : ''}`} onPointerDown={(e) => { e.preventDefault(); sub(i) }}>
            <span>{P[k]}</span>{bar(k)}<small>{i + 1}</small>
          </button>
        ))}
      </div>
      <div className="sub-bench"><small>🪑 벤치 (쉬면 회복)</small>{bench.current.map((k) => <span key={k}>{P[k]}{bar(k)}</span>)}</div>
      <p className="center paper-why">지친 선수를 누르면 벤치의 가장 쌩쌩한 선수와 바뀌어요</p>
      <KeyHint>숫자 1~5 (선수 번호)</KeyHint>
    </div>
  )
}

// ── 경찰: 교통정리 ──
// 남북·동서 신호를 따로 켜고 끔. 둘 다 초록이면 교차로에서 부딪힘. 한 방향에 6대 넘게 밀리면 빵빵(감점)
const TRAFFIC_T = 20
function Traffic({ level, onDone }: GameProps) {
  const every = LX(level, [1.0, 0.8, 0.65])
  const judge = useGoal(L3(level, [10, 12, 14]), L3(level, [16, 18, 20]), '점', '점수 (지나간 차 +1 · 사고 -3 · 빵빵 -1)')
  const q = useRef<Record<'ns' | 'ew', number>>({ ns: 2, ew: 2 })
  const inside = useRef<{ ax: 'ns' | 'ew'; left: number }[]>([])
  const green = useRef<Record<'ns' | 'ew', boolean>>({ ns: true, ew: false })
  const nextCar = useRef(0)
  const nextGo = useRef<Record<'ns' | 'ew', number>>({ ns: 0, ew: 0 })
  const honk = useRef<Record<'ns' | 'ew', number>>({ ns: 0, ew: 0 })
  const passed = useRef(0)
  const crash = useRef(0)
  const angry = useRef(0)
  const [flash, setFlash] = useState(0)
  const [, draw] = useState(0)
  const t = useClock(TRAFFIC_T, () => onDone(...judge(passed.current - crash.current * 3 - angry.current)))
  useFrame((dt) => {
    nextCar.current -= dt
    if (nextCar.current <= 0) { nextCar.current = every * (0.6 + Math.random() * 0.8); q.current[rand(2) ? 'ns' : 'ew']++ }
    for (const ax of ['ns', 'ew'] as const) {
      nextGo.current[ax] -= dt
      if (green.current[ax] && q.current[ax] > 0 && nextGo.current[ax] <= 0) {
        q.current[ax]--
        nextGo.current[ax] = 0.55
        if (inside.current.some((c) => c.ax !== ax)) { crash.current++; inside.current = []; setFlash((n) => n + 1); sfx('bad') }
        else inside.current.push({ ax, left: 0.9 })
      }
      if (q.current[ax] > 6) { honk.current[ax] += dt; if (honk.current[ax] >= 1) { honk.current[ax] = 0; angry.current++ } } else honk.current[ax] = 0
    }
    for (const c of inside.current) c.left -= dt
    const out = inside.current.filter((c) => c.left <= 0).length
    if (out) { passed.current += out; inside.current = inside.current.filter((c) => c.left > 0) }
    draw((n) => n + 1)
  })
  const toggle = (ax: 'ns' | 'ew') => { green.current[ax] = !green.current[ax]; sfx('click') }
  useKeys({ ArrowUp: () => toggle('ns'), ArrowDown: () => toggle('ns'), ArrowLeft: () => toggle('ew'), ArrowRight: () => toggle('ew') })
  const cars = (n: number) => Array.from({ length: Math.min(n, 8) }, (_, k) => <span key={k}>🚗</span>)
  return (
    <div className="mini-body">
      <div className="arch-top"><span>⏱️ {Math.max(0, Math.ceil(TRAFFIC_T - t))}초</span><b>통과 {passed.current} · 사고 {crash.current} · 빵빵 {angry.current}</b></div>
      <div className="cross" key={flash}>
        <div className="cross-q ns">{cars(q.current.ns)}{q.current.ns > 6 && <b className="honk">빵빵!</b>}</div>
        <div className="cross-q ew">{cars(q.current.ew)}{q.current.ew > 6 && <b className="honk">빵빵!</b>}</div>
        <div className={`cross-mid${flash ? ' boom' : ''}`}>{inside.current.map((c, k) => <span key={k} className={c.ax}>🚙</span>)}👮</div>
      </div>
      <div className="mini-grid two">
        <button className={`light ${green.current.ns ? 'go' : 'stop'}`} onPointerDown={(e) => { e.preventDefault(); toggle('ns') }}>↕ 남북 {green.current.ns ? '🟢 진행' : '🔴 멈춤'}</button>
        <button className={`light ${green.current.ew ? 'go' : 'stop'}`} onPointerDown={(e) => { e.preventDefault(); toggle('ew') }}>↔ 동서 {green.current.ew ? '🟢 진행' : '🔴 멈춤'}</button>
      </div>
      <p className="center paper-why">둘 다 초록이면 부딪혀요! 교차로가 빈 다음 바꾸세요</p>
      <KeyHint>↑↓ 남북 신호 · ←→ 동서 신호</KeyHint>
    </div>
  )
}

// ── 소방관: 사다리 구조 ──
// 꾹 눌러 사다리 각도·길이를 맞춰 창문의 사람에게 닿게 한 뒤 '구조!'. 바람에 끝이 조금 흔들림. 3명
function Ladder({ level, onDone }: GameProps) {
  const N = 3
  const sway = LX(level, [3, 5, 7])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (가운데 2점 · 창문 안 1점)')
  const spots = useMemo(() => Array.from({ length: N }, () => ({ x: 150 + rand(120), y: 40 + rand(110) })), [])
  const [i, setI] = useState(0)
  const [ang, setAng] = useState(30) // 도
  const [len, setLen] = useState(80)
  const [tip, setTip] = useState({ x: 0, y: 0 })
  const [res, setRes] = useState<number[]>([])
  const [shown, setShown] = useState<number | null>(null)
  const { held, bind } = useHold()
  const base = { x: 40, y: 200 }
  useFrame((dt, t) => {
    if (shown !== null) return
    let a = ang, l = len
    if (held.current.up) a = Math.min(85, a + 30 * dt)
    if (held.current.down) a = Math.max(5, a - 30 * dt)
    if (held.current.out) l = Math.min(300, l + 70 * dt)
    if (held.current.in) l = Math.max(40, l - 70 * dt)
    if (a !== ang) setAng(a)
    if (l !== len) setLen(l)
    const r = (a * Math.PI) / 180
    setTip({ x: base.x + Math.cos(r) * l + Math.sin(t * 2.3) * sway, y: base.y - Math.sin(r) * l + Math.cos(t * 1.7) * sway * 0.6 })
  })
  const spot = spots[Math.min(i, N - 1)]
  const rescue = () => {
    if (shown !== null) return
    const d = Math.hypot(tip.x - spot.x, tip.y - spot.y)
    const p = d <= 8 ? 2 : d <= 16 ? 1 : 0
    const next = [...res, p]
    setRes(next)
    setShown(p)
    sfx(p ? 'pop' : 'bad')
    setTimeout(() => {
      if (next.length >= N) { onDone(...judge(next.reduce((a, x) => a + x, 0))); return }
      setI(next.length); setShown(null)
    }, 1100)
  }
  useKeys({ Space: rescue, Enter: rescue })
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: N }, (_, k) => <span key={k} className={k < res.length ? (res[k] ? 'ok' : 'no') : ''} />)}</div>
      <svg className="ladder-view" viewBox="0 0 300 220" aria-hidden="true">
        <rect x="140" y="20" width="150" height="200" fill="#D9A07A" stroke="#2A2118" strokeWidth="2" />
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={150 + c * 45} y={34 + r * 58} width="30" height="36" fill="#FFF6DA" stroke="#2A2118" />))}
        <circle cx={spot.x} cy={spot.y} r="16" fill="#FFE08A" stroke="#E0503A" strokeWidth="2" strokeDasharray="4 3" />
        <text x={spot.x} y={spot.y + 7} textAnchor="middle" fontSize="18">🙋</text>
        <rect x="8" y="196" width="64" height="20" rx="4" fill="#D0352B" stroke="#2A2118" strokeWidth="2" />
        <line x1={base.x} y1={base.y} x2={tip.x} y2={tip.y} stroke="#9AA0A6" strokeWidth="7" strokeLinecap="round" />
        <line x1={base.x} y1={base.y} x2={tip.x} y2={tip.y} stroke="#2A2118" strokeWidth="2" strokeDasharray="2 6" />
        <circle cx={tip.x} cy={tip.y} r="5" fill="#2F8FE0" stroke="#fff" strokeWidth="2" />
      </svg>
      <p className="center paper-why">{shown !== null ? ['못 닿았어요…', '구조 성공!', '완벽한 구조!'][shown] : `${i + 1}번째 사람 · 사다리 끝(파란 점)을 사람에게 맞추고 구조!`}</p>
      <div className="ladder-ctl">
        <button {...bind('up')}>↺ 올리기</button><button {...bind('down')}>↻ 내리기</button>
        <button {...bind('out')}>➕ 늘이기</button><button {...bind('in')}>➖ 줄이기</button>
      </div>
      <button className="wide big" disabled={shown !== null} onClick={rescue}>🧑‍🚒 구조!</button>
      <KeyHint>버튼을 꾹 누르고 있으면 계속 움직여요 · 스페이스바 구조</KeyHint>
    </div>
  )
}

// ── 의사: 진찰 ──
// 병 카드(증상 3개씩)가 보이고, 환자는 증상을 하나씩 말함. 적게 물어보고 맞히면 2점. 지식 없이 카드만 보면 됨
const DISEASES: [string, string[]][] = [
  ['감기', ['기침', '콧물', '열']], ['장염', ['배 아픔', '설사', '열']], ['알레르기', ['콧물', '재채기', '눈 가려움']],
  ['독감', ['열', '몸살', '기침']], ['식중독', ['배 아픔', '구토', '설사']], ['편두통', ['머리 아픔', '눈부심', '구토']],
]
function Diag({ level, onDone }: GameProps) {
  const TOTAL = 5
  const nCards = LX(level, [4, 5, 6])
  const judge = useGoal(5, L3(level, [7, 8, 8]), '점', '점수 (증상 2개 안에 맞히면 2점 · 3개면 1점)')
  const qs = useMemo(() => Array.from({ length: TOTAL }, () => {
    const cards = shuffle(DISEASES).slice(0, nCards)
    const d = cards[rand(cards.length)]
    return { cards, d, sym: shuffle(d[1]) }
  }), [nCards])
  const [i, setI] = useState(0)
  const [asked, setAsked] = useState(1)
  const [res, setRes] = useState<number[]>([])
  const [pick, setPick] = useState<string | null>(null)
  const q = qs[Math.min(i, TOTAL - 1)]
  const answer = (name: string) => {
    if (pick) return
    const ok = name === q.d[0]
    const p = ok ? (asked <= 2 ? 2 : 1) : 0
    const next = [...res, p]
    setRes(next); setPick(name); sfx(ok ? 'pop' : 'bad')
    setTimeout(() => {
      if (next.length >= TOTAL) { onDone(...judge(next.reduce((a, x) => a + x, 0))); return }
      setI(next.length); setAsked(1); setPick(null)
    }, 1200)
  }
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: TOTAL }, (_, k) => <span key={k} className={k < res.length ? (res[k] ? 'ok' : 'no') : ''} />)}</div>
      <div className="civil-desk">
        <span className="civil-who">🤒</span>
        <span className="civil-say">"{q.sym.slice(0, asked).join(', ')}{asked === 1 ? '이 있어요' : ' 증상이 있어요'}"</span>
      </div>
      <div className="row">
        <button className="grow secondary" disabled={asked >= 3 || !!pick} onClick={() => setAsked(asked + 1)}>🩺 더 물어보기 ({asked}/3)</button>
      </div>
      <div className="diag-cards">
        {q.cards.map(([name, sym]) => (
          <button key={name} className={pick ? (name === q.d[0] ? 'right' : name === pick ? 'wrong' : '') : ''} onClick={() => answer(name)}>
            <b className="jua">{name}</b><small>{sym.join(' · ')}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── 과학자: 현미경 ──
// 초점 다이얼을 움직여 흐린 표본을 선명하게. 표본이 조금씩 흘러가서 초점이 바뀜. 가장 선명할 때 찰칵. 3장
function Scope({ level, onDone }: GameProps) {
  const N = 3
  const drift = LX(level, [3, 5, 7]) // 1초에 초점이 흘러가는 양
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (초점 차이 3 안 2점 · 8 안 1점)')
  const samples = useMemo(() => shuffle(['🦠', '🧫', '🧬', '🦐', '🌿']).slice(0, N), [])
  const [i, setI] = useState(0)
  const [focus, setFocus] = useState(50)
  const target = useRef(20 + rand(60))
  const dir = useRef(rand(2) ? 1 : -1)
  const [, draw] = useState(0)
  const [res, setRes] = useState<number[]>([])
  const [shown, setShown] = useState<number | null>(null)
  useFrame((dt) => {
    if (shown !== null) return
    target.current += dir.current * drift * dt
    if (target.current > 92 || target.current < 8) dir.current *= -1
    draw((n) => n + 1)
  })
  const diff = Math.abs(focus - target.current)
  const shoot = () => {
    if (shown !== null) return
    const p = diff <= 3 ? 2 : diff <= 8 ? 1 : 0
    const next = [...res, p]
    setRes(next); setShown(p); sfx('snap')
    setTimeout(() => {
      if (next.length >= N) { onDone(...judge(next.reduce((a, x) => a + x, 0))); return }
      setI(next.length); setShown(null); target.current = 20 + rand(60); dir.current = rand(2) ? 1 : -1
    }, 1100)
  }
  useKeys({ ArrowLeft: () => setFocus((f) => Math.max(0, f - 1)), ArrowRight: () => setFocus((f) => Math.min(100, f + 1)), Space: shoot })
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: N }, (_, k) => <span key={k} className={k < res.length ? (res[k] ? 'ok' : 'no') : ''} />)}</div>
      <div className="scope-view">
        <div className="scope-sample" style={{ filter: `blur(${Math.min(12, diff * 0.45)}px)` }}>{Array.from({ length: 7 }, (_, k) => <span key={k}>{samples[Math.min(i, N - 1)]}</span>)}</div>
        {shown !== null && <b className="scope-res jua">{['흐려요…', '잘 보여요', '선명해요!'][shown]}</b>}
      </div>
      <label className="scope-dial">🔭 초점<input type="range" min={0} max={100} step={0.5} value={focus} onChange={(e) => setFocus(+e.target.value)} disabled={shown !== null} /></label>
      <button className="wide big" disabled={shown !== null} onClick={shoot}>📸 찰칵</button>
      <KeyHint>← → 초점 · 스페이스바 찰칵</KeyHint>
    </div>
  )
}

// ── 요리사: 스테이크 굽기 ──
// 주문(레어·미디엄·웰던)에 맞게 굽기. 아랫면이 익는 동안 옆면 색이 바뀜. 한 번 뒤집고, 다 됐다 싶으면 꺼냄. 3장
const DONE_RANGE: [string, number, number][] = [['레어', 35, 50], ['미디엄', 55, 70], ['웰던', 75, 90]]
const meatColor = (v: number) => (v < 30 ? '#D94A5A' : v < 52 ? '#E77A7A' : v < 72 ? '#C98A6A' : v < 92 ? '#8A5A3B' : '#3A2A1E')
function Steak({ level, onDone }: GameProps) {
  const N = 3
  const speed = LX(level, [11, 14, 17]) // 1초에 익는 정도
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (두 면 다 맞으면 2점 · 조금 어긋나면 1점)')
  const orders = useMemo(() => Array.from({ length: N }, () => rand(3)), [])
  const [i, setI] = useState(0)
  const [side, setSide] = useState<[number, number]>([0, 0])
  const [face, setFace] = useState(0) // 지금 불에 닿은 면
  const [flipped, setFlipped] = useState(false)
  const [res, setRes] = useState<number[]>([])
  const [shown, setShown] = useState<number | null>(null)
  useFrame((dt) => {
    if (shown !== null) return
    setSide((s) => { const n: [number, number] = [...s]; n[face] = Math.min(100, n[face] + speed * dt); return n })
  })
  const order = DONE_RANGE[orders[Math.min(i, N - 1)]]
  const flip = () => { if (shown !== null || flipped) return; setFace(1); setFlipped(true); sfx('step') }
  const serve = () => {
    if (shown !== null) return
    const off = (v: number) => (v < order[1] ? order[1] - v : v > order[2] ? v - order[2] : 0)
    const worst = Math.max(off(side[0]), off(side[1]))
    const p = worst === 0 ? 2 : worst <= 10 ? 1 : 0
    const next = [...res, p]
    setRes(next); setShown(p); sfx(p ? 'pop' : 'bad')
    setTimeout(() => {
      if (next.length >= N) { onDone(...judge(next.reduce((a, x) => a + x, 0))); return }
      setI(next.length); setSide([0, 0]); setFace(0); setFlipped(false); setShown(null)
    }, 1300)
  }
  useKeys({ KeyF: flip, Space: serve })
  const word = (v: number) => (v < 30 ? '날것' : v < 52 ? '레어' : v < 72 ? '미디엄' : v < 92 ? '웰던' : '탔어요')
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: N }, (_, k) => <span key={k} className={k < res.length ? (res[k] ? 'ok' : 'no') : ''} />)}</div>
      <div className="steak-order jua">🧾 주문 {i + 1}/{N}: <b>{order[0]}</b></div>
      <div className="steak-guide">{DONE_RANGE.map(([n, a, b]) => <span key={n}><i style={{ background: meatColor((a + b) / 2) }} />{n}</span>)}</div>
      <div className="grill">
        <div className="steak">
          <i style={{ background: meatColor(side[face === 0 ? 1 : 0]) }} />
          <i style={{ background: meatColor(side[face]) }} />
        </div>
        <span className="grill-fire">🔥🔥🔥</span>
        {shown !== null && <b className="scope-res jua">{['아쉬워요…', '괜찮아요', '완벽해요!'][shown]} ({word(side[0])}·{word(side[1])})</b>}
      </div>
      <p className="center paper-why">아래쪽이 불에 닿은 면이에요. 한 번 뒤집고, 두 면이 주문 색이 되면 꺼내요</p>
      <div className="mini-grid two">
        <button className="big" disabled={flipped || shown !== null} onClick={flip}>🔄 뒤집기</button>
        <button className="big" disabled={shown !== null} onClick={serve}>🍽️ 꺼내기</button>
      </div>
      <KeyHint>F 뒤집기 · 스페이스바 꺼내기</KeyHint>
    </div>
  )
}

// ── 회사원: 야근 서류 탑 ──
// 좌우로 움직이는 서류 묶음을 눌러 떨어뜨림. 아래 묶음 밖으로 나간 부분은 잘림. 거의 딱 맞으면 그대로. 12층까지
function Tower({ level, onDone }: GameProps) {
  const MAX = 14
  const speed0 = LX(level, [45, 60, 75]) // 1초에 움직이는 % (위로 갈수록 빨라짐)
  const judge = useGoal(L3(level, [8, 9, 10]), 12, '층', '쌓은 층')
  const [stack, setStack] = useState<{ x: number; w: number }[]>([{ x: 20, w: 60 }])
  const [pos, setPos] = useState(0)
  const [dead, setDead] = useState(false)
  const dirRef = useRef(1)
  const posRef = useRef(0)
  const top = stack[stack.length - 1]
  useFrame((dt) => {
    if (dead) return
    const sp = speed0 * (1 + (stack.length - 1) * 0.06)
    let p = posRef.current + dirRef.current * sp * dt
    if (p > 100 - top.w) { p = 100 - top.w; dirRef.current = -1 }
    if (p < 0) { p = 0; dirRef.current = 1 }
    posRef.current = p
    setPos(p)
  })
  const drop = () => {
    if (dead) return
    const x = posRef.current
    let l = Math.max(x, top.x), r = Math.min(x + top.w, top.x + top.w)
    if (Math.abs(x - top.x) <= 2) { l = top.x; r = top.x + top.w; sfx('pop') } else sfx('step')
    const floors = stack.length - 1
    if (r - l <= 0.5) { setDead(true); sfx('bad'); setTimeout(() => onDone(...judge(floors)), 700); return }
    const next = [...stack, { x: l, w: r - l }]
    setStack(next)
    if (next.length - 1 >= MAX) { setDead(true); setTimeout(() => onDone(...judge(MAX)), 700); return }
    posRef.current = rand(2) ? 0 : 100 - (r - l)
  }
  useKeys({ Space: drop, Enter: drop })
  const view = stack.slice(-8)
  return (
    <div className="mini-body">
      <div className="arch-top"><span>📑 {stack.length - 1}층</span><b>대성공 12층</b></div>
      <div className="tower" onPointerDown={(e) => { e.preventDefault(); drop() }}>
        {!dead && <i className="tower-move" style={{ left: `${pos}%`, width: `${top.w}%`, bottom: `${view.length * 22}px` }} />}
        {view.map((b, k) => <i key={stack.length - view.length + k} className="tower-b" style={{ left: `${b.x}%`, width: `${b.w}%`, bottom: `${k * 22}px` }} />)}
        <span className="tower-desk" />
      </div>
      <p className="center paper-why">{dead ? '끝!' : '서류가 아래 묶음 위에 왔을 때 누르세요 (삐져나간 부분은 잘려요)'}</p>
      <button className="wide big" disabled={dead} onClick={drop}>📑 내려놓기</button>
      <KeyHint>스페이스바로 내려놓기</KeyHint>
    </div>
  )
}

// ── 공무원: 도로 보수 ──
// 움푹 팬 도로(회색 칸)를 블록 조각으로 빈틈없이 메움. 조각을 고르고 ↻ 돌린 뒤 칸을 누르면 그 칸이 조각의 왼쪽 위. 3곳
type Cell = [number, number]
const SHAPES: Cell[][] = [
  [[0, 0], [0, 1]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]],
]
const norm = (cs: Cell[]): Cell[] => { const r0 = Math.min(...cs.map((c) => c[0])), c0 = Math.min(...cs.map((c) => c[1])); return cs.map(([r, c]) => [r - r0, c - c0] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]) }
const rot = (cs: Cell[]) => norm(cs.map(([r, c]) => [c, -r] as Cell))
const spin = (cs: Cell[]) => { let x = cs; for (let r = rand(4); r > 0; r--) x = rot(x); return x }
const ROAD = 5
function makeRoad(nPieces: number) {
  for (let tries = 0; tries < 300; tries++) {
    const used = new Set<string>()
    const pieces: Cell[][] = []
    for (let k = 0; k < 60 && pieces.length < nPieces; k++) {
      const sh = spin(SHAPES[rand(SHAPES.length)])
      const or = rand(ROAD), oc = rand(ROAD)
      const cells = sh.map(([r, c]) => [r + or, c + oc] as Cell)
      if (cells.some(([r, c]) => r >= ROAD || c >= ROAD || used.has(`${r},${c}`))) continue
      // 이미 놓은 조각과 붙어 있게 (한 덩어리 구멍)
      if (pieces.length && !cells.some(([r, c]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => used.has(`${r + dr},${c + dc}`)))) continue
      cells.forEach(([r, c]) => used.add(`${r},${c}`))
      pieces.push(sh)
    }
    if (pieces.length === nPieces) return { hole: used, pieces: pieces.map(spin) } // 보여 줄 때는 아무렇게나 돌려 놓음
  }
  return { hole: new Set(['0,0', '0,1']), pieces: [SHAPES[0]] }
}
const PIECE_COL = ['#F2A23A', '#3A7BE0', '#5BBF6A', '#8A5AD0', '#E0503A']
function ShapeIcon({ sh, color }: { sh: Cell[]; color: string }) {
  const w = Math.max(...sh.map((x) => x[1])) + 1, h = Math.max(...sh.map((x) => x[0])) + 1
  return (
    <span className="mini-shape" style={{ gridTemplateColumns: `repeat(${w}, 12px)` }}>
      {Array.from({ length: w * h }, (_, n) => <i key={n} style={sh.some(([r, c]) => r === Math.floor(n / w) && c === n % w) ? { background: color } : { visibility: 'hidden' }} />)}
    </span>
  )
}
/** 퍼즐 여러 판 + 판마다 시간 제한 (절반 안이면 2점, 시간 안이면 1점) */
function usePuzzleRounds(n: number, limit: number, onAll: (sum: number) => void) {
  const [i, setI] = useState(0)
  const [res, setRes] = useState<number[]>([])
  const [shown, setShown] = useState<number | null>(null)
  const t0 = useRef(performance.now())
  const [left, setLeft] = useState(limit)
  const finish = (p: number) => {
    if (shown !== null) return
    const next = [...res, p]
    setRes(next); setShown(p); sfx(p ? 'win' : 'bad')
    setTimeout(() => {
      if (next.length >= n) { onAll(next.reduce((a, x) => a + x, 0)); return }
      t0.current = performance.now(); setLeft(limit); setI(next.length); setShown(null)
    }, 1200)
  }
  useFrame(() => {
    if (shown !== null) return
    const l = limit - (performance.now() - t0.current) / 1000
    setLeft(l)
    if (l <= 0) finish(0)
  })
  const solved = () => finish(limit - left <= limit / 2 ? 2 : 1)
  return { i: Math.min(i, n - 1), res, shown, left, solved }
}
const PDots = ({ res, n }: { res: number[]; n: number }) => <div className="job-dots">{Array.from({ length: n }, (_, k) => <span key={k} className={k < res.length ? (res[k] ? 'ok' : 'no') : ''} />)}</div>

function RoadFix({ level, onDone }: GameProps) {
  const N = 3
  const nPieces = LX(level, [3, 4, 4, 5])
  const limit = LX(level, [50, 40, 35])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', `점수 (${limit}초의 절반 안에 메우면 2점 · 시간 안이면 1점)`)
  const puzzles = useMemo(() => Array.from({ length: N }, () => makeRoad(nPieces)), [nPieces])
  const g = usePuzzleRounds(N, limit, (sum) => onDone(...judge(sum)))
  const pz = puzzles[g.i]
  const [shapes, setShapes] = useState<Cell[][]>(pz.pieces)
  const [placed, setPlaced] = useState<(Cell[] | null)[]>(pz.pieces.map(() => null))
  const [sel, setSel] = useState(0)
  const [bad, setBad] = useState(0)
  useEffect(() => { setShapes(pz.pieces); setPlaced(pz.pieces.map(() => null)); setSel(0) }, [pz])
  const filled = new Map<string, number>()
  placed.forEach((cs, k) => cs?.forEach(([r, c]) => filled.set(`${r},${c}`, k)))
  const put = (r: number, c: number) => {
    if (g.shown !== null) return
    const k = filled.get(`${r},${c}`)
    if (k !== undefined) { setPlaced(placed.map((x, j) => (j === k ? null : x))); setSel(k); return } // 놓은 조각을 누르면 다시 빼기
    if (placed[sel]) return
    const cells = shapes[sel].map(([dr, dc]) => [r + dr, c + dc] as Cell)
    if (cells.some(([rr, cc]) => !pz.hole.has(`${rr},${cc}`) || filled.has(`${rr},${cc}`))) { setBad((n) => n + 1); sfx('bad'); return }
    const np = placed.map((x, j) => (j === sel ? cells : x))
    setPlaced(np)
    sfx('step')
    const nextSel = np.findIndex((x) => !x)
    if (nextSel >= 0) setSel(nextSel)
    else g.solved()
  }
  const turn = () => { if (!placed[sel]) setShapes(shapes.map((s, k) => (k === sel ? rot(s) : s))) }
  useKeys({ KeyR: turn, Space: turn })
  return (
    <div className="mini-body">
      <PDots res={g.res} n={N} />
      <div className="arch-top"><span>🚧 {g.i + 1}/{N}곳</span><b>⏱️ {Math.max(0, Math.ceil(g.left))}초</b></div>
      <div className={`road-grid${bad ? ' shake' : ''}`} key={`b${bad}`}>
        {Array.from({ length: ROAD * ROAD }, (_, n) => {
          const r = Math.floor(n / ROAD), c = n % ROAD, key = `${r},${c}`, k = filled.get(key)
          return <button key={n} className={`rc${pz.hole.has(key) ? ' hole' : ''}`} style={k !== undefined ? { background: PIECE_COL[k] } : undefined} disabled={!pz.hole.has(key)} onClick={() => put(r, c)} />
        })}
        {g.shown !== null && <b className="scope-res jua">{['시간 초과…', '다 메웠어요', '빠르게 다 메웠어요!'][g.shown]}</b>}
      </div>
      <div className="road-pieces">
        {shapes.map((sh, k) => (
          <button key={k} className={`${sel === k ? 'on' : ''}${placed[k] ? ' used' : ''}`} disabled={!!placed[k]} onClick={() => setSel(k)}><ShapeIcon sh={sh} color={PIECE_COL[k]} /></button>
        ))}
      </div>
      <button className="wide" disabled={!!placed[sel] || g.shown !== null} onClick={turn}>↻ 고른 조각 돌리기</button>
      <p className="center paper-why">조각을 고르고 회색 칸을 누르면, 그 칸이 조각의 왼쪽 위예요 · 놓은 조각을 누르면 빠져요</p>
      <KeyHint>R 또는 스페이스바로 돌리기</KeyHint>
    </div>
  )
}

// ── 선생님: 출석 체크 ──
// 소풍 버스에 아이들이 하나씩 탐. 명단과 비교해 안 탄 아이를 고름. 3번
const KIDS = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐷']
function RollCall({ level, onDone }: GameProps) {
  const N = 3
  const size = LX(level, [6, 8, 10, 11])
  const gap = LX(level, [0.9, 0.7, 0.55])
  const judge = useGoal(2, 3, '번', '3번 중 맞힌 수')
  const rounds = useMemo(() => Array.from({ length: N }, () => { const roster = shuffle(KIDS).slice(0, size); const miss = roster[rand(size)]; return { roster, miss, pass: shuffle(roster.filter((x) => x !== miss)) } }), [size])
  const [i, setI] = useState(0)
  const [k, setK] = useState(-1)
  const [res, setRes] = useState<boolean[]>([])
  const [pick, setPick] = useState<string | null>(null)
  const rd = rounds[Math.min(i, N - 1)]
  useEffect(() => {
    if (k >= rd.pass.length) return
    const tm = setTimeout(() => setK((x) => x + 1), k < 0 ? 1200 : gap * 1000)
    return () => clearTimeout(tm)
  }, [k, rd, gap])
  const asking = k >= rd.pass.length
  const answer = (x: string) => {
    if (!asking || pick) return
    const ok = x === rd.miss
    const next = [...res, ok]
    setRes(next); setPick(x); sfx(ok ? 'pop' : 'bad')
    setTimeout(() => {
      if (next.length >= N) { onDone(...judge(next.filter(Boolean).length)); return }
      setI(next.length); setK(-1); setPick(null)
    }, 1200)
  }
  return (
    <div className="mini-body">
      <Dots marks={res} total={N} />
      <div className="roster"><small>📋 명단 ({size}명)</small>{rd.roster.map((x) => <span key={x}>{x}</span>)}</div>
      <div className="bus">
        <span className="bus-body">🚌</span>
        <span className="bus-win">{k < 0 ? '곧 타요' : asking ? '다 탔어요!' : <b key={k} className="bus-kid">{rd.pass[k]}</b>}</span>
      </div>
      <p className="center paper-why">{asking ? (pick ? (pick === rd.miss ? '맞아요!' : `안 탄 친구는 ${rd.miss}`) : '누가 안 탔나요?') : '버스에 타는 친구를 잘 보세요'}</p>
      <div className="kid-opts">{rd.roster.map((x) => <button key={x} disabled={!asking || !!pick} className={pick && x === rd.miss ? 'right' : pick === x ? 'wrong' : ''} onClick={() => answer(x)}>{x}</button>)}</div>
    </div>
  )
}

// ── 개발자: 서버 연결 ──
// 선 조각을 눌러 돌려서 왼쪽 서버와 오른쪽 컴퓨터를 이음 (파이프 잇기). 지식 없이 모양만 보면 됨. 3판
// 칸 모양: 열린 방향 비트 (1 위, 2 오른쪽, 4 아래, 8 왼쪽)
const WG = 4
const rotBits = (b: number) => ((b << 1) | (b >> 3)) & 15
function makeWire() {
  for (let tries = 0; tries < 200; tries++) {
    const r0 = rand(WG)
    const path: Cell[] = [[r0, 0]]
    const seen = new Set([`${r0},0`])
    let ok = false
    for (let step = 0; step < 30; step++) {
      const [r, c] = path[path.length - 1]
      if (c === WG - 1 && path.length >= 6) { ok = true; break }
      const opts = ([[0, 1], [1, 0], [-1, 0], [1, 0], [-1, 0]] as Cell[]).map(([dr, dc]) => [r + dr, c + dc] as Cell).filter(([rr, cc]) => rr >= 0 && rr < WG && cc >= 0 && cc < WG && !seen.has(`${rr},${cc}`))
      if (!opts.length) break
      const nx = opts[rand(opts.length)]
      path.push(nx); seen.add(`${nx[0]},${nx[1]}`)
    }
    if (!ok) continue
    const bits: number[] = Array.from({ length: WG * WG }, () => [5, 3, 7, 5, 3][rand(5)])
    path.forEach(([r, c], k) => {
      const dirTo = ([r2, c2]: Cell) => (r2 < r ? 1 : c2 > c ? 2 : r2 > r ? 4 : 8)
      const b = (k === 0 ? 8 : dirTo(path[k - 1])) | (k === path.length - 1 ? 2 : dirTo(path[k + 1]))
      bits[r * WG + c] = b
    })
    const start = bits.map((b) => { let x = b; for (let n = 1 + rand(3); n > 0; n--) x = rotBits(x); return x })
    return { r0, r1: path[path.length - 1][0], start }
  }
  return { r0: 0, r1: 0, start: Array(WG * WG).fill(5) }
}
/** 서버에서 이어진 칸들 */
function wired(bits: number[], r0: number) {
  const seen = new Set<number>()
  if (!(bits[r0 * WG] & 8)) return seen
  seen.add(r0 * WG)
  const st = [r0 * WG]
  while (st.length) {
    const n = st.pop()!
    const r = Math.floor(n / WG), c = n % WG
    for (const [d, dr, dc, back] of [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]] as const) {
      const rr = r + dr, cc = c + dc
      if (!(bits[n] & d) || rr < 0 || rr >= WG || cc < 0 || cc >= WG) continue
      const m = rr * WG + cc
      if (bits[m] & back && !seen.has(m)) { seen.add(m); st.push(m) }
    }
  }
  return seen
}
function Wire({ level, onDone }: GameProps) {
  const N = 3
  const limit = LX(level, [45, 35, 30])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', `점수 (${limit}초의 절반 안에 이으면 2점 · 시간 안이면 1점)`)
  const puzzles = useMemo(() => Array.from({ length: N }, makeWire), [])
  const g = usePuzzleRounds(N, limit, (sum) => onDone(...judge(sum)))
  const pz = puzzles[g.i]
  const [bits, setBits] = useState(pz.start)
  useEffect(() => { setBits(pz.start) }, [pz])
  const end = pz.r1 * WG + WG - 1
  const lit = wired(bits, pz.r0)
  const done = !!(bits[end] & 2) && lit.has(end)
  const tap = (n: number) => {
    if (g.shown !== null || done) return
    const nb = bits.map((b, k) => (k === n ? rotBits(b) : b))
    setBits(nb)
    sfx('click')
    if (nb[end] & 2 && wired(nb, pz.r0).has(end)) g.solved()
  }
  return (
    <div className="mini-body">
      <PDots res={g.res} n={N} />
      <div className="arch-top"><span>🔌 {g.i + 1}/{N}판</span><b>⏱️ {Math.max(0, Math.ceil(g.left))}초</b></div>
      <div className="wire-wrap">
        <div className="wire-side">{Array.from({ length: WG }, (_, r) => <span key={r}>{r === pz.r0 ? '🗄️' : ''}</span>)}</div>
        <div className="wire-grid">
          {bits.map((b, n) => (
            <button key={n} className={`wc${lit.has(n) ? ' lit' : ''}`} onClick={() => tap(n)} aria-label={`${n + 1}번 칸 돌리기`}>
              <svg viewBox="0 0 40 40" aria-hidden="true">
                {b & 1 ? <path d="M20 20V0" /> : null}{b & 2 ? <path d="M20 20H40" /> : null}{b & 4 ? <path d="M20 20V40" /> : null}{b & 8 ? <path d="M20 20H0" /> : null}
                <circle cx="20" cy="20" r="5" />
              </svg>
            </button>
          ))}
        </div>
        <div className="wire-side">{Array.from({ length: WG }, (_, r) => <span key={r}>{r === pz.r1 ? '💻' : ''}</span>)}</div>
        {g.shown !== null && <b className="scope-res jua">{['시간 초과…', '연결됐어요', '빠르게 연결!'][g.shown]}</b>}
      </div>
      <p className="center paper-why">칸을 누르면 선이 돌아가요 · 🗄️ 서버에서 💻 컴퓨터까지 노란 불이 이어지게</p>
    </div>
  )
}

// ── 변호사: 증거 복원 ──
// 찢어진 계약서 조각 9개가 섞여 있음. 두 조각을 차례로 눌러 자리를 바꿔 원래대로. 2장
const DOCS = [
  { title: '계 약 서', a: '갑: 김데굴', b: '을: 이라이프', ink: '#D0352B' },
  { title: '영 수 증', a: '금액: 3,500,000원', b: '받는 이: 박주사위', ink: '#3A7BE0' },
]
function EvidenceDoc({ d }: { d: (typeof DOCS)[number] }) {
  return (
    <g>
      <rect x="0" y="0" width="300" height="300" fill="#FFFDF5" />
      <text x="150" y="46" textAnchor="middle" fontSize="32" fontWeight="700" fill="#2A2118">{d.title}</text>
      <rect x="30" y="66" width="240" height="4" fill="#2A2118" />
      {[0, 1, 2, 3, 4].map((k) => <rect key={k} x="30" y={92 + k * 26} width={[240, 200, 225, 170, 210][k]} height="8" rx="4" fill="#B9AE98" />)}
      <text x="36" y="250" fontSize="17" fill="#2A2118">{d.a}</text>
      <text x="36" y="278" fontSize="17" fill="#2A2118">{d.b}</text>
      <circle cx="240" cy="252" r="30" fill="none" stroke={d.ink} strokeWidth="5" />
      <text x="240" y="260" textAnchor="middle" fontSize="20" fontWeight="700" fill={d.ink}>인</text>
      <path d="M150 230l30 -20M168 246l40 -30" stroke="#3A7BE0" strokeWidth="3" />
    </g>
  )
}
function Evidence({ level, onDone }: GameProps) {
  const N = 2
  const limit = LX(level, [70, 55, 45])
  const judge = useGoal(2, L3(level, [3, 4, 4]), '점', `점수 (${limit}초의 절반 안에 맞추면 2점 · 시간 안이면 1점)`)
  const deals = useMemo(() => Array.from({ length: N }, () => { let o = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); while (o.filter((x, k) => x === k).length > 2) o = shuffle(o); return o }), [])
  const g = usePuzzleRounds(N, limit, (sum) => onDone(...judge(sum)))
  const [order, setOrder] = useState(deals[0])
  const [sel, setSel] = useState<number | null>(null)
  useEffect(() => { setOrder(deals[g.i]); setSel(null) }, [g.i, deals])
  const tap = (pos: number) => {
    if (g.shown !== null) return
    if (sel === null) { setSel(pos); return }
    if (sel === pos) { setSel(null); return }
    const o = [...order]; [o[sel], o[pos]] = [o[pos], o[sel]]
    setOrder(o); setSel(null); sfx('step')
    if (o.every((x, k) => x === k)) g.solved()
  }
  return (
    <div className="mini-body">
      <PDots res={g.res} n={N} />
      <div className="arch-top"><span>📄 {g.i + 1}/{N}장</span><b>⏱️ {Math.max(0, Math.ceil(g.left))}초</b></div>
      <div className="evi-grid">
        {order.map((piece, pos) => (
          <button key={pos} className={`${sel === pos ? 'on' : ''}${piece === pos ? ' fit' : ''}`} onClick={() => tap(pos)} aria-label={`${pos + 1}번 자리`}>
            <svg viewBox={`${(piece % 3) * 100} ${Math.floor(piece / 3) * 100} 100 100`} aria-hidden="true"><EvidenceDoc d={DOCS[g.i % DOCS.length]} /></svg>
          </button>
        ))}
        {g.shown !== null && <b className="scope-res jua">{['시간 초과…', '복원했어요', '빠르게 복원!'][g.shown]}</b>}
      </div>
      <p className="center paper-why">조각 두 개를 차례로 누르면 자리가 바뀌어요 (제자리 조각은 테두리가 초록)</p>
    </div>
  )
}

// ── 아이돌: 라이브 음정 ──
// 꾹 누르면 음이 올라가고 떼면 내려감. 흘러오는 멜로디 띠 안에 머무는 시간이 많을수록 좋음. 10초
const SONG_T = 10
const LEAD = 1.5 // 시작 전 준비 시간
function Pitch({ level, onDone }: GameProps) {
  const band = LX(level, [18, 15, 12]) // 띠 두께 (% 높이)
  const judge = useGoal(L3(level, [50, 55, 60]), L3(level, [70, 75, 80]), '%', '음정 맞춘 시간')
  const NOTE = 0.9 // 한 음 길이 (초)
  const notes = useMemo(() => { const r: number[] = []; let y = 50; for (let k = 0; k < 14; k++) { y = Math.max(15, Math.min(85, y + (rand(2) ? 1 : -1) * (5 + rand(22)))); r.push(y) } return r }, [])
  const melodyAt = (t: number) => notes[Math.max(0, Math.min(notes.length - 1, Math.floor(t / NOTE)))]
  const [y, setY] = useState(50)
  const [now, setNow] = useState(0)
  const yRef = useRef(50)
  const vRef = useRef(0)
  const hold = useRef(false)
  const inTime = useRef(0)
  const ended = useRef(false)
  useFrame((dt, t) => {
    if (ended.current) return
    vRef.current = Math.max(-55, Math.min(55, vRef.current + (hold.current ? 110 : -110) * dt))
    yRef.current = Math.max(0, Math.min(100, yRef.current + vRef.current * dt))
    if (yRef.current <= 0 || yRef.current >= 100) vRef.current = 0
    const st = t - LEAD
    if (st >= 0 && Math.abs(yRef.current - melodyAt(st)) <= band / 2) inTime.current += dt
    setY(yRef.current); setNow(t)
    if (st >= SONG_T) { ended.current = true; onDone(...judge(Math.round((inTime.current / SONG_T) * 100))) }
  })
  useKeys({ Space: () => { hold.current = true } }, { Space: () => { hold.current = false } })
  const st = now - LEAD
  const on = st >= 0 && Math.abs(y - melodyAt(st)) <= band / 2
  return (
    <div className="mini-body">
      <div className="arch-top"><span>🎤 {st < 0 ? '준비…' : `${Math.max(0, Math.ceil(SONG_T - st))}초`}</span><b>맞춘 시간 {Math.round((inTime.current / SONG_T) * 100)}%</b></div>
      <div className="pitch-view" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); hold.current = true }} onPointerUp={() => { hold.current = false }} onPointerCancel={() => { hold.current = false }} onContextMenu={(e) => e.preventDefault()}>
        {notes.map((ny, k) => {
          const x = 25 + ((k * NOTE - Math.max(st, -LEAD)) / 4) * 100 // 4초가 화면 폭, 🎤는 25% 자리
          if (x > 110 || x + (NOTE / 4) * 100 < -5) return null
          return <i key={k} className="pitch-note" style={{ left: `${x}%`, width: `${(NOTE / 4) * 100}%`, bottom: `${ny - band / 2}%`, height: `${band}%` }} />
        })}
        <i className="pitch-line" />
        <span className={`pitch-me${on ? ' on' : ''}`} style={{ bottom: `calc(${y}% - 14px)` }}>🎤</span>
      </div>
      <p className="center paper-why">화면을 꾹 누르면 올라가고, 떼면 내려가요. 🎤를 띠 안에!</p>
      <KeyHint>스페이스바를 누르고 있으면 올라가요</KeyHint>
    </div>
  )
}

// ── 배우: 감정 연기 ──
// 장면 설명을 읽고 어울리는 표정을 고름. 6장면
const FACES: [string, string][] = [['😆', '기쁨'], ['😭', '슬픔'], ['😡', '화남'], ['😱', '무서움'], ['😲', '놀람'], ['😳', '부끄러움'], ['🥹', '감동']]
const SCENES: [string, number][] = [
  ['드디어 꿈에 그리던 대학에 합격했어요!', 0], ['오랫동안 키운 강아지와 헤어지는 날이에요', 1], ['친구가 내 일기를 몰래 읽고 놀렸어요', 2],
  ['밤길에 누가 계속 따라오는 발소리가 들려요', 3], ['문을 열었더니 친구들이 깜짝 파티를 준비했어요', 4], ['모두 앞에서 넘어져 바지가 찢어졌어요', 5],
  ['10년 만에 엄마가 보낸 편지를 읽어요', 6], ['복권 1등에 당첨됐어요!', 0], ['시험을 망쳐 혼자 우는 장면이에요', 1],
  ['동생이 내 새 신발을 진흙탕에 던졌어요', 2], ['폐가 거울에 낯선 얼굴이 비쳤어요', 3], ['좋아하는 사람이 갑자기 고백했어요', 5],
  ['할머니가 손주 결혼식에서 축사를 하세요', 6], ['떠난 줄 알았던 친구가 문 앞에 서 있어요', 4],
]
function Acting({ level, onDone }: GameProps) {
  const TOTAL = 6
  const limit = LX(level, [6, 5, 4])
  const nOpts = LX(level, [3, 4, 4, 5])
  const qs = useMemo(() => shuffle(SCENES).slice(0, TOTAL).map(([text, a]) => ({ text, a, opts: shuffle([a, ...shuffle(FACES.map((_, k) => k).filter((k) => k !== a)).slice(0, nOpts - 1)]) })), [nOpts])
  const judge = useGoal(L3(level, [4, 4, 5]), TOTAL, '번', '6장면 중 맞힌 수')
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)), 700)
  const q = qs[Math.min(r.i, TOTAL - 1)]
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="script jua">🎬 "{q.text}"<Fb fb={r.fb} /></div>
      <Bar k={r.i} sec={limit} />
      <p className="center paper-why">{r.fb === false ? `이 장면은 ${FACES[q.a][1]}` : '어떤 표정으로 연기할까요?'}</p>
      <div className={`mini-grid${q.opts.length >= 4 ? ' two' : ''}`}>{q.opts.map((k) => <button key={k} className="face-btn" onClick={() => r.answer(k === q.a)}><b>{FACES[k][0]}</b><small>{FACES[k][1]}</small></button>)}</div>
    </div>
  )
}

// ── 유튜버: 쇼츠 촬영 ──
// 주인공이 좌우로 막 움직임. 손가락으로 끌어 세로 화면 틀을 따라가게. 틀 안에 있는 시간이 많을수록 좋음. 10초
function Shorts({ level, onDone }: GameProps) {
  const frame = LX(level, [34, 28, 23]) // 틀 폭 (%)
  const jitter = LX(level, [0.8, 1.1, 1.4])
  const judge = useGoal(L3(level, [55, 60, 65]), L3(level, [75, 80, 85]), '%', '틀 안에 담은 시간')
  const star = useMemo(() => ['🕺', '🐶', '🛹', '💃'][rand(4)], [])
  const [fx, setFx] = useState(50)
  const [sx, setSx] = useState(50)
  const fxRef = useRef(50)
  const sxRef = useRef(50)
  const vRef = useRef(20)
  const inTime = useRef(0)
  const ended = useRef(false)
  const [now, setNow] = useState(0)
  useFrame((dt, t) => {
    if (ended.current) return
    const st = t - LEAD
    if (st >= 0) {
      if (Math.random() < dt * jitter * 1.4) vRef.current = (rand(2) ? 1 : -1) * (15 + Math.random() * 35 * jitter)
      sxRef.current += vRef.current * dt
      if (sxRef.current < 8) { sxRef.current = 8; vRef.current = Math.abs(vRef.current) }
      if (sxRef.current > 92) { sxRef.current = 92; vRef.current = -Math.abs(vRef.current) }
      if (Math.abs(sxRef.current - fxRef.current) <= frame / 2 - 4) inTime.current += dt
    }
    setSx(sxRef.current); setNow(t)
    if (st >= SONG_T) { ended.current = true; onDone(...judge(Math.round((inTime.current / SONG_T) * 100))) }
  })
  const view = useRef<HTMLDivElement>(null)
  const place = (x: number) => { const v = Math.max(frame / 2, Math.min(100 - frame / 2, x)); fxRef.current = v; setFx(v) }
  const move = (e: { clientX: number }) => { const r = view.current?.getBoundingClientRect(); if (r) place(((e.clientX - r.left) / r.width) * 100) }
  useKeys({ ArrowLeft: () => place(fxRef.current - 6), ArrowRight: () => place(fxRef.current + 6) })
  const st = now - LEAD
  const on = Math.abs(sx - fx) <= frame / 2 - 4
  return (
    <div className="mini-body">
      <div className="arch-top"><span>📱 {st < 0 ? '준비…' : `${Math.max(0, Math.ceil(SONG_T - st))}초`}</span><b>담은 시간 {Math.round((inTime.current / SONG_T) * 100)}%</b></div>
      <div ref={view} className="shorts-view" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); move(e) }} onPointerMove={(e) => { if (e.buttons) move(e) }}>
        <span className="shorts-star" style={{ left: `${sx}%` }}>{star}</span>
        <i className={`shorts-frame${on ? ' on' : ''}`} style={{ left: `${fx - frame / 2}%`, width: `${frame}%` }}><b>● REC</b></i>
      </div>
      <p className="center paper-why">화면을 누른 채 좌우로 끌어 주인공을 세로 틀 안에 담아요</p>
      <KeyHint>← → 로도 움직여요</KeyHint>
    </div>
  )
}

// ── 사장: 직원 배치 ──
// 자리 3개(필요한 능력)와 지원자 4명(능력 셋). 자리마다 한 명씩 뽑아 맞는 능력 합이 크게. 가장 좋은 배치면 2점. 3번
const ABIL: [string, string][] = [['💪', '힘'], ['😊', '친절'], ['🔎', '꼼꼼']]
const SEATS: [string, number][] = [['📦 창고 정리', 0], ['🛎️ 손님 응대', 1], ['🧾 계산대', 2], ['🚚 배달', 0], ['☎️ 전화 상담', 1], ['📊 재고 관리', 2]]
const NAMES = ['민준', '서연', '도윤', '하은', '지호', '수아', '예준', '지유']
function Hire({ level, onDone }: GameProps) {
  const N = 3
  const nApp = LX(level, [3, 4, 4, 5])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (가장 좋은 배치 2점 · 1~2 모자라면 1점)')
  const rounds = useMemo(() => Array.from({ length: N }, () => {
    const seats = [0, 1, 2].map((k) => SEATS[k + (rand(2) ? 3 : 0)])
    const apps = shuffle(NAMES).slice(0, nApp).map((name) => ({ name, ab: [1 + rand(5), 1 + rand(5), 1 + rand(5)] }))
    let best = 0
    const go = (k: number, used: number[], sum: number) => { if (k === 3) { best = Math.max(best, sum); return } apps.forEach((a, j) => { if (!used.includes(j)) go(k + 1, [...used, j], sum + a.ab[seats[k][1]]) }) }
    go(0, [], 0)
    return { seats, apps, best }
  }), [nApp])
  const [i, setI] = useState(0)
  const [pickSeat, setPickSeat] = useState(0)
  const [as, setAs] = useState<(number | null)[]>([null, null, null])
  const [res, setRes] = useState<number[]>([])
  const [shown, setShown] = useState<{ p: number; sum: number } | null>(null)
  const rd = rounds[Math.min(i, N - 1)]
  const assign = (j: number) => {
    if (shown) return
    const next = as.map((x, k) => (k === pickSeat ? j : x === j ? null : x))
    setAs(next)
    const empty = next.findIndex((x) => x === null)
    if (empty >= 0) setPickSeat(empty)
  }
  const confirm = () => {
    if (shown || as.some((x) => x === null)) return
    const sum = as.reduce<number>((a, j, k) => a + rd.apps[j!].ab[rd.seats[k][1]], 0)
    const p = sum >= rd.best ? 2 : sum >= rd.best - 2 ? 1 : 0
    const next = [...res, p]
    setRes(next); setShown({ p, sum }); sfx(p ? 'coin' : 'bad')
    setTimeout(() => {
      if (next.length >= N) { onDone(...judge(next.reduce((a, x) => a + x, 0))); return }
      setI(next.length); setAs([null, null, null]); setPickSeat(0); setShown(null)
    }, 1600)
  }
  return (
    <div className="mini-body">
      <PDots res={res} n={N} />
      <div className="hire-seats">
        {rd.seats.map(([name, ab], k) => (
          <button key={k} className={pickSeat === k ? 'on' : ''} onClick={() => setPickSeat(k)}>
            <b>{name}</b><small>필요: {ABIL[ab][0]} {ABIL[ab][1]}</small><em>{as[k] !== null ? `👤 ${rd.apps[as[k]!].name} (${rd.apps[as[k]!].ab[ab]})` : '비어 있음'}</em>
          </button>
        ))}
      </div>
      <div className="hire-apps">
        {rd.apps.map((a, j) => (
          <button key={a.name} className={as.includes(j) ? 'used' : ''} onClick={() => assign(j)}>
            <b>👤 {a.name}</b>{ABIL.map(([em], k) => <span key={k}>{em} <u>{'●'.repeat(a.ab[k])}</u><i>{'●'.repeat(5 - a.ab[k])}</i></span>)}
          </button>
        ))}
      </div>
      <p className="center paper-why">{shown ? `맞는 능력 합 ${shown.sum} (가장 좋은 배치 ${rd.best}) · ${shown.p}점` : '자리를 고르고, 그 자리에 앉힐 지원자를 눌러요'}</p>
      <button className="wide big" disabled={!!shown || as.some((x) => x === null)} onClick={confirm}>✅ 이대로 뽑기</button>
    </div>
  )
}

export const JOB_GAME_UI2: Record<string, ComponentType<GameProps>> = {
  jArchery: Archery, jSubs: Subs, jTraffic: Traffic, jLadder: Ladder, jDiag: Diag, jScope: Scope, jSteak: Steak, jTower: Tower,
  jRoad: RoadFix, jRoll: RollCall, jWire: Wire, jEvidence: Evidence, jPitch: Pitch, jActing: Acting, jShorts: Shorts, jHire: Hire,
}
export const JOB_ICON2: Record<string, string> = {
  jArchery: '🏹', jSubs: '🔄', jTraffic: '🚦', jLadder: '🪜', jDiag: '🩺', jScope: '🔬', jSteak: '🥩', jTower: '📑',
  jRoad: '🚧', jRoll: '🎒', jWire: '🔌', jEvidence: '📄', jPitch: '🎤', jActing: '🎭', jShorts: '📱', jHire: '👔',
}
export const JOB_HOW2: Record<string, string> = {
  jArchery: '조준점이 흔들려요. 꾹 누르면 숨을 참아 덜 흔들리지만, 숨이 다하면 더 흔들려요. 숨을 참는 동안 가운데에 왔을 때 떼면 쏴요. 3발 합계로 가려요.',
  jSubs: '경기 중 선수 5명의 체력이 줄어요. 지친 선수를 누르면 벤치에서 가장 쌩쌩한 선수와 바뀌어요. 벤치 선수는 쉬면서 회복해요. 체력 20% 밑인 선수가 없는 시간이 쌓여요. 15초.',
  jTraffic: '남북·동서 신호를 눌러 바꿔요. 둘 다 초록이면 교차로에서 부딪혀요(-3). 한쪽에 차가 6대 넘게 밀리면 빵빵(-1). 지나간 차가 많을수록 좋아요. 20초.',
  jLadder: '버튼을 꾹 눌러 사다리 각도와 길이를 맞추고, 끝(파란 점)이 창문의 사람에게 닿으면 "구조!". 바람에 끝이 조금 흔들려요. 3명.',
  jDiag: '병 카드마다 증상 3개가 적혀 있어요. 환자가 말한 증상을 보고 병을 골라요. 헷갈리면 "더 물어보기"(최대 3개). 증상 2개 안에 맞히면 2점, 3개면 1점. 5명.',
  jScope: '초점 다이얼을 움직여 흐린 표본을 선명하게 하고 찰칵! 표본이 조금씩 흘러가서 초점이 계속 바뀌어요. 3장.',
  jSteak: '주문(레어·미디엄·웰던)에 맞게 구워요. 아래쪽이 불에 닿은 면이에요. 한 번 뒤집고, 두 면 다 주문 색이 되면 꺼내요. 3장.',
  jTower: '좌우로 움직이는 서류 묶음을 눌러 아래 묶음 위에 내려놓아요. 삐져나간 부분은 잘려 나가요. 거의 딱 맞으면 그대로예요. 위로 갈수록 빨라져요.',
  jRoad: '움푹 팬 도로(회색 칸)를 조각으로 빈틈없이 메워요. 조각을 고르고 ↻로 돌린 뒤 칸을 누르면, 그 칸이 조각의 왼쪽 위예요. 놓은 조각을 누르면 빠져요. 3곳.',
  jRoll: '소풍 버스에 친구들이 하나씩 타요. 명단과 비교해서 안 탄 친구를 고르세요. 3번.',
  jWire: '칸을 누르면 선이 돌아가요. 왼쪽 🗄️ 서버에서 오른쪽 💻 컴퓨터까지 선이 이어지게 돌리세요. 이어진 선은 노랗게 빛나요. 3판.',
  jEvidence: '찢어진 서류 조각 9개가 섞여 있어요. 두 조각을 차례로 누르면 자리가 바뀌어요. 원래 모양으로 맞추세요. 2장.',
  jPitch: '화면을 꾹 누르면 🎤가 올라가고, 떼면 내려가요. 흘러오는 멜로디 띠 안에 오래 머물수록 좋아요. 10초.',
  jActing: '장면 설명을 읽고 어울리는 표정을 고르세요. 6장면.',
  jShorts: '주인공이 좌우로 막 움직여요. 화면을 누른 채 끌어 세로 촬영 틀 안에 주인공을 담으세요. 10초.',
  jHire: '자리 3개에 필요한 능력이 적혀 있어요. 자리를 고르고 지원자를 눌러 한 명씩 앉혀요. 맞는 능력 합이 가장 크면 2점. 3번.',
}
