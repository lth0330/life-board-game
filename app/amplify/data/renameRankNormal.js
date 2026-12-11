// 닉네임을 바꾸면 랭킹의 내 normal 기록 이름도 바꿈 (12-11 사용자 A안). 점수는 그대로, 기록이 없으면 아무것도 안 함
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const sub = ctx.identity && ctx.identity.sub
  if (!sub) util.unauthorized()
  const name = (ctx.args.name || '이름 없음').slice(0, 12)
  return ddb.update({
    key: { userId: `${sub}#normal` },
    update: { name: ddb.operations.replace(name), updatedAt: ddb.operations.replace(util.time.nowISO8601()) },
    condition: { userId: { attributeExists: true } },
  })
}

export function response(ctx) {
  if (ctx.error && ctx.error.type !== 'DynamoDB:ConditionalCheckFailedException') util.error(ctx.error.message, ctx.error.type)
  return true
}
