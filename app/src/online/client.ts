// 온라인: AWS 연결 (로그인·방·행동). 화면은 Online.tsx
import { Amplify } from 'aws-amplify'
import { confirmResetPassword, fetchAuthSession, fetchUserAttributes, getCurrentUser, signIn, signInWithRedirect, signOut, signUp, updatePassword, updateUserAttributes } from 'aws-amplify/auth'
import 'aws-amplify/auth/enable-oauth-listener' // 구글 로그인에서 돌아왔을 때 로그인을 마무리
import { Hub } from 'aws-amplify/utils'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../../amplify/data/resource'
import type { GameState, MapTheme } from '../engine/types'
import type { Outfit } from '../engine/outfit'
import outputs from '../../amplify_outputs.json'
import { hangulToKeys } from './keys'

Amplify.configure(outputs)
export const client = generateClient<Schema>()

export type Room = Schema['Room']['type']
export type Action = Schema['Action']['type']

// ───────── 계정 ─────────
// 아이디: 영어 소문자·숫자 4~16자 / 비밀번호: 한글·띄어쓰기 없이 6자 이상, 대문자는 소문자로
export const cleanId = (v: string) => hangulToKeys(v).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16)

export const cleanPw = (v: string) => v.toLowerCase().replace(/[^\x21-\x7e]/g, '').slice(0, 32)
export const ID_OK = /^[a-z0-9]{4,16}$/
export const PW_OK = /^[\x21-\x7e]{6,32}$/
export const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// 구글로 가입한 계정: 아이디가 google_숫자 (비밀번호·찾기 메일 없음, 이메일은 구글 것)
export const isGoogleId = (id: string) => /^google_/i.test(id)

export interface Me { userId: string; loginId: string; nick: string }

export async function currentMe(): Promise<Me | null> {
  try {
    const u = await getCurrentUser()
    const attrs = await fetchUserAttributes()
    return { userId: u.userId, loginId: u.username, nick: attrs.preferred_username ?? '' }
  } catch {
    return null
  }
}

// 실패하면 화면에 보여 줄 말을 돌려줌
function errText(e: unknown): string {
  const name = (e as { name?: string })?.name ?? ''
  const msg = (e as { message?: string })?.message ?? ''
  if (name === 'UsernameExistsException') return '이미 있는 아이디예요'
  if (name === 'NotAuthorizedException' && /disabled/i.test(msg)) return '관리자가 잠근 계정이에요'
  if (name === 'NotAuthorizedException' || name === 'UserNotFoundException') return '아이디나 비밀번호가 맞지 않아요'
  if (name === 'UserAlreadyAuthenticatedException') return '이미 로그인되어 있어요'
  if (name === 'CodeMismatchException') return '코드가 맞지 않아요'
  if (name === 'ExpiredCodeException') return '코드가 만료됐어요. 메일을 다시 받아 주세요'
  if (name === 'LimitExceededException' || name === 'TooManyRequestsException') return '너무 많이 시도했어요. 잠시 뒤 다시 해 주세요'
  if (msg.includes('이메일을')) return '이메일을 확인해 주세요'
  if (msg.includes('아이디는')) return '아이디는 영어 소문자·숫자 4~16자예요'
  if (name === 'NetworkError' || msg.includes('Network')) return '인터넷 연결을 확인해 주세요'
  return '잠시 뒤 다시 해 주세요'
}

// 브라우저에 예전 로그인이 남아 있으면 먼저 로그아웃 ('이미 로그인되어 있어요'로 막히지 않게, 2026-10-21)
async function freshSignIn(username: string, password: string) {
  try { await signIn({ username, password }) } catch (e) {
    if ((e as { name?: string })?.name !== 'UserAlreadyAuthenticatedException') throw e
    await signOut()
    await signIn({ username, password })
  }
}

