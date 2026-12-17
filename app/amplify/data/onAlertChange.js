// 새 알림·답을 바로 받기: 내가 보낸 것과 받은 것만
import { util, extensions } from '@aws-appsync/utils'

export function request() {
  return { payload: null }
}

export function response(ctx) {
  const sub = ctx.identity && ctx.identity.sub
  if (!sub) util.unauthorized()
  extensions.setSubscriptionFilter(util.transform.toSubscriptionFilter({ or: [{ toId: { eq: sub } }, { fromId: { eq: sub } }] }))
  return null
}
