// 친구·알림·방 초대 (12-14 사용자, A안: 친구에게만 초대)
// - 🔔 알림 버튼(오른쪽 위): 받은 친구 신청·방 초대를 수락/거절, 내가 보낸 것의 결과
// - 친구 탭: 닉네임으로 찾아 친구 신청, 친구 목록·끊기
// - 대기실: 친구 초대 버튼 (InviteFriends)
// 새 알림은 서버가 바로 보내 주고(watchAlerts), 혹시 놓쳐도 30초마다·화면으로 돌아올 때 다시 읽음
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  answerAlert, askFriend, client, cutFriend, findPlayers, friendsOf, inviteFriend, loadAlerts, parse, playerNames, setPlayer, watchAlerts,
  type Alert, type Friend, type Me, type PlayerCard, type Room, type Seat,
} from './client'
import type { Outfit } from '../engine/outfit'

// 내 알림 목록을 늘 새로 (여러 화면이 같이 씀)
function useAlerts(me: Me) {
  const [alerts, setAlerts] = useState<Alert[] | null>(null)
  const reload = useCallback(() => { void loadAlerts().then((a) => { if (a) setAlerts(a) }) }, [])
  useEffect(() => {
    reload()
    const stop = watchAlerts(reload)
    const t = setInterval(reload, 30000)
    const onVis = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', onVis)
    return () => { stop(); clearInterval(t); document.removeEventListener('visibilitychange', onVis) }
  }, [reload, me.userId])
  return { alerts: alerts ?? [], loaded: alerts !== null, reload }
}

// 친구 목록 (이름은 명부의 지금 닉네임으로 바꿔 보여 줌)
function useFriends(alerts: Alert[], me: Me): Friend[] {
  const base = friendsOf(alerts, me)
  const key = base.map((f) => f.userId).join(',')
  const [names, setNames] = useState<Record<string, string>>({})
  useEffect(() => { if (key) void playerNames(key.split(',')).then(setNames) }, [key])
  return base.map((f) => ({ ...f, name: names[f.userId] ?? f.name }))
}

// 내가 보낸 것의 결과를 '확인'했는지 (이 기기에 기억)
const SEEN_KEY = 'dgl:alertSeen'
// 같은 사람에게 다시 신청하면 id가 같아서 바뀐 시각까지 (12-16)
const seenKey = (a: Alert) => `${a.id}@${a.updatedAt}`
const loadSeen = (): string[] => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]') as string[] } catch { return [] } }
const saveSeen = (ids: string[]) => { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-200))) } catch { /* 무시 */ } }

// 초대받은 방에 들어갈 수 있는지 (시작했거나 닫혔거나 꽉 찼으면 안 됨)
async function canEnter(a: Alert, me: Me): Promise<string | null> {
  if (!a.roomId) return '방을 찾지 못했어요'
  const r = await client.models.Room.get({ id: a.roomId }).catch(() => null)
  const room = r?.data
  if (!room || room.status === 'ended') return '방이 닫혔어요'
  if (room.status === 'playing') return '이미 게임을 시작한 방이에요'
  const seats = parse<Seat[]>(room.seats, [])
  if (!seats.some((s) => s.userId === me.userId) && !seats.some((s) => s.kind === 'open')) return '자리가 꽉 찼어요'
  return null
}