export async function join(loginId: string, password: string, nick: string, email: string): Promise<string | null> {
  try {
    await signOut().catch(() => {})
    await signUp({ username: loginId, password, options: { userAttributes: { preferred_username: nick, email } } })
    await freshSignIn(loginId, password)
    return null
  } catch (e) { return errText(e) }
}

export async function login(loginId: string, password: string): Promise<string | null> {
  try {
    await freshSignIn(loginId, password)
    return null
  } catch (e) { return errText(e) }
}

export async function setNick(nick: string) {
  await updateUserAttributes({ userAttributes: { preferred_username: nick } })
  await client.mutations.renameRank({ name: nick }).catch(() => {}) // 12-11 사용자: 랭킹의 내 이름도 같이 (실패해도 닉네임은 바뀜)
}

export const logoutOnline = () => signOut()

// ───────── 구글 로그인 (2026-10-29) ─────────
// 서버에 구글 로그인 설정이 있을 때만 버튼을 보여 줌
export const googleReady = !!(outputs.auth as { oauth?: { identity_providers?: string[] } }).oauth?.identity_providers?.includes('GOOGLE')
// 구글 로그인 창으로 감 (돌아오면 주소에 ?code=… 가 붙어서 이 사이트가 다시 열림)
export async function googleLogin(): Promise<string | null> {
  try {
    await signOut().catch(() => {})
    await signInWithRedirect({ provider: 'Google' })
    return null
  } catch (e) { return errText(e) }
}
// 구글에서 돌아온 직후: 로그인이 끝날 때까지 기다림 (실패·취소면 null)
export function finishGoogle(): Promise<Me | null> {
  return new Promise((resolve) => {
    let done = false
    const end = (v: Me | null) => { if (done) return; done = true; stop(); clearTimeout(t); resolve(v) }
    const stop = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signInWithRedirect') void currentMe().then(end)
      if (payload.event === 'signInWithRedirect_failure') end(null)
    })
    const t = setTimeout(() => void currentMe().then(end), 15000) // 신호를 놓쳐도 15초 뒤에 확인
    void currentMe().then((m) => { if (m) end(m) }) // 이미 끝났으면 바로
  })
}

// ───────── 아이디·비밀번호 찾기, 내 계정 (2026-10-21) ─────────
// 그 이메일로 가입한 계정마다 메일(아이디 + 6자리 코드). 있든 없든 같은 대답
export async function sendFindMail(email: string): Promise<string | null> {
  try {
    const r = await client.mutations.findAccount({ email }, { authMode: 'identityPool' })
    return r.errors?.length ? '잠시 뒤 다시 해 주세요' : null
  } catch (e) { return errText(e) }
}
export async function resetWithCode(loginId: string, code: string, newPassword: string): Promise<string | null> {
  try { await confirmResetPassword({ username: loginId, confirmationCode: code, newPassword }); return null } catch (e) { return errText(e) }
}
export async function myEmail(): Promise<string | null> {
  try { return (await fetchUserAttributes()).email ?? null } catch { return null }
}
export async function changeEmail(email: string): Promise<string | null> {
  try {
    const r = await client.mutations.setMyEmail({ email })
    return r.data ? null : '이메일을 바꾸지 못했어요'
  } catch (e) { return errText(e) }
}
export async function changePassword(oldPassword: string, newPassword: string): Promise<string | null> {
  try { await updatePassword({ oldPassword, newPassword }); return null } catch (e) {
    return (e as { name?: string })?.name === 'NotAuthorizedException' ? '지금 비밀번호가 맞지 않아요' : errText(e)
  }
}

