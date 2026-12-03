import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactElement } from 'react'
import { Building, TileIcon } from '../art/Art'
import { GroundDecor, SkyScenery, Weather, decorSize } from '../art/Scenery'
import { artFile } from '../art/slots'
import { Landmark } from '../art/More'
import { Character, type Expr } from '../art/Character'
import { heightOf } from '../art/height'
import { EmoteBubble, RpsBubble } from './Emotes'
import { ageOf, TEAM_COLORS, UNI_NAMES } from '../engine/game'
import { distancesFrom, EVENT_ROAD_NAME, tileX, tileY, zigOffsets } from '../engine/board'
import { MINI_NAMES } from '../engine/game'
import type { GameState, Player, Tile } from '../engine/types'

const TILE_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  good: { label: '좋은 일', bg: '#1E9E8C', fg: '#fff' },
  money: { label: '돈', bg: '#2F8F5B', fg: '#fff' },
  grow: { label: '성장', bg: '#2E6FD8', fg: '#fff' },
  happy: { label: '행복', bg: '#F2C230', fg: '#2A2118' },
  risk: { label: '위기', bg: '#C2452D', fg: '#fff' },
  card: { label: '랜덤이벤트', bg: '#6F45BD', fg: '#fff' },
  stop: { label: '정지', bg: '#2A2118', fg: '#FFF7E8' },
  date: { label: '연애', bg: '#F3A3C0', fg: '#3A1020' },
  mini: { label: '게임', bg: '#E8742C', fg: '#fff' },
  work: { label: '업무', bg: '#3D5A80', fg: '#fff' }, // 💼 업무 칸 (직업 고르는 정지 칸 '직업'과 다름)
  rest: { label: '휴식', bg: '#E9DFC8', fg: '#2A2118' },
  goal: { label: '골', bg: '#FFD45C', fg: '#2A2118' },
  campus: { label: '대학교', bg: '#8A4FA8', fg: '#fff' },
  uni: { label: '대학', bg: '#B48AD8', fg: '#fff' },
  point: { label: '건물', bg: '#3B82C4', fg: '#fff' },
}
const POINT_LOOK: Record<string, { label: string; bg: string; icon: string }> = {
  shop: { label: '상점', bg: '#3B82C4', icon: 'shop' }, marriage: { label: '결혼식장', bg: '#D9578A', icon: 'date' },
}
// 칸 아이콘 이름
const iconOf = (t: Tile) => (t.stop ? 'stop' : t.uni ? UNI_LOOK[t.uni].icon : t.kind === 'campus' ? 'grow' : t.kind === 'point' && t.point ? POINT_LOOK[t.point].icon : t.kind)
const UNI_LOOK: Record<string, { bg: string; icon: string }> = {
  study: { bg: '#8A4FA8', icon: 'grow' }, club: { bg: '#2E6FD8', icon: 'happy' }, love: { bg: '#F3A3C0', icon: 'date' },
  parttime: { bg: '#2F8F5B', icon: 'money' }, exam: { bg: '#C9553B', icon: 'risk' }, party: { bg: '#E8742C', icon: 'happy' }, scholar: { bg: '#E2B85C', icon: 'money' },
}

const STOP_LABEL: Record<string, string> = { club: '동아리', job: '직업', middleBranch: '새 가족', promotion: '승진 심사' }

function tileLook(t: Tile) {
  const base = TILE_STYLE[t.kind]
  if (t.uni) return { ...base, bg: UNI_LOOK[t.uni].bg, label: UNI_NAMES[t.uni] }
  if (t.kind === 'stop' && !t.stop) return { ...base, label: '갈림길' }
  if (t.kind === 'point' && t.point) return { ...base, bg: POINT_LOOK[t.point].bg, label: POINT_LOOK[t.point].label }
  const label = t.stop ? STOP_LABEL[t.stop] : t.mini ? MINI_NAMES[t.mini] : base.label
  return { ...base, label }
}

