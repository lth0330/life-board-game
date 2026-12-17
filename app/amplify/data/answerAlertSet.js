// 알림 수락·거절 2: 상태만 바꿈. at(만든 시각)이 다르면 그 뒤에 새로 온 신청이라 답하지 않음. 수락한 친구 신청은 기한을 없애 지워지지 않게
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const { id, yes, at } = ctx.args
  const update = { status: ddb.operations.replace(yes ? 'yes' : 'no'), updatedAt: ddb.operations.replace(util.time.nowISO8601()) }
  if (yes && ctx.stash.kind === 'friend') update.expiresAt = ddb.operations.remove()
  return ddb.update({
    key: { id },
    update,
    condition: { and: [{ toId: { eq: ctx.identity.sub } }, { status: { eq: 'wait' } }, { createdAt: { eq: at } }] },
  })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  return ctx.result
}
