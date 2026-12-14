import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { josa } from '../engine/josa'
import { sfx } from '../sound'
import { KeyHint, rand, shuffle, useGoal, useGoalText, useKeys, type Done } from './MiniGames'

// 직업 미니게임 '오늘의 업무' (2026-11-02 사용자 B안: 직업마다 하나, 16개)
// 결과: 0 실패, 1 성공, 2 대성공. level 0 쉬움 ~ 2 어려움 (직업 주 능력치가 높을수록 쉬움)

type GameProps = { level: number; onDone: Done }
const L3 = <T,>(level: number, a: [T, T, T]) => a[Math.max(0, Math.min(2, level))]
// 12-04 사용자: 게임이 너무 쉬움 → 화면에서 한 단계 어렵게(level + 1, 3 = '어려움'보다 더). 성공 기준(gradeOf 등)은 L3 그대로, 속도·시간·개수는 LX
export const LX = (level: number, a: number[]) => {
  if (level < 3 || a.length > 3) return a[Math.max(0, Math.min(a.length - 1, level))]
  const d = a[2] + (a[2] - a[1]) * 0.6
  return a.every(Number.isInteger) ? Math.round(d) : Math.round(d * 1000) / 1000
}

export const JOB_HOW: Record<string, string> = {
  jBox: '상대가 펀치를 준비하면 펀치가 오는 반대쪽으로 피하세요. "빈틈!"이 뜨면 🥊 반격을 누르세요. 8번 나와요.',
  jTactic: '상대 팀이 1~5번째에 공격해 온 방향(왼쪽·가운데·오른쪽)이 보여요. 방향은 규칙대로 되풀이돼요. 예를 들어 왼 → 가운데 → 왼 → 가운데 → 왼이면 6번째는 가운데예요. 규칙을 찾아 6번째에 올 곳을 막으세요. 5판이에요.',
  jSuspect: '목격자가 말한 모자 색과 옷 색이 둘 다 맞는 사람을 찾아 누르세요. 5번 나와요.',
  jFire: '꾹 누른 채 손가락을 움직여 물줄기를 불에 대세요. 불은 점점 커지고, 다 커지면 옆 창문으로 번져요. 시간 제한은 없고 물탱크가 바닥나면 끝나요. 불을 다 끄면 성공이에요.',
  jCpr: '진짜 심폐소생술 순서예요. ① 가슴 압박 30번을 1초에 2번 빠르기로(바늘이 초록 칸에) → ② 머리 젖히기 → ③ 숨 불어넣기 2번. 이걸 2세트 해요. 순서를 틀리면 점수가 깎여요.',
  jLab: '꾹 누르면 실린더에 시약이 차올라요. 목표 눈금에서 손을 떼세요. 눈금은 10mL마다 있어서 5mL는 어림해야 해요. 실험 3번, 시간 제한은 없어요.',
  jBurger: '주문서에 적힌 순서대로 아래부터 재료를 쌓으세요. 틀리면 그 주문은 실패예요. 4개 주문을 받아요. 주문마다 "준비… 시작!" 뒤에 만들어요.',
  jStamp: '서류를 읽고 틀린 곳이 있으면 🔵 반려, 없으면 🔴 승인을 찍으세요. 경비 보고서는 합계, 휴가 신청서는 일수(첫날·끝날 포함), 출장 신청서는 서명을 봐요. 6장, 시간 제한 없어요.',
  jTicket: '주민센터 민원 창구예요. 손님 말을 듣고 맞는 서류를 건네세요. 6명, 시간 제한 없어요.',
  jGrade: '수업 중이에요. 조는 학생 😴, 떠드는 학생 😆💬, 손 든 학생 🙋을 눌러 챙기세요. 집중하는 학생 🙂을 누르면 -1이에요. 14초 동안 해요.',
  jBug: '⬆️ 앞으로 · ↺ 왼쪽 돌기 · ↻ 오른쪽 돌기 블록을 쌓아 🤖 로봇을 🚩 깃발까지 보내세요. ▶ 실행해 보고 틀리면 고쳐서 다시(문제마다 3번까지). 한 번에 성공하면 2점이에요. 3문제, 시간 제한 없어요.',
  jObjection: '먼저 사건 내용을 외우세요. 그다음 증인 말이 사건과 다르면 "이의 있음!", 맞으면 "넘어가기"를 누르세요.',
  jIdol: '엔딩 요정 찍기! 빨간 불(ON AIR) 켜진 카메라를 먼저 눌러 돌아본 다음, 그 카메라에 적힌 포즈를 고르세요. 6번 해요.',
  jLines: '대사를 잠깐 보여 줘요. 외웠다가 빈칸에 들어갈 말을 고르세요. 5번 나와요.',
  jComment: '댓글이 하나씩 올라와요. 좋은 댓글은 💗, 악플은 🚫 차단을 누르세요. 10개예요.',
  jDeal: '가게 사장이에요. 지난주 기록과 내일 요일·날씨·축제를 보고 손님 수를 짐작해 재료를 주문하세요. 남으면 버리고, 모자라면 손님을 놓쳐요. 3일, 시간 제한 없어요.',
}

// 차례대로 한 문제씩: 시간 안에 답하면 다음 문제. 다 하면 맞힌 수로 끝냄
function useRounds(total: number, limit: number, onEnd: (right: number) => void, pause = 450) {
  const [i, setI] = useState(0)
  const [marks, setMarks] = useState<boolean[]>([])
  const [fb, setFb] = useState<boolean | null>(null)
  const marksRef = useRef<boolean[]>([])
  const iRef = useRef(0)
  const busy = useRef(false)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  const answer = useCallback((ok: boolean) => {
    if (busy.current || iRef.current >= total) return
    busy.current = true
    marksRef.current = [...marksRef.current, ok]
    setMarks(marksRef.current)
    setFb(ok)
    sfx(ok ? 'pop' : 'bad')
    setTimeout(() => {
      busy.current = false
      setFb(null)
      const n = iRef.current + 1
      iRef.current = n
      if (n >= total) endRef.current(marksRef.current.filter(Boolean).length)
      else setI(n)
    }, pause)
  }, [total, pause])
  useEffect(() => {
    if (!limit) return
    const t = setTimeout(() => answer(false), limit * 1000)
    return () => clearTimeout(t)
  }, [i, limit, answer])
  return { i, marks, fb, answer, right: marks.filter(Boolean).length }
}

// 시간 막대 + 진행 표시
const Bar = ({ k, sec }: { k: number | string; sec: number }) => <i key={k} className="job-timer" style={{ animationDuration: `${sec}s` }} />
const Dots = ({ marks, total }: { marks: boolean[]; total: number }) => (
  <div className="job-dots">{Array.from({ length: total }, (_, k) => <span key={k} className={k < marks.length ? (marks[k] ? 'ok' : 'no') : ''} />)}</div>
)
const Fb = ({ fb }: { fb: boolean | null }) => (fb === null ? null : <div className={`job-fb ${fb ? 'ok' : 'no'}`}>{fb ? '⭕' : '❌'}</div>)

// 시간에 따라 움직이는 게임용: 시작부터 지난 초
function useClock(end: number, onEnd: () => void) {
  const [t, setT] = useState(0)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  useEffect(() => {
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const s = Math.max(0, (now - t0) / 1000) // 첫 화면 시각이 시작보다 조금 앞설 수 있음
      setT(s)
      if (s >= end) { endRef.current(); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [end])
  return t
}

// ── 운동선수: 복싱 ──
function Boxing({ level, onDone }: GameProps) {
  const TOTAL = 8
  const limit = LX(level, [1.5, 1.2, 1.0]) // 12-14 사용자: 어려움 → 1.3·1.0·0.8에서 늘림
  const judge = useGoal(L3(level, [5, 6, 6]), 7, '번', '8번 중 막은 수') // 대성공 7·7·8 → 7
  const moves = useMemo(() => Array.from({ length: TOTAL }, () => (Math.random() < 0.3 ? 'open' : Math.random() < 0.5 ? 'L' : 'R') as 'L' | 'R' | 'open'), [])
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)), 500)
  const m = moves[Math.min(r.i, TOTAL - 1)]
  const act = (a: 'L' | 'R' | 'hit') => r.answer(m === 'open' ? a === 'hit' : m === 'L' ? a === 'R' : a === 'L')
  useKeys({ ArrowLeft: () => act('L'), ArrowRight: () => act('R'), ArrowUp: () => act('hit'), Space: () => act('hit') })
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="job-stage box-ring">
        <span className={`box-foe ${m === 'open' ? 'open' : ''}`}>{m === 'open' ? '😵' : '😠'}</span>
        {m !== 'open' && <span className={`box-glove ${m === 'L' ? 'left' : 'right'}`}>🥊</span>}
        <b className="box-call jua">{m === 'open' ? '빈틈!' : m === 'L' ? '← 왼쪽 펀치!' : '오른쪽 펀치! →'}</b>
        <Fb fb={r.fb} />
      </div>
      <Bar k={r.i} sec={limit} />
      <div className="mini-grid">
        <button onPointerDown={(e) => { e.preventDefault(); act('L') }}>◀ 피하기</button>
        <button onPointerDown={(e) => { e.preventDefault(); act('hit') }}>🥊 반격</button>
        <button onPointerDown={(e) => { e.preventDefault(); act('R') }}>피하기 ▶</button>
      </div>
      <KeyHint>← → 피하기 · 스페이스 반격</KeyHint>
    </div>
  )
}

