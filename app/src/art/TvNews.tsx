// TV 속보 (12-11 사용자): 한 바퀴가 끝날 때 크게 움직인 주식 뉴스·집값 급등·폭락을 TV로 보여 줌. 여러 개면 차례로
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { TvNews as News } from '../engine/types'
import { sfx } from '../sound'

const INK = '#2A2118'
const SHOW_MS = 5500

function Anchor() {
  return (
    <svg viewBox="0 0 60 64" className="tv-anchor" aria-hidden="true">
      <path d="M8 64 q0 -20 22 -22 q22 2 22 22z" fill="#2F4A7A" stroke={INK} strokeWidth="1.6" />
      <path d="M24 43 l6 9 l6 -9z" fill="#fff" stroke={INK} strokeWidth="1" />
      <path d="M30 46 l-2 4 l2 10 l2 -10z" fill="#C2453A" stroke={INK} strokeWidth=".8" />
      <rect x="26" y="34" width="8" height="8" fill="#F6D2B0" />
      <circle cx="30" cy="24" r="12" fill="#F6D2B0" stroke={INK} strokeWidth="1.6" />
      <path d="M18 23 q0 -13 12 -13 q13 0 12 13 q-3 -7 -12 -7 q-8 0 -12 7z" fill="#3B2A1E" stroke={INK} strokeWidth="1.2" />
      <circle cx="25.5" cy="25" r="1.4" fill={INK} /><circle cx="34.5" cy="25" r="1.4" fill={INK} />
      <ellipse cx="30" cy="31" rx="2.6" ry="1.4" fill="#8E2F27" className="tv-mouth" />
      <rect x="0" y="56" width="60" height="8" fill="#C99A62" stroke={INK} strokeWidth="1.4" />
    </svg>
  )
}

function Chart({ up }: { up: boolean }) {
  const d = up ? 'M4 34 L14 30 L22 32 L30 22 L38 24 L48 8' : 'M4 8 L14 12 L22 10 L30 22 L38 20 L48 36'
  const c = up ? '#E04848' : '#3B7BE0' // 한국 주식처럼 오름 빨강·내림 파랑
  return (
    <svg viewBox="0 0 52 42" className="tv-chart" aria-hidden="true">
      <path d="M4 38 H50 M4 4 V38" stroke="#ffffff55" strokeWidth="1" fill="none" />
      <path d={d} stroke={c} strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="tv-line" />
      <path d={up ? 'M48 8 l-6 1 M48 8 l-1 6' : 'M48 36 l-6 -1 M48 36 l-1 -6'} stroke={c} strokeWidth="3.2" strokeLinecap="round" className="tv-arrow" />
    </svg>
  )
}

// 12-11 사용자: TV 아래에 영향받은 사람은 안 보여 줌
// play: 장면(스튜디오 → 현장 → 결과)을 그리는 함수 (12-11 사용자: 다른 사건처럼 영상으로). 장면 코드를 아직 못 불러왔거나 움직임 줄이기면 예전 한 장 화면
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function TvNewsPop({ items, onDone, play }: { items: News[]; onDone: () => void; play?: (n: News, onEnd: () => void) => ReactNode }) {
  const [i, setI] = useState(0)
  const n = items[i]
  const anim = !!play && !reduced()
  const next = () => (i + 1 < items.length ? setI(i + 1) : onDone())
  const endT = useRef(0)
  useEffect(() => {
    sfx(n.up ? 'win' : 'warn')
    if (anim) return () => clearTimeout(endT.current)
    const t = setTimeout(next, SHOW_MS)
    return () => clearTimeout(t)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  if (anim) {
    // 장면이 끝나면 결과 카드를 1.2초 더 보여 주고 다음 뉴스로
    const onEnd = () => { clearTimeout(endT.current); endT.current = window.setTimeout(next, 1200) }
    return (
      <div className="roulette-pop tv-pop wide" role="dialog" aria-label={`속보: ${n.headline}, ${n.kind === 'stock' ? `${n.sector} 주식` : '집값'} ${n.up ? '▲' : '▼'} ${n.pct}%`} onClick={next}>
        <div className="tv-set wide">
          <svg viewBox="0 0 40 14" className="tv-ant" aria-hidden="true"><path d="M20 14 L8 1 M20 14 L32 1" stroke={INK} strokeWidth="1.6" strokeLinecap="round" /><circle cx="8" cy="1.5" r="1.5" fill="#C2453A" /><circle cx="32" cy="1.5" r="1.5" fill="#C2453A" /></svg>
          <div className="tv-body"><div className="tv-screen scene-screen" key={i}>{play(n, onEnd)}</div></div>
          <div className="tv-feet" aria-hidden="true"><i /><i /></div>
        </div>
        {items.length > 1 && <span className="roulette-hint">{i + 1}/{items.length}</span>}
      </div>
    )
  }
  const what = n.kind === 'stock' ? `${n.sector} 주식` : '집값'
  const big = `${what} ${n.up ? '▲' : '▼'} ${n.pct}%`
  const tone = n.up ? 'up' : 'down'
  const ticker = `${big} · ${n.headline} · ${n.kind === 'stock' ? '주가는 한 바퀴마다 오르내려요' : '집을 가진 사람은 재산이 바뀌어요'}`
  return (
    <div className="roulette-pop tv-pop" role="dialog" aria-label={`속보: ${n.headline}, ${big}`} onClick={next}>
      <div className="tv-set">
        <svg viewBox="0 0 40 14" className="tv-ant" aria-hidden="true"><path d="M20 14 L8 1 M20 14 L32 1" stroke={INK} strokeWidth="1.6" strokeLinecap="round" /><circle cx="8" cy="1.5" r="1.5" fill="#C2453A" /><circle cx="32" cy="1.5" r="1.5" fill="#C2453A" /></svg>
        <div className="tv-body">
          <div className="tv-screen" key={i}>
            <div className="tv-band"><b>📺 속보</b><span>{n.kind === 'stock' ? '경제 뉴스' : '부동산 뉴스'}</span></div>
            <div className="tv-main">
              <Anchor />
              <div className="tv-news">
                <b className="tv-head">{n.headline}</b>
                <div className={`tv-big ${tone}`}><Chart up={n.up} /><span>{big}</span></div>
              </div>
            </div>
            <div className="tv-ticker"><span>{ticker} · {ticker}</span></div>
          </div>
        </div>
        <div className="tv-feet" aria-hidden="true"><i /><i /></div>
      </div>
      {items.length > 1 && <span className="roulette-hint">{i + 1}/{items.length}</span>}
    </div>
  )
}
