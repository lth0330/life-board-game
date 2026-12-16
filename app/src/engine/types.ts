import type { Outfit } from './outfit'

export type StageId = 'child' | 'student' | 'young' | 'middle' | 'old'
export type StatKey = 'int' | 'str' | 'cha'
export type TileKind = 'good' | 'money' | 'grow' | 'happy' | 'risk' | 'card' | 'stop' | 'date' | 'mini' | 'rest' | 'goal' | 'campus' | 'uni' | 'point' | 'work' | 'farm' | 'boom' | 'crash' | 'rumor' // work = 💼 업무 칸 (2026-11-02), farm 🌱 텃밭(시골 길)·도시 길 📈 호재·📉 폭락·❓ 소문 (12-10)
export type UniEvent = 'study' | 'club' | 'love' | 'parttime' | 'exam' | 'party' | 'scholar'
export type StopEvent = 'club' | 'job' | 'middleBranch' | 'promotion'
// 갈라지는 길의 테마 (칸 효과가 그 길답게 바뀜)
export type RoadId = 'main' | 'academy' | 'play' | 'college' | 'work' | 'startup' | 'company' | 'city' | 'country' | 'event' | 'campus'
export type ForkId = 'academy' | 'college' | 'startup' | 'retire' | 'event'
export type MiniId =
  | 'race' | 'tug' | 'throw'
  | 'memory' | 'pairs' | 'quickmath'
  | 'firstImpression' | 'rhythm' | 'confess' | 'dance' // firstImpression = 하트 받기 (2026-11-02 첫인상 고르기에서 바꿈, 이름표는 저장 때문에 그대로)
  | 'oddEven' | 'highLow' | 'slot' | 'shell'
  | 'snap' | 'pack' | 'photo'
  | 'leaves' | 'snowball' | 'flower' | 'melon' | 'butterfly' | 'watergun' // 테마 맵 전용 (2026-10-29): 가을 낙엽 잡기·겨울 눈싸움·봄 꽃 심기·여름 수박 깨기. 나비 잡기·물총 싸움은 예전 저장용
  // 직업 미니게임 '오늘의 업무' (2026-11-02 사용자): 청년·중년 💼 업무 칸에서. 직업마다 하나
  | 'jBox' | 'jTactic' | 'jSuspect' | 'jFire' | 'jCpr' | 'jLab' | 'jBurger' | 'jStamp' | 'jTicket' | 'jGrade' | 'jBug' | 'jObjection' | 'jIdol' | 'jLines' | 'jComment' | 'jDeal'
  // 직업 게임 두 번째 (12-14 사용자): 두 번째 승진 시험, 업무 칸은 둘 중 아무거나
  | 'jArchery' | 'jSubs' | 'jTraffic' | 'jLadder' | 'jDiag' | 'jScope' | 'jSteak' | 'jTower' | 'jRoad' | 'jRoll' | 'jWire' | 'jEvidence' | 'jPitch' | 'jActing' | 'jShorts' | 'jHire'
export type DuelId = 'dice' | 'rps' | 'timing'
export type DiceItem = 'twin' | 'even' | 'odd'

