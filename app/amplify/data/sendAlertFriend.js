// 친구 신청·방 초대 보내기 3: 방 초대는 친구에게만. 화면이 보낸 친구 기록(friendId)이 정말 둘 사이의 수락된 신청인지 봄
import { util } from '@aws-appsync/utils'
import * as ddb from '@aws-appsync/utils/dynamodb'

export function request(ctx) {
  const id = ctx.args.kind === 'invite' ? ctx.args.friendId : ctx.stash.pair
  if (!id) util.error('친구에게만 초대할 수 있어요', 'NotFriend')
  return ddb.get({ key: { id } })
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type)
  const a = ctx.result
  const sub = ctx.identity.sub
  const to = ctx.args.toId
  if (ctx.args.kind === 'invite') {
    const ours = a && a.kind === 'friend' && a.status === 'yes' && ((a.fromId === sub && a.toId === to) || (a.fromId === to && a.toId === sub))
    if (!ours) util.error('친구에게만 초대할 수 있어요', 'NotFriend')
  } else if (a && a.status === 'yes') util.error('이미 친구예요', 'AlreadyFriend')
  return a
}