export function SocialBell({ me, outfit, onJoinRoom }: { me: Me; outfit: Outfit; onJoinRoom: (roomId: string) => void }) {
  const { alerts, loaded, reload } = useAlerts(me)
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(loadSeen)
  const [toast, setToast] = useState<Alert | null>(null)
  const [msg, setMsg] = useState('')
  // 친구 찾기 명부에 내 이름·옷 올리기 (닉네임·옷이 바뀌면 다시)
  const outfitKey = JSON.stringify(outfit)
  useEffect(() => { void setPlayer(me, outfit) }, [me.userId, me.nick, outfitKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const incoming = alerts.filter((a) => a.toId === me.userId && a.status === 'wait')
  // 보낸 것의 결과: 수락·거절된 것 중 아직 확인 안 한 것 (친구 수락은 친구 탭에 남으니 한 번만 알림)
  const results = alerts.filter((a) => a.fromId === me.userId && a.status !== 'wait' && !seen.includes(a.id) && !seen.includes(seenKey(a)))
  const count = incoming.length + results.length

  // 새로 온 알림은 화면 위에 잠깐 띄움 (처음 불러온 것은 띄우지 않음)
  const known = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!loaded) return // 12-16: 알림이 0개일 때 온 첫 알림이 안 떴음
    const ids = new Set(incoming.map((a) => a.id + a.createdAt))
    if (known.current) {
      const fresh = incoming.find((a) => !known.current!.has(a.id + a.createdAt))
      if (fresh) setToast(fresh)
    }
    known.current = ids
  }, [alerts, loaded]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 12000); return () => clearTimeout(t) }, [toast])

  const answer = async (a: Alert, yes: boolean) => {
    setToast(null); setMsg('')
    if (yes && a.kind === 'invite') {
      const why = await canEnter(a, me)
      if (why) { await answerAlert(a, false).catch(() => null); setMsg(why); reload(); return }
    }
    const saved = await answerAlert(a, yes).catch(() => null)
    reload()
    if (!saved) { setOpen(true); setMsg('처리하지 못했어요. 잠시 뒤 다시 해 주세요'); return } // 12-16: 실패해도 '친구가 됐어요'가 나왔음
    if (yes && a.kind === 'invite' && a.roomId) { setOpen(false); onJoinRoom(a.roomId) }
    if (yes && a.kind === 'friend') setMsg(`${a.fromName ?? '친구'}님과 친구가 됐어요`)
  }
  const confirmResult = (a: Alert) => {
    const next = [...seen, seenKey(a)]
    setSeen(next); saveSeen(next)
  }

  return (
    <>
      <button className="bell-fab" onClick={() => { setOpen(true); setMsg('') }} aria-label={`알림${count ? ` ${count}개` : ''}`} title="알림·친구">
        <span aria-hidden="true">🔔</span>
        {count > 0 && <b className="bell-count">{count > 9 ? '9+' : count}</b>}
      </button>
      {toast && !open && (
        <div className="alert-toast" role="status">
          <p><b>{toast.fromName ?? '누군가'}</b>님이 {toast.kind === 'invite' ? <>방에 초대했어요 <span className="muted">(방 {toast.roomCode})</span></> : '친구 신청을 했어요'}</p>
          <div className="row">
            <button className="grow" onClick={() => void answer(toast, true)}>수락</button>
            <button className="grow secondary" onClick={() => void answer(toast, false)}>거절</button>
          </div>
        </div>
      )}
      {open && (
        <SocialSheet me={me} alerts={alerts} incoming={incoming} results={results} msg={msg}
          onAnswer={(a, y) => void answer(a, y)} onConfirm={confirmResult} reload={reload} onClose={() => setOpen(false)} />
      )}
    </>
  )
}

function SocialSheet({ me, alerts, incoming, results, msg, onAnswer, onConfirm, reload, onClose }: {
  me: Me; alerts: Alert[]; incoming: Alert[]; results: Alert[]; msg: string
  onAnswer: (a: Alert, yes: boolean) => void; onConfirm: (a: Alert) => void; reload: () => void; onClose: () => void
}) {
  const [tab, setTab] = useState<'alerts' | 'friends'>(incoming.length || results.length ? 'alerts' : 'friends')
  const friends = useFriends(alerts, me)
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet social-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 className="jua">{tab === 'alerts' ? '알림' : '친구'}</h2>
          <button className="x" onClick={onClose}>닫기</button>
        </div>
        <div className="seg">
          <button className={tab === 'alerts' ? 'on' : ''} onClick={() => setTab('alerts')}>알림{incoming.length + results.length ? ` ${incoming.length + results.length}` : ''}</button>
          <button className={tab === 'friends' ? 'on' : ''} onClick={() => setTab('friends')}>친구 {friends.length}</button>
        </div>
        {msg && <p className="note center">{msg}</p>}
        {tab === 'alerts' ? (
          <div className="alert-list">
            {!incoming.length && !results.length && <p className="muted center">새 알림이 없어요</p>}
            {incoming.map((a) => (
              <div key={a.id} className="alert-item">
                <p><b>{a.fromName ?? '누군가'}</b>님이 {a.kind === 'invite' ? <>방에 초대했어요 <span className="muted">(방 {a.roomCode})</span></> : '친구 신청을 했어요'}</p>
                <div className="row">
                  <button className="grow" onClick={() => onAnswer(a, true)}>수락</button>
                  <button className="grow secondary" onClick={() => onAnswer(a, false)}>거절</button>
                </div>
              </div>
            ))}
            {results.map((a) => (
              <div key={a.id} className="alert-item done">
                <p><b>{a.toName ?? '친구'}</b>님이 {a.kind === 'invite' ? '방 초대를' : '친구 신청을'} {a.status === 'yes' ? '수락했어요' : '거절했어요'}</p>
                <button className="small-btn" onClick={() => onConfirm(a)}>확인</button>
              </div>
            ))}
          </div>
        ) : (
          <Friends me={me} alerts={alerts} friends={friends} reload={reload} />
        )}
      </div>
    </div>
  )
}

