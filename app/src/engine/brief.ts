// 사건 창은 핵심만 (12-03 사용자: 확률·계산 과정·안내 문구가 너무 많음 → 결과 한 줄 + 바뀐 것만)
// 기록(로그)은 그대로 두고, 창에 보일 글만 줄임. 바뀐 돈·행복·능력치·운세·대출은 사건 전후를 비교해 작은 표시(칩)로
import type { Player, StatKey } from './types'
import { FORTUNES } from './data'

export interface Snap { money: number; happy: number; stats: Record<StatKey, number>; fortune: number; luck: number; loan: number }
export interface Chip { t: string; good: boolean }

export const snapOf = (p: Player): Snap => ({
  money: p.money, happy: p.happy, stats: { ...p.stats }, fortune: p.fortune, luck: p.luckPts ?? 0,
  loan: p.loans.reduce((a, l) => a + l.amount, 0),
})

const STAT: Record<StatKey, string> = { int: '📘 지력', str: '💪 체력', cha: '✨ 매력' }
const man = (n: number) => `${Math.round(Math.abs(n)).toLocaleString('ko-KR')}만`
const sign = (n: number) => (n > 0 ? '+' : '-')

export function chipsOf(before: Snap, p: Player): Chip[] {
  const now = snapOf(p)
  const out: Chip[] = []
  const dm = Math.round(now.money - before.money)
  if (dm) out.push({ t: `💰 ${sign(dm)}${man(dm)}`, good: dm > 0 })
  const dh = now.happy - before.happy
  if (dh) out.push({ t: `😊 행복 ${sign(dh)}${Math.abs(dh)}`, good: dh > 0 })
  for (const k of Object.keys(STAT) as StatKey[]) {
    const d = now.stats[k] - before.stats[k]
    if (d) out.push({ t: `${STAT[k]} ${sign(d)}${Math.abs(d)}`, good: d > 0 })
  }
  if (now.fortune !== before.fortune) out.push({ t: `🍀 운세 ${FORTUNES[before.fortune] ?? ''}→${FORTUNES[now.fortune] ?? ''}`, good: now.fortune > before.fortune })
  else if (now.luck !== before.luck) { const d = now.luck - before.luck; out.push({ t: `🍀 운세 ${sign(d)}${Math.abs(d)}`, good: d > 0 }) }
  const dl = Math.round(now.loan - before.loan)
  if (dl > 0) out.push({ t: `💳 대출 +${man(dl)}`, good: false })
  else if (dl < 0) out.push({ t: `💳 대출 -${man(dl)}`, good: true })
  return out
}

// 바뀐 양을 나타내는 조각: +10만, -4,194만, 행복 +3, 지력 -1 …
const T = String.raw`(?:[+-][\d,]+만(?:원)?|(?:행복|지력|체력|매력|운세 포인트) [+-]\d+)`
const PAREN_T = new RegExp(String.raw`\s*\(\s*${T}(?:\s*(?:,|·)\s*${T})*\s*\)`, 'g')
const SEP_T = new RegExp(String.raw`(?:\s*[,·]\s*|\s+|^)${T}(?=$|[\s,·.!])`, 'g')

// 창에서 뺄 줄: 운세 포인트·운세 단계(칩으로), 미니게임 등급 줄('[홀짝] 대성공'), 계산 과정
const DROP = [/^운세 포인트/, /^운세 [↑↓]/, /^\[[^\]]+\] (실패|성공|대성공)$/, /^수능: /, /^학자금 대출 [\d,]+만$/]

export function briefLine(l: string): string {
  let t = l
  t = t.replace(/\s*\(확률 \d+%\)/g, '') // 확률
  t = t.replace(/\s*\((?:지력|체력|매력) \d+\)/g, '') // 그때 능력치
  t = t.replace(/\s*\([^()]*요\)/g, '') // (데이트 칸에서 호감도를 올려요) 같은 안내
  t = t.replace(/\s*·\s*\d+번 더 하면 \S+/g, '').replace(/\s*·\s*\S+까지 \d+번 더/g, '')
  t = t.replace(PAREN_T, '').replace(SEP_T, '')
  t = t.replace(/\[[^\]]*\]\s*/g, '') // [공무원] [운세 흉] [다 같이] 같은 꼬리표
  t = t.replace(/\s*\(\s*\)/g, '').replace(/\s{2,}/g, ' ').replace(/^[\s,·:…]+|[\s,·:]+$/g, '').trim()
  return t
}

export function briefText(lines: string[]): string {
  const kept = lines.filter((l) => !DROP.some((r) => r.test(l))).map(briefLine).filter((l) => l && !/^[.!…]+$/.test(l))
  const uniq = kept.filter((l, i) => kept.indexOf(l) === i)
  // 운세 줄만 있으면 까닭만 ('운세 포인트 -1 (검은 고양이가 앞을 지나감)' → '검은 고양이가 앞을 지나감')
  const why = lines.map((l) => (/^운세 (포인트|[↑↓])/.test(l) ? l.match(/\(([^()]+)\)/)?.[1] ?? '' : briefLine(l))).filter(Boolean)
  return (uniq.length ? uniq : why).join('\n')
}

// 사건 창에 넣을 것: 줄인 글(text) + 원래 글(raw, 장면 고르기·'도전 중' 제목용) + 바뀐 것(chips)
export const briefPop = (lines: string[], chips?: Chip[]) => ({ text: briefText(lines), raw: lines.join('\n'), ...(chips?.length ? { chips } : {}) })
