// 알림 수락·거절 1: 받은 사람만, 아직 답하지 않은 것만
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  if (!ctx.identity || !ctx.identity.sub) util.unauthorized()
  return ddb.get({ key: { id: ctx.args.id } })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  if (!ctx.result || ctx.result.toId !== ctx.identity.sub) util.error('알림을 찾지 못했어요', 'NoAlert')
  if (ctx.result.expiresAt && ctx.result.expiresAt <= util.time.nowEpochSeconds()) util.error('기한이 지난 알림이에요', 'Expired')
  ctx.stash.kind = ctx.result.kind
  return ctx.result
}
