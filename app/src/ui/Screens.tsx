import { InstallButton } from './Install'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { APP_VERSION } from '../version'
import { Logo } from '../art/Art'
import { Character } from '../art/Character'
import type { Outfit } from '../engine/outfit'
import type { Difficulty, MapTheme } from '../engine/types'
import { THEMES, THEME_PICK } from './format'
import type { Profile, SaveSlot } from '../storage'
import { TitleScenery } from '../art/Scenery'
import { Dresser } from './Dresser'
import { Manual } from './Manual'

export type Speed = 'fast' | 'normal' | 'slow'
export interface SetupResult { name: string; ai: number; difficulty: Difficulty; outfit: Outfit; teams?: (0 | 1)[]; theme?: MapTheme }

// 왼쪽 위에 늘 같은 자리에 있는 뒤로 가기 버튼 (2026-10-22 사용자: 모든 화면에서)
// 폰의 뒤로 버튼·뒤로 쓸기(브라우저 뒤로)도 지금 보이는 '‹' 버튼과 똑같이 (2026-10-22)
// 화면에 '‹' 버튼이 있으면 그 동작을 하고 사이트에 머묾. 없으면(처음 화면·로그인한 메뉴) 원래대로 사이트를 떠남
let currentBack: (() => void) | null = null
let historyReady = false
function setupHistory() {
  if (historyReady || typeof window === 'undefined') return
  historyReady = true
  window.history.pushState({ dgl: true }, '')
  window.addEventListener('popstate', () => {
    if (!currentBack) return // 돌아갈 곳이 없으면 한 번 더 뒤로 가면 사이트를 떠남
    currentBack()
    window.history.pushState({ dgl: true }, '')
  })
}
// hidden: 버튼은 안 보이고 폰 뒤로 가기 키만 (12-11 게임 화면: 설정에 '메뉴로 나가기'가 있어 왼쪽 위 버튼은 뺌)
export function BackButton({ onClick, label = '뒤로 가기', hidden = false }: { onClick: () => void; label?: string; hidden?: boolean }) {
  const latest = useRef(onClick)
  latest.current = onClick
  useEffect(() => {
    setupHistory()
    const run = () => latest.current()
    currentBack = run
    return () => { if (currentBack === run) currentBack = null }
  }, [])
  if (hidden) return null
  return (
    <button className="back-fab" onClick={onClick} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  )
}

// onBack이 있으면 왼쪽 위에 뒤로 가기 버튼. foot = 카드 밖 화면 맨 아래 (처음 화면의 설명서·설치·버전)
export function Frame({ children, onBack, foot }: { children: ReactNode; onBack?: () => void; foot?: ReactNode }) {
  return (
    <div className={`setup${onBack ? ' has-back' : ''}`}>
      <TitleScenery />
      {onBack && <BackButton onClick={onBack} />}
      <div className="setup-card">{children}</div>
      {foot && <div className="title-foot">{foot}</div>}
    </div>
  )
}

// 처음 화면: 로그인 / 회원가입 (온라인 계정) / 로그인 없이 / 설명서
// 구글로 처음 들어온 사람: 게임 안 이름(닉네임) 정하기 (2026-10-29)
export function NickScreen({ onDone, onBack }: { onDone: (nick: string) => Promise<void>; onBack: () => void }) {
  const [nick, setNick] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async () => {
    if (!nick.trim()) { setErr('닉네임을 적어 주세요'); return }
    setBusy(true)
    try { await onDone(nick.trim()) } catch { setBusy(false); setErr('잠시 뒤 다시 해 주세요') }
  }
  return (
    <Frame onBack={onBack}>
      <h2 className="jua center">반가워요!</h2>
      <p className="center">게임 안에서 쓸 이름을 정해 주세요</p>
      <form className="login-form" onSubmit={(e) => { e.preventDefault(); void submit() }}>
        <label className="field"><span>닉네임 (8자까지)</span><input value={nick} maxLength={8} autoFocus onChange={(e) => setNick(e.target.value)} /></label>
        {err && <p className="bad">{err}</p>}
        <button className="wide big" disabled={busy}>{busy ? '저장 중…' : '시작하기'}</button>
      </form>
    </Frame>
  )
}

