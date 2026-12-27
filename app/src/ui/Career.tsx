// 고등학교 졸업 진로 창 (12-28 사용자: 글이 줄줄이 나와 보기 힘들고 눈에 안 들어옴 → 능력치 칸·합격 확률 표시·접어 둔 직업 표)
import { useState } from 'react'
import { jobGuide, won } from '../engine/game'
import type { Player } from '../engine/types'

export function CareerInfo({ p }: { p: Player }) {
  return (
    <div className="career-info">
      <div className="career-stats">
        {([['지력', p.stats.int], ['체력', p.stats.str], ['매력', p.stats.cha]] as const).map(([k, v]) => <span key={k}>{k}<b className="jua">{v}</b></span>)}
      </div>
      <p className="muted">대학: 수능 주사위가 잘 나오면 합격 확률이 올라가요. 붙으면 4차례 동안 능력치를 키우지만 학자금 대출이 생겨요. 떨어지면 재수 1번.</p>
    </div>
  )
}

/** 고르기 버튼 오른쪽의 합격 확률 */
export function PassBadge({ desc }: { desc?: string }) {
  const n = Number(/합격 (\d+)%/.exec(desc ?? '')?.[1] ?? NaN)
  if (Number.isNaN(n)) return null
  return <em className={`pass-badge ${n >= 70 ? 'hi' : n >= 40 ? 'mid' : 'lo'}`}>{n}%</em>
}

export function CareerJobs({ p }: { p: Player }) {
  const [open, setOpen] = useState(false)
  const jobs = jobGuide(p), now = jobs.filter((j) => j.ok && !j.college), uni = jobs.filter((j) => j.ok && j.college), later = jobs.filter((j) => !j.ok)
  const group = (title: string, list: typeof jobs) => list.length > 0 && (
    <section key={title}>
      <h3 className="jua">{title}</h3>
      {list.map((j) => (
        <div key={j.id} className="career-job">
          <b>{j.name}</b>
          <span>{j.need.map((n) => <i key={n.name} className={n.ok ? 'ok' : ''}>{n.name} {n.v}</i>)}{j.college && !j.ok && <i>대학</i>}</span>
          <em>{won(j.salary)}</em>
        </div>
      ))}
    </section>
  )
  return (
    <div className="career-jobs">
      <button className="career-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '▲ 직업 표 접기' : `▼ 할 수 있는 직업 보기 (${now.length + uni.length}개)`}</button>
      {open && <>{group('지금 바로 할 수 있어요', now)}{group('대학에 가면 할 수 있어요', uni)}{group('능력치가 더 필요해요', later)}<p className="muted">숫자는 필요한 능력치, 오른쪽은 월급이에요.</p></>}
    </div>
  )
}