// ───────── 관리자 ─────────
export interface AdminUser { id: string; sub?: string | null; nick: string | null; email: string | null; created: string | null; lastSeen: string | null; admin: boolean; enabled: boolean }
export async function amAdmin(): Promise<boolean> {
  try {
    const t = (await fetchAuthSession()).tokens?.accessToken.payload['cognito:groups']
    return Array.isArray(t) && t.includes('admin')
  } catch { return false }
}
export async function adminUsers(): Promise<AdminUser[] | string> {
  try {
    const r = await client.queries.adminUsers()
    if (r.errors?.length) return r.errors[0].message
    const v = parse<unknown>(r.data, [])
    return typeof v === 'string' ? parse<AdminUser[]>(v, []) : (v as AdminUser[]) // AWSJSON이 글자로 한 번 더 싸여 올 때도
  } catch (e) { return errText(e) }
}
// 회원 고치기: 바꿀 것만 넣음 (닉네임·이메일·새 비밀번호·잠그기/풀기)
export async function adminUpdateUser(id: string, patch: { nick?: string; email?: string; password?: string; enabled?: boolean }): Promise<string | null> {
  try {
    const r = await client.mutations.adminUpdateUser({ id, ...patch })
    return r.data ? null : r.errors?.[0]?.message ?? '고치지 못했어요'
  } catch (e) { return errText(e) }
}

// 게임 설정(공지): 모두 읽고 관리자만 고침. 로그인 전이면 손님 권한으로 읽음
export async function getNotice(): Promise<string> {
  for (const authMode of ['userPool', 'identityPool'] as const) {
    try {
      const r = await client.models.Setting.list({ authMode })
      if (!r.errors?.length) return r.data[0]?.notice ?? ''
    } catch { /* 다음 방법으로 */ }
  }
  return ''
}
export async function setNotice(notice: string): Promise<string | null> {
  try {
    const r = await client.models.Setting.list()
    const row = r.data[0]
    const w = row ? await client.models.Setting.update({ id: row.id, notice }) : await client.models.Setting.create({ notice })
    return w.data ? null : w.errors?.[0]?.message ?? '저장하지 못했어요'
  } catch (e) { return errText(e) }
}