export function TitleScreen({ notice, gameNotice, onAuth, onGuest, onAdmin }: { notice?: string; gameNotice?: string; onAuth: (mode: 'login' | 'join') => void; onGuest: () => void; onAdmin: () => void }) {
  const [manual, setManual] = useState(false)
  return (
    // 12-01 사용자: 설명서·설명 문장·버전이 화면을 너무 차지함 → 설명 문장은 빼고, 설명서·설치·버전은 화면 맨 아래 작은 한 줄로
    <Frame foot={<><div className="menu-links"><button className="wide ghost" onClick={() => setManual(true)}>게임 설명서</button><InstallButton /></div><span className="foot-ver"><p className="app-version">버전 {APP_VERSION}</p><button className="admin-gear" aria-label="관리자 설정" title="관리자" onClick={onAdmin}>⚙</button></span></>}>
      {/* 관리자 톱니: 오른쪽 위에 떠 있으면 뜻 모를 회색 점 같아서 맨 아래 버전 옆으로 (12-01 실사이트 시험) */}
      <div className="title-logo"><Logo size={340} /></div>
      {gameNotice && <p className="game-notice">📢 {gameNotice}</p>}
      {notice && <p className="bad center">{notice}</p>}
      <button className="wide big" onClick={() => onAuth('login')}>로그인</button>
      <button className="wide secondary" onClick={() => onAuth('join')}>회원가입</button>
      <button className="wide secondary" onClick={onGuest}>로그인 없이 하기 (이 기기에만 저장)</button>
      {manual && <Manual onClose={() => setManual(false)} />}
    </Frame>
  )
}

