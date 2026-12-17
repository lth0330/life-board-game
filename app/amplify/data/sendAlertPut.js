// 친구 신청·방 초대 보내기 4: 늘 '기다림'으로만 만듦
// 친구 신청은 두 사람 사이에 하나(stash.pair). 거절됐거나 기한이 지난 것만 새로 덮어씀
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const sub = ctx.identity.sub
  const { toId, kind, roomId, roomCode } = ctx.args
  const now = util.time.nowISO8601()
  const sec = util.time.nowEpochSeconds()
  const friend = kind === 'friend'
  if (!friend && !roomId) util.error('방을 찾지 못했어요', 'NoRoom')
  return ddb.put({
    key: { id: friend ? ctx.stash.pair : util.autoId() },
    item: {
      __typename: 'Alert', toId, toName: ctx.stash.toName, fromId: sub, fromName: ctx.stash.fromName, kind, status: 'wait',
      roomId: friend ? null : roomId, roomCode: friend ? null : (roomCode || '').slice(0, 4),
      expiresAt: sec + (friend ? 30 : 1) * 86400, createdAt: now, updatedAt: now,
    },
    condition: { or: [{ id: { attributeExists: false } }, { status: { eq: 'no' } }, { expiresAt: { lt: sec } }] },
  })
}

export function response(ctx) {
  if (ctx.error) {
    if (ctx.error.type === 'DynamoDB:ConditionalCheckFailedException') util.error('이미 신청했어요', 'AlreadySent')
    util.error(ctx.error.message, ctx.error.type)
  }
  return ctx.result
}