// ───────── 랭킹 (12-11 사용자: 혼자 하기 완주 뒤 등록, 한 사람당 최고 기록 1개, 보기는 누구나) ─────────
export type RankRow = Schema['Rank']['type']
export interface RankEntry { score: number; assetScore: number; happy: number; awardScore: number; job: string; difficulty: string; ai: number; teams: boolean; place: number }
// 'new' 새 최고 기록 · 'lower' 예전 기록이 더 높아 그대로 · 그 밖엔 화면에 보여 줄 말
export async function submitRank(e: RankEntry): Promise<'new' | 'lower' | string> {
  try {
    const me = await currentMe()
    if (!me) return '로그인이 필요해요'
    const r = await client.mutations.submitRank({ ...e, name: me.nick || '이름 없음' })
    if (r.errors?.length) return r.errors[0].message === '기록이 이상해요' ? '기록이 이상해서 등록하지 못했어요' : '등록하지 못했어요. 잠시 뒤 다시 해 주세요'
    return r.data ? 'new' : 'lower'
  } catch (err) { return errText(err) }
}
// 랭킹 탭: 전체(보통+어려움, 사람마다 높은 것 하나) · 어려움 · 보통
export type RankTab = 'all' | 'hard' | 'normal'
const ownerOf = (r: RankRow) => r.userId.split('#')[0]
const bestEach = (rows: RankRow[]) => { const seen = new Set<string>(); return rows.filter((r) => (seen.has(ownerOf(r)) ? false : (seen.add(ownerOf(r)), true))) }
// 위에서부터 limit개 + 내 기록·내 순위 (로그인 전이면 손님 권한으로 읽음)
export async function loadRanks(tab: RankTab = 'all', limit = 50): Promise<{ top: RankRow[]; mine: RankRow | null; myPlace: number | null } | string> {
  const me = await currentMe().catch(() => null)
  for (const authMode of (me ? ['userPool', 'identityPool'] : ['identityPool']) as ('userPool' | 'identityPool')[]) {
    try {
      const list = (gt?: number, n = limit) => tab === 'all'
        ? client.models.Rank.listRankByScore({ board: 'all', ...(gt === undefined ? {} : { score: { gt } }) }, { sortDirection: 'DESC', limit: n, authMode })
        : client.models.Rank.listRankByDifficulty({ difficulty: tab, ...(gt === undefined ? {} : { score: { gt } }) }, { sortDirection: 'DESC', limit: n, authMode })
      const r = await list(undefined, tab === 'all' ? limit * 2 : limit) // 전체는 한 사람이 두 번 나올 수 있어 넉넉히
      if (r.errors?.length) continue
      const top = (tab === 'all' ? bestEach(r.data) : r.data).slice(0, limit)
      let mine: RankRow | null = null, myPlace: number | null = null
      if (me) {
        const mineOf = async (d: string) => (await client.models.Rank.get({ userId: `${me.userId}#${d}` }, { authMode })).data ?? null
        const mines = tab === 'all' ? [await mineOf('normal'), await mineOf('hard')] : [await mineOf(tab)]
        for (const x of mines) if (x && (!mine || x.score > mine.score)) mine = x as RankRow
        if (mine) {
          const at = top.findIndex((x) => ownerOf(x) === me.userId)
          if (at >= 0) myPlace = at + 1
          else {
            const above = await list(mine.score, 1000)
            myPlace = (tab === 'all' ? bestEach(above.data ?? []) : above.data ?? []).length + 1
          }
        }
      }
      return { top, mine, myPlace }
    } catch { /* 다음 방법으로 */ }
  }
  return '랭킹을 불러오지 못했어요. 인터넷 연결을 확인해 주세요'
}
// 관리자가 닉네임을 바꾸면 그 사람 랭킹 기록(보통·어려움) 이름도 (12-11 사용자). 기록이 없으면 그냥 넘어감
export async function renameRankOf(sub: string, name: string) {
  for (const d of ['normal', 'hard']) await client.models.Rank.update({ userId: `${sub}#${d}`, name }).catch(() => null)
}
export async function deleteRank(userId: string): Promise<string | null> {
  try {
    const r = await client.models.Rank.delete({ userId })
    return r.errors?.length ? r.errors[0].message : null
  } catch (e) { return errText(e) }
}

export async function adminDeleteUser(id: string): Promise<string | null> {
  try {
    const r = await client.mutations.adminDeleteUser({ id })
    return r.data ? null : r.errors?.[0]?.message ?? '지우지 못했어요'
  } catch (e) { return errText(e) }
}

// ───────── 방 ─────────
export type SeatKind = 'human' | 'ai' | 'open'
export interface Seat { kind: SeatKind; userId?: string; name?: string; outfit?: Outfit; team?: 0 | 1 } // outfit: 그 사람 계정 옷차림, team: 팀전 팀
export interface RoomSettings { startAdult: boolean; difficulty: 'normal' | 'hard'; teams?: boolean; theme?: MapTheme }
// 방 상태: 대기실 설정 + (시작하면) 플레이어마다 맡은 사람(userId, AI는 null)과 게임 상태
// hostAway: 게임 중에 방장이 나가기를 누름 (방장이 돌아와 상태를 다시 올리면 없어짐)
export interface LobbyState { settings: RoomSettings; owners?: (string | null)[]; game?: GameState; hostAway?: boolean }

export const parse = <T,>(v: unknown, fallback: T): T => {
  if (v == null) return fallback
  if (typeof v === 'string') { try { return JSON.parse(v) as T } catch { return fallback } }
  return v as T
}

// 방 주인 확인: AWS가 주인을 '아이디'로 주기도 하고 '고유번호::아이디'로 주기도 해서 둘 다 봄
export const isRoomOwner = (owner: string | null | undefined, me: Me) =>
  !!owner && (owner === me.loginId || owner === `${me.userId}::${me.loginId}`)

