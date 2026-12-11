// 혼자 하기 랭킹 (12-11 사용자): 결산 화면의 '랭킹 등록' 버튼 + 메뉴의 '랭킹' 창
// AWS 코드는 커서 누를 때만 내려받음 (account/api)
import { useEffect, useState } from 'react'
import { jobOf, scoreOf } from '../engine/game'
import type { GameState } from '../engine/types'
import { Sheet } from './Sheets'

const api = () => import('../account/api')
type Ranks = Awaited<ReturnType<Awaited<ReturnType<typeof api>>['loadRanks']>>
type Row = Exclude<Ranks, string>['top'][number]

const tags = (r: Row) => [r.difficulty === 'hard' ? '어려움' : '보통', `AI ${r.ai ?? 0}명`, r.teams ? '팀전' : '', r.place ? `판 ${r.place}위` : ''].filter(Boolean).join(' · ')

// 결산 화면: 사람이 혼자(AI와) 끝까지 한 판만. 로그인 안 했으면 안내만
export function RankSubmit({ s, login, onShow }: { s: GameState; login: boolean; onShow: () => void }) {
  const [state, setState] = useState<'idle' | 'busy' | 'new' | 'lower' | string>('idle')
  const me = s.players.find((p) => p.human)
  if (!me) return null
  if (!login) return <p className="center muted rank-note">🏆 로그인하면 이 점수를 랭킹에 올릴 수 있어요</p>
  const submit = async () => {
    setState('busy')
    const sorted = [...s.players].map((p) => ({ p, t: scoreOf(s, p).total })).sort((a, b) => b.t - a.t)
    const sc = scoreOf(s, me)
    const r = await (await api()).submitRank({
      score: sc.total, assetScore: sc.assetScore, happy: sc.happy, awardScore: sc.awardScore,
      job: jobOf(me)?.name ?? '백수', difficulty: s.settings.difficulty, ai: s.players.length - 1, teams: !!s.settings.teams,
      place: sorted.findIndex((x) => x.p.id === me.id) + 1,
    }).catch(() => '등록하지 못했어요')
    setState(r)
  }
  if (state === 'new' || state === 'lower') {
    return (
      <div className="rank-done">
        <p className="center">{state === 'new' ? `🏆 ${s.settings.difficulty === 'hard' ? '어려움' : '보통'} 랭킹에 올렸어요!` : `${s.settings.difficulty === 'hard' ? '어려움' : '보통'}의 예전 기록이 더 높아서 그대로 뒀어요`}</p>
        <button className="wide secondary" onClick={onShow}>랭킹 보기</button>
      </div>
    )
  }
  return (
    <>
      {state !== 'idle' && state !== 'busy' && <p className="center bad">{state}</p>}
      <button className="wide big rank-btn" disabled={state === 'busy'} onClick={() => void submit()}>{state === 'busy' ? '올리는 중…' : `🏆 랭킹 등록 (${scoreOf(s, me).total}점)`}</button>
    </>
  )
}

// 랭킹 창: 위 50명 + 내 최고 기록·내 순위. admin이면 지우기 버튼
const TABS: ['all' | 'hard' | 'normal', string][] = [['all', '전체'], ['hard', '어려움'], ['normal', '보통']]
export function RankBoard({ onClose, admin = false }: { onClose: () => void; admin?: boolean }) {
  const [tab, setTab] = useState<'all' | 'hard' | 'normal'>('all') // 12-11 사용자: 전체·어려움·보통 골라 보기
  const [data, setData] = useState<Ranks | null>(null)
  const load = () => { setData(null); void api().then((a) => a.loadRanks(tab, 50)).then(setData).catch(() => setData('랭킹을 불러오지 못했어요')) }
  useEffect(load, [tab]) // eslint-disable-line react-hooks/exhaustive-deps
  const del = async (r: Row) => {
    if (!confirm(`${r.name} ${r.score}점 기록을 지울까요?`)) return
    const e = await (await api()).deleteRank(r.userId)
    if (e) alert(e); else load()
  }
  return (
    <Sheet title="🏆 랭킹" onClose={onClose} className="rank-sheet">
      <div className="seg rank-tabs">{TABS.map(([v, l]) => <button key={v} className={tab === v ? 'on' : ''} aria-pressed={tab === v} onClick={() => setTab(v)}>{l}</button>)}</div>
      <p className="muted center">{tab === 'all' ? '보통·어려움을 합친 순위예요. 한 사람당 더 높은 기록 하나만 보여요' : `${tab === 'hard' ? '어려움' : '보통'}으로 끝까지 간 기록이에요. 한 사람당 최고 점수 하나만 올라가요`}</p>
      {data === null && <p className="center muted">불러오는 중…</p>}
      {typeof data === 'string' && <p className="center bad">{data}</p>}
      {data && typeof data !== 'string' && <>
        {data.mine && (
          <div className="rank-mine">
            내 최고 <b className="jua">{data.mine.score}점</b>{data.myPlace ? <> · <b className="jua">{data.myPlace}위</b></> : null}
          </div>
        )}
        {data.top.length === 0 && <p className="center muted">아직 등록된 기록이 없어요. 첫 번째가 되어 보세요!</p>}
        <ol className="rank-list">
          {data.top.map((r, i) => (
            <li key={r.userId} className={data.mine && r.userId.split('#')[0] === data.mine.userId.split('#')[0] ? 'me' : ''}>
              <b className="jua rank-no">{['🥇', '🥈', '🥉'][i] ?? i + 1}</b>
              <div className="rank-who">
                <b>{r.name}</b> <span className="muted">{r.job}</span>
                <div className="muted small">재산 {r.assetScore} · 행복 {r.happy} · 상 {r.awardScore} · {tags(r)}</div>
              </div>
              <b className="jua rank-score">{r.score}점</b>
              {admin && <button className="ghost small" onClick={() => void del(r)}>지우기</button>}
            </li>
          ))}
        </ol>
      </>}
    </Sheet>
  )
}