const NAMED_BUILDINGS: Record<string, string[]> = {
  child: ['우리 집', '유치원', '놀이터', '문방구'],
  student: ['학교', '학원', '도서관', '분식집'],
  young: ['회사', '카페', '원룸촌', '헬스장'],
  middle: ['병원', '회사', '공원', '마트'],
  old: ['공원', '경로당', '병원', '꽃집'],
}
const ROOFS = ['#B5452F', '#2C5E8A', '#7A5232', '#3F8A4F', '#8A4FA8']

const TILT = 62
const LANE = 250
// 길가 건물 (그림 파일 street-*.webp, 세로/가로 비율)
const OLD_DECOR = ['bush', 'flowers', 'pond', 'fence', 'rocks', 'tuft']
const PARK = ['grove', 'bushes', 'flowerbed', 'fountain', 'slide', 'swing', 'grove', 'bushes']
const STREET = ['bakery', 'office', 'mart', 'apt', 'cafe', 'villa', 'flower', 'clothes']
const STREET_H: Record<string, number> = { bakery: 1.31, mart: 1.28, cafe: 1.37, apt: 1.71, flower: 1.35, office: 1.62, clothes: 1.46, villa: 1.57 }
const stand: CSSProperties = { transformOrigin: '50% 100%', transform: `rotateX(-${TILT}deg)` }

interface Props {
  s: GameState
  focus: Player
  showSteps: boolean
  posOf?: (p: Player) => number // 걷는 연출 중에는 실제 위치 대신 지금 보여줄 칸
  walkingId?: number | null // 지금 걷고 있는 사람 (통통 튀는 동작)
  canPan?: boolean // 끌어서 보기는 내 차례에만
  emotes?: Record<number, Expr> // 지금 머리 위에 띄울 표정 (플레이어 번호 → 표정)
  say?: { playerId: number; text: string } | null // AI 말 (그 캐릭터 머리 위에, 2026-10-21)
  hands?: Record<number, number | null> // 가위바위보 손 (null = 고르는 중)
}

