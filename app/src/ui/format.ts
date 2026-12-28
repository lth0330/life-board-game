// 돈 글자·직업 한 줄 (2026-10-22 Sheets.tsx에서 나눔: 화면 조각과 도우미를 한 파일에 두면 개발 중 새로고침 경고)
import { ageOf, isAdultStage, jobOf, stageOf } from '../engine/game'
import type { GameState, MapTheme, Player } from '../engine/types'

export const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}만`

export function playerLine(s: GameState, p: Player) {
  const job = jobOf(p)
  const jobText = job?.id === 'ceo' && p.biz ? `${p.biz.name} 사장 · ${p.biz.ranks?.[p.jobRank] ?? job.ranks[p.jobRank]}` : job ? `${job.name}${job.boom ? ` · ${job.ranks[p.jobRank]}` : ` ${job.ranks[p.jobRank]}`}` : isAdultStage(s) ? (p.biz ? `${p.biz.name} 팔고 은퇴` : '백수') : stageOf(s).id === 'child' ? (ageOf(s, p) < 4 ? '아기' : '유치원생') : '학생'
  return jobText
}

// 테마 맵 고르기: 한 기기로 하기 설정·방 대기실 (2026-10-29). ''은 기본 판
// 12-04 사용자: 계절 판은 보류(다시 할지 모름), 기본 판부터 완성 → 고르는 버튼만 숨김. 계절 판 코드는 그대로, true로 바꾸면 다시 보임
export const THEME_PICK = false
export const THEMES: [MapTheme | '', string][] = [['', '기본'], ['spring', '🌸 봄'], ['summer', '☀️ 여름'], ['autumn', '🍂 가을'], ['winter', '❄️ 겨울']]
