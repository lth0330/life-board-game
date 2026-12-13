// 친구 찾기 명부 (12-14 사용자: 친구·알림·방 초대). 로그인한 사람 자기 줄만 (열쇠 = 로그인한 사람 sub)
// 닉네임으로 찾으려고 board는 늘 'all', 이름 순 색인
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const sub = ctx.identity && ctx.identity.sub
  if (!sub) util.unauthorized()
  const name = (ctx.args.name || '').trim().slice(0, 12)
  if (!name) util.error('닉네임이 없어요', 'BadName')
  const now = util.time.nowISO8601()
  return ddb.put({
    key: { userId: sub },
    item: { __typename: 'Player', board: 'all', name, outfit: ctx.args.outfit ?? null, createdAt: now, updatedAt: now },
  })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  return ctx.result
}
