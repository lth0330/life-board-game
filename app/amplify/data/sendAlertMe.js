// 친구 신청·방 초대 보내기 1: 보낸 사람 = 로그인한 사람. 이름도 명부(Player)에서 (12-16: 다른 사람 이름으로 못 보내게)
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const sub = ctx.identity && ctx.identity.sub
  if (!sub) util.unauthorized()
  const { toId, kind } = ctx.args
  if (kind !== 'friend' && kind !== 'invite') util.error('알 수 없는 알림이에요', 'BadKind')
  if (!toId || toId === sub) util.error('보낼 수 없는 사람이에요', 'BadTarget')
  return ddb.get({ key: { userId: sub } })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  if (!ctx.result) util.error('내 닉네임을 찾지 못했어요', 'NoPlayer')
  ctx.stash.fromName = ctx.result.name
  // 친구 신청 열쇠: 누가 먼저 신청해도 두 사람 사이에 하나 (동시에 서로 신청해도 안 겹치게)
  const sub = ctx.identity.sub
  const to = ctx.args.toId
  ctx.stash.pair = sub < to ? `friend#${sub}#${to}` : `friend#${to}#${sub}`
  return ctx.result
}
