// 📈 도시 길 투자 보기 (12-10 사용자: '투자 중 얼마'보다 한눈에 알아보게)
// 맡긴 돈(점선) 위·아래로 오르내린 선, 오른 구간은 빨강·내린 구간은 파랑 (한국 주식 색, 12-10 사용자), 지금 몇 % 벌었나/잃었나
import { FUND } from '../engine/game'
import type { Player } from '../engine/types'
import { won } from './format'

type Fund = NonNullable<Player['fund']>

const UP = '#D8402F', DOWN = '#2E6FD8'
export const fundRate = (f: Fund) => Math.round(((f.value - f.put) / f.put) * 100)

// 작은 꺾은선: 맡긴 돈 점선 기준, 칸 높이는 절반 ~ 2.5배
export function FundChart({ f, w, h }: { f: Fund; w: number; h: number }) {
  // 기록은 맡긴 돈 대비 % (더 맡겨도 선이 튀지 않게)
  const pts = (f.hist.length > 1 ? f.hist : [100, 100]).map((v) => v / 100)
  const lo = Math.min(FUND.min, ...pts), hi = Math.max(1.3, ...pts)
  const y = (r: number) => h - 3 - ((r - lo) / (hi - lo)) * (h - 6)
  const x = (i: number) => 3 + (i / (pts.length - 1)) * (w - 6)
  const seg = (i: number) => (pts[i] >= pts[i - 1] ? UP : DOWN) // 오른 구간 빨강, 내린 구간 파랑
  const color = pts.length > 1 ? seg(pts.length - 1) : UP
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="fund-chart">
      <line x1={0} x2={w} y1={y(1)} y2={y(1)} stroke="#7A6A58" strokeWidth={1} strokeDasharray="3 3" />
      {pts.slice(1).map((v, k) => (
        <line key={k} x1={x(k)} y1={y(pts[k])} x2={x(k + 1)} y2={y(v)} stroke={seg(k + 1)} strokeWidth={2.2} strokeLinecap="round" />
      ))}
      <circle cx={x(pts.length - 1)} cy={y(pts[pts.length - 1])} r={3} fill={color} />
    </svg>
  )
}

// 위쪽 정보 창 한 줄: 📈 투자 560만 → 728만 ▲30% [작은 그래프]
export function FundLine({ p }: { p: Player }) {
  const f = p.fund
  if (!f) return null
  const r = fundRate(f), up = f.value >= f.put
  return (
    <div className="hud-fund" title="골에 닿으면 지금 값으로 돌려받아요">
      📈 펀드 {won(f.put)} → <b style={{ color: up ? UP : DOWN }}>{won(f.value)} {up ? '▲' : '▼'}{Math.abs(r)}%</b>
      <FundChart f={f} w={54} h={16} />
    </div>
  )
}

// 내 정보 창: 큰 그래프 + 쉬운 설명
export function FundCard({ p }: { p: Player }) {
  const f = p.fund
  if (!f) return null
  const r = fundRate(f), up = f.value >= f.put, diff = f.value - f.put
  return (
    <div className="note fund-card">
      <b>📈 노후 자금 펀드</b>
      <div className="fund-nums">
        <span>맡긴 돈 <b>{won(f.put)}</b></span>
        <span>지금 값 <b style={{ color: up ? UP : DOWN }}>{won(f.value)}</b></span>
        <span style={{ color: up ? UP : DOWN }}><b>{up ? '▲' : '▼'} {Math.abs(r)}%</b> ({diff >= 0 ? '+' : '-'}{won(Math.abs(diff))})</span>
      </div>
      <FundChart f={f} w={260} h={70} />
      <div className="muted">점선 = 맡긴 돈. 도시 길의 호재·폭락·소문 칸에서 크게 오르내리고 그 밖엔 조금씩 움직여요. <b>골에 닿으면 그때 값으로 돌려받아요</b>.</div>
    </div>
  )
}
