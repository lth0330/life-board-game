// 직업 게임 공통 도구 (12-14: 직업 게임 두 번째 묶음 JobGames2.tsx와 같이 씀)
import { useCallback, useEffect, useRef, useState } from 'react'
import { sfx } from '../sound'
import type { Done } from './MiniGames'

export type GameProps = { level: number; onDone: Done }
export const L3 = <T,>(level: number, a: [T, T, T]) => a[Math.max(0, Math.min(2, level))]
// 12-04 사용자: 게임이 너무 쉬움 → 화면에서 한 단계 어렵게(level + 1, 3 = '어려움'보다 더). 성공 기준(gradeOf 등)은 L3 그대로, 속도·시간·개수는 LX
export const LX = (level: number, a: number[]) => {
  if (level < 3 || a.length > 3) return a[Math.max(0, Math.min(a.length - 1, level))]
  const d = a[2] + (a[2] - a[1]) * 0.6
  return a.every(Number.isInteger) ? Math.round(d) : Math.round(d * 1000) / 1000
}


// 차례대로 한 문제씩: 시간 안에 답하면 다음 문제. 다 하면 맞힌 수로 끝냄
export function useRounds(total: number, limit: number, onEnd: (right: number) => void, pause = 450) {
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
export const Bar = ({ k, sec }: { k: number | string; sec: number }) => <i key={k} className="job-timer" style={{ animationDuration: `${sec}s` }} />
export const Dots = ({ marks, total }: { marks: boolean[]; total: number }) => (
  <div className="job-dots">{Array.from({ length: total }, (_, k) => <span key={k} className={k < marks.length ? (marks[k] ? 'ok' : 'no') : ''} />)}</div>
)
export const Fb = ({ fb }: { fb: boolean | null }) => (fb === null ? null : <div className={`job-fb ${fb ? 'ok' : 'no'}`}>{fb ? '⭕' : '❌'}</div>)

// 시간에 따라 움직이는 게임용: 시작부터 지난 초
export function useClock(end: number, onEnd: () => void) {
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

