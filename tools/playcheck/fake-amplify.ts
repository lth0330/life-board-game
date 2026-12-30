// aws-amplify 대신 쓰는 가짜 (확인용 빌드에만 들어감). 같은 컴퓨터의 run.mjs가 방·행동을 기억하고 알려 줌
/* eslint-disable @typescript-eslint/no-explicit-any */
const asked = new URLSearchParams(location.search).get('u')
if (asked) sessionStorage.setItem('playcheck:user', asked)
const ME = sessionStorage.getItem('playcheck:user')
const NICK: Record<string, string> = { host: '방장이', guest: '손님이' }
const BASE = `${location.origin}/__fake`

const call = async (m: string, op: string, a: any) => {
  const r = await fetch(`${BASE}/call?u=${ME}`, { method: 'POST', body: JSON.stringify({ m, op, a }) })
  if (!r.ok) throw Object.assign(new Error('Network'), { name: 'NetworkError' })
  return r.json()
}

let source: EventSource | null = null
const listeners: { ev: string; filter: any; next: (row: any) => void }[] = []
const on = (ev: string, filter: any) => ({
  subscribe: ({ next }: any) => {
    if (!source) {
      source = new EventSource(`${BASE}/sse?u=${ME}`)
      source.onmessage = (e) => {
        const d = JSON.parse(e.data)
        for (const l of [...listeners]) if (l.ev === d.ev && Object.entries(l.filter ?? {}).every(([k, v]: any) => d.row[k] === v.eq)) l.next(d.row)
      }
    }
    const l = { ev, filter, next }
    listeners.push(l)
    return { unsubscribe: () => { listeners.splice(listeners.indexOf(l), 1) } }
  },
})

const model = (m: string) => new Proxy({}, {
  get: (_, k: string) => k.startsWith('on') ? (o?: any) => on(`${m}.${k}`, o?.filter)
    : k.startsWith('list') ? (a?: any) => call(m, 'list', k === 'list' ? {} : a)
      : (a: any) => call(m, k, a),
})
const nothing = () => new Proxy({}, { get: () => async () => ({ data: null }) })
export const generateClient = () => ({
  models: new Proxy({}, { get: (_, m: string) => model(m) }),
  mutations: nothing(),
  queries: nothing(),
  subscriptions: new Proxy({}, { get: () => () => on('없음', {}) }),
})

export const Amplify = { configure() {} }
export const Hub = { listen: () => () => {} }
export const getCurrentUser = async () => {
  if (!ME) throw new Error('로그인 안 함')
  return { userId: `sub-${ME}`, username: ME }
}
export const fetchUserAttributes = async () => ({ preferred_username: NICK[ME ?? ''] ?? '', email: '' })
export const fetchAuthSession = async () => ({})
const no = async () => ({}) as any
export { no as confirmResetPassword, no as signIn, no as signInWithRedirect, no as signOut, no as signUp, no as updatePassword, no as updateUserAttributes }
