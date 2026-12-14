// 체감 난이도 시험 페이지 (12-14 사용자 A안): 주소 끝에 ?nanido 를 붙이면 열림 (게임 메뉴에는 안 보임)
// 판 미니게임(카지노·계절 게임 빼고)과 직업 업무 게임을 모두 '보통'으로 해 보고
// 쉬움·알맞음·어려움을 골라 두면 이 기기에 저장. '결과 복사'로 Claude에게 붙여 주면 그걸로 게임마다 맞춤
import { useEffect, useState } from 'react'
import { MINI_NAMES, JOB_GAME, JOB_GAME2 } from '../engine/mini'
import type { MiniId } from '../engine/types'
import { MiniGame } from './MiniGames'
import { JOB_ICON } from './MiniGames'

const BOARD: MiniId[] = ['race', 'tug', 'throw', 'memory', 'pairs', 'quickmath', 'firstImpression', 'rhythm', 'confess', 'dance', 'snap', 'pack', 'photo', 'timing' as MiniId]
const JOBS1 = Object.values(JOB_GAME)
const JOBS2 = Object.values(JOB_GAME2) // 12-14: 직업 게임 두 번째
const JOBS = [...JOBS1, ...JOBS2]
const JOB_OF = Object.fromEntries([...Object.entries(JOB_GAME), ...Object.entries(JOB_GAME2)].map(([job, g]) => [g, job]))
const JOB_KO: Record<string, string> = {
  athlete: '운동선수', coach: '감독', police: '경찰', fire: '소방관', doctor: '의사', scientist: '과학자', chef: '요리사', office: '회사원',
  civil: '공무원', teacher: '선생님', dev: '개발자', lawyer: '변호사', idol: '아이돌', actor: '배우', youtuber: '유튜버', ceo: '사장',
}

type Feel = 'easy' | 'ok' | 'hard'
const FEELS: [Feel, string][] = [['easy', '😴 너무 쉬움'], ['ok', '👍 알맞음'], ['hard', '😵 너무 어려움']]
const FEEL_KO: Record<Feel, string> = { easy: '쉬움', ok: '알맞음', hard: '어려움' }
interface Rec { feel?: Feel; results: number[]; note?: string }
type Recs = Record<string, Rec>

const KEY = 'dgl:nanido'
const load = (): Recs => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Recs } catch { return {} } }
const save = (r: Recs) => { try { localStorage.setItem(KEY, JSON.stringify(r)) } catch { /* 무시 */ } }
const resultKo = (v: number) => (v % 1 ? `${Math.round((v - Math.floor(v)) * 200)}%` : ['실패', '성공', '대성공'][v] ?? String(v))
const nameOf = (g: string) => (JOB_OF[g] ? `${MINI_NAMES[g as MiniId]} (${JOB_KO[JOB_OF[g]] ?? JOB_OF[g]})` : MINI_NAMES[g as MiniId] ?? g)