// 자녀 한 명. 태어난(입양한) 뒤 20살이 되면 '어떻게 자랐나' 판정
export interface Kid {
  adopted: boolean
  bornAge: number // 부모 나이 기준으로 아이가 0살이던 때 (입양은 부모 나이 - 아이 나이)
  edu: 0 | 1 | 2 | null // 교육 투자: 안 함 / 보통 / 많이 (중년 시작 때나 입양할 때 고름)
  result: 0 | 1 | 2 | null // 성인이 된 뒤: 잘 안 풀림 / 보통 / 크게 성공
  married?: boolean // 어른이 된 뒤 결혼함
  grandkid?: boolean // 손주를 낳음
}
export type PointKind = 'shop' | 'marriage' | 'library' | 'gym' | 'hospital' // 들르는 건물 (12-05: 도서관·체육관·병원)
export type Personality = 'investor' | 'elite' | 'family' | 'gambler' | 'safe'
export type Difficulty = 'normal' | 'hard' // 쉬움은 없앰 (2026-10-23 사용자, 예전 저장의 쉬움은 보통처럼)
export type Sector = '생명' | 'IT' | '화학' | '의료' | '엔터'
export type InsuranceKind = 'health' | 'property' | 'car'
export type ChanceCard = 'reroll' | 'block' | 'charm' | 'coupon'
// 가방에 드는 것 (2026-11-02): 찬스·방해 카드, 💌 다시 만나기, 주사위 아이템. 이름이 서로 안 겹쳐서 그대로 씀
export type TvNews = { kind: 'stock' | 'house'; up: boolean; pct: number; sector?: Sector; headline: string; impacts: { playerId: number; text: string; delta: number }[] }
export type BagItem = ChanceCard | 'rumor' | 'stockRumor' | 'love' | 'lawsuit' | 'reunion' | DiceItem
export type SabotageCard = 'rumor' | 'stockRumor' | 'love' | 'lawsuit'
export type CarTier = 0 | 1 | 2 | 3 // 없음, 스쿠터, 일반차, 고급차
export type HouseTier = 0 | 1 | 2 | 3

export interface ForkOption {
  label: string
  desc: string
  to: number
  road: RoadId
}

export interface Tile {
  kind: TileKind
  stop?: StopEvent
  point?: PointKind
  next: number[] // 다음 칸 번호들 (2개 이상이면 갈림길)
  d: number // 단계 시작부터의 깊이 (화면 배치·나이 계산)
  lane: number // -1 왼쪽, 0 본 길, 1 오른쪽
  road: RoadId
  fork?: { id: ForkId; title: string; text: string; options: ForkOption[] }
  mini?: MiniId
  uni?: UniEvent // 대학 길 칸의 사건
}

export interface Stage {
  id: StageId
  name: string
  ages: [number, number]
  rolls: number | null // null = 골까지 경주
  tiles: Tile[]
}

export interface JobDef {
  id: string
  name: string
  boom: boolean
  req: Partial<Record<StatKey, number>>
  college: boolean
  salary: number // 턴당 만원 (꾸준형 1단계 기준, 대박형은 2단계 기준)
  ranks: [string, string, string]
  key: StatKey
  sector?: Sector
  pension?: boolean
  note: string
}

export interface Spouse {
  name: string
  grade: number // 1~5
  looks: number
  wealth: number
  fame: number
  kindness: number
  sector: Sector
  trait: string
  traitGood: boolean
  revealed: boolean
}

export interface Suitor extends Spouse {
  affinity: number // 0~100
}

export interface Loan {
  amount: number
  dueTurn: number
  kind?: '일반' | '학자금' | '창업' | '주담대'
  installment?: number // 주택담보대출: 매 턴 자동으로 갚는 돈
  missed?: number // 주택담보대출: 연체 횟수 (3번이면 경매)
}

export interface FriendLoan {
  lenderId: number
  borrowerId: number
  principal: number
  owe: number // 갚아야 할 돈 (원금 + 이자)
  dueTurn: number // 빌린 사람의 차례 수 기준
  nag?: number // 기한이 지난 뒤 남은 독촉 턴 (0이 되면 소송)
}