// 자동으로 지울 시각 (초). 방은 바뀔 때마다 7일 뒤로 미룸, 행동은 1일
const DAY = 24 * 60 * 60
const expires = (days: number) => Math.floor(Date.now() / 1000) + days * DAY

// 헷갈리는 글자(0·O·1·I·L)를 뺀 4자리 코드
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')

export async function openRooms(code: string) {
  const r = await client.models.Room.listRoomByCode({ code })
  return r.data.filter((x) => x.status !== 'ended')
}

export async function createRoom(me: Me, outfit: Outfit): Promise<Room | string> {
  for (let i = 0; i < 5; i++) {
    const code = newCode()
    if ((await openRooms(code)).length) continue // 쓰고 있는 코드면 다시
    const seats: Seat[] = [{ kind: 'human', userId: me.userId, name: me.nick, outfit }, { kind: 'ai' }, { kind: 'open' }, { kind: 'open' }]
    const state: LobbyState = { settings: { startAdult: false, difficulty: 'normal' } }
    const r = await client.models.Room.create({ code, hostName: me.nick, status: 'waiting', seats: JSON.stringify(seats), state: JSON.stringify(state), version: 0, expiresAt: expires(7) })
    if (r.data) return r.data
    return '방을 만들지 못했어요'
  }
  return '방을 만들지 못했어요. 다시 해 주세요'
}

// 방장만: 자리·설정·상태를 고침
export async function saveRoom(room: Room, patch: { seats?: Seat[]; state?: unknown; status?: 'waiting' | 'playing' | 'ended'; version?: number }) {
  const r = await client.models.Room.update({
    id: room.id,
    ...(patch.seats ? { seats: JSON.stringify(patch.seats) } : {}),
    ...(patch.state !== undefined ? { state: JSON.stringify(patch.state) } : {}),
    ...(patch.status ? { status: patch.status } : {}),
    version: patch.version ?? (room.version ?? 0) + 1,
    expiresAt: expires(7),
  })
  return r.data
}

// 행동: 보낸 사람(userId)을 늘 같이 넣음. 방장 기기가 받아서 처리
export interface ActionPayload { userId: string; [k: string]: unknown }
export async function sendAction(roomId: string, me: Me, kind: string, extra: Record<string, unknown> = {}) {
  const payload: ActionPayload = { userId: me.userId, ...extra }
  await client.models.Action.create({ roomId, name: me.nick, kind, payload: JSON.stringify(payload), expiresAt: expires(1) })
}

