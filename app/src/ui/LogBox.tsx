// 아래쪽 기록 창 (2026-10-21 사용자, 게임 채팅창처럼 탭): 진행(게임 기록) · 채팅(온라인 사람끼리)
// 늘 보이고, 줄 부분을 누르면 1줄 ↔ 5줄. 채팅은 온라인에서만. 전체 탭은 없앰 (2026-10-21 사용자)
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { GameState, LogEntry } from '../engine/types'
import type { ChatMsg } from '../online/Online'

const CHAT_MAX = 60
// 12-14 사용자: 줄 전체를 초록·빨강으로 칠하지 않고, 늘고 준 숫자만 색 (같이 놀았다 (행복 +3) → '행복 +3'만 초록). 나머지 글은 검정
const NUM = /(?<=^|[\s(\[,·])((?:(?:행복|체력|지력|매력|호감도|운세 포인트|팀 점수|점수) )?[+-]\d+(?:,\d{3})*(?:\.\d+)?(?:만|%p|%|점|칸|배)?)/g
export function paintNums(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(NUM)) {
    const i = m.index ?? 0
    if (i > last) out.push(text.slice(last, i))
    const up = !m[0].includes('-') // 이름 없이 '-300만'이면 줄어든 것
    out.push(<span key={i} className={up ? 'num-up' : 'num-down'}>{m[0]}</span>)
    last = i + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
type Tab = 'log' | 'chat'
type Line = { key: string; kind: 'log'; l: LogEntry } | { key: string; kind: 'chat'; c: ChatMsg }

// hold: 룰렛처럼 결과를 아직 보여 주면 안 될 때 기록을 잠깐 멈춤 (2026-10-22: 룰렛 전에 '불합격'이 먼저 보였음)
export function LogBox({ game, chat, onSend, hold = false }: { game: GameState; chat?: ChatMsg[]; onSend?: (text: string) => boolean; hold?: boolean }) {
  const online = !!onSend
  const [open, setOpen] = useState(() => { try { return localStorage.getItem('dgl:logOpen') === '1' } catch { return false } })
  const [tab, setTab] = useState<Tab>('log')
  const [text, setText] = useState('')
  const [unread, setUnread] = useState(0)
  const toggle = () => { const v = !open; setOpen(v); try { localStorage.setItem('dgl:logOpen', v ? '1' : '0') } catch { /* 무시 */ } }

  // 채팅 탭이 아닐 때 새 채팅이 오면 탭에 숫자
  const chatLen = chat?.length ?? 0
  useEffect(() => { if (tab !== 'chat' && chatLen) setUnread((u) => u + 1) }, [chatLen]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (tab === 'chat') setUnread(0) }, [tab])

  const frozen = useRef<Line[]>([])
  const logLines: Line[] = hold ? frozen.current : game.log.slice(-5).map((l, i) => ({ key: `t${game.logCount}-${i}`, kind: 'log', l }))
  if (!hold) frozen.current = logLines
  const lines: Line[] = tab === 'log' ? logLines
    : (chat ?? []).slice(-5).map((c) => ({ key: `c${c.id}`, kind: 'chat', c }))
  const shown = open ? lines : lines.slice(-1)
  const send = () => { if (onSend?.(text)) setText('') }
  const name = (id: number | null) => (id === null ? null : game.players[id])
  return (
    <div className={`logbox${open ? ' open' : ''}`}>
      {open && online && (
        <div className="logbox-tabs" role="tablist">
          {([['log', '진행'], ['chat', '채팅']] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k === 'chat' && unread > 0 && tab !== 'chat' ? <em>{unread}</em> : null}</button>
          ))}
        </div>
      )}
      <button className="logbox-lines" onClick={toggle} aria-label={open ? '기록 줄이기' : '기록 크게 보기'}>
        {shown.length === 0 && <div className="muted">{tab === 'chat' ? '아직 채팅이 없어요' : ''}</div>}
        {shown.map((x) => x.kind === 'log' ? (
          <div key={x.key} className={`log-${x.l.tone}`}>
            {name(x.l.playerId) && <b style={{ color: name(x.l.playerId)!.color }}>{name(x.l.playerId)!.name} </b>}{paintNums(x.l.text)}
          </div>
        ) : (
          <div key={x.key} className="chat-line">
            <b style={{ color: x.c.player !== null ? game.players[x.c.player]?.color : undefined }}>[{x.c.name}]</b> {x.c.text}
          </div>
        ))}
        {/* 12-11 사용자: ▲▼ 표시는 뺌 (기록 줄을 누르면 커지고 작아지니) */}
      </button>
      {open && online && tab === 'chat' && (
        <form className="logbox-input" onSubmit={(e) => { e.preventDefault(); send() }}>
          <input value={text} maxLength={CHAT_MAX} placeholder="채팅 (60자까지)" aria-label="채팅 쓰기" onChange={(e) => setText(e.target.value)} />
          <button type="submit" disabled={!text.trim()}>보내기</button>
        </form>
      )}
    </div>
  )
}