export function Board({ s, focus, showSteps, posOf = (p) => p.pos, walkingId = null, canPan = false, emotes = {}, hands = {}, say = null }: Props) {
  const theme = s.settings.theme // 테마 맵 판 겉모습 (2026-10-29). 테마 미니게임·사건은 engine
  const groundFile = artFile('ground', theme) // 땅 그림 파일 (반복 무늬)
  const st = s.stages[s.stageIdx]
  const focusPos = posOf(focus)
  const fd = st.tiles[focusPos].d
  // 끌어서 보기: pan.y > 0 이면 앞쪽(먼 칸), < 0 이면 뒤쪽
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  useEffect(() => { setPan({ x: 0, y: 0 }) }, [focus.id, focusPos, s.stageIdx])
  useEffect(() => { if (!canPan) { drag.current = null; setDragging(false); setPan({ x: 0, y: 0 }) } }, [canPan])
  const panD = pan.y / 150 // 끌어서 옮긴 깊이
  const zig = useMemo(() => zigOffsets(st), [st])
  const xAt = (t: Tile) => tileX(t, zig) // 좁은 옆길은 지그재그 (칸끼리 안 겹치게)
  const yAt = (t: Tile) => tileY(t) // 칸 위치는 고정. 카메라(.track)가 fd만큼 움직임
  const visible = (t: Tile) => t.d >= fd + panD - 2.5 && t.d <= fd + panD + 11
  const steps = showSteps ? distancesFrom(st, focusPos, 6) : new Map<number, number>()
  const items: ReactElement[] = []
  // 갈라진 길이 지나는 쪽에는 건물·나무를 더 바깥으로 밀어냄
  const sideBusy = (d: number, side: number) => st.tiles.some((x) => x.lane === side && Math.abs(x.d - d) < 2.5)
  const decorX = (t: Tile, side: number, near: number, far: number) => xAt(t) + side * (sideBusy(t.d, side) ? far : near) + (side < 0 ? -110 : 0)

  // 길: 칸과 다음 칸을 잇는 찻길 (칸 밑에 깔림, 12-01 버스 노선. 예전 흙길·길가 꽃·풀·돌은 없앰)
  const ground: ReactElement[] = []
  // 12-01 사용자: 길을 조각(끝이 둥근 막대)으로 그리니 넓히면 동그라미처럼 보임 → 찻길 하나로 이어 그림 (테두리 → 아스팔트 → 가운데 노란 점선 순서로 겹쳐 이음매가 없게)
  // 12-01 사용자: 길을 깔끔하게 → 칸 가운데에서 꺾이지 않고 둥글게 휘어 지나가게 (앞·뒤 칸 사이 가운데를 잇는 곡선)
  const C = (t: Tile): [number, number] => [xAt(t) + 60, yAt(t) + 60]
  const prevOf = new Map<number, number[]>()
  st.tiles.forEach((t, i) => { for (const n of t.next) prevOf.set(n, [...(prevOf.get(n) ?? []), i]) })
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const roads: { pts: [number, number][]; kind: string }[] = [] // pts: 시작·(꺾는 점)·끝
  st.tiles.forEach((t, i) => {
    if (!visible(t)) return
    const kindOf = (j: number) => (st.tiles[j].road === 'event' ? 'event' : st.tiles[j].road === 'main' ? 'main' : 'side')
    const ins = prevOf.get(i) ?? [], outs = t.next
    for (const n of outs) {
      const m = mid(C(t), C(st.tiles[n]))
      // 첫 칸: 길이 칸 아래에서 둥글게 끝나 말려 보였음 → 화면 앞쪽으로 곧게 이어져 나가게 (12-01)
      if (!ins.length) roads.push({ pts: [[C(t)[0], C(t)[1] + 500], C(t), m], kind: kindOf(n) })
      for (const p of ins) roads.push({ pts: [mid(C(st.tiles[p]), C(t)), C(t), m], kind: kindOf(n) })
    }
    if (!outs.length) for (const p of ins) roads.push({ pts: [mid(C(st.tiles[p]), C(t)), C(t), [C(t)[0], C(t)[1] - 300]], kind: kindOf(i) }) // 마지막 칸도 뒤로 이어지게
  })
  if (roads.length) {
    const xs = roads.flatMap((r) => r.pts.map((q) => q[0])), ys = roads.flatMap((r) => r.pts.map((q) => q[1]))
    const ox = Math.min(...xs) - 120, oy = Math.min(...ys) - 120
    const w = Math.max(...xs) - ox + 120, h = Math.max(...ys) - oy + 120
    const seg = (r: { pts: [number, number][] }) => { const [a, b, c] = r.pts.map((q) => [q[0] - ox, q[1] - oy]); return c ? `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}` : `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` }
    const d = (k?: string) => roads.filter((r) => !k || r.kind === k).map(seg).join('')
    // 횡단보도: 신호등이 서는 칸(갈림길 바로 앞)과 갈림길 사이 찻길에 흰 줄무늬 (12-03, 도시 판만)
    const zebras: ReactElement[] = []
    if (!theme) st.tiles.forEach((t, i) => {
      if (!visible(t) || t.road !== 'main' || t.fork || t.d < fd + panD + 0.5) return
      const f = t.next.find((n) => st.tiles[n].fork)
      if (f === undefined) return
      const [mx, my] = mid(C(t), C(st.tiles[f])), [fx, fy] = C(st.tiles[f]), [tx, ty] = C(t)
      const ang = (Math.atan2(fy - ty, fx - tx) * 180) / Math.PI
      zebras.push(<g key={`zb${i}`} transform={`translate(${mx - ox} ${my - oy}) rotate(${ang})`}>{[-52, -31, -10, 11, 32].map((y) => <rect key={y} x={-20} y={y} width={40} height={13} rx={2} className="road-zebra" />)}</g>)
    })
    ground.push(
      <svg key="roads" className="road-net" style={{ left: ox, top: oy }} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        {/* 보도 (12-01 도시 배경: 찻길 양옆으로 길을 따라) → 연석 → 찻길 */}
        <path d={d()} className="road-walk-edge" />
        <path d={d()} className="road-walk" />
        <path d={d()} className="road-walk-joint" />
        <path d={d()} className="road-edge" />
        <path d={d()} className="road-asphalt" />
        <path d={d('main') + d('side')} className="road-line" />
        <path d={d('event')} className="road-line event" />
        {zebras}
      </svg>,
    )
  }
  st.tiles.forEach((t, i) => {
    if (!visible(t)) return
    // 보도 위 길가 소품: 아무 데나 두지 않고 규칙대로 (12-01 사용자: 진짜 랜덤 같음)
    // 계절 판: 도시 그림이 아직 없어서 예전 풀밭 꾸미기 그대로 (12-01 사용자: 기본 판을 끝낸 뒤 계절 판)
    if (theme && t.road === 'main') {
      for (const side of [-1, 1] as const) {
        const seed = (i * 31 + (side + 1) * 17) % 97
        const kind = OLD_DECOR[seed % OLD_DECOR.length], flat = kind === 'pond' || kind === 'flowers'
        items.push(<div key={`fd${i}-${side}`} className="far-decor" style={{ ...(flat ? {} : stand), left: xAt(t) + 60 + side * (LANE + 330 + (seed % 4) * 50) - (side < 0 ? 260 : 0), top: yAt(t) - 60 + (seed % 3) * 40 }}><GroundDecor kind={kind} theme={theme} /></div>)
      }
    }
    if (!theme && t.road === 'main') {
      const cx = xAt(t) + 60, gy = yAt(t) + 60
      const put = (key: string, kind: string, side: number, off: number, scale = 1) => {
        const [w, h] = decorSize(kind)
        items.push(<div key={key} className="far-decor street" style={{ ...stand, left: cx + side * off - (w * scale) / 2, top: gy - h * scale, width: w * scale, height: h * scale }}><GroundDecor kind={kind} theme={theme} /></div>)
      }
      const dd = Math.round(t.d)
      // 12-01 참고 그림: 보도 위에 가로등과 화단 나무가 번갈아 같은 간격 (양쪽 같게), 정류장·벤치는 가끔
      // 내 칸과 그 뒤(카메라 바로 앞)는 소품을 두지 않음: 화면 밖으로 잘려 파란 조각처럼 보이거나 캐릭터를 가렸음 (12-01)
      const nearCam = t.d < fd + panD + 0.5
      if (!nearCam) for (const side of [-1, 1]) put(`st${i}${side}`, dd % 2 ? 'streettree' : 'lamp', side, 124, dd % 2 ? 0.55 : 0.66)
      // 보도 뒤 배경 건물 (12-01 사용자: 칸마다 세우니 빽빽함 → 2~3칸에 하나, 양쪽 번갈아.
      // 우리 집·학교 같은 이름 있는 건물과 구분되게 한 걸음 뒤에, 조금 작고 흐리게 = 배경 느낌)
      const named = (side: number) => (dd % 4 === 2 && !t.fork && ((t.d / 4) % 2 ? 1 : -1) === side) || (!!t.point && (t.d % 2 ? 1 : -1) === side)
      const bgSide = dd % 5 === 1 ? -1 : dd % 5 === 3 ? 1 : 0
      if (bgSide && !named(bgSide) && !sideBusy(t.d, bgSide) && t.d >= fd + panD + 1) {
        const kind = STREET[((dd / 5) | 0) * 2 % STREET.length + (bgSide > 0 ? 1 : 0)]
        const file = artFile(`street-${kind}`)
        const w = 190, h = w * STREET_H[kind]
        const flip = ((dd / 5) | 0) % 2 === 1
        if (file) items.push(<div key={`sb${i}`} className="bld street-bld" style={{ ...stand, left: cx + bgSide * 330 - w / 2, top: gy - h + 30, width: w, height: h }}><img src={file} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block', transform: flip ? 'scaleX(-1)' : undefined }} /></div>)
      }
      // 빈 자리(이름 있는 건물·배경 건물·갈래 길이 없는 쪽)에 작은 공원 소품: 반쯤만 채워 숨통 (12-01 사용자)
      for (const side of [-1, 1]) {
        if (bgSide === side || named(side) || sideBusy(t.d, side) || (dd + (side > 0 ? 1 : 0)) % 2) continue
        // 내 칸 앞쪽(화면 아래)도 비지 않게: 길에서 더 떨어진 곳에 공원 소품 (작은 소품과 달리 커서 잘려도 어색하지 않음, 12-01)
        put(`pk${i}${side}`, PARK[(dd * 7 + (side > 0 ? 3 : 0)) % PARK.length], side, t.d < fd + panD + 1 ? 420 : 330, 0.75)
      }
      // 갈림길 바로 앞 칸에만 신호등 하나 (12-01 사용자: 갈림길이 이어지는 곳에 여러 개 몰려 보였음)
      const light = !nearCam && !t.fork && t.next.some((n) => st.tiles[n].fork)
      if (light) put(`tl${i}`, 'traffic', 1, 150, 0.8)
      // 신호등 칸엔 정류장·벤치를 두지 않음 (12-03: 같은 자리에 겹쳐 신호등 머리만 지붕 위로 삐져나왔음)
      if (!nearCam && !light && dd % 8 === 4) { const side = (dd / 8) % 2 ? 1 : -1; put(`bs${i}`, 'busstop', side, 200, 0.7); put(`bn${i}`, 'bench', -side, 190, 0.6) }
    }
  })

  st.tiles.forEach((t, i) => {
    if (!visible(t)) return
    const look = tileLook(t)
    const step = steps.get(i)
    const small = look.label.length > 3
    items.push(
      <div key={`t${i}`} className={`tile${t.kind === 'mini' ? ' tile-mini' : ''}${t.kind === 'stop' ? ' tile-stop' : ''}`} style={{ left: xAt(t), top: yAt(t), background: look.bg, color: look.fg }}>
        <TileIcon kind={iconOf(t)} size={46} />
        {/* 멀리 있는 칸도 읽히게 글씨를 키움 (2026-10-22) */}
        <span className="tile-label" style={{ fontSize: look.label.length > 5 ? 16 : look.label.length > 4 ? 19 : small ? 22 : 27 }}>{look.label}</span>
        {step && <span className="tile-step">{step}</span>}
      </div>,
    )
    // 이벤트 길 입구 랜드마크: 이벤트 길 첫 칸 바깥쪽 (12-01: 보도가 넓어져 길·칸 위에 올라앉았음)
    for (const ev of t.fork?.options.filter((o) => o.road === 'event') ?? []) {
      items.push(
        <div key={`lm${i}-${ev.to}`} className="bld" style={{ ...stand, left: xAt(st.tiles[ev.to]) + (st.tiles[ev.to].lane >= 0 ? 230 : -400), top: yAt(t) - 250, width: 280, height: 290 }}>
          <Landmark name={ev.label} />
        </div>,
      )
    }
    // 갈림길 표지판: 가리키는 쪽으로 뾰족한 나무판 (이벤트 길은 색깔)
    if (t.fork) {
      items.push(
        <div key={`f${i}`} className="sign-post" style={{ ...stand, left: xAt(t) - 350, top: yAt(t) - 110 }}>
          <div className="sign-boards">
            {t.fork.options.map((o) => {
              const target = st.tiles[o.to]
              const dir = target.lane < t.lane ? 'l' : target.lane > t.lane ? 'r' : 'u'
              return <div key={o.to} className={`sign-arrow sa-${dir}${o.road === 'event' ? ' sa-event' : ''}`}>{dir === 'u' ? '▲ ' : ''}{o.label}</div>
            })}
          </div>
          <div className="sign-pole" />
        </div>,
      )
    }
    if (t.point) {
      const left = decorX(t, t.d % 2 ? 1 : -1, 170, 420)
      const shop = t.point === 'shop'
      items.push(
        <div key={`p${i}`} className="bld" style={{ ...stand, left, top: yAt(t) - 260, width: 260, height: 320 }}>
          <Building name={shop ? '상점' : '결혼식장'} theme={theme} />
        </div>,
      )
    } else if (t.road === 'main' && !t.fork && t.d % 4 === 2) {
      const name = NAMED_BUILDINGS[st.id][Math.floor(t.d / 4) % 4]
      const left = decorX(t, (t.d / 4) % 2 ? 1 : -1, 190, 430)
      items.push(
        <div key={`d${i}`} className="bld" style={{ ...stand, left, top: yAt(t) - 200, width: 220, height: 270 }}>
          <Building name={name} color={ROOFS[i % ROOFS.length]} theme={theme} />
        </div>,
      )
    }
    if (t.kind === 'campus') {
      items.push(
        <div key={`u${i}`} className="bld" style={{ ...stand, left: xAt(t) - 300, top: yAt(t) - 220, width: 240, height: 290 }}>
          <Building name="학교" color="#8A4FA8" theme={theme} />
        </div>,
      )
    }
    // 갈라진 길의 첫 칸에 길 이름 깃발
    const prev = st.tiles.find((x) => x.fork && x.next.includes(i))
    if (prev && t.road !== 'main') {
      const name = t.road === 'event' ? EVENT_ROAD_NAME[st.id] : prev.fork!.options.find((o) => o.to === i)?.label ?? ''
      items.push(
        <div key={`g${i}`} className="road-flag" style={{ ...stand, left: xAt(t) - 10, top: yAt(t) - 150 }}>
          <span>{name}</span>
        </div>,
      )
    }
  })

  // 사람들 (같은 칸이면 옆으로 비켜 섬)
  const byTile = new Map<number, Player[]>()
  for (const p of s.players) {
    const pos = posOf(p)
    if (visible(st.tiles[pos])) byTile.set(pos, [...(byTile.get(pos) ?? []), p])
  }
  for (const [i, ps] of byTile) {
    const t = st.tiles[i]
    ps.forEach((p, k) => {
      const dx = (k - (ps.length - 1) / 2) * 60
      const me = p.id === focus.id
      const age = ageOf(s, p)
      const drop = Math.round((1 - heightOf(age) * (age <= 2 ? 0.78 : 1)) * 150) // 키가 작으면 이름표·말풍선도 내려옴 (아기는 납작하게 그림)
      const row = -(k % 2) * 34 + drop
      // 이름표: 같은 칸이면 두 줄로 번갈아 (옆 사람과 안 겹치고 몸 가까이, 2026-10-23: 4명이면 계단처럼 높이 떠 있었음)
      items.push(
        <div key={`s${p.id}`} className="shadow" style={{ left: xAt(t) + 20 + dx, top: yAt(t) + 70 }} />,
        <div key={`c${p.id}`} data-focus={me || undefined} className={`char${p.id === walkingId ? ' walking' : ''}${ageOf(s, p) <= 2 ? ' baby' : ''}`} style={{ ...stand, left: xAt(t) + 20 + dx, top: yAt(t) - 90 }}>
          <div style={{ opacity: me ? 1 : 0.5 }}>
            <Character outfit={p.outfit} view={p.id === walkingId ? 'back' : 'front'} size={80} age={ageOf(s, p)} /> {/* 걸을 때만 뒷모습 */}
            <div className="name-tag" style={{ background: me ? p.color : 'rgba(42,33,24,0.6)', top: -40 + row, ...(p.team !== undefined && s.settings.teams ? { boxShadow: `0 0 0 4px ${TEAM_COLORS[p.team]}` } : {}) }}>{p.name}</div>{/* 팀전: 이름표 둘레 팀 색 */}
          </div>
          {p.id in hands
            ? <div className="emote-on-board" style={{ top: -130 + row }}><RpsBubble value={hands[p.id]} /></div>
            : emotes[p.id] ? <div className="emote-on-board" style={{ top: -130 + row }}><EmoteBubble key={emotes[p.id]} outfit={p.outfit} age={ageOf(s, p)} expr={emotes[p.id]} /></div>
            : say?.playerId === p.id && <div className="say-on-board" style={{ top: -100 + row, borderColor: p.color }} key={say.text}>{say.text}</div>}
        </div>,
      )
    })
  }

  const maxD = Math.max(...st.tiles.map((t) => t.d))
  // 누른 채로 다른 화면 위를 지나가도 놓을 때까지 계속 따라오게 (포인터 붙잡기)
  const onDown = (e: ReactPointerEvent) => {
    if (!canPan) return
    e.preventDefault() // 그림·글자 끌기로 착각하지 않게
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }
    setDragging(true)
  }
  const onUp = () => { drag.current = null; setDragging(false) }
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d) return
    const y = Math.max((-fd - 1) * 150, Math.min((maxD - fd) * 150, d.py + (e.clientY - d.y) * 2.5))
    const x = Math.max(-500, Math.min(500, d.px + (e.clientX - d.x) * 1.5))
    setPan({ x, y })
  }
  const panned = Math.abs(pan.x) > 20 || Math.abs(pan.y) > 40
  return (
    <div className={`world stage-${st.id}${theme ? ` theme-${theme}` : ''}${groundFile ? ' has-ground' : ''}${canPan ? ' can-pan' : ''}`} style={groundFile ? ({ '--ground-img': `url(${groundFile})` } as CSSProperties) : undefined} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDragStart={(e) => e.preventDefault()}>
      <div className="sky-deco">
        <SkyScenery theme={theme} />
        {/* 지평선 앞 낮은 숲과 먼 빌딩 띠 (12-01 도시 배경: 판 뒤쪽을 개별 건물 대신 띠 한 장으로) */}
        {!theme && artFile('backdrop-forest') && <div className="sky-forest" style={{ backgroundImage: `url(${artFile('backdrop-forest')})` }} />}
        <div className="ground" />
      </div>
      <div className="camera">
        <div className="plane" style={{ transform: `rotateX(${TILT}deg)` }}>
          {/* 12-03: 넓은 화면은 잔디가 하늘 대부분을 가려 숲 띠가 안 보임 → 잔디 양옆 끝에 숲 띠를 세움 (폰은 CSS로 숨김) */}
          {!theme && artFile('backdrop-forest') && ['l', 'r'].map((k) => <div key={k} className={`plane-forest ${k}`} style={{ backgroundImage: `url(${artFile('backdrop-forest')})` }} />)}
          <div key={s.stageIdx} className={`track${dragging ? ' dragging' : ''}`} style={{ transform: `translate(${-st.tiles[focusPos].lane * LANE + pan.x}px, ${fd * 150 + pan.y}px)` }}>{ground}{items}</div>
        </div>
      </div>
      {theme && theme !== 'summer' && <Weather kind={theme === 'winter' ? 'snow' : theme === 'spring' ? 'petals' : 'leaves'} />}
      {panned && <button className="pan-home" onClick={(e) => { e.stopPropagation(); setPan({ x: 0, y: 0 }) }} onPointerDown={(e) => e.stopPropagation()}>내 위치로</button>}
    </div>
  )
}

