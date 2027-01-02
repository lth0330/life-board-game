import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactElement } from 'react'
import { Building, TileIcon } from '../art/Art'
import { GroundDecor, SkyScenery, Weather, decorSize } from '../art/Scenery'
import { artFile } from '../art/slots'
import { Landmark } from '../art/More'
import { Character, type Expr } from '../art/Character'
import { heightOf } from '../art/height'
import { EmoteBubble, RpsBubble } from './Emotes'
import { ageOf, TEAM_COLORS, UNI_NAMES } from '../engine/game'
import { distancesFrom, EVENT_ROAD_NAME, SWAY, swayOf, tileX, tileY, zigOffsets } from '../engine/board'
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
  farm: { label: '텃밭', bg: '#7FB241', fg: '#2A2118' }, // 시골 길 (12-10)
  boom: { label: '호재', bg: '#D6453A', fg: '#fff' }, // 도시 길 시장 칸 (12-10, 한국 주식 색: 오르면 빨강·내리면 파랑)
  crash: { label: '폭락', bg: '#2F6FC8', fg: '#fff' },
  rumor: { label: '소문', bg: '#7A4FB0', fg: '#fff' },
  work: { label: '업무', bg: '#3D5A80', fg: '#fff' }, // 💼 업무 칸 (직업 고르는 정지 칸 '직업'과 다름)
  rest: { label: '휴식', bg: '#E9DFC8', fg: '#2A2118' },
  goal: { label: '골', bg: '#FFD45C', fg: '#2A2118' },
  campus: { label: '대학교', bg: '#8A4FA8', fg: '#fff' },
  uni: { label: '대학', bg: '#B48AD8', fg: '#fff' },
  point: { label: '건물', bg: '#3B82C4', fg: '#fff' },
}
const POINT_LOOK: Record<string, { label: string; bg: string; icon: string }> = {
  shop: { label: '상점', bg: '#3B82C4', icon: 'shop' }, marriage: { label: '결혼식장', bg: '#D9578A', icon: 'date' },
  // 들르는 건물 (12-05)
  library: { label: '도서관', bg: '#2E6FD8', icon: 'library' }, gym: { label: '체육관', bg: '#E8742C', icon: 'gym' }, hospital: { label: '병원', bg: '#2F9E8F', icon: 'hospital' }, // 아이콘 그림 tile-library·gym·hospital (12-05 ChatGPT)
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

// 12-05: 들르는 건물(학생 도서관·청년 체육관·중년 병원)과 같은 모양의 장식 건물은 다른 건물로 (사건이 있는 건물과 헷갈리지 않게)
const NAMED_BUILDINGS: Record<string, string[]> = {
  child: ['우리 집', '유치원', '놀이터', '문방구'],
  student: ['학교', '학원', '아파트', '분식집'],
  young: ['회사', '카페', '원룸촌', '꽃집'],
  middle: ['아파트', '회사', '공원', '마트'],
  old: ['공원', '경로당', '병원', '꽃집'],
}
const ROOFS = ['#B5452F', '#2C5E8A', '#7A5232', '#3F8A4F', '#8A4FA8']

const TILT = 68 // 12-11 사용자: 하늘에서 내려다보는 느낌 대신 땅에서 앞을 보는 느낌 (62 → 68)
const LANE = 250
// 넓은 화면의 카메라. zoom 당기는 배율, top 판을 내리는 정도(vh), back 내 칸을 카메라에서 떼는 거리(판 px), bldW 배경 건물 너비
// 12-31 사용자: 너무 멀다 → 가까이(2.8.16) → 하늘 쪽 건물과 먼 칸이 안 보임 → 조금 물리고 땅을 더 멀리까지 (2.8.17) → 1-2 양옆이 넓음 → 다시 가까이. 낮은 화면(노트북)은 덜 당김
const HORIZON = 450 // 폰이 아닐 때 땅이 끝나는 판 위 자리 (back만큼 더 멀어짐)
const TOWN_HORIZON = 100 // 동네 화면은 땅이 더 멀리까지
const FAR_VIEW = { zoom: 0, top: 0, back: 0, bldW: 190 } // 폰·세로 태블릿: 예전 그대로 (zoom 0 = App.css 값)
function camView() {
  const w = window.innerWidth, h = window.innerHeight
  if (w < 900 || w < h * 1.15) return FAR_VIEW
  const k = Math.max(-0.35, Math.min(1, (h - 768) / 432)) // 768 → 0, 1200 → 1
  return { zoom: 1.38 + 0.62 * k, top: 19 - 16 * k, back: Math.round(190 + 160 * k), bldW: 235 }
}
// 길이 많이 휘어서 내 칸이 옆으로 치우치지 않게 카메라가 조금 따라감 (예전 폭 150만큼만 치우치게)
const camSway = (d: number) => Math.round(swayOf(d) * (1 - 150 / SWAY))
// 동네 (12-31 사용자: 길 하나만 덩그러니 있고 건물이 뜬금없이 놓임): 몇 칸마다 옆 골목이 갈라지고, 골목 뒤로 건물이 줄지어 섬.
// 골목 하나가 한 구역이고 어울리는 가게끼리 6채씩, 세 구역이 지나야 같은 건물이 다시 나옴 (1-2 사용자: 중복이 많음 → 윤곽이 다른 건물 12개 더함). 넓은 화면·계절 없는 판만 (폰은 길 그림 메모리 때문에 예전 배치)
const LANE_GAP = 5 // 골목 사이 칸 수
const LANE_LEN = 2700 // 골목 길이
const LANE_W = { walk: 200, edge: 116, road: 104, prop: 82 } // 보도·연석·찻길 폭, 가로수 자리
const ZONES: Record<string, string[][]> = {
  child: [['modernhouse', 'b:park', 'kinder', 'dental', 'hanok', 'family'], ['observatory', 'b:library', 'stationery', 'container', 'villa', 'bakery'], ['tentmarket', 'candy', 'cinema', 'foodtruck', 'toy', 'icecream']],
  student: [['academy', 'books', 'observatory', 'pcroom', 'rowhouse', 'stationery'], ['foodtruck', 'burger', 'warehouse', 'cinema', 'convenience', 'snackbar'], ['clocktower', 'family', 'greenhouse', 'container', 'apt', 'bakery']],
  young: [['greenhouse', 'rowhouse', 'clothes', 'warehouse', 'salon', 'flower'], ['glasstower', 'bank', 'office', 'foodtruck', 'container', 'clocktower'], ['modernhouse', 'gasstation', 'convenience', 'b:apartment', 'cinema', 'laundry']],
  middle: [['modernhouse', 'mart', 'gasstation', 'family', 'laundry', 'rowhouse'], ['clocktower', 'fire', 'greenhouse', 'pharmacy', 'police', 'post'], ['glasstower', 'cafe', 'warehouse', 'office', 'bank', 'tower']],
  old: [['hanok', 'market', 'tentmarket', 'teahouse', 'flower', 'ricecake'], ['pharmacy', 'clocktower', 'greenhouse', 'bathhouse', 'b:hospital', 'herbal'], ['rowhouse', 'b:park', 'villa', 'modernhouse', 'laundry', 'bakery']],
}
// 도시 판 거리 (12-05 정리: 여기저기 흩어져 있던 숫자를 한곳에). 단위 px, 칸·찻길 가운데에서 길과 직각으로 잰 거리
// 연석·보도 폭은 App.css .road-edge(150 → 반 75)·.road-walk(276 → 반 138)와 같이 맞출 것
const CITY = {
  walkFrom: 79, walkTo: 138, // 보도 (연석 끝 ~ 보도 끝)
  prop: 86, // 가로등·가로수·신호등: 보도의 찻길 쪽 끝 (12-04 사용자)
  dirtProp: 112, // 시골 흙길(폭 반 80) 가의 가로수: 길 바로 밖 풀밭
  bus: 200, // 정류장: 보도 바로 뒤
  bld: 245, // 배경 건물: 보도 바로 뒤 줄. 이름 있는 건물 가운데(240)와 같은 줄 (12-29 사용자: 배치가 자연스럽지 않음 → 길가에 한 줄)
  bldBeside: 340, // 대학교 바로 옆 칸: 조금 바깥 (겹치지 않게)
  bldClear: 145, // 배경 건물 밑변이 찻길 가운데에서 이만큼은 떨어져야 (찻길을 덮지 않게)
  point: [170, 420], // 들르는 건물(상점·결혼식장·도서관 등) [보통, 옆에 갈래 길이 있을 때]
  named: [190, 430], // 이름 있는 장식 건물 [보통, 옆에 갈래 길이 있을 때]
} as const
// 길가 건물 (그림 파일 street-*.webp, 세로/가로 비율)
const OLD_DECOR = ['bush', 'flowers', 'pond', 'fence', 'rocks', 'tuft']
// 12-05: 새 건물 12개(은행~유리 빌딩) 더함. 섞어서 늘어놓음
// 12-27 사용자: 건물이 어릴 때·학생·어른·노인에 맞게 → 단계마다 다른 목록 (그림이 없는 이름은 저절로 빠짐)
const STREET: Record<string, string[]> = {
  child: ['kinder', 'candy', 'toy', 'villa', 'icecream', 'b:park', 'bakery', 'stationery', 'apt', 'family', 'dental', 'books'],
  student: ['stationery', 'academy', 'snackbar', 'pcroom', 'apt', 'books', 'convenience', 'burger', 'b:library', 'cinema', 'icecream', 'villa', 'pizza'],
  young: ['office', 'cafe', 'convenience', 'tower', 'clothes', 'cinema', 'burger', 'villa', 'salon', 'bank', 'pizza', 'flower', 'b:apartment'],
  middle: ['apt', 'mart', 'bank', 'family', 'office', 'pharmacy', 'academy', 'laundry', 'police', 'dental', 'post', 'cafe', 'fire'],
  old: ['pharmacy', 'teahouse', 'market', 'flower', 'herbal', 'post', 'bathhouse', 'b:hospital', 'ricecake', 'laundry', 'villa', 'bakery'],
}
// 12-04: 이름 있는 건물처럼 비스듬히 본 그림(앞면 왼쪽 앞·오른쪽 옆면). 길 왼쪽 건물만 뒤집어 앞면이 길을 보게 (12-04 사용자: 다 왼쪽을 봄)
// 12-10 사용자: 노년 도시 길은 투자 칸이 많으니 건물도 투자 느낌(은행·사무실·유리 빌딩)만
// 12-10 사용자: 다른 갈래 길도 길 성격에 맞게 (b:는 이름 있는 건물 그림 building-*.webp)
const ROAD_BG: Partial<Record<string, string[]>> = {
  city: ['stock', 'exchange', 'invest', 'gold', 'bank', 'realty', 'money', 'savings', 'coin', 'tower'], // 12-11 투자 건물 그림 받음
  academy: ['academy', 'books', 'stationery', 'b:library', 'snackbar', 'b:school'], // 학원 길: 학원·서점·도서관·문방구 (12-27)
  play: ['toy', 'icecream', 'b:park', 'candy', 'cinema', 'pizza'], // 놀이 길: 장난감·아이스크림·놀이터·영화관 (12-27)
  startup: ['cafe', 'bakery', 'pizza', 'clothes', 'flower', 'salon'], // 창업 길: 작은 가게들
  company: ['office', 'cafe', 'tower', 'bank', 'b:office', 'post'], // 하던 일 계속: 회사·빌딩 (12-27: 4종류뿐이라 같은 사무실이 가까이 또 나옴 → 카페·우체국 더함)
  campus: ['b:school', 'b:library', 'b:apartment', 'cafe', 'books'], // 대학 길: 강의동·도서관·기숙사·카페·서점 (12-10: 텅 비어 있었음)
}
const B_H: Record<string, number> = { school: 0.93, library: 0.81, apartment: 1.17, office: 1.05, park: 0.6, hospital: 0.99 }
const bgFile = (k: string) => (k.startsWith('b:') ? artFile(`building-${k.slice(2)}`) : artFile(`street-${k}`))
const pick = <T,>(list: T[], n: number) => list[((n % list.length) + list.length) % list.length] // 대학 길은 칸 번호가 음수
// 12-11 사용자: 미용실 같은 같은 건물이 한 화면에 여럿 → 일정한 간격 대신 섞어서 고름
const mix = (...ns: number[]) => ns.reduce((h, n) => Math.imul(h ^ (n + 0x9e37), 0x85ebca6b) >>> 0, 0x2545f491) >>> 7
// 단계별 목록을 순서대로 돌림: 길 양쪽이 번갈아 쓰고, 뒷줄은 반 바퀴 어긋나서 같은 건물이 가까이 안 옴 (12-27, 전에는 무작위라 겹칠 때가 있었음)
const streetOf = (stage: string) => (STREET[stage] ?? STREET.young).filter((k) => bgFile(k))
// 가로수 (12-27 사용자: 나무가 다 똑같음): 단계마다 어울리는 나무를 섞고 크기·방향도 조금씩 다르게
const TREES: Record<string, string[]> = {
  child: ['streettree', 'cherry', 'poplar'], student: ['ginkgo', 'streettree', 'cherry', 'poplar'], young: ['streettree', 'poplar', 'maple', 'cherry'],
  middle: ['maple', 'streettree', 'ginkgo', 'pine'], old: ['pine', 'ginkgo', 'maple', 'streettree'],
}
const bgRatio = (k: string) => (k.startsWith('b:') ? B_H[k.slice(2)] : STREET_H[k])
const SLIM: Record<string, number> = { clocktower: 0.5, glasstower: 0.56 } // 가늘고 높은 건물은 너비를 줄임
const STREET_H: Record<string, number> = {
  // 1-2 윤곽이 다른 건물 (동네 화면에만)
  hanok: 0.66, greenhouse: 0.83, rowhouse: 0.98, clocktower: 2.88, observatory: 1.09, warehouse: 0.71, tentmarket: 0.71, foodtruck: 0.57, glasstower: 2.68, modernhouse: 0.91, container: 0.93, gasstation: 0.73,
  bakery: 1.01, mart: 0.66, cafe: 1.02, apt: 1.62, flower: 1.16, office: 1.34, clothes: 0.99, villa: 1.41,
  bank: 0.92, post: 0.94, pharmacy: 1.0, books: 0.97, pizza: 0.97, laundry: 0.99, salon: 0.99, icecream: 0.97, police: 0.88, fire: 0.91, cinema: 0.92, tower: 1.16,
  // 12-27 나이대별 건물
  kinder: 0.93, toy: 0.99, candy: 1.26, stationery: 0.81, snackbar: 1.0, academy: 1.04, pcroom: 0.93, convenience: 0.91, burger: 1.05, dental: 1.1,
  family: 0.99, teahouse: 0.84, herbal: 1.0, market: 0.91, bathhouse: 1.0, ricecake: 0.98,
  // 12-11 투자 건물 8개 (노년 도시 길만)
  coin: 1.71, exchange: 1.02, gold: 1.01, invest: 1.56, money: 1.0, realty: 1.01, savings: 1.26, stock: 1.1 }
// 12-10: 노년 시골 길 바깥쪽은 도시 건물 대신 시골 마을(country-*.webp, 사용자 A안: 대충 섞지 말고 마을처럼 묶어서)
// 첫째 줄(길 옆) = 집·건물, 둘째 줄 = 논·밭, 작은 것은 어울리는 자리에. 입구엔 느티나무 + 정자
// [그림, 시골 길 첫 칸부터 몇 칸째, 길 바깥 가장자리에서 떨어진 거리, 너비]
const COUNTRY_H: Record<string, number> = { house: 0.77, hanok: 0.75, greenhouse: 0.67, barn: 0.74, field: 0.59, paddy: 0.57, pavilion: 0.84, jars: 0.57, tractor: 0.63, scarecrow: 0.92, zelkova: 1.09, coop: 0.78 }
// 비스듬히 내려다봐서 한 칸 뒤 물건은 거의 가려짐 → 작은 것(장독대·경운기)은 건물 줄 앞 빈 줄에, 허수아비는 밭 바로 앞에
const COUNTRY_PLAN: [string, number, number, number][] = [
  ['zelkova', 0, 380, 180], ['pavilion', 0, 620, 170],
  ['house', 1, 380, 190], ['jars', 1.45, 210, 110], ['paddy', 1.1, 620, 240],
  ['hanok', 2, 380, 190], ['scarecrow', 2.55, 640, 80],
  ['barn', 3, 380, 180], ['tractor', 3.4, 240, 110], ['field', 3.1, 620, 240],
  ['greenhouse', 4, 380, 200], ['paddy', 4.1, 620, 240],
  // 12-10 시골 길 9칸(B안) → 뒤쪽 반은 같은 그림을 다른 순서로
  ['zelkova', 5, 380, 180], ['coop', 5.3, 620, 160],
  ['hanok', 6, 380, 190], ['jars', 6.45, 210, 110], ['field', 6.1, 620, 240],
  ['greenhouse', 7, 380, 200], ['scarecrow', 7.55, 640, 80],
  ['house', 8, 380, 190], ['field', 8.1, 620, 240],
]
// 12-11 사용자: 판을 끌면 건물·나무가 깜빡임 → 밑변이 바닥과 딱 붙어 있으면 브라우저가 바닥 앞/뒤를 헷갈려 잠깐 숨김. 바닥에서 3px 띄움
const stand: CSSProperties = { transformOrigin: '50% 100%', transform: `translateZ(3px) rotateX(-${TILT}deg)` }

interface Props {
  s: GameState
  focus: Player
  showSteps: boolean
  posOf?: (p: Player) => number // 걷는 연출 중에는 실제 위치 대신 지금 보여줄 칸
  walkingId?: number | null // 지금 걷고 있는 사람 (통통 튀는 동작)
  walkTo?: number | null // 걷는 중이면 도착할 칸 (길 그림을 걷는 동안 고정하는 데 씀)
  canPan?: boolean // 끌어서 보기는 내 차례에만
  emotes?: Record<number, Expr> // 지금 머리 위에 띄울 표정 (플레이어 번호 → 표정)
  say?: { playerId: number; text: string } | null // AI 말 (그 캐릭터 머리 위에, 2026-10-21)
  hands?: Record<number, number | null> // 가위바위보 손 (null = 고르는 중)
}

// 칸 옆면 색: 윗면 색을 어둡게 (12-04 사용자: 그림자가 3D도 2D도 아님 → 두께 있는 판)
function darker(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return '#2A2118'
  const n = parseInt(m[1], 16)
  const f = (v: number) => Math.round(v * 0.62).toString(16).padStart(2, '0')
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`
}

export function Board({ s, focus, showSteps, posOf = (p) => p.pos, walkingId = null, walkTo = null, canPan = false, emotes = {}, hands = {}, say = null }: Props) {
  const theme = s.settings.theme // 테마 맵 판 겉모습 (2026-10-29). 테마 미니게임·사건은 engine
  const groundFile = artFile(theme ? 'ground' : 'ground-brick', theme) // 땅 그림 파일 (반복 무늬). 12-29 사용자: 도시에 초록 바닥은 안 맞음 → 연한 벽돌 (시안 12개 중 '나'). 계절 판은 그대로, 노년 시골 길만 풀밭(CountryGrass)
  const st = s.stages[s.stageIdx]
  const focusPos = posOf(focus)
  const fd = st.tiles[focusPos].d
  // 끌어서 보기: pan.y > 0 이면 앞쪽(먼 칸), < 0 이면 뒤쪽
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  useEffect(() => { setPan({ x: 0, y: 0 }) }, [focus.id, focusPos, s.stageIdx])
  useEffect(() => { if (!canPan) { drag.current = null; setDragging(false); setPan({ x: 0, y: 0 }) } }, [canPan])
  // 끌어서 옮긴 깊이. 12-11 사용자: 끌 때 건물·나무·가로등이 계속 깜빡임 → 끄는 동안은 누른 순간 기준으로 고정하고 앞뒤를 넉넉히(slack) 그려
  // 움직일 때마다 그림이 지워졌다 다시 생기지 않게 (놓으면 다시 계산)
  const panD = (dragging && drag.current ? drag.current.py : pan.y) / 150
  const slack = dragging ? 4 : 0
  // 12-04 사용자: 판(잔디)의 먼 끝이 화면 맨 위까지 올라가 하늘의 빌딩 줄을 가림 → 폰이 아니면 잔디를 앞쪽 7.6칸까지만 깔고(.horizon-mark 자리)
  // 그 높이를 재서 하늘 그림 아래 끝(지평선)을 맞춤. 잔디 밖으로 나가는 칸·건물은 그리지 않음 (폰은 예전 그대로)
  const worldRef = useRef<HTMLDivElement>(null), planeRef = useRef<HTMLDivElement>(null)
  const [hz, setHz] = useState<number | null>(null)
  // 12-11 사용자: 건물이 지나치기도 전에 사라짐 → 화면 맨 아래에 닿는 판 위 자리(판 좌표 y)를 재서, 건물 밑동이 화면 아래로 나갈 때 흐려지게
  const probeRef = useRef<HTMLDivElement>(null)
  const [bottomP, setBottomP] = useState<number | null>(null)
  const [wideView, setWideView] = useState(() => window.innerWidth > 600)
  const [view, setView] = useState(camView)
  useEffect(() => {
    const fit = () => {
      const w = worldRef.current, p = planeRef.current
      const wide = window.innerWidth > 600
      setWideView(wide)
      setView((v) => { const n = camView(); return n.zoom === v.zoom && n.back === v.back ? v : n })
      const pr = probeRef.current
      if (w && pr) {
        const bottom = w.getBoundingClientRect().bottom
        let lo = 0, hi = 2400
        for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; pr.style.top = `${m}px`; if (pr.getBoundingClientRect().top < bottom) lo = m; else hi = m }
        setBottomP(Math.round(lo))
      }
      if (!w || !p || !wide) { setHz(null); return }
      setHz(Math.round(p.getBoundingClientRect().top - w.getBoundingClientRect().top))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [view]) // 카메라가 바뀌면 지평선·화면 아래 끝을 다시 잼
  const zig = useMemo(() => zigOffsets(st), [st])
  const xAt = (t: Tile) => tileX(t, zig) // 좁은 옆길은 지그재그 (칸끼리 안 겹치게)
  const yAt = (t: Tile) => tileY(t) // 칸 위치는 고정. 카메라(.track)가 fd만큼 움직임
  // 건물 밑동(칸 가운데 + 100)이 화면 아래 끝에 닿는 깊이 → 조금 앞(0.35칸)에서 흐려지기 시작, 그 뒤 2.5칸 지나면 안 그림 (다 흐려진 뒤)
  const camD = fd + panD
  // 12-29 자동 점검: 차례가 멀리 있는 사람에게 넘어갈 때 카메라가 0.23초에 훑고 지나가면서, 그리지 않은 중간 구간의 빈 길이 번쩍 보였음
  // → 2칸 넘게 옮길 때는 훑지 않고 바로 바꿈 (걷기는 한 칸씩이라 그대로)
  const lastFd = useRef(fd)
  const camCut = Math.abs(fd - lastFd.current) > 2
  useEffect(() => { lastFd.current = fd }, [fd])
  // 동네 화면은 건물이 한 줄로 서 있어 같이 사라지면 휑함 → 화면 아래로 다 나간 뒤에 (-1)
  const town = !theme && wideView && view.zoom > 0
  const exitD = bottomP !== null ? (tileY(st.tiles[0]) + st.tiles[0].d * 150 + 100 - view.back - bottomP) / 150 : -1
  const fadeLine = camD + exitD + (town ? -1.7 : 0.35), goneLine = fadeLine - 2.5
  const horizon = town ? TOWN_HORIZON : HORIZON
  const farD = wideView ? (town ? 10 : 7.2) : 11 // 몇 칸 앞까지 그릴지
  const visible = (t: Tile) => t.d >= Math.min(camD - 2.5, goneLine) - slack && t.d <= fd + panD + farD + slack
  // 12-11 사용자: 폰에서 캐릭터가 한 칸 갈 때마다 길이 깜빡임 → 길 그림(큰 그림 한 장)이 칸마다 크기가 바뀌어 통째로 다시 그려졌음.
  // 걷는 동안은 출발 칸 ~ 도착 칸을 한 번에 그려 두고 크기를 고정 (도착하면 다시 맞춤). 끌 때처럼
  const walkFrom = useRef<number | null>(null)
  const flown = useRef(new Map<string, number>()) // 날아간 비둘기 무리 → 날아오른 시각 (단계마다 한 번)
  if (walkingId === null || walkTo === null) walkFrom.current = null
  else if (walkFrom.current === null) walkFrom.current = fd
  const toD = walkTo !== null && st.tiles[walkTo] ? st.tiles[walkTo].d : fd
  // 12-11 사용자: 2.1.3 뒤에도 주사위 던질 때·걸을 때 깜빡임 → 길 그림 범위를 넉넉히(앞으로 6칸 더) 잡아 두고, 필요한 범위를 벗어날 때만 다시 잡음
  // (예전엔 던질 때·도착할 때마다 범위가 바뀌어 큰 길 그림을 통째로 다시 그렸음)
  const wf = walkFrom.current
  const needLo = Math.min(camD, wf ?? camD, walkTo !== null ? toD : camD) - 2.5 - view.back / 150 - slack
  const needHi = Math.max(camD, wf ?? camD, walkTo !== null ? toD : camD) + 13 + slack
  const roadWin = useRef<[number, number, number] | null>(null)
  const rw = roadWin.current
  if (!rw || rw[2] !== s.stageIdx || needLo < rw[0] || needHi > rw[1] || rw[1] - rw[0] > needHi - needLo + 16) roadWin.current = [needLo - 2, needHi + 6, s.stageIdx]
  const [rLo, rHi] = roadWin.current!
  const roadVisible = (t: Tile) => t.d >= rLo && t.d <= rHi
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
  const thru = (a: [number, number], c0: [number, number], e: [number, number]): [number, number][] => [a, [2 * c0[0] - (a[0] + e[0]) / 2, 2 * c0[1] - (a[1] + e[1]) / 2], e]
  const roads: { pts: [number, number][]; kind: string }[] = [] // pts: 시작·(꺾는 점)·끝
  st.tiles.forEach((t, i) => {
    if (!roadVisible(t)) return // 길은 보이는 칸보다 몇 칸 더 (지평선에서 잘림, 12-04 사용자: 길이 둥글게 끝나 보임)
    const kindOf = (j: number) => (st.tiles[j].road === 'event' ? 'event' : st.tiles[j].road === 'main' ? 'main' : st.tiles[j].road === 'country' && !theme ? 'country' : 'side')
    const ins = prevOf.get(i) ?? [], outs = t.next
    for (const n of outs) {
      const m = mid(C(t), C(st.tiles[n]))
      // 첫 칸: 길이 칸 아래에서 둥글게 끝나 말려 보였음 → 화면 앞쪽으로 곧게 이어져 나가게 (12-01)
      if (!ins.length) roads.push({ pts: [[C(t)[0], C(t)[1] + 500], C(t), m], kind: kindOf(n) })
      // 12-11 사용자: 칸이 인도까지 삐져나옴 → 곡선이 칸 가운데를 지나가게 (꺾는 점을 칸 가운데보다 조금 바깥에 둬서 곡선이 칸 가운데를 지남)
      for (const p of ins) roads.push({ pts: thru(mid(C(st.tiles[p]), C(t)), C(t), m), kind: kindOf(t.road === 'country' || st.tiles[p].road === 'country' ? (t.road === 'country' ? i : p) : n) }) // 시골 길 끝 → 본 길 합쳐지는 곳까지 흙길 (12-11 사용자: 합쳐지기 직전 반 칸이 찻길·인도로 그려져 분홍 덩어리 → 흙길이 인도를 가로질러 찻길에 바로 닿게)
    }
    if (!outs.length) for (const p of ins) roads.push({ pts: [mid(C(st.tiles[p]), C(t)), C(t), [C(t)[0], C(t)[1] - 300]], kind: kindOf(i) }) // 마지막 칸도 뒤로 이어지게
  })
  // 옆 골목: 들르는 건물(상점 등)·갈림길·합쳐지는 곳을 피해 LANE_GAP칸마다 하나. y 골목 가운데, x0 골목이 시작하는 길, room 다음 골목까지 거리
  const lanes: { y: number; x0: number; side: number; n: number; room: number }[] = []
  if (town) {
    const pts = roads.flatMap((r) => { const [a, b, c] = r.pts; return Array.from({ length: 13 }, (_, k) => { const u = k / 12, v = 1 - u; return c ? [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]] : [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] }) })
    const laneAt = (n: number) => {
      const near = (o: number, busy: (t: Tile, i: number) => boolean) => st.tiles.some((t, i) => Math.abs(t.d - n * LANE_GAP - o) < 1.1 && busy(t, i))
      const o = [2.5, 1.5, 3.5, 0.5].find((o) => !near(o, (t, i) => !!t.point || !!t.fork || (prevOf.get(i)?.length ?? 0) > 1)) ?? [2.5, 1.5, 3.5, 0.5, 4.5].find((o) => !near(o, (t) => !!t.point)) ?? 2.5
      return n * LANE_GAP + o
    }
    for (let n = Math.ceil(rLo / LANE_GAP); n * LANE_GAP <= Math.min(rHi, Math.max(...st.tiles.map((t) => t.d)) + 4); n++) {
      const d = laneAt(n), y = tileY({ d } as Tile) + 60
      const xs = pts.filter((p) => Math.abs(p[1] - y) < 40).map((p) => p[0])
      if (!xs.length) continue
      for (const side of [-1, 1]) {
        if (st.tiles.some((t) => t.road === 'country' && Math.sign(t.lane) === side && Math.abs(t.d - d) < 1.6)) continue // 시골 마을 쪽은 풀밭
        lanes.push({ y, side, n, x0: side > 0 ? Math.max(...xs) : Math.min(...xs), room: (laneAt(n + 1) - d) * 150 })
      }
    }
  }
  // 땅 (1-2 사용자: 벽돌 위에 검은 줄 두른 네모 터가 떠 보임 → 땅 전체를 잔디로, 건물 앞은 보도와 이어진 포장)
  const lots: ReactElement[] = [], pads: ReactElement[] = [] // 길 밑에 까는 것(잔디 얼룩·꽃·포장 가장자리), 길 위에 까는 포장
  let roadBox: [number, number, number, number] | null = null
  if (roads.length) {
    const xs = roads.flatMap((r) => r.pts.map((q) => q[0])), ys = roads.flatMap((r) => r.pts.map((q) => q[1]))
    const ox = Math.min(...xs) - 160, oy = Math.min(...ys) - 160 // 보도 테두리 반 폭 142보다 넉넉히 (120이라 폰 캔버스에서 테두리가 잘렸음 12-29)
    const w = Math.max(...xs) - ox + 160, h = Math.max(...ys) - oy + 160
    roadBox = [ox, oy, w, h]
    const laneD = lanes.map((l) => `M${l.x0 - ox} ${l.y - oy}h${l.side * LANE_LEN}`).join('')
    const seg = (r: { pts: [number, number][] }) => { const [a, b, c] = r.pts.map((q) => [q[0] - ox, q[1] - oy]); return c ? `M${a[0]} ${a[1]}Q${b[0]} ${b[1]} ${c[0]} ${c[1]}` : `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` }
    // 넓은 화면은 잔디가 판 위 450px에서 끝남(.horizon-mark) → 길도 거기서 곧게 잘라 지평선 너머로 이어지는 것처럼
    // 12-11 사용자: 폰에서 끌 때 길이 깜빡임 → 자르는 선이 손가락 움직임마다 바뀌어 큰 길 그림 전체를 매번 다시 그렸음. 끄는 동안은 누른 순간 값으로 고정(놓으면 다시 맞춤)
    // 12-11 사용자: 걸을 때도 길이 깜빡임 → 걷는 동안도 자르는 선을 바꾸지 않음 (도착 칸 기준으로 고정: 걷는 동안 길이 지평선 쪽으로 조금 더 길게 보일 뿐)
    // 12-11: 자르는 선을 길 그림에 두지 않고, 움직이지 않는 판 위 틀(.road-clip)이 지평선 아래만 보여 줌 → 카메라가 움직여도 길 그림은 그대로 옮겨지기만 함
    const d = (k?: string) => roads.filter((r) => (k ? r.kind === k : r.kind !== 'country')).map(seg).join('')
    // 횡단보도: 신호등이 서는 칸(갈림길 바로 앞)과 갈림길 사이 찻길에 흰 줄무늬 (12-03, 도시 판만)
    const zebras: ReactElement[] = []
    if (!theme) st.tiles.forEach((t, i) => {
      if (!roadVisible(t) || t.road !== 'main' || t.fork) return // 길 그림 안이라 길과 같은 기준 (걷는 동안 안 바뀌게)
      const f = t.next.find((n) => st.tiles[n].fork)
      if (f === undefined) return
      const [mx, my] = mid(C(t), C(st.tiles[f])), [fx, fy] = C(st.tiles[f]), [tx, ty] = C(t)
      const ang = (Math.atan2(fy - ty, fx - tx) * 180) / Math.PI
      zebras.push(<g key={`zb${i}`} transform={`translate(${mx - ox} ${my - oy}) rotate(${ang})`}>{[-52, -31, -10, 11, 32].map((y) => <rect key={y} x={-20} y={y} width={40} height={13} rx={2} className="road-zebra" />)}</g>)
    })
    // 12-14 사용자: 갈림길에서 인도에 초록 잔디가 조금씩 보임 → 갈라지는(합쳐지는) 두 길 사이 V자 끝이 뾰족하게 인도 사이로 파고들었음.
    // 두 길 가운데 선을 따라 인도를 한 줄 더 깔아, 두 길 사이가 충분히 벌어진 곳(가운데 사이 500)부터 잔디가 둥글게 시작하게
    let vfill = '', wedge = '' // wedge = 두 길 가운데 선 사이를 채운 면 (12-28: 두 보도 사이에 검은 틈·두꺼운 줄눈 조각이 보였음)
    const legs = (i: number, out: boolean, j: number): [number, number][] => {
      const t = st.tiles[i], u = st.tiles[j]
      const far = out ? u.next.find((n) => st.tiles[n].road === u.road) : (prevOf.get(j) ?? []).find((n) => st.tiles[n].road === u.road)
      return [C(t), mid(C(t), C(u)), C(u), ...(far !== undefined ? [mid(C(u), C(st.tiles[far]))] : [])]
    }
    st.tiles.forEach((t, i) => {
      if (theme || !roadVisible(t)) return
      for (const out of [true, false]) {
        const js = (out ? t.next : prevOf.get(i) ?? []).filter((j) => st.tiles[j].road !== 'country' && t.road !== 'country').sort((a, b) => C(st.tiles[a])[0] - C(st.tiles[b])[0])
        for (let k = 0; k + 1 < js.length; k++) {
          const A = legs(i, out, js[k]), B = legs(i, out, js[k + 1])
          const pts: [number, number][] = [], ea: number[][] = [], eb: number[][] = []
          for (let q = 0; q + 1 < Math.min(A.length, B.length); q++) {
            let done = false
            for (let v = 0; v <= 1; v += 0.1) {
              const a = [A[q][0] + (A[q + 1][0] - A[q][0]) * v, A[q][1] + (A[q + 1][1] - A[q][1]) * v], b = [B[q][0] + (B[q + 1][0] - B[q][0]) * v, B[q][1] + (B[q + 1][1] - B[q][1]) * v]
              pts.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); ea.push(a); eb.push(b)
              if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 500) { done = true; break }
            }
            if (done) break
          }
          if (pts.length > 1) wedge += [...ea, ...eb.reverse()].map(([x, y], n) => `${n ? 'L' : 'M'}${x - ox} ${y - oy}`).join('') + 'Z'
          if (pts.length > 1) vfill += pts.map(([x, y], n) => `${n ? 'L' : 'M'}${x - ox} ${y - oy}`).join('')
        }
      }
    })
    // 12-28 사용자: 중년 갈림길 보도에 검은 틈 → 나란히 가까이 가는 두 길 사이(가운데 사이 470까지)도 면으로 채움
    if (!theme) st.tiles.forEach((t, i) => {
      if (!roadVisible(t) || t.road === 'country') return
      for (const u of st.tiles) {
        if (u.road === t.road || u.road === 'country' || !roadVisible(u) || C(u)[0] <= C(t)[0] || Math.abs(u.d - t.d) > 0.6) continue
        for (const a of t.next.length ? t.next : [i]) for (const b of u.next) {
          const q = [t, st.tiles[a], st.tiles[b], u]
          if (q.some((x) => x.road === 'country') || Math.hypot(C(t)[0] - C(u)[0], C(t)[1] - C(u)[1]) > 470 || Math.hypot(C(q[1])[0] - C(q[2])[0], C(q[1])[1] - C(q[2])[1]) > 470) continue
          wedge += q.map((x, n) => `${n ? 'L' : 'M'}${C(x)[0] - ox} ${C(x)[1] - oy}`).join('') + 'Z'
        }
      }
    })
    // 12-04 사용자: 단계 끝까지 가도 끝인 줄 모름 → 마지막 칸 바로 뒤 찻길에 체크무늬 결승선 (아치는 아래 칸 그리기에서)
    const finish: ReactElement[] = []
    // 12-29: 바닥이 벽돌이 되면서 노년 시골 길 바깥은 풀밭으로 남김 (흙길 안쪽 170부터 바깥으로)
    const ct = theme ? [] : st.tiles.filter((t) => t.road === 'country')
    const grassFile = artFile('ground')
    let grass: { src: string; edge: string; side: number } | null = null
    if (!town && ct.length && grassFile && ct.some(roadVisible)) { // 동네 화면은 땅 전체가 잔디
      const sd = Math.sign(ct[0].lane) || 1
      grass = { src: grassFile, side: sd, edge: ct.map((t) => `${C(t)[0] - sd * 170},${C(t)[1]}`).join(' ') }
    }
    st.tiles.forEach((t, i) => {
      if (!roadVisible(t) || t.next.length) return
      const [x, y] = C(t)
      for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++) finish.push(<rect key={`fn${i}-${r}-${k}`} x={x - 66 + k * 13.2 - ox} y={y - 118 + r * 13 - oy} width={13.2} height={13} className={(r + k) % 2 ? 'finish-b' : 'finish-w'} />)
    })
    ground.push(
      <svg key="roads" className={`road-net${wideView ? '' : ' src-only'}`} style={{ left: ox, top: oy }} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        {/* 보도 (12-01 도시 배경: 찻길 양옆으로 길을 따라) → 연석 → 찻길 */}
        <path d={laneD} className="road-walk-edge" style={{ strokeWidth: LANE_W.walk + 8 }} />
        <path d={d()} className="road-walk-edge" />
        <path d={vfill} className="road-walk-edge" />
        {/* 12-11 사용자: 흙길이 인도를 덮으니 인도가 비스듬히 뚝 잘려 뜬금없음 → 흙길은 인도 테두리 위·인도 밑에 깔아
            인도는 끊기지 않고 이어지고, 흙길은 인도 바깥 가장자리에서 (테두리 선 없이) 시작하는 진입로처럼 */}
        <path d={d('country')} className="road-dirt-edge" />
        <path d={d('country')} className="road-dirt" />
        <path d={d('country')} className="road-dirt-rut" />
        <path d={laneD} className="road-walk" style={{ strokeWidth: LANE_W.walk }} />
        <path d={laneD} className="road-walk-joint" style={{ strokeWidth: LANE_W.walk }} />
        <path d={d()} className="road-walk" />
        <path d={vfill} className="road-walk" />
        <path d={d()} className="road-walk-joint" />
        <path d={wedge} className="road-walk-fill" />
        <path d={laneD} className="road-edge" style={{ strokeWidth: LANE_W.edge }} />
        <path d={d()} className="road-edge" />
        <path d={laneD} className="road-alley" />
        <path d={d()} className="road-asphalt" />
        <path d={d('main') + d('side')} className="road-line" />
        <path d={d('event')} className="road-line event" />
        {zebras}
        {finish}
      </svg>,
    )
    if (grass) ground.unshift(<CountryGrass key="grass" {...grass} />)
    if (!wideView) ground.push(<PhoneRoad key="roadcv" box={[ox, oy, w, h]} sig={`${s.stageIdx}|${theme ?? ''}|${ox}|${oy}|${w}|${h}|${d()}|${d('country')}|${vfill}|${wedge}`} />)
  }
  // 12-04: 길가 소품·배경 건물이 찻길 위에 서지 않게, 보이는 모든 찻길 가운데 선까지의 거리를 잼
  // 12-14 사용자: 학생 단계 갈림길에서 건물이 인도까지 들어옴 → 길 위 점들 사이가 멀면(곧은 길은 9점) 점과 점 사이를 지나는 길을 못 봐서
  // 실제보다 멀다고 잼. 점이 아니라 이웃한 두 점을 잇는 선분까지의 거리로
  const roadSegs: [number, number, number, number][] = roads.flatMap((r) => {
    const [a, b, c] = r.pts
    const n = c ? 12 : 8
    const at = (k: number): [number, number] => {
      const u = k / n, v = 1 - u
      return c ? [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]] : [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
    }
    return Array.from({ length: n }, (_, k) => [...at(k), ...at(k + 1)] as [number, number, number, number])
  })
  const mainSegs = roadSegs.length
  for (const l of lanes) roadSegs.push([l.x0, l.y, l.x0 + l.side * LANE_LEN, l.y])
  const roadDist = (x: number, y: number) => {
    let m = Infinity
    for (const [x1, y1, x2, y2] of roadSegs) {
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy
      const u = L ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)) : 0
      m = Math.min(m, Math.hypot(x1 + dx * u - x, y1 + dy * u - y))
    }
    return m
  }
  // 칸에서 길이 지나가는 방향의 오른쪽 (보도는 길과 직각 방향으로 떨어져 있음, 휘는 곳에서 옆으로만 띄우면 찻길에 걸렸음)
  const rightOf = (i: number): [number, number] => {
    const t = st.tiles[i]
    const a = C(st.tiles[(prevOf.get(i) ?? []).find((j) => st.tiles[j].road === t.road) ?? i])
    const b = C(st.tiles[t.next.find((j) => st.tiles[j].road === t.road) ?? i])
    let dx = b[0] - a[0], dy = b[1] - a[1]
    const L = Math.hypot(dx, dy)
    if (L < 1) return [1, 0]
    dx /= L; dy /= L
    return [-dy, dx]
  }
  // 배경 건물 하나 (밑변 양 끝과 가운데가 모두 보도 밖일 때만: 휘는 곳·갈래 길 옆에서 찻길을 덮지 않게)
  const placed: [number, number][] = []
  // 들르는 건물·이벤트 길 입구 자리는 먼저 맡아 둠
  if (town) for (const t of st.tiles) {
    if (t.point) placed.push([xAt(t) + 60 + (t.d % 2 ? 1 : -1) * 240, yAt(t) + 60])
    for (const o of t.fork?.options ?? []) if (o.road === 'event') placed.push([xAt(st.tiles[o.to]) + (st.tiles[o.to].lane >= 0 ? 370 : -260), yAt(t) + 40])
  }
  // 12-11 사용자: 칸을 옮기면 지나간 건물·나무·신호등이 순식간에 사라짐 → 카메라 앞 1.5칸까지는 그대로 두고 .fading(서서히 투명)으로
  let fadeNow = false
  // 건물 앞마당: 건물 밑에서 가까운 보도까지 이어진 포장 (보도 테두리를 덮어서 끊기지 않게)
  const walkIn = (x: number, y: number, dx: number, dy: number, max: number): number | null => {
    for (let n = 0; n <= max; n += 6) { const v = mainDist(x + dx * n, y + dy * n); if (v <= CITY.walkTo - 1) return n }
    return null
  }
  const mainDist = (x: number, y: number) => {
    let m = Infinity
    roadSegs.forEach(([x1, y1, x2, y2], n) => {
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy, u = L ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)) : 0
      m = Math.min(m, Math.hypot(x1 + dx * u - x, y1 + dy * u - y) + (n >= mainSegs ? CITY.walkTo - LANE_W.walk / 2 : 0))
    })
    return m
  }
  const pad = (key: string, bx: number, by: number, w: number, side: number) => {
    const hw = w / 2 + 6, T = by - 70, B = by + 42
    let d = ''
    const down = [-hw, -hw / 2, 0, hw / 2, hw].map((o) => walkIn(bx + o, B, 0, 1, 150))
    const sideN = [T + 20, (T + B) / 2, B].map((y) => walkIn(bx - side * hw, y, -side, 0, 120))
    if (down.every((n) => n !== null)) d = `M${bx - hw + 26} ${T}H${bx + hw - 26}Q${bx + hw} ${T} ${bx + hw} ${T + 26}` + [4, 3, 2, 1, 0].map((n) => `L${bx - hw + (n * hw) / 2} ${B + down[n]! + 3}`).join('') + `V${T + 26}Q${bx - hw} ${T} ${bx - hw + 26} ${T}Z`
    else {
      const o = bx + side * hw
      d = `M${o - side * 26} ${T}Q${o} ${T} ${o} ${T + 26}V${B - 26}Q${o} ${B} ${o - side * 26} ${B}`
      d += sideN.every((n) => n !== null) ? [2, 1, 0].map((n) => `L${bx - side * (hw + sideN[n]! + 3)} ${[T + 20, (T + B) / 2, B][n]}`).join('') + `L${bx - side * (hw + sideN[0]! + 3)} ${T}Z`
        : `H${bx - side * (hw - 26)}Q${bx - side * hw} ${B} ${bx - side * hw} ${B - 26}V${T + 26}Q${bx - side * hw} ${T} ${bx - side * (hw - 26)} ${T}Z`
    }
    lots.push(<path key={`e${key}`} d={d} className="pad-edge" />)
    pads.push(<path key={key} d={d} className="pad" />)
  }
  const bgBld = (key: string, kind: string, bx: number, by: number, flip: boolean): boolean => {
    const file = bgFile(kind), w = view.bldW * (SLIM[kind] ?? 1), h = w * (bgRatio(kind) ?? 1)
    // 12-14 사용자: 학생 단계 갈림길에서 건물이 인도까지 들어옴 → 서 있는 그림은 밑변 뒤쪽(화면 위쪽) 땅도 덮음.
    // 옆으로 퍼지는 갈래 길은 건물 바로 뒤를 지나가서 밑변만 재면 괜찮다고 나왔음 → 밑변과 그 뒤 60·120까지 재기
    if (!file || ![0, 60, 120].every((b) => [-w / 2, 0, w / 2].every((o) => roadDist(bx + o, by - b) > CITY.bldClear))) return false
    // 12-11 사용자: 같은 건물이 3~4개 겹쳐 있음 (단계 끝 두 줄·두 번째 줄·V자 땅이 길가 줄과 같은 자리에) → 이미 세운 건물과 너무 가까우면 안 세움
    if (placed.some(([x, y]) => Math.abs(x - bx) < w * 0.85 && Math.abs(y - by) < 120)) return false
    placed.push([bx, by])
    // 휘는 길에선 건물이 칸보다 앞·뒤에 서서, 칸 위치로 재면 화면 한가운데서 흐려졌음 → 건물 밑동이 실제로 선 자리로 (12-31)
    const standD = (tileY(st.tiles[0]) + 60 - by) / 150 + st.tiles[0].d
    if (town && standD >= fadeLine - 1) pad(key, bx, by, w, flip ? -1 : 1)
    items.push(<div key={key} className={`bld street-bld${standD < fadeLine ? ' fading' : ''}`} style={{ ...stand, left: bx - w / 2, top: by - h + 30, width: w, height: h }}><img src={file} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block', transform: flip ? 'scaleX(-1)' : undefined }} /></div>)
    return true
  }
  // 12-29: 곧 옆길이 벌어지는 쪽에 높은 건물이 서면 옆길 칸을 가림 → 낮은 건물만
  const lowStreet = streetOf(st.id).filter((k) => (bgRatio(k) ?? 1) <= 1.05)
  const laneSoon = (t: Tile, side: number) => t.road === 'main' && st.tiles.some((x) => x.lane === side && x.d > t.d && x.d < t.d + 6)
  const street = streetOf(st.id), trees = TREES[st.id] ?? TREES.young
  // 골목을 따라 줄지어 선 건물. 다음 골목까지 자리가 남으면 뒤로 한 줄씩 더 (빈 땅이 안 생기게)
  for (const l of lanes) {
    const ld = (tileY(st.tiles[0]) + 60 - l.y) / 150 + st.tiles[0].d
    if (ld > fd + panD + farD + slack) continue
    const road = st.tiles.find((x) => Math.sign(x.lane) === l.side && Math.abs(x.d - ld - 1.5) < 1.6)?.road
    const Z = ZONES[st.id] ?? ZONES.young
    const shops = ((road && ROAD_BG[road]) || [...pick(Z, l.n), ...pick(Z, l.n + 1), ...pick(Z, l.n + 2)]).filter((k) => bgFile(k)) // 그 구역 가게 먼저, 모자라면 이웃 구역 가게
    const right = l.side > 0 ? 1 : 0
    for (let r = 0, back = 152; back <= l.room - 265; r++, back += 268) {
      const y = l.y - back
      if (ld + back / 150 < goneLine) continue
      const near = roadSegs.slice(0, mainSegs).filter((q) => Math.min(q[1], q[3]) < y + 40 && Math.max(q[1], q[3]) > y - 160).flatMap((q) => [q[0], q[2]])
      let x = (near.length ? (right ? Math.max : Math.min)(...near) : l.x0) + l.side * (CITY.bldClear + view.bldW / 2 + 6)
      if (st.tiles.some((q) => q.point && (q.d % 2 ? 1 : -1) === l.side && y - yAt(q) - 60 > -130 && y - yAt(q) - 60 < 240)) x += l.side * 270 // 들르는 건물 바깥쪽부터 (바로 앞에 서서 이름판을 가리지도 않게)
      // 길가 건물만 세우고 (앞줄 둘, 뒷줄 하나) 그 바깥은 잔디와 나무 (1-2 사용자: 쓸데없는 건물이 너무 많이 보임)
      const own = r === 0 ? 2 : 1, step = view.bldW + 40, first = (road && ROAD_BG[road] ? l.n * 2 : 0) + (r > 1 ? 8 : 0) + right
      for (let k = 0; k < own; k++) bgBld(`l${r}-${l.n}${l.side}${k}`, pick(shops, first + (k ? 4 : r * 2)), x + l.side * k * step, y, l.side < 0)
      for (let k = own; k < 3; k++) for (const q of [0, 1]) {
        const kind = pick(trees, l.n + k + q + r), [w, h] = decorSize(kind), c = 0.62 + ((k + q + r) % 3) * 0.05
        const j1 = mix(l.n, r, k * 2 + q, right) % 100, j2 = mix(k, l.n, q + 7, r * 3 + right) % 100
        if (j1 % 4 === 0) continue // 듬성듬성
        const tx = x + l.side * k * step + (q ? 55 : -60) + (j1 - 50) * 0.7, ty = y + (q ? -45 : 10) + (j2 - 50) * 0.5 - 10
        if (roadDist(tx, ty) < 130) continue
        items.push(<div key={`gv${r}-${l.n}${l.side}${k}${q}`} className={`far-decor street${(tileY(st.tiles[0]) + 60 - ty) / 150 + st.tiles[0].d < fadeLine ? ' fading' : ''}`} style={{ ...stand, left: tx - (w * c) / 2, top: ty - h * c, width: w * c, height: h * c, clipPath: 'inset(-5% -40% 9% -40%)', translate: `0 ${h * c * 0.09}px` /* 화분을 가리고 잔디에 바로 심음 */ }}><GroundDecor kind={kind} theme={theme} /></div>)
      }
    }
    // 골목 앞쪽 보도의 가로수와 가로등
    if (ld < goneLine) continue
    for (let k = 0; k < 5; k++) {
      const kind = k % 2 ? 'lamp' : pick(trees, l.n + k / 2 + right), [w, h] = decorSize(kind), c = k % 2 ? 0.9 : 0.56
      const x = l.x0 + l.side * (250 + k * 210), y = l.y + LANE_W.prop
      if (roadSegs.slice(0, mainSegs).some((q) => Math.abs(q[1] - y) < 160 && Math.min(Math.abs(q[0] - x), Math.abs(q[2] - x)) < 130)) continue
      if (st.tiles.some((q) => q.point && Math.abs(xAt(q) + 60 + (q.d % 2 ? 1 : -1) * 240 - x) < 190 && yAt(q) + 60 - y > -20 && yAt(q) + 60 - y < 330)) continue // 들르는 건물 지붕 위로 삐져나오지 않게
      items.push(<div key={`lp${l.n}${l.side}${k}`} className={`far-decor street${h > w * 1.8 ? ' thin' : ''}${ld < fadeLine ? ' fading' : ''}`} style={{ ...stand, left: x - (w * c) / 2, top: y - h * c, width: w * c, height: h * c }}><GroundDecor kind={kind} theme={theme} /></div>)
    }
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
    // 12-04 사용자: 학원 길·놀이 길(갈래 길)에 건물도 아무것도 없어 텅 빔 → 갈래 길에도 같은 규칙으로 (이름 있는 건물·정류장은 본 길만)
    if (!theme) {
      const isMain = t.road === 'main'
      const cx = xAt(t) + 60, gy = yAt(t) + 60
      const [nx, ny] = rightOf(i)
      // 보도(CITY.walkFrom~walkTo) 위 소품은 길과 직각으로 off만큼. 다른 찻길에 걸리면(갈림길·합쳐지는 곳) 두지 않음 (12-04)
      const put = (key: string, kind: string, side: number, off: number, scale = 1, along = false, flip = false): boolean => {
        const [w, h] = decorSize(kind)
        const x = along ? cx + side * off * nx : cx + side * off, y = along ? gy + side * off * ny : gy
        if (roadDist(x, y) < Math.min(off, 100) - 8) return false
        items.push(<div key={key} className={`far-decor street${h > w * 1.8 ? ' thin' : ''}${fadeNow ? ' fading' : ''}`} style={{ ...stand, left: x - (w * scale) / 2, top: y - h * scale, width: w * scale, height: h * scale }}>{flip ? <div style={{ transform: 'scaleX(-1)', width: '100%', height: '100%' }}><GroundDecor kind={kind} theme={theme} /></div> : <GroundDecor kind={kind} theme={theme} />}</div>)
        return true
      }
      const dd = Math.round(t.d)
      // 12-01 참고 그림: 보도 위에 가로등과 화단 나무가 번갈아 같은 간격 (양쪽 같게), 정류장·벤치는 가끔
      // 내 칸과 그 뒤(카메라 바로 앞)는 소품을 두지 않음: 화면 밖으로 잘려 파란 조각처럼 보이거나 캐릭터를 가렸음 (12-01)
      const nearCam = t.d < fd + panD + 0.5 // 내 칸 옆 가로수·가로등은 캐릭터를 가려서 안 둠
      const leaving = nearCam && t.d >= fd + panD - 1.5 // 막 지나간 칸: 흐려지며 사라지는 중
      fadeNow = nearCam
      // 12-04 사용자: 신호등과 가로등 키가 안 맞음(120 vs 62), 나무가 찻길과 보도 사이에 이상하게 심어짐
      // → 가로등 키 ≈ 신호등(약 95), 가로수는 조금 크게, 둘 다 보도 한가운데(직각 107)
      // 갈림길 바로 앞 칸: 오른쪽 보도엔 가로등·나무 대신 신호등
      const light = (!nearCam || leaving) && !t.fork && t.next.some((n) => st.tiles[n].fork)
      // 12-27: 갈림길에 서면 바로 뒤 횡단보도 양옆이 휑했음 → 신호등을 양쪽에 세우고, 갈림길 칸에 서 있는 동안은 안 흐려지게
      const atFork = light && t.d >= fd + panD - 1.2
      if (atFork) fadeNow = false
      if (!nearCam || leaving) for (const side of [-1, 1]) {
        // 12-04 사용자: 보도 한가운데라 이상함 → 실제 거리처럼 찻길 쪽 끝(연석 바로 옆 84)에 조금 작게. 보도는 비어 보이게
        if (light) { put(`tl${i}${side}`, 'traffic', side, CITY.prop, 0.58, true); continue }
        if (t.road === 'country' && !(dd % 2)) continue // 시골 길엔 가로등 없이 가로수만
        const base = t.road === 'country' ? CITY.dirtProp : CITY.prop
        if (dd % 2) {
          const n = mix(s.stageIdx, i, side, 7)
          put(`st${i}${side}`, pick(trees, (dd >> 1) + (side > 0 ? 1 : 0) + (isMain ? 0 : i)), side, base, 0.54 + (n % 5) * 0.035, true, n % 2 === 1)
        } else put(`st${i}${side}`, 'lamp', side, base, 0.9, true)
      }
      if (town) return // 건물은 위에서 골목을 따라 세웠음
      // 보도 뒤 배경 건물 (12-01: 칸마다 양쪽은 빽빽함 → 5칸에 하나였는데 12-04 사용자: 건물끼리 너무 떨어지고 텅 빔
      // → 한쪽마다 2칸에 하나(양쪽 번갈아), 이름 있는 건물과 같은 줄(보도 바로 뒤)에 세워 가게가 줄지어 선 거리처럼. 흐리게는 그대로)
      const namedAt = (x: Tile | undefined, side: number) => !!x && ((Math.round(x.d) % 4 === 2 && !x.fork && ((x.d / 4) % 2 ? 1 : -1) === side) || (!!x.point && (x.d % 2 ? 1 : -1) === side))
      const named = (side: number) => isMain && namedAt(t, side)
      const bgSide = dd % 2 ? 1 : -1
      // 12-05 사용자: 길 양옆을 더 빽빽하게 (새 건물 12개 받음) → 2칸에 하나(양쪽 번갈아) → 칸마다 양쪽 다
      // 12-11 사용자: 시골 길이 합쳐지는 모퉁이에 정류장이 서서 흙길 끝을 가림 → 옆길이 갈라지거나 합쳐지는 곳 가까이엔 안 세움
      const nearJoin = st.tiles.some((x) => x.road !== 'main' && Math.abs(x.d - t.d) < 2.6)
      const busAt = isMain && (!nearCam || leaving) && !light && !nearJoin && dd % 8 === 4 ? -bgSide : 0
      for (const side of [-1, 1]) {
        if (t.d < goneLine) continue
        if (isMain && sideBusy(t.d, side)) {
          // 12-27 사용자: 학생 갈림길 앞 양옆에 건물·나무가 하나도 없음 → 옆길이 벌어지는 자리도 찻길에 안 닿는 데까지 바깥으로 밀어서 세움
          fadeNow = t.d < fadeLine
          if (!st.tiles.some((x) => x.lane === side && x.road !== 'main' && x.d <= t.d)) {
            for (const o of [CITY.bld, 330, 390]) if (bgBld(`sb${i}${side}`, pick(laneSoon(t, side) ? lowStreet : street, dd * 2 + (side > 0 ? 1 : 0)), cx + side * o * nx, gy + side * o * ny, side < 0)) break
            if (!nearCam || leaving) { fadeNow = nearCam && !atFork; put(`sg${i}${side}`, pick(trees, dd + (side > 0 ? 1 : 0)), side, 175, 0.6, true, side > 0) }
          }
          continue
        }
        fadeNow = t.d < fadeLine
        // 12-27: 대학 칸 왼쪽엔 학교가 서는데 배경 건물도 같은 자리에 서서 학교를 가렸음 → 그 칸과 다음 칸은 한 줄 바깥에
        const bySchool = t.road === 'campus' && side < 0 && st.tiles.some((x) => x.kind === 'campus' && Math.abs(x.d - t.d) < 1.5)
        if (t.road === 'country') continue // 시골 길은 아래 COUNTRY_PLAN으로 따로
        // 12-28 사용자: 길에서 멀리 떨어진 곳엔 건물이 필요 없음 → 둘째·셋째 줄을 빼고 길가 한 줄만. 이름 있는 건물·정류장이 선 자리는 그것만
        if (named(side) || busAt === side) continue
        const out = bySchool ? CITY.bldBeside : CITY.bld
        const list = ROAD_BG[t.road]
        // 12-27: 둘째 줄이 다음 칸 첫 줄과 같은 순서라 같은 건물(사무실 등)이 바로 옆에 둘 섰음 → 길 양쪽과 앞뒤 줄을 목록 길이의 절반만큼 어긋나게
        const half = Math.floor((list?.length ?? 0) / 2), turn = dd + (side > 0 ? half : 0)
        const seq = (isMain ? dd : i) * 2 + (side > 0 ? 1 : 0)
        const low = laneSoon(t, side) ? lowStreet : street
        const kind = list ? pick(list, turn) : pick(low, seq)
        // 12-27: 이벤트 길 바깥쪽은 지그재그 때문에 첫 자리가 찻길에 닿아 건물이 하나도 없었음 → 닿지 않는 데까지 조금씩 바깥으로
        const outs = !isMain && side === Math.sign(t.lane) ? [out, out + 70, out + 140] : [out, out + 35, out + 70, out + 105] // 본 길도 휘는 곳에선 닿지 않는 데까지만 조금 바깥으로
        for (const o of outs) if (bgBld(`sb${i}${side}`, kind, cx + side * o * nx, gy + side * o * ny, side < 0)) break
      }
      // 12-04 사용자: 배경의 나무 덤불·화단·벤치·미끄럼틀 같은 공원 소품은 별로 → 뺌 (보도의 가로수·가로등·정류장·신호등만)
      // 신호등 칸엔 정류장·벤치를 두지 않음 (12-03: 같은 자리에 겹쳐 신호등 머리만 지붕 위로 삐져나왔음)
      fadeNow = nearCam
      if (busAt) put(`bs${i}`, 'busstop', busAt, CITY.bus, 0.7, true) // 보도 바로 뒤 (그 칸 건물은 한 줄 바깥)
    }
  })
  // 시골 길 바깥쪽 시골 마을 (12-10). 지그재그로 바깥까지 나간 칸을 기준으로 줄을 맞춤 (칸마다 들쭉날쭉하지 않게)
  const countryTiles = theme ? [] : st.tiles.filter((t) => t.road === 'country')
  if (countryTiles.length) {
    const d0 = Math.min(...countryTiles.map((t) => t.d))
    const lane = countryTiles[0].lane, s = Math.sign(lane) || 1
    const edge = Math.max(...countryTiles.map((t) => Math.abs(zig.get(t) ?? 0)))
    const plan = COUNTRY_PLAN.map(([name, r, off, w]) => ({ name, d: d0 + r, off, w })).sort((a, b) => b.d - a.d) // 먼 것부터 (가까운 것이 앞을 가리게)
    for (const { name, d, off, w } of plan) {
      if (d < goneLine || d > fd + panD + farD) continue
      const file = artFile(`country-${name}`)
      const at = { ...countryTiles[0], d }
      const x = tileX(at, new Map()) + 60 + s * (edge + off), gy = tileY(at) + 60
      if (!file || ![-w / 2, 0, w / 2].every((o) => roadDist(x + o, gy) > CITY.bldClear)) continue
      const h = w * COUNTRY_H[name]
      items.push(<div key={`cv${name}${d}`} className={`bld street-bld${['field', 'paddy', 'jars'].includes(name) ? ' no-shade' : ''}${d < fadeLine ? ' fading' : ''}`} style={{ ...stand, left: x - w / 2, top: gy - h + 30, width: w, height: h }}><img src={file} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block', transform: s < 0 ? 'scaleX(-1)' : undefined }} /></div>)
    }
  }

  if (!theme) {
    // 12-10 사용자: 두 갈래 길 사이 V자 땅이 비어 있음 → 두 옆길 한가운데(본 길 자리)에 건물 (찻길에 닿으면 안 세움)
    // 갈림길 표지판 바로 뒤(1.5칸)·합쳐지기 바로 앞은 비움
    const sideDs = new Map<number, Tile[]>()
    for (const t of st.tiles) if (t.road !== 'main' && t.road !== 'event' && t.road !== 'campus') sideDs.set(Math.round(t.d), [...(sideDs.get(Math.round(t.d)) ?? []), t])
    for (const [d, ts] of sideDs) {
      if (ts.length < 2 || d < goneLine || d > fd + panD + farD) continue
      fadeNow = d < fadeLine
      const first = Math.min(...[...sideDs.keys()].filter((k) => Math.abs(k - d) < 12 && sideDs.get(k)!.length >= 2 && sideDs.get(k)![0].road === ts[0].road))
      const last = Math.max(...[...sideDs.keys()].filter((k) => Math.abs(k - d) < 12 && sideDs.get(k)!.length >= 2 && sideDs.get(k)![0].road === ts[0].road))
      if (d - first < 1 || last - d < 1) continue
      const left = ts.reduce((a, b) => (a.lane < b.lane ? a : b))
      const x = (ts.reduce((a, t) => a + xAt(t), 0) / ts.length) + 60, gy = yAt(ts[0]) + 60
      const list = ROAD_BG[left.road]
      const kind = list ? pick(list, d) : pick(street, d * 3)
      if (left.road === 'city' && ts.some((t) => t.road === 'country')) continue // 노년 도시·시골 사이는 비움 (어느 쪽 건물이어도 어색)
      bgBld(`vf${d}`, kind, x, gy, false)
    }
    // 12-10 사용자: 단계 끝 결승 아치 주변이 휑함 → 마지막 칸 뒤로 이어지는 길 양옆에 한 줄 (12-29: 외딴 뒷줄은 뺌)
    fadeNow = false
    const goal = st.tiles.find((t) => !t.next.length && t.road === 'main')
    if (goal && visible(goal)) {
      const [gx, gyy] = C(goal)
      for (let k = 0; k <= 3; k++) for (const side of [-1, 1]) {
        const kind = pick(street, (Math.round(goal.d) + k) * 2 + (side > 0 ? 1 : 0)) // 길가 줄에서 이어지는 순서
        bgBld(`gl${k}${side}`, kind, gx + side * (CITY.bld + (k === 0 ? 60 : 0)), gyy - k * 150, side < 0)
      }
    }
  }
  // 12-10: 이름 있는 건물·들르는 건물이 지그재그로 바깥까지 나간 옆길(축제 거리 등) 위에 섰음 → 찻길에 닿으면 닿지 않을 때까지 바깥으로 (못 찾으면 안 세움)
  const clearLeft = (left: number, w: number, gy: number, side: number) => {
    for (let k = 0; k < 10; k++, left += side * 60) if ([0.15, 0.5, 0.85].every((o) => roadDist(left + w * o, gy) > CITY.bldClear)) return left
    return null
  }

  const signAt = new Map<number, [number, number]>() // 갈림길 칸 → 표지판 자리 (깃발이 겹치면 깃발을 뺌)
  st.tiles.forEach((t, i) => {
    if (!visible(t)) return
    // 12-11 사용자: 지나간 건물이 바로 사라짐 → 이름 있는 건물·들르는 건물·입구 건물도 길가 건물처럼 지나가면 서서히 흐려지고, 다 흐려지면 안 그림
    const bldGone = t.d < goneLine
    const bldCls = `bld${t.d < fadeLine ? ' fading' : ''}`
    const look = tileLook(t)
    const step = steps.get(i)
    const small = look.label.length > 3
    items.push(
      <div key={`t${i}`} className={`tile${t.kind === 'mini' ? ' tile-mini' : ''}${t.kind === 'stop' ? ' tile-stop' : ''}`} style={{ left: xAt(t), top: yAt(t), background: look.bg, color: look.fg, '--side': darker(look.bg) } as CSSProperties}>
        <TileIcon kind={iconOf(t)} size={46} />
        {/* 멀리 있는 칸도 읽히게 글씨를 키움 (2026-10-22) */}
        <span className="tile-label" style={{ fontSize: look.label.length > 5 ? 16 : look.label.length > 4 ? 19 : small ? 22 : 27 }}>{look.label}</span>
        {step && <span className="tile-step">{step}</span>}
      </div>,
    )
    // 이벤트 길 입구 랜드마크: 이벤트 길 첫 칸 바깥쪽 (12-01: 보도가 넓어져 길·칸 위에 올라앉았음)
    for (const ev of bldGone ? [] : t.fork?.options.filter((o) => o.road === 'event') ?? []) {
      items.push(
        <div key={`lm${i}-${ev.to}`} className={bldCls} style={{ ...stand, left: xAt(st.tiles[ev.to]) + (st.tiles[ev.to].lane >= 0 ? 230 : -400), top: yAt(t) - 250, width: 280, height: 290 }}>
          <Landmark name={ev.label} />
        </div>,
      )
    }
    // 갈림길 표지판: 가리키는 쪽으로 뾰족한 나무판 (이벤트 길은 색깔)
    if (t.fork) {
      // 12-04 사용자: 표지판이 왼쪽 옆에 치워져 잘 안 보임 → 갈라지는 두 길 사이 잔디(첫 칸 두 개의 가운데)에 세움
      const tg = t.fork.options.map((o) => st.tiles[o.to])
      const mx = tg.reduce((a, x) => a + xAt(x), 0) / tg.length + 60
      const my = tg.reduce((a, x) => a + yAt(x), 0) / tg.length + 60
      // 12-11 사용자: 이벤트 길(두뇌 올림피아드·학교 축제 등)은 두 길이 붙어 있어 가운데가 찻길 한복판 → 기둥과 판 양 끝이 길 밖인 자리를 찾음
      // (두 길 사이 → 조금 앞 → 갈림길 칸 바깥쪽 잔디 순서)
      const evSide = Math.sign(tg.reduce((a, x) => a + x.lane, 0) - t.lane * tg.length) || 1
      const free = (x: number, y: number) => roadDist(x, y) > 120 && roadDist(x - 110, y) > 70 && roadDist(x + 110, y) > 70
      // 두 길 사이를 앞쪽까지 먼저 찾음 (12-11: 바깥쪽 잔디엔 결혼식장 같은 건물이 있어 가려졌음)
      const cand: [number, number][] = [0, 1, 2, 3, 4].map((k) => {
        const ts = tg.map((x) => { let y = x; for (let j = 0; j < k && y.next.length; j++) y = st.tiles[y.next[0]]; return y })
        return [ts.reduce((a, x) => a + xAt(x), 0) / ts.length + 60, ts.reduce((a, x) => a + yAt(x), 0) / ts.length + 60]
      })
      // 바깥쪽 잔디: 이름 있는 건물이 있는 쪽은 피하고(가려짐), 갈림길 바로 앞(카메라 쪽)도 후보
      for (const sd of [-evSide, evSide]) {
        const namedNear = st.tiles.some((x) => x.road === 'main' && Math.abs(x.d - t.d) <= 1.5 && ((Math.round(x.d) % 4 === 2 && !x.fork && ((x.d / 4) % 2 ? 1 : -1) === sd) || (!!x.point && (x.d % 2 ? 1 : -1) === sd)))
        if (sideBusy(t.d, sd) || namedNear) continue
        for (const off of [330, 420, 520]) cand.push([xAt(t) + 60 + sd * off, yAt(t) + 60], [xAt(t) + 60 + sd * off, yAt(t) + 210])
      }
      // 12-11 사용자: 세 갈래(본 길 + 이벤트 길 둘)는 '두 길 사이'가 본 길 한가운데라 표지판이 본 길을 가림 → 이웃한 두 길 사이 잔디(조금 앞쪽까지)도 후보로
      if (tg.length > 2) {
        const byX = [...tg].sort((a, b) => xAt(a) - xAt(b))
        const pairs: [number, number][] = []
        for (let j = 0; j + 1 < byX.length; j++) for (const k of [1, 2, 3, 4]) {
          const [a, b] = [byX[j], byX[j + 1]].map((x) => { let y = x; for (let q = 0; q < k && y.next.length; q++) y = st.tiles[y.next[0]]; return y })
          pairs.push([(xAt(a) + xAt(b)) / 2 + 60, (yAt(a) + yAt(b)) / 2 + 60])
        }
        cand.splice(0, 5, ...pairs) // 가운데(본 길 위) 후보는 빼고
      }
      const [sx, sy] = cand.find(([x, y]) => free(x, y)) ?? cand.find(([x, y]) => roadDist(x, y) > 90) ?? [mx, my]
      signAt.set(i, [sx, sy])
      const signD = (tileY(t) + t.d * 150 + 60 - sy) / 150 // 표지판이 선 깊이 (갈림길보다 몇 칸 앞에 설 수 있음)
      if (signD >= goneLine) items.push(
        <div key={`f${i}`} className={`sign-post mid${signD < fadeLine ? ' fading' : ''}`} style={{ ...stand, left: sx - 130, top: sy - 190 }}>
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
      const side = t.d % 2 ? 1 : -1
      const left = clearLeft(decorX(t, side, ...CITY.point), 260, yAt(t) + 60, side)
      const pname = POINT_LOOK[t.point].label
      if (town && left !== null && !bldGone) pad(`pl${i}`, left + 130, yAt(t) + 50, 250, side)
      if (left !== null && !bldGone) items.push(
        <div key={`p${i}`} className={bldCls} style={{ ...stand, left, top: yAt(t) - 260, width: 260, height: 320 }}>
          <Building name={pname} theme={theme} flip={side < 0} />
        </div>,
      )
    } else if (!town && t.road === 'main' && !t.fork && t.d % 4 === 2) {
      let name = NAMED_BUILDINGS[st.id][Math.floor(t.d / 4) % 4]
      const side = (t.d / 4) % 2 ? 1 : -1
      // 12-11 사용자: 카지노·세계일주 같은 이벤트 길 옆 공원(놀이터 그림)은 어색 → 다른 건물로
      if ((name === '공원' || name === '놀이터') && st.tiles.some((x) => x.road === 'event' && Math.abs(x.d - t.d) < 5 && Math.sign(x.lane) === side)) name = NAMED_BUILDINGS[st.id][(Math.floor(t.d / 4) + 1) % 4]
      // 12-11 사용자: 단계 끝 결승 아치 바로 앞 이름 있는 건물이 아치·마지막 칸을 가림 → 마지막 3칸 안엔 안 세움
      const nearEnd = st.tiles.some((x) => !x.next.length && x.d - t.d < 6 && x.d >= t.d)
      const left = nearEnd ? null : clearLeft(decorX(t, side, ...CITY.named), 220, yAt(t) + 70, side)
      // 12-04 사용자: 사건이 없는 건물에 이름을 쓸 필요가 없음 → 이름판 없이 (상점·결혼식장·대학만 이름)
      if (left !== null && !bldGone) items.push(
        <div key={`d${i}`} className={bldCls} style={{ ...stand, left, top: yAt(t) - 200, width: 220, height: 270 }}>
          <Building name={name} color={ROOFS[i % ROOFS.length]} theme={theme} flip={side < 0} label={false} />
        </div>,
      )
    }
    if (t.kind === 'campus' && !bldGone) {
      items.push(
        <div key={`u${i}`} className={bldCls} style={{ ...stand, left: xAt(t) - 300, top: yAt(t) - 220, width: 240, height: 290 }}>
          <Building name="학교" color="#8A4FA8" theme={theme} flip />
        </div>,
      )
    }
    // 단계 끝 아치: 결승선 위에 '다음 단계로' 현수막 (12-04 사용자)
    if (!t.next.length) {
      const next = s.stages[s.stageIdx + 1]
      items.push(
        <div key={`fin${i}`} className="finish-arch" style={{ ...stand, left: xAt(t) + 60 - 190, top: yAt(t) + 60 - 118 - 215, width: 380, height: 215 }}>
          <div className="fa-banner"><span>{next ? `${next.name} 단계로` : '인생 도착점'}</span></div>
          <div className="fa-post l" /><div className="fa-post r" />
        </div>,
      )
    }
    // 갈라진 길의 첫 칸에 길 이름 깃발
    const prev = st.tiles.find((x) => x.fork && x.next.includes(i))
    // 12-11 사용자: 세 갈래 길은 깃발이 표지판과 겹쳐 어지러움 → 표지판에 이름이 다 있으니 깃발은 두 갈래 길에만
    // 12-11: 두 갈래 길도 표지판이 바로 옆이면 깃발과 겹침 → 그땐 깃발 없이 (이름은 표지판에). 깃발은 그 칸에 다다르면 흐려짐(칸 이름을 가렸음)
    const sg = prev ? signAt.get(st.tiles.indexOf(prev)) : undefined
    const nearSign = !!sg && Math.hypot(sg[0] - xAt(t) - 60, sg[1] - yAt(t) - 60) < 330
    if (prev && t.road !== 'main' && prev.fork!.options.length < 3 && !bldGone && !nearSign) {
      // 12-11: 이벤트 길이 둘(두뇌 올림피아드·학교 축제)인 단계에서 두 깃발 모두 첫 이벤트 이름이었음 → 갈림길 표지판 이름을 씀
      const optLabel = prev.fork!.options.find((o) => o.to === i)?.label
      const name = t.road === 'event' ? (optLabel?.replace(/ 길$/, '') ?? EVENT_ROAD_NAME[st.id]) : optLabel ?? ''
      items.push(
        <div key={`g${i}`} className={`road-flag${t.d < camD + 0.6 ? ' fading' : ''}`} style={{ ...stand, left: xAt(t) - 10, top: yAt(t) - 150 }}>
          <span>{name}</span>
        </div>,
      )
    }
  })

  // 잔디: 옅은 색 얼룩과 들꽃 무리 (자리는 칸 번호로 정해져서 걸어도 안 바뀜)
  if (town) {
    const y0 = tileY(st.tiles[0]) + 60, d0 = st.tiles[0].d, deco: ReactElement[] = []
    for (let n = Math.floor(Math.max(fadeLine - 1, d0 - 3)); n < fd + farD; n++) for (let k = -7; k <= 7; k++) {
      const h1 = mix(n + 50, k + 20, 3) % 100, h2 = mix(k + 31, n + 70, 11) % 100
      const gx = tileX({ d: n, lane: 0 } as Tile, zig) + 60 + k * 190 + (h1 - 50) * 1.5, gy = y0 - (n - d0) * 150 + (h2 - 50) * 1.2
      if (h1 < 45) deco.push(<ellipse key={`sh${n}_${k}`} cx={gx} cy={gy} rx={90 + h2} ry={45 + h1 / 2} fill={h2 % 2 ? '#8DBB55' : '#D6EBA0'} opacity={0.28} />)
      if (h2 > 62 && mainDist(gx, gy) > CITY.walkTo + 45 && !placed.some(([x, y]) => Math.abs(x - gx) < 190 && gy > y - 190 && gy < y + 100)) for (let q = 0; q < 5; q++) {
        const fx = gx + [-30, -6, 20, 34, -16][q], fy = gy + [4, -18, -8, 16, 24][q]
        deco.push(<g key={`fl${n}_${k}_${q}`}><ellipse cx={fx} cy={fy + 5} rx={9} ry={9} fill="#7FB04A" /><ellipse cx={fx} cy={fy} rx={7} ry={9} fill={[['#FF9DBB', '#FFFFFF'], ['#FFD95C', '#FFFFFF'], ['#C9A6F2', '#FFFFFF']][h1 % 3][q % 2]} /><ellipse cx={fx} cy={fy} rx={2.4} ry={3} fill="#F2A33A" /></g>)
      }
    }
    lots.unshift(...deco)
  }
  if (pads.length && roadBox) { const [x, y, w, h] = roadBox; ground.push(<svg key="pads" className="road-net" style={{ left: x, top: y }} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">{pads}</svg>) }
  if (lots.length && roadBox) {
    const [x, y, w, h] = roadBox
    ground.unshift(<svg key="lots" className="road-net" style={{ left: x, top: y }} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">{lots}</svg>)
  }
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
      const drop = Math.round((1 - heightOf(age) * (age < 4 ? 0.82 : 1)) * 150) // 키가 작으면 이름표·말풍선도 내려옴 (아기는 앉아 있어 더 낮음)
      const row = -(k % 2) * 34 + drop
      // 이름표: 같은 칸이면 두 줄로 번갈아 (옆 사람과 안 겹치고 몸 가까이, 2026-10-23: 4명이면 계단처럼 높이 떠 있었음)
      items.push(
        <div key={`s${p.id}`} className={`shadow${p.id === walkingId && age > 3 ? ' walking' : ''}${age >= 60 ? ' elder' : ''}`} style={{ left: xAt(t) + 26 + dx, top: yAt(t) + (age < 4 ? 48 : 34), opacity: me ? 1 : 0.45 }} />,
        <div key={`c${p.id}`} data-focus={me || undefined} className={`char${p.id === walkingId ? ' walking' : ''}${age < 4 ? ' baby' : ''}${age >= 60 ? ' elder' : ''}`} style={{ ...stand, left: xAt(t) + 20 + dx, top: yAt(t) - 90 }}>
          <div style={{ opacity: me ? 1 : 0.5 }}>
            <div style={{ margin: '-20px 0 0 -5px' }}><Character outfit={p.outfit} view={p.id === walkingId ? 'back' : 'front'} size={90} age={ageOf(s, p)} /></div> {/* 걸을 때만 뒷모습 */}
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
  // 12-11 사용자: 폰에선 하늘이 상태창에 가려 새·구름이 잘 안 보임 → 판 위에도 움직임
  // 구름 그림자: 땅·길 위(칸 아래)로 천천히 비스듬히 지나감. 나비: 길가에서 팔랑팔랑 (세운 그림처럼 카메라를 봄)
  const life: ReactElement[] = []
  // 띠는 2칸마다(내 바로 뒤 ~ 앞 6칸, 멀리 있는 건 지평선 너머 하늘에 떠 보임). 시작 시각을 시계로 맞춰서 카메라가 움직여 새로 그려져도 자리가 안 튐
  const nowS = Date.now() / 1000
  for (let sd = Math.floor((fd - 1) / 2) * 2; sd <= fd + 6; sd += 2) {
    for (let j = 0; j < 2; j++) {
      const dur = 46 + ((sd + j) % 4) * 5
      life.push(<div key={`cs${sd}-${j}`} className="cloud-shadow" style={{ top: 1600 - sd * 150 - 420 + j * 120, width: 520 + ((sd + j) % 3) * 140, animationDelay: `${-((nowS + sd * 13 + j * dur * 0.5) % dur).toFixed(2)}s`, animationDuration: `${dur}s` }} />)
    }
  }
  // 나비는 12-11 사용자 요청으로 뺌
  // 비둘기 (12-11 사용자 A안). 12-28 사용자: 늘 3마리씩 뭉쳐 있음 → 칸마다 0~4마리가 저마다 다른 자리·방향·크기로 흩어져 있고, 한 마리씩 따로 날아감
  // 내 앞 1~5칸의 찻길 가장자리에서 모이를 쪼다가, 걷는 사람이 바로 앞 칸까지 오면 푸드덕 (그 단계에선 다시 안 앉음)
  if (!theme) {
    st.tiles.forEach((t, i) => {
      if (t.road !== 'main' || t.fork || t.d < fd - 1 || t.d > fd + 5 || !visible(t)) return
      const count = [0, 1, 0, 2, 0, 1, 3, 0, 1, 0, 4, 0, 2][mix(s.stageIdx, i, 91) % 13]
      const nx2 = count ? t.next.find((j) => st.tiles[j].road === 'main') : undefined
      if (nx2 === undefined) return
      const key = `${s.stageIdx}-${i}`
      // 날아오르는 중(2.8초)에는 카메라가 지나가도 계속 그림, 다 날아간 뒤엔 안 그림
      if (!flown.current.has(key) && walkingId !== null && fd >= t.d - 0.5) flown.current.set(key, Date.now()) // 12-11 사용자: 바로 사라지는 것 같음 → 바로 옆 칸에 올 때 날아오름
      const fly = flown.current.has(key)
      if (fly ? Date.now() - flown.current.get(key)! > 2800 : t.d < fd - 0.5) return // 바로 앞 칸은 이름표·사람에 가려서 그 앞부터
      const [ax, ay] = C(t), [bx, by] = C(st.tiles[nx2])
      const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L // 이 칸 → 다음 칸 방향의 오른쪽
      const spots: [number, number][] = []
      for (let k = 0; k < count; k++) {
        const h = mix(s.stageIdx, i, k, 37)
        // 칸과 다음 칸 사이 찻길 가장자리에 (보도는 칸마다 가로수·가로등·건물이 빽빽해서 어디 두어도 앞의 잎·건물에 가려졌음)
        const f = 0.36 + (h % 29) / 100, off = 26 + ((h >> 5) % 44), side = (h >> 11) % 2 ? 1 : -1
        const x = ax + (bx - ax) * f + side * off * nx, y = ay + (by - ay) * f + side * off * ny
        if (spots.some(([a, b]) => Math.hypot(a - x, b - y) < 34)) continue // 서로 겹치지 않게
        if (st.tiles.some((o) => o !== t && o.road !== 'main' && Math.hypot(C(o)[0] - x, C(o)[1] - y) < 120)) continue // 갈래 길 칸 위에 서지 않게
        spots.push([x, y])
        life.push(
          <div key={`pg${key}-${k}`} className={`pigeons${fly ? ' fly' : ''}`} style={{ ...stand, left: x - 30, top: y - 48, '--pd': `${((h >> 7) % 9) / 10}s`, '--ps': 0.34 + ((h >> 3) % 5) * 0.025 } as CSSProperties}>
            <Pigeon k={h % 3} flip={(h >> 9) % 2 === 0} />
          </div>,
        )
      }
    })
  }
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
  const camX = -st.tiles[focusPos].lane * LANE - camSway(fd) + pan.x
  const worldStyle = { ...(groundFile ? { '--ground-img': `url(${groundFile})`, '--grass-img': `url(${artFile('ground')})` } : {}), ...(hz !== null ? { '--hz': `${hz}px` } : {}), '--ground-top': `${horizon - view.back}px` } as CSSProperties
  return (
    <div className={`world${town ? ' town' : ''} stage-${st.id}${theme ? ` theme-${theme}` : ''}${groundFile ? ' has-ground' : ''}${canPan ? ' can-pan' : ''}${camCut ? ' cam-cut' : ''}`} ref={worldRef} style={worldStyle} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDragStart={(e) => e.preventDefault()}>
      <div className="sky-deco">
        <SkyScenery theme={theme} />
        {/* 12-04 사용자: 판 끝 숲 띠가 이상하게 붙어 보임 → 뺌 (하늘 그림의 먼 빌딩 줄만) */}
        <div className="ground" />
      </div>
      <div className="camera" style={view.zoom ? { transform: `translateY(${view.top}vh) scale(${view.zoom})`, transformOrigin: '50% 12%' } : undefined}>
        <div className="plane" style={{ transform: `rotateX(${TILT}deg)` }}>
          <div className="horizon-mark" style={{ top: horizon - view.back }} ref={planeRef} />
          <div className="plane-probe" ref={probeRef} />
          {/* 12-27 사용자: 폰에서 초록 땅이 멈춰 있어 길·건물이 공중에 뜬 것처럼 보임 → 폰도 땅이 길과 같이 움직이게 */}
          {!wideView && groundFile && <PhoneGround key={groundFile} src={groundFile} tx={camX} ty={fd * 150 - view.back + pan.y} dragging={dragging} />}
          {/* 길: 판에 붙은 틀(지평선 아래만 보임) 안에서 카메라와 똑같이 움직임 */}
          <div className="road-clip" style={{ top: wideView ? horizon - view.back : 0 }}>
            <div key={s.stageIdx} className={`road-move${dragging ? ' dragging' : ''}`} style={{ top: -(wideView ? horizon - view.back : 0), transform: `translate(${camX}px, ${fd * 150 - view.back + pan.y}px)` }}>{ground}</div>
          </div>
          <div key={s.stageIdx} className={`track${dragging ? ' dragging' : ''}`} style={{ transform: `translate(${camX}px, ${fd * 150 - view.back + pan.y}px)` }}>{life}{items}</div>
        </div>
      </div>
      {!wideView && <div className="backstage" aria-hidden="true" />}
      {theme && theme !== 'summer' && <Weather kind={theme === 'winter' ? 'snow' : theme === 'spring' ? 'petals' : 'leaves'} />}
      {panned && <button className="pan-home" onClick={(e) => { e.stopPropagation(); setPan({ x: 0, y: 0 }) }} onPointerDown={(e) => e.stopPropagation()}>📍 내 위치로</button>}
    </div>
  )
}

// 폰의 움직이는 땅 (12-27). 큰 땅을 CSS 무늬로 깔면 폰 그래픽 메모리를 넘겨 화면이 깨졌음(11-29) → 작은 그림 한 장(GW×GH, 약 6MB)에 무늬를 그려 두고 크게 늘려 씀
// 무늬가 512px마다 되풀이되니 그 배수로만 자리를 옮기면 옮긴 티가 안 남
const TILE = 512, G_COLS = 5, G_ROWS = 6, G_PX = 224
function PhoneGround({ src, tx, ty, dragging }: { src: string; tx: number; ty: number; dragging: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let off = false
    const img = new Image()
    img.onload = () => {
      const cv = ref.current
      if (off || !cv) return
      const w = G_COLS * G_PX, h = G_ROWS * G_PX
      const buf = document.createElement('canvas')
      buf.width = w; buf.height = h
      const g = buf.getContext('2d')
      if (!g) return
      g.imageSmoothingQuality = 'high'
      for (let y = 0; y < G_ROWS; y++) for (let x = 0; x < G_COLS; x++) g.drawImage(img, x * G_PX, y * G_PX, G_PX, G_PX)
      cv.width = w; cv.height = h
      // bitmaprenderer: 화면에 크게 늘려도 그림 크기만큼만 메모리를 씀
      const br = 'createImageBitmap' in window ? cv.getContext('bitmaprenderer') : null
      if (br) void createImageBitmap(buf).then((b) => { if (!off) br.transferFromImageBitmap(b) })
      else cv.getContext('2d')?.drawImage(buf, 0, 0)
    }
    img.src = src
    return () => { off = true }
  }, [src])
  // 판에서 보이는 곳(가운데 x 600, y 0~2000)을 앞뒤로 넉넉히 덮는 자리
  const left = Math.round((600 - tx - (G_COLS * TILE) / 2) / TILE) * TILE
  const top = Math.round((900 - ty - (G_ROWS * TILE) / 2) / TILE) * TILE
  return (
    <div className="phone-ground-clip"><div className={`phone-ground${dragging ? ' dragging' : ''}`} style={{ transform: `translate(${tx}px, ${ty}px)` }}>
      <canvas ref={ref} style={{ left, top, width: G_COLS * TILE, height: G_ROWS * TILE }} />
    </div></div>
  )
}

// 노년 시골 길의 풀밭 (12-29). edge = 안쪽 가장자리 점들(판 좌표). 작은 캔버스에 그려 늘려 써서 폰 그래픽 메모리를 조금만 씀
const GRASS_W = 2300, GRASS_PAD = 60
function CountryGrass({ src, edge, side }: { src: string; edge: string; side: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const pts = edge.split(' ').map((p) => p.split(',').map(Number)).sort((a, b) => a[1] - b[1])
  const y0 = pts[0][1] - 230 - GRASS_PAD, h = pts[pts.length - 1][1] + 60 + GRASS_PAD - y0
  const inner = side > 0 ? Math.min(...pts.map((p) => p[0])) : Math.max(...pts.map((p) => p[0]))
  const x0 = side > 0 ? inner - GRASS_PAD : inner + GRASS_PAD - GRASS_W
  useEffect(() => {
    let off = false
    const img = new Image()
    img.onload = () => {
      const cv = ref.current, k = 0.45
      if (off || !cv) return
      cv.width = Math.round(GRASS_W * k); cv.height = Math.round(h * k)
      const g = cv.getContext('2d')
      if (!g) return
      const far = side > 0 ? x0 + GRASS_W + 80 : x0 - 80
      const p = [[far, y0 + GRASS_PAD], [pts[0][0] + side * 60, y0 + GRASS_PAD], ...pts, [pts[pts.length - 1][0] + side * 60, y0 + h - GRASS_PAD], [far, y0 + h - GRASS_PAD]]
      const path = new Path2D()
      // 점 사이 가운데를 지나는 부드러운 가장자리
      path.moveTo(p[0][0], p[0][1])
      for (let i = 1; i < p.length - 1; i++) path.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2)
      path.lineTo(p[p.length - 1][0], p[p.length - 1][1]); path.closePath()
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
      const fill = g.createPattern(img, 'repeat')
      if (!fill) return
      g.lineJoin = 'round'; g.strokeStyle = '#C9AE9C'; g.lineWidth = 14; g.stroke(path)
      g.fillStyle = fill; g.fill(path)
      g.fillStyle = 'rgba(226, 214, 190, 0.3)'; g.fill(path) // 연한 벽돌 옆에서 튀지 않게 색을 누름
    }
    img.src = src
    return () => { off = true }
  }, [src, edge, side]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="country-grass" style={{ left: x0, top: y0, width: GRASS_W, height: h }} aria-hidden="true" />
}

// 폰의 길 (12-28 사용자: 주사위 굴릴 때 길이 깜빡깜빡). 큰 SVG는 그래픽 메모리가 모자라면(주사위가 나타날 때 등) 브라우저가 버렸다가 다시 그려서 그 사이 길이 통째로 안 보였음
// → 숨긴 SVG(.road-net)의 모양·색을 캔버스에 옮겨 그려 둠. 캔버스는 버려지지 않고, 범위가 바뀔 때도 화면에 나오기 전에 다 그림. 모양은 SVG 쪽만 고치면 됨
const ROAD_PX = 9e6 // 캔버스 최대 픽셀 수 (약 36MB, 아이폰 한도 1,670만보다 아래)
function PhoneRoad({ box: [ox, oy, w, h], sig }: { box: [number, number, number, number]; sig: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const cv = ref.current, svg = cv?.parentElement?.querySelector('.road-net')
    if (!cv || !svg) return
    const draw = () => {
      const k = Math.min(2, Math.sqrt(ROAD_PX / (w * h)))
      cv.width = Math.round(w * k); cv.height = Math.round(h * k)
      const g = cv.getContext('2d')
      if (!g) return
      for (const el of svg.querySelectorAll<SVGGraphicsElement>('path, rect')) {
        const c = getComputedStyle(el), num = (a: string) => Number(el.getAttribute(a) ?? 0)
        const p = el.tagName === 'path' ? new Path2D(el.getAttribute('d') ?? '') : new Path2D()
        if (el.tagName === 'rect') p.rect(num('x'), num('y'), num('width'), num('height'))
        g.setTransform(k, 0, 0, k, 0, 0)
        const m = (el.parentElement as unknown as SVGGraphicsElement).transform?.baseVal.consolidate()?.matrix // 횡단보도 묶음의 자리·기울기
        if (m) g.transform(m.a, m.b, m.c, m.d, m.e, m.f)
        g.globalAlpha = Number(c.opacity)
        if (c.fill !== 'none') { g.fillStyle = c.fill; g.fill(p) }
        if (c.stroke !== 'none') {
          g.strokeStyle = c.stroke; g.lineWidth = parseFloat(c.strokeWidth)
          g.lineCap = c.strokeLinecap as CanvasLineCap; g.lineJoin = c.strokeLinejoin as CanvasLineJoin
          g.setLineDash(c.strokeDasharray === 'none' ? [] : c.strokeDasharray.split(/[ ,]+/).map(parseFloat))
          g.stroke(p)
        }
      }
    }
    draw()
    cv.addEventListener('contextrestored', draw) // 다른 앱에 갔다 와서 그림이 지워졌을 때
    return () => cv.removeEventListener('contextrestored', draw)
  }, [sig]) // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="phone-road" style={{ left: ox, top: oy, width: w, height: h }} aria-hidden="true" />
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
  const pad = 30
  // 12-04 사용자: 한 화면에 다 넣으니 칸이 너무 작음 → 칸을 크게 그리고 위아래로 넘겨 봄 (열면 내 칸이 가운데)
  // 12-28: 좁은 옆길(노년 카지노 길 등)은 칸 사이가 촘촘해 서로 덮였음 → 가장 촘촘한 곳도 칸 하나만큼 떨어지게 세로를 늘림
  const row = useMemo(() => {
    const last = new Map<string, number>()
    let gap = 1
    for (const t of [...st.tiles].sort((a, b) => a.d - b.d)) {
      const k = `${t.road}:${t.lane}`, d0 = last.get(k)
      if (d0 !== undefined && t.d > d0) gap = Math.min(gap, t.d - d0)
      last.set(k, t.d)
    }
    return Math.max(50, Math.ceil(50 / gap))
  }, [st])
  const height = span * row + pad * 2
  const node = 40 // 칸 크기 (px)
  // 가로: 판의 칸 자리(px)를 지도 폭(%)으로 줄임
  // 12-28: 지도에서는 길이 덜 구불거리게 (폭이 좁아 본 길과 옆길이 붙었음)
  const xs = st.tiles.map((t) => tileX(t, zig) + 60 - swayOf(t.d) * 0.78)
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const xOf = (i: number) => 12 + ((xs[i] - minX) / Math.max(1, maxX - minX)) * 76 // %
  const yOf = (i: number) => (maxD - st.tiles[i].d) * row + pad // px
  const [tip, setTip] = useState<number | null>(null) // 마우스를 올리거나 누른 칸 이름 (상점·결혼식장 글씨는 늘 띄우지 않음)
  useEffect(() => {
    const el = boxRef.current
    if (el && boxH) el.scrollTop = Math.max(0, yOf(me.pos) - boxH / 2)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxH > 0])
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
                const place = t.point ? POINT_LOOK[t.point].label : null
                return (
                  <div key={i} className={`map-node${mine ? ' me' : ''}${n && n <= 6 ? ' reach' : ''}${xOf(i) < 35 ? ' at-left' : ''}${place ? ' place' : ''}${xOf(i) > 70 ? ' at-right' : ''}`} style={{ left: `${xOf(i)}%`, top: yOf(i), background: look.bg, color: look.fg }} onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip((v) => (v === i ? null : v))} onClick={() => setTip((v) => (v === i ? null : i))}>
                    <TileIcon kind={iconOf(t)} size={Math.round(node * 0.72)} />
                    {n && n <= 6 && <b className="map-step">{n}</b>}
                    {tip === i && <em className="map-point">{place ?? look.label}</em>}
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

/** 비둘기 한 마리 (옆모습): 회색 몸·무지갯빛 목·분홍 발. 고개를 까딱이며 쪼다가(.peck), 무리가 .fly면 날개를 퍼덕이며 날아감 */
export function Pigeon({ k, flip }: { k: number; flip: boolean }) {
  return (
    <div className={`pigeon p${k}`} style={{ left: -60, top: -102 }}>{/* 12-27: 40px로 그려 2.1배로 키우니 흐렸음 → 4배로 그리고 CSS에서 줄임 (발 자리는 그대로) */}
      <svg viewBox="0 0 40 32" width="160" height="128" aria-hidden="true" style={{ transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
        {/* 12-14 사용자: 디테일 부족 → 발가락·꼬리 검은 띠·등 음영·보랏빛 가슴·날개 검은 줄 2개·초록→보라 목·주황 눈·부리 위 흰 혹 (그라데이션 없이 면으로: 여러 마리라 id 겹침 피함) */}
        <g stroke="#D9707F" strokeWidth="1.5" strokeLinecap="round" fill="none"><path d="M16 25.5 V30 M13.8 30.8 L16 30 L18.3 30.8 M16 30 L16.4 31.6" /><path d="M21 25.5 V30 M18.8 30.8 L21 30 L23.3 30.8 M21 30 L21.4 31.6" /></g>
        <path d="M7.5 15 L0.3 12.2 L0.6 19.6 L7.5 19.8Z" fill="#7C838E" stroke="#2A2118" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M0.3 12.2 L2.6 13.1 L2.8 19.7 L0.6 19.6Z" fill="#2E3138" />
        <path d="M5 17 Q7.5 10.5 19.5 11 Q28.5 11.8 29.3 18 Q28.6 26.4 18 26.6 Q8.6 26.6 5 17Z" fill="#AEB5C0" />
        <path d="M5.6 16 Q8 10.8 19.5 11.2 Q27 11.8 28.6 15.6 Q18 14 5.6 16Z" fill="#949BA7" />
        <path d="M8 22 Q16 26 26 22.4 Q24 26.4 18 26.5 Q11 26.6 8 22Z" fill="#C6CCD4" />
        <path d="M22.5 14.5 Q28.8 15 28.6 20.5 Q26.6 25.2 21.5 25.2 Q24.5 20 22.5 14.5Z" fill="#AFA4BE" opacity="0.85" />
        <path d="M5 17 Q7.5 10.5 19.5 11 Q28.5 11.8 29.3 18 Q28.6 26.4 18 26.6 Q8.6 26.6 5 17Z" fill="none" stroke="#2A2118" strokeWidth="1.5" />
        <g className="wing-pg">
          <path d="M7.6 15.4 Q14.5 11 23.2 14.4 Q21 21.2 11 20.6 Q6.4 18.6 7.6 15.4Z" fill="#A0A7B2" stroke="#2A2118" strokeWidth="1.2" />
          <path d="M8 15.8 L4.6 18 L10 20.2Z" fill="#666D78" stroke="#2A2118" strokeWidth="1" strokeLinejoin="round" />
          <path d="M12.4 16.3 Q16 15.2 19.6 16.8 M11.6 18.5 Q15.2 17.6 18.8 19.1" stroke="#2E3138" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
        <g className="pg-head">
          <path d="M22.6 15.2 Q23.6 9.4 27.8 7.6 L31.2 9.2 Q32.6 14.4 29.4 18.6 Q25.6 18.2 22.6 15.2Z" fill="#4FA383" />
          <path d="M22.6 15.2 Q25 13 30.8 12.6 Q31.6 16 29.4 18.6 Q25.6 18.2 22.6 15.2Z" fill="#8E72B2" />
          <path d="M22.6 15.2 Q23.6 9.4 27.8 7.6 L31.2 9.2 Q32.6 14.4 29.4 18.6 Q25.6 18.2 22.6 15.2Z" fill="none" stroke="#2A2118" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M25 14.6 Q26.6 12.2 29.4 12.4" stroke="#C9B7E0" strokeWidth="0.9" fill="none" opacity="0.8" />
          <circle cx="31" cy="7" r="4.5" fill="#8A919C" stroke="#2A2118" strokeWidth="1.4" />
          <circle cx="32.5" cy="6.4" r="1.5" fill="#E8822A" stroke="#2A2118" strokeWidth="0.5" />
          <circle cx="32.8" cy="6.4" r="0.65" fill="#2A2118" />
          <path d="M35.1 7.1 L38.9 8.1 L35 9Z" fill="#4A3F38" stroke="#2A2118" strokeWidth="0.6" strokeLinejoin="round" />
          <ellipse cx="35.5" cy="7.1" rx="1.1" ry="0.75" fill="#F2EEE4" />
        </g>
      </svg>
    </div>
  )
}