// ── 감독: 작전판 (다음 공격 방향 맞히기) ──
const SIDES = ['왼쪽', '가운데', '오른쪽']
const PATTERNS = [[0, 1, 0, 1, 0, 1], [0, 1, 2, 0, 1, 2], [0, 0, 1, 0, 0, 1], [0, 1, 1, 0, 1, 1], [0, 0, 1, 1, 0, 0], [0, 1, 2, 1, 0, 1]]
function Tactic({ level, onDone }: GameProps) {
  const TOTAL = 5
  const limit = LX(level, [10, 8, 7]) // 12-14 사용자: 어려움 → 9·7·5에서 늘림
  const judge = useGoal(3, 5, '번', '5번 중 맞힌 수') // 성공 3·3·4 → 3
  const qs = useMemo(() => shuffle(PATTERNS).slice(0, TOTAL).map((pt) => { const map = shuffle([0, 1, 2]); return pt.map((x) => map[x]) }), [])
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)))
  const q = qs[Math.min(r.i, TOTAL - 1)]
  useKeys({ Digit1: () => r.answer(q[5] === 0), Digit2: () => r.answer(q[5] === 1), Digit3: () => r.answer(q[5] === 2) })
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <p className="tactic-help">⚽ 상대 팀이 <b>1번부터 5번까지</b> 공격해 온 방향이에요.<br />되풀이되는 규칙을 찾아 <b>6번째</b>에 올 곳을 막으세요!<br /><small>예) 왼 → 가운데 → 왼 → 가운데 → 왼 → 다음은 <b>가운데</b></small></p>
      <div className="tactic-board">
        {q.slice(0, 5).map((x, k) => <span key={k} className="tactic-row"><small>{k + 1}</small>{SIDES.map((_, c) => <i key={c} className={c === x ? 'on' : ''}>{c === x ? '⚽' : ''}</i>)}</span>)}
        <span className="tactic-row next"><small>6</small>{SIDES.map((_, c) => <i key={c}>❔</i>)}</span>
        <Fb fb={r.fb} />
      </div>
      <Bar k={r.i} sec={limit} />
      <div className="mini-grid">{SIDES.map((sd, c) => <button key={c} onClick={() => r.answer(q[5] === c)}>{sd} 수비</button>)}</div>
      <KeyHint>1 왼쪽 · 2 가운데 · 3 오른쪽</KeyHint>
    </div>
  )
}

// ── 경찰: 범인 찾기 ──
const COLORS = [['빨간', '#E0503A'], ['파란', '#3A7BE0'], ['초록', '#3AA65A'], ['노란', '#F2C230'], ['보라', '#8A5AD0']] as const
function Suspect({ level, onDone }: GameProps) {
  const TOTAL = 5
  const limit = LX(level, [7, 5, 4])
  const size = LX(level, [6, 9, 12, 12]) // 12칸까지 (14칸은 화면이 너무 길어짐)
  const qs = useMemo(() => Array.from({ length: TOTAL }, () => {
    const hat = rand(5), shirt = rand(5)
    const people: [number, number][] = [[hat, shirt]]
    while (people.length < size) {
      const h = Math.random() < 0.45 ? hat : rand(5)
      const sh = h === hat ? (shirt + 1 + rand(4)) % 5 : Math.random() < 0.5 ? shirt : rand(5)
      people.push([h, sh])
    }
    return { hat, shirt, people: shuffle(people) }
  }), [size])
  const judge = useGoal(4, 5, '명', '5번 중 찾은 수')
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)))
  const q = qs[Math.min(r.i, TOTAL - 1)]
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <p className="jua center sus-say">🗣️ "<b style={{ color: COLORS[q.hat][1] }}>{COLORS[q.hat][0]} 모자</b>에 <b style={{ color: COLORS[q.shirt][1] }}>{COLORS[q.shirt][0]} 옷</b>이었어요!"</p>
      <div className={`sus-grid n${size}`}>
        {q.people.map(([h, sh], k) => (
          <button key={`${r.i}-${k}`} className="sus" onClick={() => r.answer(h === q.hat && sh === q.shirt)} aria-label={`${COLORS[h][0]} 모자 ${COLORS[sh][0]} 옷`}>
            <i className="sus-hat" style={{ background: COLORS[h][1] }} /><b>🙂</b><i className="sus-shirt" style={{ background: COLORS[sh][1] }} />
          </button>
        ))}
        <Fb fb={r.fb} />
      </div>
      <Bar k={r.i} sec={limit} />
    </div>
  )
}