export interface MiniState {
  game: MiniId | DuelId
  playerId: number // 지금 미니게임을 하는 사람
  level: number // 0 쉬움 ~ 2 어려움 (능력치가 높을수록 쉬움)
  stake?: number // 카지노 판돈
  pay?: number // 직업 미니게임: 업무 칸 보너스 (결과에 따라 0.5·1.5·2배)
  promo?: boolean // 승진 시험 (12-14 사용자: 조건이 맞아도 직업 게임을 통과해야 승진)
  target?: string // 축제 거리에서 고른 상대 ('old:이름:등급' 또는 'new')
  as?: MiniId // 테마 게임이 원래 칸 게임 대신 나왔을 때: 보상은 원래 게임대로
  // 같은 칸 대결(타이밍). 2026-10-29부터 contest와 같이 모두 동시에 (results는 contest 쪽, 점수 0~100). queue는 예전 저장용
  duel?: { ids: number[]; results: Record<number, number>; queue?: number[]; coop?: boolean } // coop: 🤝 함께하기 (점수를 겨루지 않고 평균으로 모두 보상, 2026-11-03)
  // 단계 끝 대회: 모두 같은 미니게임을 동시에. results는 등급(0~2), queue는 아직 안 끝낸 사람, seed는 AI 장면용
  // ready: '준비 완료'를 누른 사람, go: 모두 준비돼서 3·2·1 뒤 다 같이 시작 (2026-10-29)
  contest?: { results: Record<number, number>; queue: number[]; seed?: number; ready?: number[]; go?: boolean; scores?: Record<number, number> } // scores: 맞힌 비율(0~100)로 등수를 가리는 대회 (춤)
}

// 창업한 회사. 회사 크기는 Player.jobRank. avg: 세 능력치 평균으로 / ranks·base·sale: 업종만의 단계 이름·수입·판 값
export interface Biz {
  name: string; stat: StatKey; sector: Sector | null; maxRank?: number; avg?: boolean; ranks?: string[]; base?: number[]; sale?: number[]
  investors?: number[] // 동업: 투자한 플레이어 (한 사람당 회사 몫 10%, 2026-10-24)
}