// 메뉴: 이어 하기 / 새로 하기
export function MenuScreen({ profile, slot, onContinue, onNew, onOnline, onLogout, onDress, onAccount, onRank }: {
  profile: Profile | null; slot: SaveSlot | null; onContinue: () => void; onNew: () => void; onOnline: () => void; onLogout: () => void; onDress: () => void; onAccount: () => void; onRank: () => void
}) {
  const [manual, setManual] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const st = slot?.state
  const p0 = st?.players[0]
  return (
    // 12-03 사용자: 로그인한 뒤에도 버전이 보이게 → 처음 화면처럼 맨 아래 작은 줄
    <Frame onBack={profile ? undefined : onLogout} foot={<span className="foot-ver"><p className="app-version">버전 {APP_VERSION}</p></span>}>
      {/* 12-02 사용자: 메뉴(로그인 뒤)에선 공지 없이 그 자리까지 로고를 크게 (공지는 처음 화면에서 이미 봄) */}
      {/* 12-14 사용자: 그림 폭을 아래 버튼들과 같게 */}
      <div className="title-logo menu-logo"><Logo size={1000} /></div>
      <div className="menu-hello">
        {profile && <Character outfit={profile.outfit} size={36} />}
        <div>
          <b className="jua">{profile ? `${profile.nick}님, 어서 오세요` : '손님 모드'}</b>
          {!profile && <p className="muted">게임은 이 기기에만 저장돼요</p>}{/* 12-11 사용자: 로그인했을 땐 '구글 계정 · 게임은 계정에 자동 저장돼요' 줄 뺌 */}
        </div>
      </div>
      {/* 12-14 사용자: 버튼들은 글씨·높이를 줄이고 아래로 모아, 로고 그림과 '이어 하기' 사이를 넓게 */}
      <div className="menu-btns">
      {st && p0 && (
        <button className="wide big" onClick={onContinue}>
          이어 하기
          <span className="btn-sub">{st.stages[st.stageIdx].name} 단계 · {new Date(slot!.savedAt).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' })} 저장</span>
        </button>
      )}
      {confirm ? (
        <div className="note">
          <p>새 게임을 시작하면 지금 저장된 게임은 지워져요. 새로 할까요?</p>
          <div className="row"><button className="grow" onClick={onNew}>새로 하기</button><button className="grow" onClick={() => setConfirm(false)}>취소</button></div>
        </div>
      ) : (
        <button className={`wide ${st ? 'secondary' : 'big'}`} onClick={() => (st ? setConfirm(true) : onNew())}>혼자 하기</button>
      )}
      <button className="wide secondary" onClick={onOnline}>🌐 온라인으로 하기</button>
      <button className="wide secondary" onClick={onRank}>🏆 랭킹</button>
      {profile && <button className="wide secondary" onClick={onDress}>캐릭터 꾸미기</button>}
      </div>
      {/* 작은 버튼은 한 줄에 모아 폰 한 화면에 메뉴가 다 보이게 (2026-11-29 사용자) */}
      <div className="menu-links">
        {profile && <button className="wide ghost" onClick={onAccount}>내 계정</button>}
        <button className="wide ghost" onClick={() => setManual(true)}>게임 설명서</button>
        {/* 손님은 왼쪽 위 뒤로 화살표가 처음 화면으로 (12-01: 같은 일을 하는 '처음 화면으로'가 둘이었음) */}
        {profile && <button className="wide ghost" onClick={onLogout}>로그아웃</button>}
        <InstallButton />
      </div>
      {manual && <Manual onClose={() => setManual(false)} />}
    </Frame>
  )
}

function Choice<T extends string | number | boolean>({ value, options, onChange, tight = false }: { value: T; options: [T, string][]; onChange: (v: T) => void; tight?: boolean }) {
  return (
    <div className={`seg${tight ? ' tight' : ''}`}>
      {options.map(([v, l]) => (
        <button key={String(v)} className={v === value ? 'on' : ''} aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  )
}

// 새 게임 설정 (+ 캐릭터 꾸미기)
export function SetupScreen({ defaultName, outfit: initialOutfit, onStart, onBack, onOutfit }: {
  defaultName: string; outfit: Outfit; onStart: (o: SetupResult) => void; onBack: () => void; onOutfit: (o: Outfit) => void
}) {
  const [name, setName] = useState(defaultName)
  const [ai, setAi] = useState(3)
  const [difficulty, setDifficulty] = useState<Difficulty>('normal')
  const [outfit, setOutfit] = useState(initialOutfit)
  const [dress, setDress] = useState(false)
  const [manual, setManual] = useState(false)
  // 12-02 사용자: 한 기기에서 여럿이 하는 것은 없앰 → 늘 나 1명 + AI 1~3명
  const aiCount = ai
  // 팀전 (4명일 때 = AI 3명): 자리마다 A/B, 처음엔 번갈아 (2026-10-21)
  const [teamOn, setTeamOn] = useState(false)
  const [theme, setTheme] = useState<MapTheme | ''>('')
  const four = aiCount === 3
  const seatNames = [name || '나', ...Array.from({ length: aiCount }, (_, i) => `AI ${i + 1}`)]
  const teams: (0 | 1)[] = [0, 1, 0, 1] // 나·AI 2 = A팀, AI 1·AI 3 = B팀
  return (
    <Frame onBack={onBack}>
      <div className="setup-head">
        <h1 className="jua">혼자 하기</h1>
        <button className="ghost-btn" onClick={() => setManual(true)}>설명서</button>
      </div>
      <div className="setup-me">
        <button className="me-preview" onClick={() => setDress(true)} aria-label="캐릭터 꾸미기">
          <Character outfit={outfit} size={56} />
          <span>꾸미기</span>
        </button>
        <label className="field grow"><span>내 이름</span><input value={name} maxLength={8} onChange={(e) => setName(e.target.value)} /></label>
      </div>
      <div className="field"><span>AI 수</span>
        <Choice value={aiCount} options={[[1, '1명'], [2, '2명'], [3, '3명']]} onChange={setAi} />
      </div>
      {four && (
        <div className="field"><span>팀전 (2 대 2, 팀 점수 합계로 승부)</span>
          <Choice value={teamOn} options={[[false, '각자'], [true, '팀전']]} onChange={setTeamOn} />
          {/* 12-02 사용자: 혼자 하기라 나 빼고 다 AI → 팀 고르는 칸은 없애고 정해진 팀만 보여 줌 */}
          {/* 12-04 사용자: AI 번호 대신 '나 + AI vs AI 2명'처럼 짧게 */}
          {teamOn && <p className="note center">{seatNames[0]} + AI vs AI 2명</p>}
        </div>
      )}
      {THEME_PICK && <div className="field"><span>판 테마 (계절 미니게임·사건이 나와요)</span>
        <Choice value={theme} options={THEMES} onChange={setTheme} tight />
      </div>}
      <div className="field"><span>AI 난이도</span>
        <Choice value={difficulty} options={[['normal', '보통'], ['hard', '어려움']]} onChange={setDifficulty} />
      </div>
      <button className="wide big" onClick={() => onStart({ name, ai: aiCount, difficulty, outfit, teams: four && teamOn ? teams : undefined, theme: THEME_PICK ? theme || undefined : undefined })}>게임 시작</button>
      {/* 뒤로는 왼쪽 위 화살표 하나만 (12-02: 로그인 화면과 같게) */}
      {dress && <Dresser value={outfit} onChange={(o) => { setOutfit(o); onOutfit(o) }} onDone={() => setDress(false)} />}
      {manual && <Manual onClose={() => setManual(false)} />}
    </Frame>
  )
}
