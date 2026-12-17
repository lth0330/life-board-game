// 친구 신청·방 초대 보내기 2: 받는 사람이 명부에 있는지
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  return ddb.get({ key: { userId: ctx.args.toId } })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  if (!ctx.result) util.error('받는 사람을 찾지 못했어요', 'NoTarget')
  ctx.stash.toName = ctx.result.name
  return ctx.result
}