function Friends({ me, alerts, friends, reload }: { me: Me; alerts: Alert[]; friends: Friend[]; reload: () => void }) {
  const [q, setQ] = useState('')
  const [found, setFound] = useState<PlayerCard[] | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [cut, setCut] = useState<string | null>(null) // 끊기 확인 중인 친구
  const search = async () => {
    setMsg('')
    if (!q.trim()) { setMsg('닉네임을 적어 주세요'); return }
    setBusy(true)
    const r = await findPlayers(me, q)
    setBusy(false)
    if (typeof r === 'string') { setMsg(r); return }
    setFound(r)
  }
  const ask = async (p: PlayerCard) => {
    setBusy(true)
    const e = await askFriend(me, p, alerts)
    setBusy(false)
    setMsg(e ?? `${p.name}님에게 친구 신청을 보냈어요`)
    reload()
  }
  const sent = new Set(alerts.filter((a) => a.kind === 'friend' && a.fromId === me.userId && a.status === 'wait').map((a) => a.toId))
  const friendIds = new Set(friends.map((f) => f.userId))
  return (
    <div className="friends">
      <div className="row">
        <input className="grow friend-input" value={q} maxLength={12} placeholder="닉네임으로 찾기" aria-label="친구 닉네임"
          onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void search() }} />
        <button disabled={busy} onClick={() => void search()}>찾기</button>
      </div>
      {msg && <p className="muted center">{msg}</p>}
      {found && (
        <div className="alert-list">
          {!found.length && <p className="muted center">그 닉네임으로 시작하는 사람이 없어요</p>}
          {found.map((p) => (
            <div key={p.userId} className="alert-item done">
              <p><b>{p.name}</b></p>
              {friendIds.has(p.userId) ? <span className="muted">친구</span>
                : sent.has(p.userId) ? <span className="muted">신청함</span>
                : <button className="small-btn" disabled={busy} onClick={() => void ask(p)}>친구 신청</button>}
            </div>
          ))}
        </div>
      )}
      <h3 className="jua">내 친구</h3>
      {!friends.length && <p className="muted center">아직 친구가 없어요. 닉네임으로 찾아 신청해 보세요</p>}
      <div className="alert-list">
        {friends.map((f) => (
          <div key={f.userId} className="alert-item done">
            <p><b>{f.name}</b></p>
            {cut === f.userId ? (
              <span className="row">
                <button className="small-btn" onClick={() => { setCut(null); void cutFriend(alerts, f.userId).then(reload) }}>끊기</button>
                <button className="small-btn secondary" onClick={() => setCut(null)}>취소</button>
              </span>
            ) : <button className="small-btn ghost" onClick={() => setCut(f.userId)}>친구 끊기</button>}
          </div>
        ))}
      </div>
    </div>
  )
}

// 대기실: 친구 초대 (A안: 친구에게만). 이미 방에 있는 친구는 '방에 있음'
export function InviteFriends({ me, room }: { me: Me; room: Room }) {
  const { alerts, loaded, reload } = useAlerts(me)
  const [open, setOpen] = useState(false)
  const [err, setErr] = useState('')
  const [sending, setSending] = useState<string | null>(null) // 보내는 중인 친구 (두 번 누르기 막기)
  const friends = useFriends(alerts, me)
  const seats = parse<Seat[]>(room.seats, [])
  const full = !seats.some((s) => s.kind === 'open')
  const invites = alerts.filter((a) => a.kind === 'invite' && a.fromId === me.userId && a.roomId === room.id).sort((x, y) => x.createdAt.localeCompare(y.createdAt))
  const stateOf = (f: Friend) => {
    if (seats.some((s) => s.userId === f.userId)) return '방에 있음'
    const mine = invites.filter((x) => x.toId === f.userId); const a = mine[mine.length - 1]
    return a ? (a.status === 'wait' ? '초대함' : a.status === 'yes' ? '수락함' : '거절함') : null
  }
  const send = async (f: Friend) => {
    setErr(''); setSending(f.userId)
    const e = await inviteFriend(f, room)
    setSending(null)
    if (e) setErr(e)
    reload()
  }
  return (
    <>
      <button className="wide secondary" onClick={() => setOpen(true)}>👋 친구 초대</button>
      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet social-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h2 className="jua">친구 초대</h2>
              <button className="x" onClick={() => setOpen(false)}>닫기</button>
            </div>
            {full && <p className="note center">빈자리가 없어요. 자리를 비워야 들어올 수 있어요</p>}
            {err && <p className="bad center">{err}</p>}
            {!loaded && <p className="muted center">불러오는 중…</p>}
            {loaded && !friends.length && <p className="muted center">아직 친구가 없어요. 메뉴의 🔔 → 친구에서 닉네임으로 찾아 신청해요</p>}
            <div className="alert-list">
              {friends.map((f) => {
                const st = stateOf(f)
                return (
                  <div key={f.userId} className="alert-item done">
                    <p><b>{f.name}</b>{st && <span className="muted"> · {st}</span>}</p>
                    {st !== '방에 있음' && <button className="small-btn" disabled={full || st === '초대함' || sending !== null} onClick={() => void send(f)}>{st === '초대함' ? '보냄' : '초대'}</button>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
