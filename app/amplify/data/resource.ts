import { a, defineData, type ClientSchema } from '@aws-amplify/backend'
import { account } from '../functions/account/resource'

// 온라인 방 (2026-10-16 설계)
// - 방장 기기가 게임 엔진을 돌리고, 바뀐 상태(state)를 방에 올림. 방은 방장만 고칠 수 있음
// - 다른 사람은 '행동'(들어가기·주사위·선택 등)만 만들고, 방장 기기가 받아서 적용
// - 첫 버전: 로그인한 사람은 방 코드를 알면 방을 볼 수 있음 (게임 데이터라 민감하지 않음)
// - expiresAt: 이 시각(초)이 지나면 AWS가 알아서 지움 (2026-10-21 TTL, backend.ts). 방 7일·행동 1일
const schema = a.schema({
  Room: a
    .model({
      code: a.string().required(), // 초대 코드 4자리
      hostName: a.string(),
      status: a.enum(['waiting', 'playing', 'ended']),
      seats: a.json(), // [{ userId, name, ai }] 자리 목록
      state: a.json(), // 게임 상태 (GameState)
      version: a.integer(), // 상태가 바뀔 때마다 1씩 늘림 (늦게 온 옛 상태 버리기)
      expiresAt: a.integer(), // 마지막으로 바뀐 뒤 7일
    })
    .secondaryIndexes((index) => [index('code')])
    .authorization((allow) => [allow.owner(), allow.authenticated().to(['read'])]),

  // 계정마다 하나: 옷차림과 혼자 하던 게임 (본인만 읽고 씀). 2026-10-17 진짜 로그인
  Profile: a
    .model({
      outfit: a.json(), // Outfit
      save: a.json(), // { version, savedAt, state } 혼자 하던 게임 이어 하기 1개
      lastSeen: a.datetime(), // 최근 접속 (관리자 화면, 2026-10-21)
    })
    .authorization((allow) => [allow.owner()]),

  Action: a
    .model({
      roomId: a.id().required(),
      name: a.string(), // 보낸 사람 게임 안 이름
      kind: a.string().required(), // join, leave, roll, choose, mini …
      payload: a.json(),
      expiresAt: a.integer(), // 만든 뒤 1일
    })
    // roomId만으로 찾기(예전부터) + 방 안에서 종류로 찾기(채팅 기록만 바로, 2026-10-29: 대회 장면 신호가 많아져서)
    .secondaryIndexes((index) => [index('roomId'), index('roomId').sortKeys(['kind']).name('byRoomKind').queryField('listActionByRoomAndKind')])
    .authorization((allow) => [allow.owner(), allow.authenticated().to(['read'])]),

  // 게임 설정 (관리자가 고침, 모두 읽음). 지금은 공지 하나: 처음 화면·메뉴에 보임 (2026-10-21)
  Setting: a
    .model({
      notice: a.string(), // 공지 (비우면 안 보임)
    })
    .authorization((allow) => [allow.group('admin'), allow.guest().to(['read']), allow.authenticated().to(['read'])]),

  // 혼자 하기 랭킹 (12-11 사용자): 완주 뒤 '랭킹 등록'을 누른 사람만. 한 사람당 난이도마다 최고 기록 1개
  // (userId 열쇠 = '계정 sub#난이도'. 전체 순위는 화면에서 사람마다 높은 것 하나만)
  // 직접 만들거나 고치지 못하고 submitRank로만 (점수 범위 검사·더 높을 때만 바꿈). 보기는 손님도, 지우기는 관리자
  Rank: a
    .model({
      userId: a.string().required(),
      board: a.string().required(), // 늘 'all' (점수 순으로 찾으려고 묶는 값)
      name: a.string(),
      score: a.integer().required(),
      assetScore: a.integer(),
      happy: a.integer(),
      awardScore: a.integer(),
      job: a.string(),
      difficulty: a.string(), // normal · hard
      ai: a.integer(), // 같이 한 AI 수
      teams: a.boolean(),
      place: a.integer(), // 그 판에서 몇 위
    })
    .identifier(['userId'])
    .secondaryIndexes((index) => [index('board').sortKeys(['score']).queryField('listRankByScore'), index('difficulty').sortKeys(['score']).queryField('listRankByDifficulty')])
    .authorization((allow) => [allow.guest().to(['read']), allow.authenticated().to(['read']), allow.group('admin')]),
  submitRank: a.mutation()
    .arguments({
      name: a.string().required(), score: a.integer().required(), assetScore: a.integer(), happy: a.integer(), awardScore: a.integer(),
      job: a.string(), difficulty: a.string(), ai: a.integer(), teams: a.boolean(), place: a.integer(),
    })
    .returns(a.ref('Rank'))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.custom({ dataSource: a.ref('Rank'), entry: './submitRank.js' })),
  // 닉네임을 바꾸면 내 랭킹 기록(보통·어려움) 이름도 같이 (12-11 사용자). 자기 기록만 (열쇠가 로그인한 사람 sub)
  renameRank: a.mutation()
    .arguments({ name: a.string().required() })
    .returns(a.boolean())
    .authorization((allow) => [allow.authenticated()])
    .handler([
      a.handler.custom({ dataSource: a.ref('Rank'), entry: './renameRankNormal.js' }),
      a.handler.custom({ dataSource: a.ref('Rank'), entry: './renameRankHard.js' }),
    ]),

  // ───── 친구·알림·방 초대 (12-14 사용자, A안: 친구에게만 초대) ─────
  // 친구 찾기 명부: 로그인한 사람은 누구나 닉네임으로 찾아봄. 쓰기는 setPlayer로 자기 줄만 (메뉴에 들어올 때·닉네임·옷을 바꿀 때)
  Player: a
    .model({
      userId: a.string().required(), // 계정 sub
      board: a.string().required(), // 늘 'all' (이름 순으로 찾으려고 묶는 값)
      name: a.string().required(),
      outfit: a.json(),
    })
    .identifier(['userId'])
    .secondaryIndexes((index) => [index('board').sortKeys(['name']).queryField('listPlayerByName')])
    .authorization((allow) => [allow.authenticated().to(['read']), allow.group('admin')]),
  setPlayer: a.mutation()
    .arguments({ name: a.string().required(), outfit: a.json() })
    .returns(a.ref('Player'))
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.custom({ dataSource: a.ref('Player'), entry: './setPlayer.js' })),
  // 알림: 친구 신청·방 초대. 보낸 사람(fromId)과 받는 사람(toId) 둘만 보고 지움
  // 만들기·답하기는 sendAlert·answerAlert로만 (12-16: 직접 쓰게 두면 혼자 '수락'으로 만들거나 남의 이름으로 보낼 수 있었음)
  // 친구 = 수락한 친구 신청 (따로 친구 표를 두지 않음, 끊으면 그 알림을 지움). 방 초대는 1일, 기다리는 친구 신청은 30일 뒤 지워짐
  Alert: a
    .model({
      toId: a.string().required(), // 받는 사람 sub
      toName: a.string(),
      fromId: a.string().required(), // 보낸 사람 sub
      fromName: a.string(),
      kind: a.enum(['friend', 'invite']),
      status: a.enum(['wait', 'yes', 'no']),
      roomId: a.string(),
      roomCode: a.string(),
      expiresAt: a.integer(),
    })
    .authorization((allow) => [
      allow.ownerDefinedIn('fromId').identityClaim('sub').to(['read', 'delete']),
      allow.ownerDefinedIn('toId').identityClaim('sub').to(['read', 'delete']),
    ]),
  // friendId: 방 초대할 때 둘이 친구라는 기록(수락한 친구 신청)의 id
  sendAlert: a.mutation()
    .arguments({ toId: a.string().required(), kind: a.string().required(), friendId: a.string(), roomId: a.string(), roomCode: a.string() })
    .returns(a.ref('Alert'))
    .authorization((allow) => [allow.authenticated()])
    .handler([
      a.handler.custom({ dataSource: a.ref('Player'), entry: './sendAlertMe.js' }),
      a.handler.custom({ dataSource: a.ref('Player'), entry: './sendAlertTo.js' }),
      a.handler.custom({ dataSource: a.ref('Alert'), entry: './sendAlertFriend.js' }),
      a.handler.custom({ dataSource: a.ref('Alert'), entry: './sendAlertPut.js' }),
    ]),
  answerAlert: a.mutation()
    .arguments({ id: a.string().required(), yes: a.boolean().required(), at: a.string().required() })
    .returns(a.ref('Alert'))
    .authorization((allow) => [allow.authenticated()])
    .handler([
      a.handler.custom({ dataSource: a.ref('Alert'), entry: './answerAlertGet.js' }),
      a.handler.custom({ dataSource: a.ref('Alert'), entry: './answerAlertSet.js' }),
    ]),
  onAlertChange: a.subscription()
    .for([a.ref('sendAlert'), a.ref('answerAlert')])
    .authorization((allow) => [allow.authenticated()])
    .handler(a.handler.custom({ entry: './onAlertChange.js' })),

  // 계정 관리 (2026-10-21, functions/account)
  // 아이디·비밀번호 찾기: 로그인 전이라 손님도 부름. 등록된 이메일로 아이디 + 코드 메일
  findAccount: a.mutation().arguments({ email: a.string().required() }).returns(a.boolean())
    .authorization((allow) => [allow.guest(), allow.authenticated()]).handler(a.handler.function(account)),
  setMyEmail: a.mutation().arguments({ email: a.string().required() }).returns(a.boolean())
    .authorization((allow) => [allow.authenticated()]).handler(a.handler.function(account)),
  adminUsers: a.query().returns(a.json())
    .authorization((allow) => [allow.group('admin')]).handler(a.handler.function(account)),
  adminUpdateUser: a.mutation().arguments({ id: a.string().required(), nick: a.string(), email: a.string(), password: a.string(), enabled: a.boolean() }).returns(a.boolean())
    .authorization((allow) => [allow.group('admin')]).handler(a.handler.function(account)),
  adminDeleteUser: a.mutation().arguments({ id: a.string().required() }).returns(a.boolean())
    .authorization((allow) => [allow.group('admin')]).handler(a.handler.function(account)),
})

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: 'userPool' },
})