// ── 소방관: 불 끄기 (12-14 사용자 A안: 호스 조준) ──
// 꾹 누른 채 손가락을 움직여 물줄기를 창문에 대면 불이 줄어듦. 불은 점점 커지고, 다 커진 채로 두면 옆 창문으로 번짐
// 제한은 시간이 아니라 물탱크 (12-14 사용자: 시간에 쫓기는 게임이 너무 많음)
const FIRE_COLS = 3
const FIRE_N = 6
const fireNear = (w: number) => [w - FIRE_COLS, w + FIRE_COLS, w % FIRE_COLS ? w - 1 : -1, w % FIRE_COLS < FIRE_COLS - 1 ? w + 1 : -1].filter((x) => x >= 0 && x < FIRE_N)
function Fire({ level, onDone }: GameProps) {
  const tankMax = LX(level, [13, 11.5, 10]) // 물을 뿌릴 수 있는 초
  const grow = LX(level, [0.05, 0.08, 0.11]) // 불이 1초에 커지는 양 (1이면 다 커짐)
  const sparks = useMemo(() => Array.from({ length: L3(level, [5, 6, 7]) }, (_, k) => ({ at: k < 2 ? 0 : (k - 1) * 2.4, w: rand(FIRE_N) })), [level])
  const fire = useRef<number[]>(Array(FIRE_N).fill(0))
  const spreadT = useRef<number[]>(Array(FIRE_N).fill(0))
  const tank = useRef(tankMax)
  const aim = useRef<number | null>(null) // 물을 뿌리는 창문 (-1 = 창문 밖, null = 안 뿌림)
  const sparkI = useRef(0)
  const ended = useRef(false)
  const [, draw] = useState(0)
  const [aimPt, setAimPt] = useState<{ x: number; y: number } | null>(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  useGoalText('불을 다 끄면 성공 · 물을 30% 넘게 남기면 대성공')
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let t = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt
      const f = fire.current
      while (sparkI.current < sparks.length && sparks[sparkI.current].at <= t) {
        const sp = sparks[sparkI.current++]
        const w = f[sp.w] === 0 ? sp.w : f.findIndex((x) => x === 0)
        if (w >= 0) f[w] = 0.35
      }
      for (let w = 0; w < FIRE_N; w++) {
        if (f[w] <= 0) continue
        f[w] = Math.min(1, f[w] + grow * dt)
        if (f[w] < 1) { spreadT.current[w] = 0; continue }
        spreadT.current[w] += dt
        if (spreadT.current[w] >= 1.8) {
          spreadT.current[w] = 0
          const near = fireNear(w).filter((x) => f[x] === 0)
          if (near.length) f[near[rand(near.length)]] = 0.3
        }
      }
      if (aim.current !== null && tank.current > 0) {
        tank.current = Math.max(0, tank.current - dt)
        const w = aim.current
        if (w >= 0 && f[w] > 0) { f[w] -= 0.75 * dt; if (f[w] <= 0) { f[w] = 0; sfx('pop') } }
      }
      draw((n) => n + 1)
      const allOut = f.every((x) => x === 0) && sparkI.current >= sparks.length
      if (!ended.current && (allOut || tank.current <= 0 || t > 45)) {
        ended.current = true
        const left = f.filter((x) => x > 0).length
        const pct = Math.round((tank.current / tankMax) * 100)
        doneRef.current(left === 0 ? (pct >= 30 ? 2 : 1) : 0, left === 0 ? `불을 다 껐어요 · 물 ${pct}% 남음` : `물이 떨어졌어요 · 남은 불 ${left}개`)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [grow, sparks, tankMax])
  const field = useRef<HTMLDivElement>(null)
  const aimAt = (e: { clientX: number; clientY: number }) => {
    const r = field.current?.getBoundingClientRect()
    if (!r) return
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    setAimPt({ x, y })
    const c = Math.floor(x * FIRE_COLS)
    const row = Math.floor((y / 0.74) * 2) // 창문은 위쪽 74%
    aim.current = c >= 0 && c < FIRE_COLS && row >= 0 && row < 2 ? row * FIRE_COLS + c : -1
  }
  const stop = () => { aim.current = null; setAimPt(null) }
  const keyAim = (w: number) => () => { aim.current = w; setAimPt({ x: ((w % FIRE_COLS) + 0.5) / FIRE_COLS, y: (Math.floor(w / FIRE_COLS) + 0.5) * 0.37 }) }
  useKeys(Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`Digit${n}`, keyAim(n - 1)])), Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`Digit${n}`, stop])))
  const water = Math.round((tank.current / tankMax) * 100)
  return (
    <div className="mini-body">
      <p className="center">화면을 <b>꾹 누른 채</b> 손가락을 움직여 불에 물을 뿌리세요</p>
      <div ref={field} className="hose-field" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); aimAt(e) }} onPointerMove={(e) => { if (aim.current !== null) aimAt(e) }} onPointerUp={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}>
        <div className="hose-wins">
          {fire.current.map((f, w) => (
            <span key={w} className={`hose-win${f >= 1 ? ' hot' : ''}${aim.current === w ? ' aimed' : ''}`}>
              {f > 0 && <span className="hose-fire" style={{ fontSize: `${16 + f * 30}px` }}>🔥</span>}
              <small>{w + 1}</small>
            </span>
          ))}
        </div>
        {aimPt && (
          <svg className="hose-water" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M50 100 Q${(50 + aimPt.x * 100) / 2} ${Math.min(100, aimPt.y * 100) - 12} ${aimPt.x * 100} ${aimPt.y * 100}`} />
          </svg>
        )}
        <span className="hose-man">🧑‍🚒</span>
      </div>
      <div className="tank"><span>💧 물탱크</span><i><b style={{ width: `${water}%` }} /></i><span>{water}%</span></div>
      <KeyHint>숫자 1~6을 누르고 있으면 그 창문에 물을 뿌려요</KeyHint>
    </div>
  )
}

// ── 의사: 심폐소생술 (12-14 사용자 A안: 진짜 순서) ──
// 가슴 압박 30번(1분에 100~120번 빠르기) → 머리 젖히기 → 인공호흡 2번, 2세트. 빠르기 바늘이 초록 칸에 있으면 좋은 압박
const CPR_SETS = 2
const CPR_PUSH = 30
function Cpr({ level, onDone }: GameProps) {
  const lo = LX(level, [85, 92, 98]) // 1분에 몇 번부터 좋은 빠르기 (진짜는 100~120)
  const hi = LX(level, [135, 128, 122])
  const judge = useGoal(L3(level, [55, 60, 65]), L3(level, [75, 80, 85]), '%', '좋은 압박')
  const [phase, setPhase] = useState<'push' | 'head' | 'breath'>('push')
  const [set, setSet] = useState(0)
  const [n, setN] = useState(0)
  const [breaths, setBreaths] = useState(0)
  const [rate, setRate] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [beat, setBeat] = useState(0)
  const good = useRef(0)
  const mistakes = useRef(0)
  const last = useRef(0)
  const ended = useRef(false)
  const oops = (text: string) => { mistakes.current++; setMsg(`⚠️ ${text}`); sfx('bad') }
  const finish = () => {
    if (ended.current) return
    ended.current = true
    const pct = Math.max(0, Math.round((good.current / (CPR_SETS * CPR_PUSH)) * 100) - mistakes.current * 5)
    const [g, why] = judge(pct)
    setTimeout(() => onDone(g, why + (mistakes.current ? ` · 순서 실수 ${mistakes.current}번(-${mistakes.current * 5}%)` : '')), 600)
  }
  const push = () => {
    if (ended.current) return
    if (phase !== 'push') { oops(phase === 'head' ? '먼저 머리를 젖혀 숨길을 열어요' : '숨을 2번 불어넣을 차례예요'); return }
    const now = performance.now()
    const gap = last.current ? (now - last.current) / 1000 : 0
    last.current = now
    let ok = true
    if (gap) { const r = 60 / gap; setRate(Math.round(r)); ok = r >= lo && r <= hi } // 세트 첫 번째는 늘 좋음
    if (ok) good.current++
    setBeat((b) => b + 1)
    setMsg('')
    sfx(ok ? 'step' : 'bad')
    const k = n + 1
    setN(k)
    if (k >= CPR_PUSH) { setPhase('head'); last.current = 0; setRate(null) }
  }
  const head = () => {
    if (ended.current) return
    if (phase !== 'head') { oops(phase === 'push' ? `압박 ${CPR_PUSH}번을 먼저 끝내요` : '숨길은 이미 열었어요'); return }
    setPhase('breath'); setMsg(''); sfx('click')
  }
  const breath = () => {
    if (ended.current) return
    if (phase !== 'breath') { oops(phase === 'push' ? `압박 ${CPR_PUSH}번을 먼저 끝내요` : '먼저 머리를 젖혀 숨길을 열어요'); return }
    const b = breaths + 1
    setBreaths(b); setMsg(''); sfx('pop')
    if (b < 2) return
    setBreaths(0)
    if (set + 1 >= CPR_SETS) finish()
    else { setSet(set + 1); setN(0); setPhase('push') }
  }
  useKeys({ Space: push, KeyH: head, KeyB: breath })
  const needle = rate === null ? null : Math.max(0, Math.min(100, rate - 60)) // 60~160을 0~100%로
  return (
    <div className="mini-body">
      <div className="cpr-head"><b className="jua">{set + 1}/{CPR_SETS}세트</b><span>{phase === 'push' ? `가슴 압박 ${n}/${CPR_PUSH}` : phase === 'head' ? '머리 젖히기' : `인공호흡 ${breaths}/2`}</span></div>
      <p className="center cpr-say">{msg || (phase === 'push' ? '바늘이 초록 칸에 있게, 1초에 2번 빠르기로 누르세요' : phase === 'head' ? '이제 머리를 젖혀 숨길을 열어요' : '숨을 2번 불어넣어요')}</p>
      <div className="cpr-gauge">
        <i className="cpr-zone" style={{ left: `${lo - 60}%`, width: `${hi - lo}%` }} />
        {needle !== null && <b className="cpr-needle" style={{ left: `${needle}%` }} />}
        <small style={{ left: 0 }}>느림</small><small style={{ right: 0 }}>빠름</small>
      </div>
      <button className={`cpr-chest${phase === 'push' ? '' : ' off'}`} onPointerDown={(e) => { e.preventDefault(); push() }}>
        <span key={beat} className="cpr-hands">🫸</span><b className="jua">가슴 압박</b><i className="cpr-guide" />
      </button>
      <div className="mini-grid two">
        <button className={phase === 'head' ? 'now' : ''} onPointerDown={(e) => { e.preventDefault(); head() }}>🙆 머리 젖히기</button>
        <button className={phase === 'breath' ? 'now' : ''} onPointerDown={(e) => { e.preventDefault(); breath() }}>🫁 숨 불어넣기</button>
      </div>
      <KeyHint>스페이스 압박 · H 머리 젖히기 · B 숨 불어넣기</KeyHint>
    </div>
  )
}

// ── 과학자: 눈금 실험 (12-14 사용자 A안) ──
// 꾹 누르면 실린더에 시약이 차오름. 목표 눈금에서 손을 뗌. 눈금은 10mL마다라 5mL는 어림해야 함. 시간 제한 없음
const LIQUIDS: [string, string][] = [['물', '#7EC8F0'], ['파란 시약', '#3A6FE0'], ['초록 시약', '#3AA65A'], ['보라 시약', '#8A5AD0'], ['노란 시약', '#F2C230']]
function Lab({ level, onDone }: GameProps) {
  const STEPS = 3
  const speed = LX(level, [22, 30, 38]) // 1초에 차는 mL
  const steps = useMemo(() => shuffle(LIQUIDS).slice(0, STEPS).map(([name, color]) => ({ name, color, target: 25 + rand(12) * 5 })), [])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (2mL 안 2점 · 5mL 안 1점)')
  const [i, setI] = useState(0)
  const [vol, setVol] = useState(0)
  const [pour, setPour] = useState<'ready' | 'hold' | 'done'>('ready')
  const [results, setResults] = useState<{ v: number; p: number }[]>([])
  const t0 = useRef(0)
  const volRef = useRef(0)
  useEffect(() => {
    if (pour !== 'hold') return
    let raf = 0
    const tick = (now: number) => {
      const v = Math.min(105, ((now - t0.current) / 1000) * speed)
      volRef.current = v
      setVol(v)
      if (v >= 105) { stopPour(); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  const step = steps[Math.min(i, STEPS - 1)]
  const start = () => { if (pour !== 'ready') return; t0.current = performance.now(); volRef.current = 0; setPour('hold') }
  const stopPour = () => {
    if (pour !== 'hold') return
    const v = Math.round(volRef.current)
    const err = Math.abs(v - step.target)
    const p = v > 100 ? 0 : err <= 2 ? 2 : err <= 5 ? 1 : 0
    const next = [...results, { v, p }]
    setResults(next)
    setPour('done')
    sfx(p ? 'pop' : 'bad')
    setTimeout(() => {
      if (next.length >= STEPS) { onDone(...judge(next.reduce((a, x) => a + x.p, 0))); return }
      setI(next.length); setVol(0); setPour('ready')
    }, 1300)
  }
  useKeys({ Space: start }, { Space: stopPour })
  const last = pour === 'done' ? results[results.length - 1] : null
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: STEPS }, (_, k) => <span key={k} className={k < results.length ? (results[k].p ? 'ok' : 'no') : ''} />)}</div>
      <p className="center lab-order">🧪 실험 {Math.min(i + 1, STEPS)}/{STEPS}: <b style={{ color: step.color }}>{step.name}</b> <b>{step.target}mL</b>를 부으세요</p>
      <div className="cyl-wrap">
        <div className="cyl">
          {Array.from({ length: 10 }, (_, k) => <i key={k} className="cyl-mark" style={{ bottom: `${(k + 1) * 10}%` }}><small>{(k + 1) * 10}</small></i>)}
          <i className="cyl-target" style={{ bottom: `${step.target}%` }}><small>목표</small></i>
          <b className="cyl-liquid" style={{ height: `${Math.min(100, vol)}%`, background: step.color }} />
        </div>
        <div className="cyl-note">{last ? <><b className="jua">{last.v > 100 ? '넘쳤어요!' : `${last.v}mL`}</b><span>목표 {step.target}mL</span><em className={last.p ? '' : 'zero'}>{['0점', '1점', '2점'][last.p]}</em></> : pour === 'hold' ? <span>붓는 중…</span> : <span>꾹 누르면 부어져요</span>}</div>
      </div>
      <button className="wide big hold-btn" onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); start() }} onPointerUp={stopPour} onContextMenu={(e) => e.preventDefault()}>
        {pour === 'hold' ? '…지금 떼기!' : pour === 'done' ? '다음 실험 준비 중' : '꾹 눌러 붓기'}
      </button>
      <KeyHint>스페이스바를 누르고 있다가 떼요</KeyHint>
    </div>
  )
}

// ── 요리사: 주문 만들기 ──
// 12-14 사용자: 그림을 햄버거처럼 + 한 주문이 끝나면 '준비', '시작!' 뒤 다음 주문 → 재료를 층으로 그림 (그림 글자 대신)
const FOOD_KEYS = ['bun', 'meat', 'cheese', 'lettuce', 'tomato'] as const
const FOOD_NAME: Record<string, string> = { bun: '빵', meat: '고기', cheese: '치즈', lettuce: '양상추', tomato: '토마토' }
/** 햄버거 한 층. top = 맨 위 빵(둥근 윗빵) */
function Layer({ f, top = false, small = false }: { f: string; top?: boolean; small?: boolean }) {
  return <i className={`bg-layer bg-${f}${f === 'bun' ? (top ? ' top' : ' bottom') : ''}${small ? ' small' : ''}`} aria-label={FOOD_NAME[f]}>{f === 'bun' && top && <><b /><b /><b /></>}</i>
}
function Burger({ level, onDone }: GameProps) {
  const TOTAL = 4
  const mid = LX(level, [2, 3, 4])
  const limit = LX(level, [9, 8, 7])
  const orders = useMemo(() => Array.from({ length: TOTAL }, () => ['bun', ...Array.from({ length: mid }, () => ['meat', 'cheese', 'lettuce', 'tomato'][rand(4)]), 'bun']), [mid])
  const judge = useGoal(3, 4, '개', '4개 주문 중 맞힌 수')
  const [prep, setPrep] = useState<'ready' | 'go' | null>('ready') // 주문마다 '준비' → '시작!' 뒤에 만들기
  const r = useRounds(TOTAL, prep ? 0 : limit, (n) => onDone(...judge(n)), 600)
  const [stack, setStack] = useState<string[]>([])
  useEffect(() => {
    setStack([])
    setPrep('ready')
    const a = setTimeout(() => setPrep('go'), 700)
    const b = setTimeout(() => setPrep(null), 1250)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [r.i])
  const order = orders[Math.min(r.i, TOTAL - 1)]
  const add = (f: string) => {
    if (r.fb !== null || prep) return
    const next = [...stack, f]
    setStack(next)
    if (order[next.length - 1] !== f) { r.answer(false); return }
    sfx('step')
    if (next.length === order.length) r.answer(true)
  }
  useKeys(Object.fromEntries(FOOD_KEYS.map((f, k) => [`Digit${k + 1}`, () => add(f)])))
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="burger-row">
        <div className="burger-ticket"><small>주문서 {Math.min(r.i + 1, TOTAL)}/{TOTAL} (아래부터)</small>{[...order].reverse().map((f, k) => <span key={k}><Layer f={f} top={k === 0} small />{FOOD_NAME[f]}</span>)}</div>
        <div className="burger-plate">
          {[...stack].reverse().map((f, k) => <Layer key={k} f={f} top={f === 'bun' && k === 0 && stack.length > 1} />)}
          <i className="bg-dish" />
          {prep && <b className={`burger-prep jua${prep === 'go' ? ' go' : ''}`} key={prep}>{prep === 'ready' ? '준비…' : '시작!'}</b>}
          <Fb fb={r.fb} />
        </div>
      </div>
      {prep ? <i className="job-timer idle" /> : <Bar k={r.i} sec={limit} />}
      <div className="mini-grid food-grid">{FOOD_KEYS.map((f) => <button key={f} disabled={!!prep} onClick={() => add(f)}><Layer f={f} top={f === 'bun'} small /><small>{FOOD_NAME[f]}</small></button>)}</div>
      <KeyHint>숫자 1 빵 · 2 고기 · 3 치즈 · 4 양상추 · 5 토마토</KeyHint>
    </div>
  )
}

// ── 회사원: 서류 결재 (12-14 사용자 A안) ──
// 경비 보고서 합계·휴가 일수·서명을 살펴보고 승인 또는 반려. 시간 제한 없음
const EXPENSES = ['택시비', '점심 회의', '복사 용지', '커피', '택배비', '문구류', '주차비', '간식']
const NAME_PAIRS: [string, string][] = [['김민수', '김민주'], ['이서연', '이서현'], ['박지훈', '박지환'], ['최유진', '최유정'], ['정하늘', '정하은'], ['한도윤', '한도훈']]
const CITIES = ['부산', '대구', '광주', '제주', '강릉', '전주']
type Paper = { kind: string; rows: [string, string][]; ok: boolean; why: string }
const wonStr = (n: number) => `${n.toLocaleString('ko-KR')}원`
function makePaper(level: number, ok: boolean): Paper {
  const k = rand(3)
  if (k === 0) {
    const unit = level >= 2 ? 100 : 1000
    const items = shuffle(EXPENSES).slice(0, 3).map((x) => [x, (3 + rand(level >= 2 ? 200 : 26)) * unit] as const)
    const sum = items.reduce((a, [, v]) => a + v, 0)
    const total = ok ? sum : sum + (Math.random() < 0.5 ? -1 : 1) * (1 + rand(level >= 2 ? 9 : 4)) * unit
    return { kind: '경비 보고서', rows: [...items.map(([x, v]) => [x, wonStr(v)] as [string, string]), ['합계', wonStr(total)]], ok, why: '합계가 틀려요' }
  }
  if (k === 1) {
    const d = 1 + rand(24), days = 2 + rand(4)
    const shown = ok ? days : days + (Math.random() < 0.5 ? -1 : 1)
    return { kind: '휴가 신청서', rows: [['기간', `12월 ${d}일 ~ 12월 ${d + days - 1}일`], ['일수', `${shown}일`], ['메모', '첫날과 끝날도 세요']], ok, why: '일수가 틀려요' }
  }
  const [a, b] = shuffle(NAME_PAIRS[rand(NAME_PAIRS.length)])
  return { kind: '출장 신청서', rows: [['신청자', a], ['출장지', CITIES[rand(CITIES.length)]], ['서명', ok ? a : b]], ok, why: '서명이 신청자와 달라요' }
}
function Stamp({ level, onDone }: GameProps) {
  const TOTAL = 6
  const papers = useMemo(() => shuffle([true, true, true, false, false, false]).map((ok) => makePaper(level, ok)), [level])
  const judge = useGoal(L3(level, [4, 5, 5]), TOTAL, '장', '6장 중 맞게 처리한 수')
  const [mark, setMark] = useState<'yes' | 'no' | null>(null)
  const r = useRounds(TOTAL, 0, (n) => onDone(...judge(n)), 1100)
  useEffect(() => { setMark(null) }, [r.i])
  const p = papers[Math.min(r.i, TOTAL - 1)]
  const stamp = (yes: boolean) => { if (r.fb !== null) return; setMark(yes ? 'yes' : 'no'); r.answer(yes === p.ok) }
  useKeys({ ArrowLeft: () => stamp(true), ArrowRight: () => stamp(false) })
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="paper">
        <b className="jua paper-title">{p.kind}</b>
        {p.rows.map(([k, v]) => <div key={k} className={`paper-row${k === '메모' ? ' memo' : ''}`}><span>{k}</span><b>{v}</b></div>)}
        {mark && <i className={`paper-stamp ${mark}`}>{mark === 'yes' ? '승인' : '반려'}</i>}
        <Fb fb={r.fb} />
      </div>
      <p className="center paper-why">{r.fb === null ? '틀린 곳이 있으면 반려, 없으면 승인하세요' : r.fb ? '잘 처리했어요!' : p.ok ? '틀린 곳이 없는 서류였어요' : `반려해야 해요: ${p.why}`}</p>
      <div className="mini-grid two">
        <button className="big" onClick={() => stamp(true)}>🔴 승인</button>
        <button className="big" onClick={() => stamp(false)}>🔵 반려</button>
      </div>
      <KeyHint>← 승인 · → 반려</KeyHint>
    </div>
  )
}

// ── 공무원: 민원 창구 (12-14 사용자 A안, 주민센터) ──
// 손님 말을 듣고 맞는 서류를 건넴. 시간 제한 없음
const CIVIL: [string, string][] = [
  ['이사 와서 주소를 옮기려고요', '전입신고서'],
  ['아기가 태어났어요!', '출생신고서'],
  ['저희 결혼했어요', '혼인신고서'],
  ['해외여행 가는데 여권이 없어요', '여권 발급 신청서'],
  ['회사에서 주소가 나온 서류를 내래요', '주민등록등본'],
  ['가족 관계를 증명해야 해요', '가족관계증명서'],
  ['주민등록증을 잃어버렸어요', '주민등록증 재발급 신청서'],
  ['집 계약하는데 인감이 필요하대요', '인감증명서'],
  ['기초연금을 받고 싶어요', '기초연금 신청서'],
  ['강아지를 입양했어요', '반려동물 등록 신청서'],
]
const CITIZENS = ['👵', '👴', '👨‍💼', '👩‍🍼', '🧑‍🎓', '👩‍🦱', '👨‍🦳', '🧔']
function Ticket({ level, onDone }: GameProps) {
  const TOTAL = 6
  const opts = LX(level, [3, 4, 4, 5])
  const qs = useMemo(() => shuffle(CIVIL).slice(0, TOTAL).map(([say, doc]) => ({ say, doc, who: CITIZENS[rand(CITIZENS.length)], opts: shuffle([doc, ...shuffle(CIVIL.map(([, d]) => d).filter((d) => d !== doc)).slice(0, opts - 1)]) })), [opts])
  const judge = useGoal(L3(level, [4, 5, 5]), TOTAL, '명', '6명 중 바르게 안내한 수')
  const r = useRounds(TOTAL, 0, (n) => onDone(...judge(n)), 900)
  const q = qs[Math.min(r.i, TOTAL - 1)]
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="civil-desk">
        <span className="civil-num jua">🔔 {r.i + 1}번 손님</span>
        <span className="civil-who">{q.who}</span>
        <span className="civil-say">"{q.say}"</span>
        <Fb fb={r.fb} />
      </div>
      <p className="center paper-why">{r.fb === false ? `정답: ${q.doc}` : '어떤 서류를 드릴까요?'}</p>
      <div className="civil-opts">{q.opts.map((o) => <button key={o} onClick={() => r.answer(o === q.doc)}>📄 {o}</button>)}</div>
    </div>
  )
}

// ── 선생님: 수업 관리 (12-14 사용자 B안) ──
// 조는 학생(😴)·떠드는 학생(💬)·손 든 학생(🙋)을 눌러 챙김. 집중하는 학생을 누르면 -1
const CLASS_T = 14
const CLASS_N = 9
const CLASS_KIND = { sleep: ['😴', '졸아요'], chat: ['😆', '떠들어요'], hand: ['🙋', '질문 있어요'] } as const
type ClassEv = { id: number; at: number; desks: number[]; kind: keyof typeof CLASS_KIND }
function Grade({ level, onDone }: GameProps) {
  const every = LX(level, [1.0, 0.8, 0.65])
  const life = LX(level, [2.6, 2.1, 1.7])
  const evs = useMemo(() => {
    const r: ClassEv[] = []
    const freeAt = Array(CLASS_N).fill(0)
    for (let at = 0.6, id = 0; at + life <= CLASS_T; at += every * (0.7 + Math.random() * 0.6), id++) {
      const open = Array.from({ length: CLASS_N }, (_, k) => k).filter((k) => freeAt[k] <= at)
      if (!open.length) continue
      const d = open[rand(open.length)]
      const kind = (['sleep', 'chat', 'hand'] as const)[rand(3)]
      const desks = [d]
      if (kind === 'chat') {
        const near = [d - 3, d + 3, d % 3 ? d - 1 : -1, d % 3 < 2 ? d + 1 : -1].filter((x) => x >= 0 && x < CLASS_N && freeAt[x] <= at)
        if (near.length) desks.push(near[rand(near.length)])
      }
      for (const k of desks) freeAt[k] = at + life + 0.3
      r.push({ id, at, desks, kind })
    }
    return r
  }, [every, life])
  const judge = useGoal(evs.length - L3(level, [4, 3, 3]), evs.length - 1, '점', `점수 (챙김 +1 · 잘못 누름 -1, 일 ${evs.length}번)`)
  const handled = useRef<Set<number>>(new Set())
  const wrong = useRef(0)
  const [flash, setFlash] = useState<{ d: number; ok: boolean; n: number } | null>(null)
  const t = useClock(CLASS_T, () => onDone(...judge(handled.current.size - wrong.current)))
  const activeAt = (d: number) => evs.find((e) => e.desks.includes(d) && t >= e.at && t < e.at + life && !handled.current.has(e.id))
  const tap = (d: number) => {
    const e = activeAt(d)
    if (e) { handled.current.add(e.id); sfx('pop') } else { wrong.current++; sfx('bad') }
    setFlash({ d, ok: !!e, n: (flash?.n ?? 0) + 1 })
  }
  useKeys(Object.fromEntries(Array.from({ length: CLASS_N }, (_, k) => [`Digit${k + 1}`, () => tap(k)])))
  return (
    <div className="mini-body">
      <div className="chalk jua">📚 오늘의 수업 · {Math.max(0, Math.ceil(CLASS_T - t))}초</div>
      <div className="class-grid">
        {Array.from({ length: CLASS_N }, (_, d) => {
          const e = activeAt(d)
          return (
            <button key={d} className={`desk${e ? ` ${e.kind}` : ''}`} onPointerDown={(ev) => { ev.preventDefault(); tap(d) }} aria-label={`${d + 1}번 자리${e ? ` ${CLASS_KIND[e.kind][1]}` : ''}`}>
              <span>{e ? CLASS_KIND[e.kind][0] : '🙂'}</span>
              {e && <small>{e.kind === 'chat' ? '💬' : e.kind === 'sleep' ? 'Zz' : '?'}</small>}
              {flash?.d === d && <b key={flash.n} className={`desk-fb ${flash.ok ? 'ok' : 'no'}`}>{flash.ok ? '👍' : '😮'}</b>}
              <i>{d + 1}</i>
            </button>
          )
        })}
      </div>
      <div className="mini-big jua">챙김 {handled.current.size} · 잘못 누름 {wrong.current}</div>
      <KeyHint>숫자 1~9 (자리 번호)</KeyHint>
    </div>
  )
}

// ── 개발자: 로봇 코딩 (12-14 사용자 A안) ──
// 명령 블록(앞으로·왼쪽 돌기·오른쪽 돌기)을 쌓아 로봇을 깃발까지. 실행해 보고 고칠 수 있음(3번까지). 시간 제한 없음
// 지도: S 출발(오른쪽을 봄), G 깃발, # 벽. 3문제, 문제마다 2개 중 하나
const ROBOT_MAPS: string[][][] = [
  [['.....', '.....', 'S.#..', '...G.', '.....'], ['.....', '..G..', '..#..', 'S....', '.....']],
  [['S....', '###..', '...#.', '.G...', '.....'], ['S.#..', '..#.G', '....#', '.....', '.....']],
  [['..#G.', '..#..', 'S.#..', '....#', '.....'], ['.G#..', '..#..', '..#.S', '....#', '.....']],
]
const DR = [-1, 0, 1, 0]
const DC = [0, 1, 0, -1]
type Cmd = 'F' | 'L' | 'R'
const CMD_ICON: Record<Cmd, string> = { F: '⬆️', L: '↺', R: '↻' }
const CMD_NAME: Record<Cmd, string> = { F: '앞으로', L: '왼쪽 돌기', R: '오른쪽 돌기' }
const ROBOT_RUNS = 3
const ROBOT_MAX = 14
function findCell(map: string[], ch: string) { for (let r = 0; r < 5; r++) { const c = map[r].indexOf(ch); if (c >= 0) return { r, c } } return { r: 0, c: 0 } }
function Bug({ level, onDone }: GameProps) {
  const maps = useMemo(() => ROBOT_MAPS.map((p) => p[rand(p.length)]), [])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (한 번에 성공 2점 · 고쳐서 성공 1점)')
  const [stage, setStage] = useState(0)
  const map = maps[Math.min(stage, maps.length - 1)]
  const start = useMemo(() => ({ ...findCell(map, 'S'), d: 1 }), [map])
  const [prog, setProg] = useState<Cmd[]>([])
  const [runs, setRuns] = useState(0)
  const [bot, setBot] = useState(start)
  const [pc, setPc] = useState(-1)
  const [running, setRunning] = useState(false)
  const [msg, setMsg] = useState('')
  const score = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  useEffect(() => { setBot(start); setProg([]); setRuns(0); setPc(-1); setMsg('') }, [start])
  const add = (c: Cmd) => { if (!running && prog.length < ROBOT_MAX) { setProg([...prog, c]); setBot(start); setPc(-1); sfx('step') } }
  const back = () => { if (!running) { setProg(prog.slice(0, -1)); setBot(start); setPc(-1) } }
  const next = () => {
    if (stage + 1 >= maps.length) { onDone(...judge(score.current)); return }
    setStage(stage + 1)
  }
  const end = (ok: boolean, why: string) => {
    setRunning(false)
    if (ok) {
      const p = runs === 0 ? 2 : 1
      score.current += p
      setMsg(`🚩 도착! +${p}점`)
      sfx('win')
      timer.current = setTimeout(next, 1100)
      return
    }
    const used = runs + 1
    setRuns(used)
    sfx('bad')
    if (used >= ROBOT_RUNS) { setMsg(`${why} · 다음 문제로 넘어가요`); timer.current = setTimeout(next, 1400) }
    else setMsg(`${why} · 고쳐서 다시 실행해요 (남은 ${ROBOT_RUNS - used}번)`)
  }
  const run = () => {
    if (running || !prog.length) return
    setRunning(true)
    setMsg('')
    let b = { ...start }
    let k = 0
    setBot(b)
    const stepFn = () => {
      if (k >= prog.length) { end(false, '깃발에 못 갔어요'); return }
      const c = prog[k]
      setPc(k)
      k++
      if (c === 'L') b = { ...b, d: (b.d + 3) % 4 }
      else if (c === 'R') b = { ...b, d: (b.d + 1) % 4 }
      else {
        const r = b.r + DR[b.d], cc = b.c + DC[b.d]
        if (r < 0 || r > 4 || cc < 0 || cc > 4 || map[r][cc] === '#') { end(false, '벽에 부딪혔어요'); return }
        b = { ...b, r, c: cc }
      }
      setBot(b)
      if (map[b.r][b.c] === 'G') { end(true, ''); return }
      timer.current = setTimeout(stepFn, 380)
    }
    timer.current = setTimeout(stepFn, 300)
  }
  useKeys({ ArrowUp: () => add('F'), ArrowLeft: () => add('L'), ArrowRight: () => add('R'), Backspace: back, Enter: run })
  return (
    <div className="mini-body">
      <p className="center">문제 {stage + 1}/{maps.length} · 🤖 로봇을 🚩 깃발까지 보내는 명령을 쌓고 ▶ 실행!</p>
      <div className="robot-grid">
        {map.flatMap((row, r) => row.split('').map((ch, c) => (
          <span key={`${r}-${c}`} className={`rcell${ch === '#' ? ' wall' : ''}`}>
            {ch === '#' ? '🧱' : ch === 'G' ? '🚩' : ''}
            {bot.r === r && bot.c === c && <b className="robot">🤖<i style={{ transform: `rotate(${(bot.d - 1) * 90}deg)` }}>▶</i></b>}
          </span>
        )))}
      </div>
      <div className="robot-prog">{prog.length ? prog.map((c, k) => <span key={k} className={k === pc ? 'now' : ''}>{CMD_ICON[c]}</span>) : <small>아래 블록을 눌러 명령을 쌓아요 (최대 {ROBOT_MAX}개)</small>}</div>
      <p className="center paper-why">{msg || `실행 ${runs}/${ROBOT_RUNS}번`}</p>
      <div className="mini-grid">{(['L', 'F', 'R'] as Cmd[]).map((c) => <button key={c} disabled={running} onClick={() => add(c)}><b>{CMD_ICON[c]}</b><small>{CMD_NAME[c]}</small></button>)}</div>
      <div className="row">
        <button className="grow secondary" disabled={running || !prog.length} onClick={back}>⌫ 하나 지우기</button>
        <button className="grow" disabled={running || !prog.length} onClick={run}>▶ 실행</button>
      </div>
      <KeyHint>↑ 앞으로 · ← 왼쪽 돌기 · → 오른쪽 돌기 · 백스페이스 지우기 · 엔터 실행</KeyHint>
    </div>
  )
}

// ── 변호사: 이의 있음! ──
const FACTS: [string, string[], (v: string) => string][] = [
  ['시간', ['아침 8시', '낮 12시', '저녁 6시', '밤 10시'], (v) => `그때는 ${v}쯤이었어요.`],
  ['장소', ['공원', '시장', '학교 앞', '지하철역'], (v) => `저는 ${v}에서 봤어요.`],
  ['물건', ['빨간 우산', '검은 가방', '파란 모자', '하얀 자전거'], (v) => `그 사람은 ${josa(v, '을/를')} 갖고 있었어요.`],
  ['날씨', ['비', '눈', '맑음', '안개'], (v) => ({ 비: '비가 오고 있었어요.', 눈: '눈이 오고 있었어요.', 맑음: '날씨가 맑았어요.', 안개: '안개가 끼어 있었어요.' } as Record<string, string>)[v]],
]
function Objection({ level, onDone }: GameProps) {
  const TOTAL = 5
  const read = LX(level, [7, 5.5, 4.5])
  const limit = LX(level, [5, 4, 3])
  const facts = useMemo(() => FACTS.map(([, vs]) => vs[rand(vs.length)]), [])
  const qs = useMemo(() => Array.from({ length: TOTAL }, () => {
    const f = rand(FACTS.length)
    const lie = Math.random() < 0.5
    const v = lie ? shuffle(FACTS[f][1].filter((x) => x !== facts[f]))[0] : facts[f]
    return { text: FACTS[f][2](v), lie }
  }), [facts])
  const [reading, setReading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setReading(false), read * 1000); return () => clearTimeout(t) }, [read])
  const judge = useGoal(L3(level, [3, 4, 4]), 5, '번', '5번 중 맞힌 수')
  const r = useRounds(TOTAL, reading ? 0 : limit, (n) => onDone(...judge(n)), 500)
  const q = qs[Math.min(r.i, TOTAL - 1)]
  const say = (objection: boolean) => { if (!reading) r.answer(objection === q.lie) }
  useKeys({ ArrowLeft: () => say(true), ArrowRight: () => say(false) })
  if (reading) return (
    <div className="mini-body">
      <p className="jua center">📁 사건 기록을 외우세요!</p>
      <div className="case-card">{FACTS.map(([name], k) => <div key={k}><small>{name}</small> <b>{facts[k]}</b></div>)}</div>
      <Bar k="read" sec={read} />
    </div>
  )
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="witness">🧑‍💼 <span>"{q.text}"</span><Fb fb={r.fb} /></div>
      <Bar k={r.i} sec={limit} />
      <div className="mini-grid two">
        <button className="big objection" onClick={() => say(true)}>☝️ 이의 있음!</button>
        <button className="big" onClick={() => say(false)}>넘어가기</button>
      </div>
      <KeyHint>← 이의 있음 · → 넘어가기</KeyHint>
    </div>
  )
}

// ── 아이돌: 엔딩 요정 (12-14 사용자 A안) ──
// 카메라 5대 중 빨간 불(ON AIR)이 켜진 카메라를 눌러 돌아보고, 그 카메라에 적힌 포즈를 함. 시간 있음 (순발력 게임)
const POSES: [string, string][] = [['🫶', '하트'], ['😉', '윙크'], ['✌️', '브이'], ['👋', '손 흔들기']]
const CAMS = 5
function Idol({ level, onDone }: GameProps) {
  const TOTAL = 6
  const limit = LX(level, [3.4, 2.8, 2.3])
  const qs = useMemo(() => { const r: { cam: number; pose: number }[] = []; for (let k = 0; k < TOTAL; k++) { let cam = rand(CAMS); if (cam === r[k - 1]?.cam) cam = (cam + 1 + rand(CAMS - 1)) % CAMS; r.push({ cam, pose: rand(POSES.length) }) } return r }, [])
  const judge = useGoal(L3(level, [4, 4, 5]), TOTAL, '번', '6번 중 성공')
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)), 600)
  const [looked, setLooked] = useState(false)
  useEffect(() => { setLooked(false) }, [r.i])
  const q = qs[Math.min(r.i, TOTAL - 1)]
  const look = (c: number) => { if (r.fb !== null || looked) return; if (c !== q.cam) { r.answer(false); return } setLooked(true); sfx('step') }
  const pose = (k: number) => { if (r.fb !== null) return; if (!looked) { r.answer(false); return } r.answer(k === q.pose) }
  useKeys(Object.fromEntries([...Array.from({ length: CAMS }, (_, k) => [`Digit${k + 1}`, () => look(k)]), ...POSES.map((_, k) => [['KeyQ', 'KeyW', 'KeyE', 'KeyR'][k], () => pose(k)])]))
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="cams">
        {Array.from({ length: CAMS }, (_, c) => (
          <button key={c} className={`cam${c === q.cam ? ' live' : ''}${looked && c === q.cam ? ' looked' : ''}`} onPointerDown={(e) => { e.preventDefault(); look(c) }} aria-label={`${c + 1}번 카메라`}>
            {c === q.cam && <span className="cam-cue">{POSES[q.pose][0]}<small>{POSES[q.pose][1]}</small></span>}
            <span className="cam-body">🎥</span>
            {c === q.cam ? <i className="cam-air">● ON AIR</i> : <i className="cam-off">{c + 1}</i>}
          </button>
        ))}
      </div>
      <div className="idol-me">
        <span className="idol-face" style={{ transform: `translateX(${looked ? (q.cam - 2) * 22 : 0}%)` }}>{r.fb === true ? POSES[q.pose][0] : '🧑‍🎤'}</span>
        <Fb fb={r.fb} />
      </div>
      <Bar k={r.i} sec={limit} />
      <p className="center paper-why">{looked ? '이제 포즈!' : '빨간 불 켜진 카메라를 먼저 누르세요'}</p>
      <div className="mini-grid four">{POSES.map(([em, name], k) => <button key={k} className="pose-btn" disabled={!looked} onPointerDown={(e) => { e.preventDefault(); pose(k) }}><b>{em}</b><small>{name}</small></button>)}</div>
      <KeyHint>숫자 1~5 카메라 · Q W E R 포즈</KeyHint>
    </div>
  )
}


// ── 배우: 대사 외우기 ──
const LINES: [string, string, string, string][] = [
  ['오늘 밤, ___이 유난히 밝네요.', '별', '달', '해'],
  ['나는 아직 ___을 포기하지 않았어.', '꿈', '밥', '집'],
  ['그 ___, 절대 열지 마세요!', '상자', '창문', '냉장고'],
  ['비가 그치면 ___에서 만나요.', '정류장', '도서관', '바닷가'],
  ['당신의 ___ 소리가 들려요.', '웃음', '발', '노래'],
  ['우리 ___은 이제 시작이야.', '이야기', '여행', '싸움'],
  ['내일도 ___처럼 해가 뜰 거예요.', '오늘', '어제', '언제나'],
  ['이 ___ 하나면 충분해요.', '편지', '사진', '반지'],
  ['다시는 ___ 하지 않을게요.', '거짓말', '지각', '불평'],
  ['기차가 떠나기 ___ 전이에요.', '5분', '1시간', '하루'],
]
function Lines({ level, onDone }: GameProps) {
  const TOTAL = 5
  const show = LX(level, [2.6, 2.0, 1.5]) // 12-14 사용자: 쉬움 → 3.2·2.5·1.9에서 짧게
  const answerSec = 4 // 고르는 시간 (6초에서)
  const judge = useGoal(L3(level, [3, 4, 4]), 5, '번', '5번 중 맞힌 수')
  const qs = useMemo(() => shuffle(LINES).slice(0, TOTAL).map(([l, a, b, c]) => ({ l, a, opts: shuffle([a, b, c]) })), [])
  const [peek, setPeek] = useState(true)
  const r = useRounds(TOTAL, peek ? 0 : answerSec, (n) => onDone(...judge(n)), 500)
  useEffect(() => { setPeek(true); const t = setTimeout(() => setPeek(false), show * 1000); return () => clearTimeout(t) }, [r.i, show])
  const q = qs[Math.min(r.i, TOTAL - 1)]
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="script jua">🎬 {peek ? q.l.replace('___', q.a) : q.l}<Fb fb={r.fb} /></div>
      {peek ? <Bar k={`p${r.i}`} sec={show} /> : <Bar k={r.i} sec={answerSec} />}
      <div className="mini-grid">{q.opts.map((o) => <button key={o} disabled={peek} onClick={() => r.answer(o === q.a)}>{o}</button>)}</div>
    </div>
  )
}

// ── 유튜버: 댓글 관리 ──
const GOOD_C = ['영상 너무 재밌어요!', '오늘도 힐링하고 가요', '편집 실력 늘었네요 👍', '구독 눌렀어요!', '다음 영상 기다릴게요', '덕분에 웃었어요 ㅋㅋ', '설명이 쉬워서 좋아요', '첫 댓글이다!', '목소리가 좋아요', '알림 설정 완료!']
const BAD_C = ['재미없음 ㅋ', '이걸 왜 올림?', '광고 클릭하면 돈 드림 →', '시간 아깝다', '구독자 사요 010-****', '얼굴 공개 안 함?', '노잼 그만해', '내 채널 와 주세요 맞구독', '이거 다 거짓말임', '싫어요 누르고 감']
function Comment({ level, onDone }: GameProps) {
  const TOTAL = 10
  const limit = LX(level, [2.8, 2.2, 1.7])
  const qs = useMemo(() => Array.from({ length: TOTAL }, () => { const good = Math.random() < 0.5; return { good, text: (good ? GOOD_C : BAD_C)[rand(10)] } }), [])
  const judge = useGoal(L3(level, [7, 8, 8]), L3(level, [9, 10, 10]), '개', '10개 중 맞힌 수')
  const r = useRounds(TOTAL, limit, (n) => onDone(...judge(n)), 300)
  const q = qs[Math.min(r.i, TOTAL - 1)]
  useKeys({ ArrowLeft: () => r.answer(q.good), ArrowRight: () => r.answer(!q.good) })
  return (
    <div className="mini-body">
      <Dots marks={r.marks} total={TOTAL} />
      <div className="comment-card" key={r.i}><span className="avatar">👤</span><span>{q.text}</span><Fb fb={r.fb} /></div>
      <Bar k={r.i} sec={limit} />
      <div className="mini-grid two">
        <button className="big" onClick={() => r.answer(q.good)}>💗 좋아요</button>
        <button className="big" onClick={() => r.answer(!q.good)}>🚫 차단</button>
      </div>
      <KeyHint>← 💗 · → 🚫</KeyHint>
    </div>
  )
}

// ── 사업가: 가게 운영 (12-14 사용자 A안: 사장 입장) ──
// 요일·날씨·행사를 보고 내일 손님 수를 짐작해 재료를 주문. 남으면 버리고 모자라면 손님을 놓침. 3일, 시간 제한 없음
const WEEK = ['월', '화', '수', '목', '금', '토', '일']
const WEATHER: [string, string, number][] = [['☀️', '맑음', 1.1], ['☁️', '흐림', 0.9], ['🌧️', '비', 0.6]]
const isWeekend = (d: number) => d >= 5
const shopGuess = (day: number, w: number, fest: boolean) => (isWeekend(day) ? 70 : 40) * WEATHER[w][2] + (fest ? 30 : 0)
function Deal({ level, onDone }: GameProps) {
  const DAYS = 3
  const noise = LX(level, [0.04, 0.07, 0.1])
  const days = useMemo(() => {
    const start = rand(7)
    return Array.from({ length: DAYS }, (_, k) => {
      const day = (start + k * 2) % 7
      const w = rand(3)
      const fest = Math.random() < 0.3
      return { day, w, fest, real: Math.max(5, Math.round(shopGuess(day, w, fest) * (1 + (Math.random() * 2 - 1) * noise))) }
    })
  }, [noise])
  // 지난주 기록: 규칙을 알 수 있게 (평일 맑음·주말 맑음·평일 비·평일 흐림 + 축제)
  const history = useMemo(() => [[1, 0, false], [5, 0, false], [3, 2, false], [2, 1, true]].map(([d, w, f]) => ({ d: d as number, w: w as number, f: f as boolean, n: Math.round(shopGuess(d as number, w as number, f as boolean)) })), [])
  const judge = useGoal(3, L3(level, [4, 5, 5]), '점', '점수 (차이 10% 안 2점 · 25% 안 1점)')
  const [i, setI] = useState(0)
  const [order, setOrder] = useState(50)
  const [res, setRes] = useState<{ order: number; real: number; p: number }[]>([])
  const shown = res.length > i ? res[i] : null
  const day = days[Math.min(i, DAYS - 1)]
  const submit = () => {
    if (shown) return
    const err = Math.abs(order - day.real) / day.real
    const p = err <= 0.1 ? 2 : err <= 0.25 ? 1 : 0
    const next = [...res, { order, real: day.real, p }]
    setRes(next)
    sfx(p ? 'coin' : 'bad')
    setTimeout(() => {
      if (next.length >= DAYS) { onDone(...judge(next.reduce((a, x) => a + x.p, 0))); return }
      setI(next.length); setOrder(50)
    }, 2200)
  }
  const bump = (n: number) => { if (!shown) setOrder((o) => Math.max(10, Math.min(150, o + n))) }
  useKeys({ ArrowUp: () => bump(5), ArrowDown: () => bump(-5), ArrowRight: () => bump(10), ArrowLeft: () => bump(-10), Enter: submit })
  return (
    <div className="mini-body">
      <div className="job-dots">{Array.from({ length: DAYS }, (_, k) => <span key={k} className={k < res.length ? (res[k].p ? 'ok' : 'no') : ''} />)}</div>
      <div className="shop-history">
        <small>📒 지난주 손님 기록</small>
        {history.map((h, k) => <span key={k}>{WEEK[h.d]}요일 {WEATHER[h.w][0]}{h.f ? ' 🎉축제' : ''} → <b>{h.n}명</b></span>)}
      </div>
      <div className="shop-day">
        <b className="jua">🏪 {i + 1}일째 · {WEEK[day.day]}요일</b>
        <span>{WEATHER[day.w][0]} {WEATHER[day.w][1]}{day.fest ? ' · 🎉 근처에서 축제' : ''}</span>
      </div>
      {shown ? (
        <div className="shop-result">
          <b className="jua">손님 {shown.real}명 왔어요</b>
          <span>{shown.order >= shown.real ? `재료 ${shown.order - shown.real}개가 남아 버렸어요` : `재료가 모자라 손님 ${shown.real - shown.order}명을 놓쳤어요`}</span>
          <em className={shown.p ? '' : 'zero'}>{['0점', '1점', '2점'][shown.p]}</em>
        </div>
      ) : (
        <>
          <p className="center paper-why">내일 재료를 몇 개 주문할까요? (손님 1명 = 1개)</p>
          <div className="shop-order">
            <button onClick={() => bump(-10)}>-10</button><button onClick={() => bump(-5)}>-5</button>
            <b className="jua">{order}개</b>
            <button onClick={() => bump(5)}>+5</button><button onClick={() => bump(10)}>+10</button>
          </div>
          <button className="wide big" onClick={submit}>📦 주문하기</button>
        </>
      )}
      <KeyHint>↑↓ 5개씩 · ←→ 10개씩 · 엔터 주문</KeyHint>
    </div>
  )
}

export const JOB_GAME_UI: Record<string, ComponentType<GameProps>> = {
  jBox: Boxing, jTactic: Tactic, jSuspect: Suspect, jFire: Fire, jCpr: Cpr, jLab: Lab, jBurger: Burger, jStamp: Stamp,
  jTicket: Ticket, jGrade: Grade, jBug: Bug, jObjection: Objection, jIdol: Idol, jLines: Lines, jComment: Comment, jDeal: Deal,
}
export const JOB_ICON: Record<string, string> = {
  jBox: '🥊', jTactic: '📋', jSuspect: '🚓', jFire: '🚒', jCpr: '🩺', jLab: '🧪', jBurger: '🍔', jStamp: '📄',
  jTicket: '🏛️', jGrade: '🏫', jBug: '🤖', jObjection: '⚖️', jIdol: '🎥', jLines: '🎬', jComment: '💬', jDeal: '🏪',
}