export interface Player {
  id: number
  happyHist?: number[] // 예전 저장용 (기분은 2026-11-02 없앰)
  name: string
  human: boolean
  personality: Personality
  color: string
  money: number
  happy: number
  stats: Record<StatKey, number>
  fortune: number // 0 최악 ~ 5 대대길
  team?: 0 | 1 // 팀전 팀 (A=0, B=1)
  luckPts?: number // 운세 포인트 -5~5 (평→길 2, 길→대길 5). 2026-10-21
  careerDue?: boolean // 새 단계 첫 차례에 커리어 주사위를 직접 굴림 (사람)
  savings?: number // 적금 원금 (2026-10-21, 예전 저장엔 없음)
  savingsDue?: number // 적금 만기 (turnsPlayed가 이 값이 되면 돌려받음)
  savingsTerm?: number // 적금 기간 (5·10). 없으면 예전 저장 → 이자 없이 바로 돌려받음
  charmTurns: number
  goodDeeds: number
  jobId: string | null
  jobRank: number // 0~2
  jobTurns: number
  promoBoost?: boolean // 대박형: 승급 시험에 떨어지면 다음 대박 확률 2배 (12-14 사용자)
  promoRetry?: number // 일반 직업: 승진 시험에 떨어진 뒤 다시 볼 때까지 남은 차례 (12-16)
  college: boolean
  pos: number
  rollsLeft: number
  finished: boolean
  finishOrder: number
  turnsPlayed: number
  insurance: Record<InsuranceKind, boolean>
  insuranceCooldown: Record<InsuranceKind, number>
  car: CarTier
  carCharges: number
  carStage?: number // 차를 산 단계 (능력 횟수는 산 단계부터 단계마다 +1)
  lastLog?: number // 내 차례가 끝났을 때의 기록 번호 (다음 차례에 그사이 일어난 일을 보여 줌)
  news?: { art: string; text: string; tone: 'good' | 'bad' | 'info' } | null // 지난 차례 뒤 일어난 큰 일. 이번 차례가 끝날 때 창으로 (2026-11-02 사용자)
  record: { shopBuys: number; spent: number; lotteryWon: number; deeds: number; duelWins: number; stockGain: number; shopSpent: number; bizShare?: number } // 결산 상 계산용. bizShare: 동업으로 받은 돈
  celebrated: number[] // 이미 치른 육순(60)·칠순(70)
  jobTenure: number // 지금 직업에서 일한 턴 (퇴직금 계산)
  biz: Biz | null // 창업한 회사 (회사 크기는 jobRank)
  bizKeep: boolean | null // 노년에 회사를 계속 경영하는지 (null = 아직 안 정함)
  medals: number[] // 운동선수 메달 (0 금, 1 은, 2 동). 메달마다 매 턴 연금
  exAthlete: number | null // 중년에 은퇴한 운동선수의 마지막 등급 (창업/감독 고르기 전까지)
  exIdol?: number | null // 중년에 은퇴한 아이돌의 마지막 등급 (전직/창업 고르기 전까지, 2026-10-21)
  stockCost: Record<Sector, number> // 종목별 산 돈 합계 (평균 산 가격 = 이것 ÷ 가진 수)
  carValue: number // 차의 지금 가치 (산 값에서 사고마다 깎임, 최종 자산에 들어감)
  house: HouseTier
  loans: Loan[]
  creditBad: number
  lottery: { ticket: boolean; chance: number; addicted: boolean; nums?: number[] | null; mult?: number; bought?: boolean } // 12-11: nums 고른 번호 3개, mult 산 때 단계 배수, bought 이번 차례에 삼(중독 확률 쉬기 계산)
  stocks: Record<Sector, number>
  suitors: Suitor[]
  spouse: Spouse | null
  divorced: boolean
  children: number
  adopted: number
  kids: Kid[]
  bag: BagItem[] // 가방: 카드·주사위 아이템 모두 합쳐 3개까지 (2026-11-02 사용자, engine/bag.ts)
  pet: { alive: boolean; turnsLeft: number } | null
  retire: 'city' | 'country' | null
  // 📈 도시 길 투자 (12-10 A안): 맡긴 돈(put)이 골까지 차례마다 오르내림(value), hist = 차례마다 맡긴 돈 대비 % 기록(100 = 본전, 그래프)
  fund?: { put: number; value: number; hist: number[] } | null
  fortuneMod: number // 다음 운세 뽑기 보정 (대결 승패)
  agency: { vip: boolean; attr: 'looks' | 'wealth' | 'fame' | 'kindness' | null } | null
  borrowedFrom: number[] // 이미 돈을 빌린 상대 (상대마다 1번)
  forkChoice: number | null // 갈림길에서 고른 다음 칸
  outfit: Outfit
  sector: Sector | null // 과학자·사업가가 고른 분야
  major?: StatKey | null // 대학 종류: int 일반대 · str 체대 · cha 예대·방송대
  retake?: StatKey | null // 재수하는 대학 (청년 첫 차례에 다시 봄)
  retook?: boolean // 재수는 1번만
  collegeDecided: boolean // 대학/취업을 정했는지 (학생 마지막 차례, 성인부터 판은 첫 차례)
  campusTurns: number // 대학교에서 남은 차례 (주사위 대신 능력치 +1)
}

export interface ChoiceOption {
  id: string
  label: string
  desc?: string
  disabled?: boolean
}

export interface Pending {
  type: string
  playerId: number
  title: string
  text: string
  options: ChoiceOption[]
  data?: Record<string, unknown>
}

export interface LogEntry {
  turn: number
  playerId: number | null
  text: string
  tone: 'good' | 'bad' | 'info'
}

export interface Settings {
  startAdult: boolean
  difficulty: Difficulty
  online?: boolean // 온라인(각자 기기): 같은 칸 대결에서 사람은 모두 자기 기기로 함
  teams?: boolean // 2 대 2 팀전 (2026-10-21): 팀 점수 합계로 승패. Player.team
  theme?: MapTheme // 테마 맵 (2026-10-29): 판 겉모습 + 테마 미니게임·사건이 가끔. 없으면 기본
}
export type MapTheme = 'spring' | 'summer' | 'autumn' | 'winter'