// ───────── 친구·알림·방 초대 (12-14 사용자, A안: 친구에게만 초대) ─────────
export type Alert = Schema['Alert']['type']
export interface PlayerCard { userId: string; name: string; outfit?: Outfit | null }
// 친구 찾기 명부에 내 이름·옷을 올림 (메뉴에 들어올 때·닉네임·옷을 바꿀 때)
export async function setPlayer(me: Me, outfit?: Outfit) {
  if (!me.nick) return
  await client.mutations.setPlayer({ name: me.nick, outfit: outfit ? JSON.stringify(outfit) : undefined }).catch(() => null)
}
// 닉네임 앞글자로 찾기 (나는 빼고)
export async function findPlayers(me: Me, q: string): Promise<PlayerCard[] | string> {
  const name = q.trim()
  if (!name) return []
  try {
    const r = await client.models.Player.listPlayerByName({ board: 'all', name: { beginsWith: name } }, { limit: 20 })
    if (r.errors?.length) return '찾지 못했어요. 잠시 뒤 다시 해 주세요'
    return r.data.filter((p) => p.userId !== me.userId).map((p) => ({ userId: p.userId, name: p.name, outfit: parse<Outfit | null>(p.outfit, null) }))
  } catch (e) { return errText(e) }
}
// 내 알림 전부 (내가 받은 것 + 내가 보낸 것). 기한 지난 것은 빼고
export async function loadAlerts(): Promise<Alert[] | null> {
  try {
    const all: Alert[] = []
    let nextToken: string | null | undefined
    do {
      const r = await client.models.Alert.list({ limit: 200, nextToken })
      if (r.errors?.length) return null
      all.push(...r.data)
      nextToken = r.nextToken
    } while (nextToken)
    const now = Date.now() / 1000
    return all.filter((a) => !a.expiresAt || a.expiresAt > now)
  } catch { return null }
}
// 친구: 수락한 친구 신청 (내가 보냈든 받았든)
export interface Friend { userId: string; name: string; alertId: string }
export const friendsOf = (alerts: Alert[], me: Me): Friend[] => {
  const seen = new Set<string>()
  return alerts.filter((a) => a.kind === 'friend' && a.status === 'yes').flatMap((a) => {
    const mineSent = a.fromId === me.userId
    const id = mineSent ? a.toId : a.fromId
    if (seen.has(id)) return []
    seen.add(id)
    return [{ userId: id, name: (mineSent ? a.toName : a.fromName) ?? '친구', alertId: a.id }]
  })
}
export async function askFriend(me: Me, to: PlayerCard, alerts: Alert[]): Promise<string | null> {
  const between = alerts.filter((a) => a.kind === 'friend' && a.status !== 'no' && ((a.fromId === me.userId && a.toId === to.userId) || (a.toId === me.userId && a.fromId === to.userId)))
  if (between.some((a) => a.status === 'yes')) return '이미 친구예요'
  if (between.some((a) => a.fromId === me.userId)) return '이미 신청했어요'
  if (between.length) return `${to.name}님이 먼저 신청했어요. 알림에서 수락해 주세요`
  try {
    const r = await client.mutations.sendAlert({ toId: to.userId, kind: 'friend' })
    return r.data ? null : r.errors?.some((e) => e.errorType === 'AlreadySent') ? '이미 신청이 있어요. 알림을 확인해 주세요' : '신청하지 못했어요'
  } catch (e) { return errText(e) }
}
export async function inviteFriend(f: Friend, room: Room): Promise<string | null> {
  try {
    const r = await client.mutations.sendAlert({ toId: f.userId, kind: 'invite', friendId: f.alertId, roomId: room.id, roomCode: room.code })
    return r.data ? null : '초대하지 못했어요'
  } catch (e) { return errText(e) }
}
// 수락·거절 (서버가 받은 사람인지 확인. 수락한 친구 신청은 기한을 없앰)
export async function answerAlert(a: Alert, yes: boolean) {
  const r = await client.mutations.answerAlert({ id: a.id, yes, at: a.createdAt })
  return r.data
}
export async function removeAlert(id: string) {
  await client.models.Alert.delete({ id }).catch(() => null)
}
// 친구 끊기: 둘 사이의 수락된 신청을 모두 (예전에 겹쳐 만든 것까지)
export async function cutFriend(alerts: Alert[], userId: string) {
  await Promise.all(alerts.filter((a) => a.kind === 'friend' && a.status === 'yes' && (a.fromId === userId || a.toId === userId)).map((a) => removeAlert(a.id)))
}
// 새 알림·바뀐 알림을 바로 받기 (받은 것·보낸 것 모두. 서버가 내 것만 보내 줌)
export function watchAlerts(onChange: () => void) {
  const subs = [
    client.subscriptions.onAlertChange().subscribe({ next: onChange, error: () => {} }),
    client.models.Alert.onDelete().subscribe({ next: onChange, error: () => {} }),
  ]
  return () => subs.forEach((s) => s.unsubscribe())
}
// 친구의 지금 닉네임 (닉네임을 바꿔도 알림에 적힌 옛 이름 대신)
export async function playerNames(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  await Promise.all([...new Set(ids)].map(async (id) => {
    const r = await client.models.Player.get({ userId: id }).catch(() => null)
    if (r?.data?.name) out[id] = r.data.name
  }))
  return out
}
