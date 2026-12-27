// 고른 뒤에 나오는 장면 목록 (12-27 사용자: 고르고 나면 그림 한 장만 떠서 허전함)
// 게임이 결과 창에 'pick:종류:번호'를 붙여 주고(engine/game.ts choose 끝), 여기서 그 번호로 장면을 찾음
import type { AgeGroup, SceneEntry } from './index'
import type { SceneDef } from './Stage'
import * as A from './choiceAdult'
import * as Y from './choiceYoung'

const ALL: AgeGroup[] = ['kid', 'teen', 'adult', 'old']
type Row = [SceneDef | string, RegExp, string, AgeGroup[], ('good' | 'bad')?] // 장면(글자면 이미 있는 사건 장면을 빌려 씀), 번호, 이름, 나이, 분위기

const ROWS: Row[] = [
  // 어린이
  [Y.RECITALS['dance:win'], /^pick:special:recital:dance:win/, '율동 성공', ['kid']],
  [Y.RECITALS['dance:lose'], /^pick:special:recital:dance:lose/, '율동 실수', ['kid'], 'bad'],
  [Y.RECITALS['drum:win'], /^pick:special:recital:drum:win/, '북 치기 성공', ['kid']],
  [Y.RECITALS['drum:lose'], /^pick:special:recital:drum:lose/, '북 치기 실수', ['kid'], 'bad'],
  [Y.RECITALS['sing:win'], /^pick:special:talent:sing:win/, '동요 성공', ['kid']],
  [Y.RECITALS['sing:lose'], /^pick:special:talent:sing:lose/, '동요 실수', ['kid'], 'bad'],
  [Y.RECITALS['draw:win'], /^pick:special:talent:draw:win/, '그림 대회 성공', ['kid']],
  [Y.RECITALS['draw:lose'], /^pick:special:talent:draw:lose/, '그림 대회 실수', ['kid'], 'bad'],
  [Y.watchStage, /^pick:special:(talent:watch|recital:hug)/, '무대 구경', ['kid']],
  [Y.taekwondo, /^pick:special:lesson:tkd/, '태권도 학원', ['kid']],
  [Y.piano, /^pick:special:lesson:piano/, '피아노 학원', ['kid']],
  ['playground', /^pick:special:lesson:play/, '학원 대신 놀이터', ['kid']],
  [Y.babyGym, /^pick:special:babyClass:gym/, '데굴데굴 구르기', ['kid']],
  [Y.babyMusic, /^pick:special:babyClass:music/, '딸랑이 노래', ['kid']],
  [Y.blocks, /^pick:special:babyClass:play|블록 놀이를 했다|^pick:happy:블록 놀이:(big|small)/, '블록 쌓기', ['kid']],
  [Y.snackShare, /^pick:special:snack:share/, '간식 나누기', ['kid', 'teen']],
  [Y.snackMine, /^pick:special:snack:mine/, '간식 혼자 먹기', ['kid', 'teen']],
  [Y.dollGive, /^pick:special:lostToy:give/, '장난감 돌려주기', ['kid']],
  [Y.dollKeep, /^pick:special:lostToy:keep/, '장난감 숨기기', ['kid']],
  // 학생
  [Y.soccer, /^pick:(club:str|special:newkid:sport)/, '축구', ['kid', 'teen']],
  [Y.labClub, /^pick:(club:int|special:newkid:study)/, '과학 실험', ['kid', 'teen']],
  [Y.stageDance, /^pick:club:cha/, '춤 무대', ['teen']],
  [Y.gameTogether, /^pick:special:newkid:play/, '친구 불러 게임', ['kid', 'teen']],
  ['gamenight', /^pick:special:cleanup:skip/, '혼자 게임', ['kid', 'teen']],
  ['volunteer', /^pick:special:cleanup:go/, '동네 청소', ['kid', 'teen', 'adult']],
  [Y.examPeek, /^pick:special:peek:peek/, '답안지 훔쳐보기', ['teen'], 'bad'],
  [Y.examHonest, /^pick:special:peek:honest/, '내 힘으로 풀기', ['teen']],
  ['studyRoom', /^pick:(special:exam:allnight|uniFail:retake)/, '밤샘 공부', ['teen', 'adult']],
  ['bookRead', /^pick:(special:(exam:normal|trip:study|fieldTrip:study|hobby:book|th-fresh:plan|th-read:book)|grow:int|sector:)/, '책 읽기', ['kid', 'teen', 'adult']],
  ['eat', /^pick:special:exam:giveup/, '친구와 떡볶이', ['teen']],
  ['schoolTrip', /^pick:special:(trip|fieldTrip):(mid|big)/, '수학여행', ['teen']],
  ['partTime', /^pick:(uniFail|career):work/, '일 시작', ['teen']],
  ['cafeJob', /^pick:(uniFail|career):work|바로 일을 하기로/, '일 시작', ['adult']],
  // 능력치
  ['exercise', /^pick:(grow:str|special:gym:(pt|home)|special:th-(fresh|read):run)/, '운동', ['kid', 'teen', 'adult']],
  ['dreamSpeech', /^pick:grow:cha/, '앞에 나가 발표', ['kid']],
  ['fashion', /^pick:grow:cha/, '멋 부리기', ['teen', 'adult']],
  // 일하기를 고름
  [Y.chores, /^pick:happy:[^:]*:work/, '집안일 돕기', ['kid', 'teen']],
  ['overtime', /^pick:happy:(함께 여행|푹 쉬기|맛집|게임|놀이동산):work|^pick:overtime:yes/, '남아서 일하기', ['adult']],
  ['shortJob', /^pick:happy:(산책|동창회):work/, '배달하기', ['adult', 'old']],
  [A.marketSell, /장에 내다 팔/, '장에 내다 팔기', ['old']],
  [A.envelopes, /^pick:happy:[^:]*:work/, '봉투 붙이기', ['old']],
  // 어른
  [A.quitAgency, /^pick:agency:quit/, '소개팅 회사 해지', ['adult', 'old']],
  ['rest', /^pick:(job:jobless|overtime:no|special:(gym:skip|hobby:none|treat:home))/, '집에서 쉬기', ['adult']],
  [A.firstDay, /^pick:job:job:/, '첫 출근', ['adult']],
  ['soloTrip', /^pick:(marriage:single|special:abroad:go)/, '혼자 떠나기', ['adult']],
  [A.creditTeam, /^pick:special:credit:team/, '팀에게 공 돌리기', ['adult']],
  [A.creditMe, /^pick:special:credit:me/, '내 공으로 하기', ['adult'], 'bad'],
  ['bbq', /^pick:special:treat:treat/, '한턱내기', ['adult']],
  [A.changeBack, /^pick:special:change:back/, '거스름돈 돌려주기', ['adult']],
  [A.changeKeep, /^pick:special:change:keep/, '거스름돈 챙기기', ['adult'], 'bad'],
  [A.donateBig, /^pick:special:donate:big/, '크게 기부', ['adult', 'old']],
  [A.donateSmall, /^pick:special:donate:small/, '동전 기부', ['adult', 'old']],
  [A.donateSkip, /^pick:special:donate:skip/, '모금함 지나치기', ['adult', 'old']],
  [A.insiderUse, /^pick:special:insider:use/, '몰래 투자', ['adult'], 'bad'],
  [A.insiderNo, /^pick:special:insider:no/, '비밀 정보 거절', ['adult']],
  ['pet', /^pick:(middleBranch:pet|stray:yes)/, '반려동물', ['adult']],
  [Y.eduPlay, /^pick:kidEdu:0/, '아이와 놀기', ['adult']],
  [Y.eduStudy, /^pick:kidEdu:[12]/, '아이 공부', ['adult']],
  [A.checkOk, /^pick:(special:checkup:go|visit:go)(?![\s\S]*재검)/, '정밀 검진', ['adult', 'old']],
  [A.drawerHide, /^pick:special:checkup:skip/, '검진 미루기', ['adult']],
  ['reunion', /^pick:special:reunion:go/, '동창회', ['adult']],
  [A.phonePhotos, /^pick:special:reunion:skip/, '동창회 사진 구경', ['adult']],
  [A.guitarPlay, /^pick:special:hobby:music/, '기타 배우기', ['adult']],
  [A.bungeeJump, /^pick:special:bungee:jump/, '번지점프', ['adult']],
  [A.bungeeWatch, /^pick:special:bungee:watch/, '번지점프 구경', ['adult']],
  [A.letterNo, /^pick:special:(abroad:stay|scholarship:no)/, '편지로 사양', ['adult', 'old']],
  [A.dealNo, /^pick:(bizOpp|invest|bizTakeInvest|bizInvest):no/, '제안 거절', ['adult', 'old']],
  [A.dealYes, /^pick:(bizTakeInvest|bizInvest):yes/, '계약 악수', ['adult', 'old']],
  ['investLoss', /^(\[운세 [^\]]*\] )?투자 실패/, '투자 실패', ['adult', 'old'], 'bad'],
  ['bizGrow', /^pick:bizResult:good/, '사업 성공', ['adult', 'old']],
  [A.bizFail, /^pick:bizResult:(bad|info)/, '사업 실패', ['adult', 'old'], 'bad'],
  ['date', /^pick:agencyMatch:yes/, '소개팅', ['adult']],
  [A.liveUp, /^커리어 주사위 \d: 대박/, '방송 대박', ['adult', 'old']],
  [A.liveSame, /^커리어 주사위 \d: 유지/, '방송 그대로', ['adult', 'old']],
  [A.liveDown, /^커리어 주사위 \d: 추락/, '방송 추락', ['adult', 'old'], 'bad'],
  // 노년
  [A.stillBoss, /^pick:bizRetire:keep/, '계속 경영', ['adult', 'old']],
  [A.scholarGive, /^pick:special:scholarship:give/, '장학금 전달', ['old']],
  [A.gossipTalk, /^pick:special:gossip:talk/, '소문내기', ['old'], 'bad'],
  [A.gossipQuiet, /^pick:special:gossip:quiet/, '말 돌리기', ['old']],
  ['grandkids', /^pick:special:grandkid:give/, '손주 용돈', ['old']],
  ['candy', /^pick:special:grandkid:small/, '손주 사탕', ['old']],
  // 모두
  [A.walletReturn, /^pick:wallet:return/, '지갑 돌려주기', ALL],
  [A.walletKeep, /^pick:wallet:keep/, '지갑 갖기', ALL, 'bad'],
  [A.bonusPay, /^(보너스|용돈) \+|^(\[운세 [^\]]*\] )?투자 성공/, '보너스', ALL],
]

export const choiceEntries = (base: SceneEntry[]): SceneEntry[] => ROWS.map(([sc, match, title, ages, mood = 'good']) => {
  if (typeof sc !== 'string') return { scene: sc, match, title, mood, ages, sample: title }
  const b = base.find((x) => x.scene.id === sc)
  if (!b) throw new Error(`장면 없음: ${sc}`)
  return { ...b, match, title, ages, line: b.sample }
})