export interface GameState {
  seed: number
  settings: Settings
  stageIdx: number
  stages: Stage[]
  players: Player[]
  current: number
  turn: number
  round: number
  phase: 'roll' | 'decision' | 'mini' | 'gameover'
  pending: Pending | null
  move: { remaining: number; from: number } | null
  path: number[] // 이번 이동에서 지나간 칸 (화면에서 한 칸씩 걷는 연출용)
  pathId: number
  pathPlayer: number
  dice: { value: number; id: number; second?: number } | null // 마지막으로 굴린 주사위 (연출용)
  lastRoll: number | null
  // 같은 칸 가위바위보 연출: picks가 없으면 고르는 중(머리 위 손이 돌아감), 있으면 다 같이 공개
  rpsShow?: { id: number; ids: number[]; picks: Record<number, number> | null; outcome?: Record<number, string> } | null // outcome: 결과 창에 보일 '이김 · 지력 +1' (12-14)
  reroll?: { item: DiceItem | null; bonus: number } | null // 찬스 카드 다시 굴리기: 사람은 직접 다시 굴림 (아이템은 이미 씀)
  log: LogEntry[]
  logCount: number // 지금까지 남긴 기록 수 (팝업에 이번 칸 기록만 모으려고)
  sceneSkip?: string | null // 사건 장면을 주인공이 건너뜀 (11-28): 이 장면 키면 모든 기기에서 장면 없이 결과만
  popup: { id: number; art: string; title: string; text: string; tone: 'good' | 'bad' | 'info'; playerId: number; scene?: string // 칸 사건 팝업 (scene: 장면을 고를 문장이 글과 다를 때, 예: 행복 칸에서 고른 결과)
    raw?: string; chips?: { t: string; good: boolean }[] // 12-03: text는 핵심만 줄인 글, raw는 원래 기록, chips는 바뀐 돈·행복·능력치 등
    rows?: { id: number; name: string; res: string; prize: string; rank: number }[] } | null // 대회 결과 표 (12-03)
  news?: { id: number; art: string; title: string; text: string; tone: 'good' | 'bad' | 'info'; playerId: number } | null // '지난 차례 뒤 일어난 일' 창 (칸 사건 창 뒤에 뜸)
  cardGot?: { id: number; playerId: number; card: ChanceCard } | null // 찬스 카드를 얻음: 받은 사람 화면에 카드가 뒤집히는 창 (12-15)
  stockPrev: Record<Sector, number>
  summary?: string | null
  // TV 속보 (12-11): 한 바퀴 끝에 크게 움직인 주식 뉴스(35% 넘게, 청년·중년)와 집값 급등·폭락. 복권 추첨 다음에 모두에게
  tv?: { id: number; items: TvNews[] } | null
  // 복권 추첨 (12-11): 한 바퀴에 한 번. n 지난 회차(번호는 seed와 회차로 정해짐, engine drawFor), show는 화면에 보여 줄 지난 추첨
  lotto?: { n: number; show: { id: number; drawn: number[]; results: { playerId: number; nums: number[]; rank: number; prize: number }[] } | null }
  roulette?: { id: number; title: string; chance: number; ok: boolean; playerId: number } | null // 룰렛 연출 (대학 합격·감독 도전) // 중간 정산을 보여 줄 단계 이름 (청년·중년이 끝날 때) // 지난 바퀴 주가 (오르내림 표시)
  stockPrice: Record<Sector, number>
  housePrice: number // 집 시세 (처음 100 = 상점 기본값 그대로)
  nextNews: { sector: Sector; up: boolean; size: number } | null
  finishCount: number
  friendLoans: FriendLoan[]
  mini: MiniState | null
  meetCheck: boolean
  speech: { playerId: number; text: string; turn: number } | null
  banner: { title: string; text: string; tone: 'good' | 'bad' | 'info' } | null
}
