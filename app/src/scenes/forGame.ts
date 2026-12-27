// 게임에서 사건 장면 고르기 (11-28): 사건 창·배너 글에서 맞는 장면을 찾음. 이 파일은 게임 화면이 나중에 불러옴(처음 화면을 가볍게)
import { SCENES, type AgeGroup, type SceneEntry } from './index'
import { moodScene, resultScene } from './results'
import type { Cast } from './Stage'
export { ScenePlayer } from './Stage'
export { tvScene } from './tvNews'

// 게임 단계 → 장면 나이 (어린이 = 아이, 학생 = 학생, 청년·중년 = 어른, 노년 = 노인)
const GROUP_OF: Record<string, AgeGroup> = { child: 'kid', student: 'teen', young: 'adult', middle: 'adult', old: 'old' }

export interface Picked { entry: SceneEntry; line: string }

/** 여러 줄 글에서 그 나이에 나올 수 있는 장면을 찾음 (없으면 null → 지금처럼 그림 한 장) */
export function pickScene(text: string, stageId: string): Picked | null {
  const g = GROUP_OF[stageId]
  if (!g) return null
  // 미니게임 결과 창('[슬롯머신] 대성공' 등)은 방금 미니게임을 했으니 장면 없이 (11-30 사용자: 상으로 받은 찬스 카드 장면이 나오던 것)
  if (/^\[[^\]]+\] (대성공|성공|실패)$/.test(text.split('\n')[0])) return null
  for (const line of text.split('\n')) {
    const entry = SCENES.find((s) => s.ages.includes(g) && s.match.test(line))
    if (entry) return { entry, line: entry.line ?? line }
  }
  return null
}

/** 사건·결과 창에 넣을 장면 (12-28): 따로 만든 장면이 없으면 결과 장면이나 나이에 맞는 기본 장면이라도 보여 줌. basic = 그런 짧은 기본 장면 (AI 차례엔 멈춘 그림으로) */
export function pickPop(pop: { raw?: string; text: string; scene?: string; title: string; tone: string }, stageId: string): Picked & { basic?: boolean } {
  const raw = pop.scene ?? pop.raw ?? pop.text
  const mini = /^(mini:|podium|\[[^\]]+\] (대성공|성공|실패))/.test(raw)
  const own = mini ? null : pickScene(raw, stageId)
  if (own) return own
  const bad = pop.tone === 'bad' || (pop.tone !== 'good' && /태풍|피해|고장|잃어|벌금|손해/.test(raw))
  const scene = resultScene(raw, pop.title, stageId) ?? moodScene(stageId, bad)
  return { entry: { scene, match: /$^/, title: pop.title, mood: bad ? 'bad' : 'good', ages: [], sample: '' }, line: `${pop.title}\n${raw}`, basic: true }
}

/** 장면에 나올 사람: 사건을 겪는 사람이 맨 앞, 그다음 다른 플레이어 (모자라면 장면이 기본 친구를 씀) */
export function castFor(people: Cast[], me: number): Cast[] {
  return [people[me], ...people.filter((_, i) => i !== me)]
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** 장면이 있는 창을 띄워 둘 시간(ms). 장면 길이 + 글 읽을 시간. 움직임 줄이기면 멈춘 그림이라 보통 창 시간 */
export function sceneMs(dur: number, speed: number, mine: boolean, normalMs: number) {
  if (reduced()) return normalMs
  return Math.round((dur / speed) * 1000) + (mine ? 1500 : 700)
}
