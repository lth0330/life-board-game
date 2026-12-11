// 랭킹 등록 (12-11): 로그인한 사람의 난이도별 최고 기록만 남김. 점수가 말이 안 되면 받지 않음
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

const MAX_SCORE = 1500 // AI 1,000판 최고가 600점 안팎

export function request(ctx) {
  const a = ctx.args
  const sub = ctx.identity && ctx.identity.sub
  if (!sub) util.unauthorized()
  const ai = a.ai ?? 0
  const place = a.place ?? 1
  if (a.score < 0 || a.score > MAX_SCORE || ai < 1 || ai > 3 || place < 1 || place > ai + 1) util.error('기록이 이상해요', 'BadRank')
  if (a.difficulty !== 'normal' && a.difficulty !== 'hard') util.error('기록이 이상해요', 'BadRank')
  const name = (a.name || '이름 없음').slice(0, 12)
  const now = util.time.nowISO8601()
  return ddb.put({
    key: { userId: `${sub}#${a.difficulty}` }, // 12-11 사용자: 난이도마다 따로 최고 기록
    item: {
      __typename: 'Rank', board: 'all', name, score: a.score,
      assetScore: a.assetScore ?? 0, happy: a.happy ?? 0, awardScore: a.awardScore ?? 0,
      job: (a.job || '백수').slice(0, 12), difficulty: a.difficulty, ai, teams: !!a.teams, place,
      createdAt: now, updatedAt: now,
    },
    condition: { or: [{ userId: { attributeExists: false } }, { score: { lt: a.score } }] },
  })
}

export function response(ctx) {
  if (ctx.error) {
    if (ctx.error.type === 'DynamoDB:ConditionalCheckFailedException') return null // 예전 기록이 더 높거나 같음
    util.error(ctx.error.message, ctx.error.type)
  }
  return ctx.result
}