export default function DifficultyLab() {
  const [recs, setRecs] = useState<Recs>(load)
  const [playing, setPlaying] = useState<string | null>(null)
  // 12-14 사용자: 대회처럼 하기 (준비 완료 → 다른 사람도 준비된 것처럼 1.5초 뒤 3·2·1 → 시작, 60초 지나면 저절로 시작)
  const [contestMode, setContestMode] = useState(false)
  const [ready, setReady] = useState({ mine: false, go: false, deadline: 0 })
  const start = (g: string) => { setReady({ mine: false, go: false, deadline: Date.now() + 60000 }); setPlaying(g) }
  useEffect(() => {
    if (!playing || !contestMode || ready.go) return
    const t = setTimeout(() => setReady((r) => ({ ...r, go: true })), ready.mine ? 1500 : Math.max(0, ready.deadline - Date.now()))
    return () => clearTimeout(t)
  }, [playing, contestMode, ready])
  const [asking, setAsking] = useState<{ game: string; result: number } | null>(null)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState('')
  const put = (game: string, patch: Partial<Rec>) => {
    const next = { ...recs, [game]: { ...recs[game], ...patch, results: patch.results ?? recs[game]?.results ?? [] } }
    setRecs(next); save(next)
  }
  const all = [...BOARD, ...JOBS]
  const done = all.filter((g) => recs[g]?.feel).length

  const summary = () => {
    const line = (g: string) => {
      const r = recs[g]
      return `- ${nameOf(g)}: ${r?.feel ? FEEL_KO[r.feel] : '안 함'}${r?.results.length ? ` (결과 ${r.results.map(resultKo).join(', ')})` : ''}${r?.note ? ` · ${r.note}` : ''}`
    }
    return `체감 난이도 (보통 기준, ${done}/${all.length})\n[판 미니게임]\n${BOARD.map(line).join('\n')}\n[직업 게임 1 (첫 승진)]\n${JOBS1.map(line).join('\n')}\n[직업 게임 2 (두 번째 승진)]\n${JOBS2.map(line).join('\n')}`
  }
  const copy = async () => {
    const text = summary()
    try { await navigator.clipboard.writeText(text); setCopied('복사했어요. Claude에게 붙여 넣어 주세요') } catch { setCopied('복사가 안 돼서 아래 글을 직접 골라 복사해 주세요') }
  }

  if (playing) {
    return (
      <MiniGame
        mini={{ game: playing as MiniId, playerId: 0, level: 1 }}
        guide={{ stat: '시험 페이지: 모두 보통 난이도', reward: '보상 없음' }}
        practiceLimit={contestMode ? 3 : Infinity}
        contest={contestMode ? '대회 연습 · 나 (다른 사람은 흉내)' : undefined}
        ready={contestMode ? { mine: ready.mine, go: ready.go, onReady: () => setReady((r) => ({ ...r, mine: true })), deadline: ready.deadline } : undefined}
        onFinish={(v) => { const g = playing; setPlaying(null); put(g, { results: [...(recs[g]?.results ?? []), v] }); setNote(recs[g]?.note ?? ''); setAsking({ game: g, result: v }) }}
      />
    )
  }

  const row = (g: string) => {
    const r = recs[g]
    return (
      <div key={g} className={`lab-row${r?.feel ? ` f-${r.feel}` : ''}`}>
        <span className="lab-name">{JOB_ICON[g] ? `${JOB_ICON[g]} ` : ''}{nameOf(g)}</span>
        <span className="lab-res">{r?.results.length ? r.results.map(resultKo).join(' · ') : ''}</span>
        <b className="lab-feel">{r?.feel ? FEEL_KO[r.feel] : ''}</b>
        <button className="small-btn" onClick={() => start(g)}>{r?.results.length ? '다시' : '하기'}</button>
      </div>
    )
  }

  return (
    <div className="lab">
      <div className="lab-card">
        <h1 className="jua">체감 난이도 시험</h1>
        <p className="muted">모든 게임이 게임 속 <b>'보통'</b> 난이도예요. 하나씩 해 보고, 끝나면 느낌을 골라 주세요. 연습은 몇 번이든 할 수 있어요. 고른 것은 이 기기에 저장돼요.</p>
        <label className="lab-contest"><input type="checkbox" checked={contestMode} onChange={(e) => setContestMode(e.target.checked)} /> 🏆 대회처럼 하기 <small>(준비 완료 → 3·2·1 → 시작, 60초 지나면 저절로 시작, 연습 3번)</small></label>
        <div className="lab-progress"><span style={{ width: `${(done / all.length) * 100}%` }} /><b>{done} / {all.length}</b></div>
        <h2 className="jua">판 미니게임</h2>
        {BOARD.map(row)}
        <h2 className="jua">직업 게임 1 (첫 승진)</h2>
        {JOBS1.map(row)}
        <h2 className="jua">직업 게임 2 (두 번째 승진) 🆕</h2>
        {JOBS2.map(row)}
        <button className="wide big" onClick={() => void copy()}>📋 결과 복사</button>
        {copied && <p className="note center">{copied}</p>}
        {copied && <textarea className="lab-text" readOnly value={summary()} onFocus={(e) => e.target.select()} />}
        <button className="wide ghost" onClick={() => { if (confirm('고른 것을 모두 지울까요?')) { setRecs({}); save({}) } }}>모두 지우기</button>
      </div>
      {asking && (
        <div className="sheet-backdrop">
          <div className="sheet">
            <h2 className="jua">{nameOf(asking.game)}</h2>
            <p>이번 결과: <b>{resultKo(asking.result)}</b> · 어땠어요?</p>
            <div className="lab-feels">
              {FEELS.map(([f, l]) => (
                <button key={f} className={`wide${recs[asking.game]?.feel === f ? ' on' : ''}`} onClick={() => { put(asking.game, { feel: f, note: note.trim() || undefined }); setAsking(null) }}>{l}</button>
              ))}
            </div>
            <input className="friend-input" value={note} maxLength={60} placeholder="한마디 (안 써도 돼요) 예: 시간이 너무 짧아요" onChange={(e) => setNote(e.target.value)} />
            <button className="wide ghost" onClick={() => setAsking(null)}>나중에 고르기</button>
          </div>
        </div>
      )}
    </div>
  )
}