// 전체 지도 (2026-10-22 다시: 길이 이어진 진짜 지도 + 내 위치·다른 사람 위치·내 앞 칸 이동 숫자)
// 판과 같은 자리 계산(갈래·지그재그)을 줄여서 그림. 아래에서 위로 걸어감
// 12-03 사용자: 지도가 너무 길어 스크롤해야 했음 → 창 높이에 맞춰 길 전체를 한 화면에 (칸을 작게, 글씨는 빼고 오른쪽에 색 설명)
export function FullMap({ s, meId, onClose }: { s: GameState; meId: number; onClose: () => void }) {
  const st = s.stages[s.stageIdx]
  const zig = useMemo(() => zigOffsets(st), [st])
  const me = s.players[meId]
  const steps = useMemo(() => distancesFrom(st, me.pos, 999), [st, me.pos]) // 끝까지 몇 칸인지 (2026-10-22 사용자)
  const maxD = Math.max(...st.tiles.map((t) => t.d))
  const span = Math.max(1, maxD - Math.min(0, ...st.tiles.map((t) => t.d))) // 청년은 대학 길이 0보다 아래(-9)에서 시작
  // 지도 칸 높이를 재서 깊이 1당 세로 px를 정함
  const boxRef = useRef<HTMLDivElement>(null)
  const [boxH, setBoxH] = useState(0)
  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setBoxH(el.clientHeight))
    ro.observe(el)
    setBoxH(el.clientHeight)
    return () => ro.disconnect()
  }, [])
  const pad = 22
  const row = Math.max(6, Math.min(80, (Math.max(200, boxH) - 6 - pad * 2) / span)) // 6: 테두리
  const height = span * row + pad * 2
  const node = Math.max(14, Math.min(44, row * 0.9)) // 칸 크기 (px)
  // 가로: 판의 칸 자리(px)를 지도 폭(%)으로 줄임
  const xs = st.tiles.map((t) => tileX(t, zig) + 60)
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const xOf = (i: number) => 12 + ((xs[i] - minX) / Math.max(1, maxX - minX)) * 76 // %
  const yOf = (i: number) => (maxD - st.tiles[i].d) * row + pad // px
  // 오른쪽 색 설명: 이번 단계에 있는 칸 종류만 (이름이 같으면 하나로)
  const legend = useMemo(() => {
    // 색·그림이 같은 칸은 한 줄로 (미니게임은 게임 이름이 달라도 '미니게임')
    const seen = new Map<string, { label: string; bg: string; fg: string; icon: string }>()
    for (const t of st.tiles) {
      const l = tileLook(t), icon = iconOf(t), key = `${l.bg}|${icon}`
      const label = t.kind === 'mini' ? '미니게임' : l.label
      const had = seen.get(key)
      if (!had) seen.set(key, { label, bg: l.bg, fg: l.fg, icon })
      else if (had.label !== label && !had.label.split(' · ').includes(label)) had.label += ` · ${label}`
    }
    return [...seen.values()].map((v) => [v.label, v] as const)
  }, [st])
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet map-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <h2 className="jua">{st.name}의 길 · 지도</h2>
          <button className="x" onClick={onClose}>닫기</button>
        </div>
        <div className="map-legend">
          <span><i className="lg-me" />나</span>
          <span><i className="lg-other" />다른 사람</span>
          <span><b className="map-step">3</b>내 앞 칸 수</span>
          <span className="muted">아래에서 위로 가요</span>
        </div>
        <div className="map-body">
          <div className="map-fit" ref={boxRef}>
            <div className="map-board" style={{ height, ['--n' as string]: `${node}px` }}>
              <svg className="map-roads" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
                {st.tiles.flatMap((t, i) => t.next.map((n) => (
                  <line key={`${i}-${n}`} x1={xOf(i)} y1={yOf(i)} x2={xOf(n)} y2={yOf(n)} className={`map-road${st.tiles[n].road === 'main' ? '' : ' side'}`} style={{ strokeWidth: Math.max(4, node * 0.35) }} vectorEffect="non-scaling-stroke" />
                )))}
              </svg>
              {st.tiles.map((t, i) => {
                const look = tileLook(t)
                const here = s.players.filter((p) => p.pos === i)
                const mine = i === me.pos
                const n = steps.get(i)
                // 상점·결혼식장은 크게 + 이름표 (12-03 사용자: 중요한 곳은 표시)
                const place = t.point ? (t.point === 'shop' ? '상점' : '결혼식장') : null
                return (
                  <div key={i} className={`map-node${mine ? ' me' : ''}${n && n <= 6 ? ' reach' : ''}${xOf(i) < 35 ? ' at-left' : ''}${place ? ' place' : ''}${xOf(i) > 70 ? ' at-right' : ''}`} style={{ left: `${xOf(i)}%`, top: yOf(i), background: look.bg, color: look.fg }} title={look.label}>
                    <TileIcon kind={iconOf(t)} size={Math.round(node * 0.72)} />
                    {n && n <= 6 && <b className="map-step">{n}</b>}
                    {place && <em className="map-point">{place}</em>}
                    {here.length > 0 && (
                      <span className="map-people">
                        {here.map((p) => (
                          <span key={p.id} className={`map-face${p.id === meId ? ' me' : ''}`} style={{ borderColor: p.color }} title={p.name}>
                            <Character outfit={p.outfit} size={20} age={ageOf(s, p)} crop="head" />
                          </span>
                        ))}
                      </span>
                    )}
                    {mine && <span className="map-me-tag jua">나</span>}
                  </div>
                )
              })}
            </div>
          </div>
          <ul className="map-key">
            {legend.map(([label, l]) => (
              <li key={label}><i style={{ background: l.bg, color: l.fg }}><TileIcon kind={l.icon} size={16} /></i>{label}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
