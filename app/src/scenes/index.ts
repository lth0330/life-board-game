import { choiceEntries } from './choiceList'
// 사건 장면 목록: 사건 문장에 맞는 장면을 고름 (맞는 게 없으면 지금처럼 그림 한 장)
import type { SceneDef } from './Stage'
import { fall } from './fall'
import { eat } from './eat'
import { accident } from './accident'
import { cold } from './cold'
import { wallet } from './wallet'
import { fight } from './fight'
import { karaoke } from './karaoke'
import { hike } from './hike'
import { pet } from './pet'
import { leak } from './leak'
import { wedding } from './wedding'
import { baby } from './baby'
import { house } from './house'
import { promo } from './promo'
import { grad } from './grad'
import { lottery } from './lottery'
import { amusement } from './amusement'
import { gamenight } from './gamenight'
import { garden } from './garden'
import { backpain } from './backpain'
import { typhoon } from './typhoon'
import { scam, scamUsed } from './scam'
import { date } from './date'
import { birthday } from './birthday'
import { uniPass } from './uniPass'
import { playground } from './playground'
import { cafeJob } from './cafeJob'
import { rest } from './rest'
import { bbq } from './bbq'
import { reunion } from './reunion'
import { seniorCenter } from './seniorCenter'
import { campusCouple } from './campusCouple'
import { festival } from './festival'
import { grandchild } from './grandchild'
import { kidWed } from './kidWed'
import { schoolTrip } from './schoolTrip'
import { classPresident } from './classPresident'
import { firstPhone } from './firstPhone'
import { confessFail } from './confessFail'
import { autobiography } from './autobiography'
import { photos } from './photos'
import { exam } from './exam'
import { grandkids } from './grandkids'
import { late } from './late'
import { gymClothes } from './gymClothes'
import { puberty } from './puberty'
import { gradeDrop } from './gradeDrop'
import { partTime } from './partTime'
import { studyRoom } from './studyRoom'
import { parentsParty } from './parentsParty'
import { seniorUni } from './seniorUni'
import { oldFriend } from './oldFriend'
import { volunteer } from './volunteer'
import { cert } from './cert'
import { picnicRain } from './picnicRain'
import { bizReview } from './bizReview'
import { bizSale } from './bizSale'
import { gambling } from './gambling'
import { bizGrow } from './bizGrow'
import { investLoss } from './investLoss'
import { chanceCard, sabotageCard } from './cards'
import { bookRead } from './bookRead'
import { divorce } from './divorce'
import { exercise } from './exercise'
import { jointPain } from './jointPain'
import { phoneCrack } from './phoneCrack'
import { fashion } from './fashion'
import { fortuneDown } from './fortuneDown'
import { sitAllDay } from './sitAllDay'
import { test100 } from './test100'
import { dictation, dreamSpeech, jumpRope, sebae, sticker, toothCoin } from './kidScenes'
import { contest } from './contest'
import { firstPayClothes, landlord, loanDone, noBook, overtime, scholarship, shortJob, soloTrip, weddingGift } from './youngScenes'
import { belly, bizBankrupt, candy, checkup, colleaguePromo, coupleTrip, golf, kidSuccess, lawsuit, marathon, nephewTuition } from './midScenes'

/** 사건이 나오는 나이 (게임 코드 기준, 11-28 사용자: 일어날 수 없는 나이는 만들지 않기) */
export type AgeGroup = 'kid' | 'teen' | 'adult' | 'old'
/** span = 이 사건이 실제로 나오는 나이 (미리보기에서 그 밖의 나이로는 안 만듦, 11-30 사용자) */
export interface SceneEntry { scene: SceneDef; match: RegExp; title: string; mood: 'good' | 'bad'; friends?: boolean; ages: AgeGroup[]; span?: [number, number]; sample: string; samples?: Partial<Record<AgeGroup, string>>; line?: string /* 장면에 넘길 글 (고른 번호로 찾은 장면이 다른 사건의 장면을 빌려 쓸 때) */ }
// 같은 장면의 변형 (사건 문장으로 배경·소품이 바뀜). 목록에서 따로 보이게 id만 다르게
const fallPark = { ...fall, id: 'fallPark' }, fallRide = { ...fall, id: 'fallRide' }

const EVENT_SCENES: SceneEntry[] = [
  { scene: fallPark, match: /놀이터에서 넘어져/, title: '넘어지기 (놀이터)', mood: 'bad', ages: ['kid'], sample: '놀이터에서 넘어져 무릎이 까졌다' },
  { scene: fallRide, match: /스쿠터를 타다 넘어져/, title: '넘어지기 (스쿠터)', mood: 'bad', ages: ['adult', 'old'], sample: '스쿠터를 타다 넘어져 다쳤다' },
  { scene: scamUsed, match: /중고 거래 사기/, title: '중고 사기', mood: 'bad', ages: ['adult'], span: [22, 35], sample: '중고 거래 사기를 당했다' },
  { scene: eat, match: /떡볶이|맛집/, title: '친구들과 떡볶이', mood: 'good', friends: true, ages: ['teen'], sample: '친구들과 떡볶이를 먹었다!' },
  { scene: accident, match: /접촉 사고/, title: '접촉 사고', mood: 'bad', friends: true, ages: ['adult', 'old'], sample: '접촉 사고가 났다' },
  { scene: cold, match: /감기에 걸려/, title: '감기', mood: 'bad', ages: ['kid', 'teen', 'adult', 'old'], sample: '감기에 걸려 병원에 갔다' },
  { scene: wallet, match: /지갑을 잃어버렸다|용돈을 잃어버렸다/, title: '지갑 잃어버림', mood: 'bad', ages: ['kid', 'teen', 'adult', 'old'], sample: '지갑을 잃어버렸다', samples: { kid: '모아 둔 용돈을 잃어버렸다' } },
  { scene: fight, match: /친구와 크게 싸웠다|^친구랑 싸웠다/, title: '친구와 싸움', mood: 'bad', friends: true, ages: ['kid', 'teen', 'adult', 'old'], sample: '친구와 크게 싸웠다' },
  { scene: karaoke, match: /노래방/, title: '노래방', mood: 'good', friends: true, ages: ['teen'], sample: '친구들과 노래방에 갔다!' },
  { scene: hike, match: /뒷산|등산/, title: '등산', mood: 'good', friends: true, ages: ['old'], sample: '친구들과 뒷산에 올랐다!' },
  { scene: pet, match: /반려동물과 공원/, title: '반려동물 산책', mood: 'good', ages: ['adult', 'old'], sample: '반려동물과 공원을 산책했다!' },
  { scene: leak, match: /물이 샜다/, title: '집에 물이 샘', mood: 'bad', ages: ['adult', 'old'], sample: '집에 물이 샜다' },
  { scene: wedding, match: /^(?!.*자녀).*결혼!/, title: '결혼', mood: 'good', friends: true, ages: ['adult'], span: [27, 40], sample: '결혼!' },
  { scene: baby, match: /아기가 태어났다|아기 탄생/, title: '아기 탄생', mood: 'good', ages: ['adult'], span: [28, 42], sample: '아기가 태어났다!' },
  { scene: house, match: /내 집 마련/, title: '내 집 마련', mood: 'good', ages: ['adult', 'old'], sample: '내 집 마련 완료' },
  { scene: promo, match: /승진!|바로 취업|합격이다/, title: '승진·취업', mood: 'good', friends: true, ages: ['adult'], span: [26, 55], sample: '승진!' },
  { scene: grad, match: /졸업/, title: '졸업', mood: 'good', friends: true, ages: ['teen', 'adult'], span: [18, 25], sample: '대학 졸업', samples: { teen: '고등학교 졸업' } },
  { scene: lottery, match: /복권 \d등/, title: '복권 당첨', mood: 'good', ages: ['adult', 'old'], sample: '복권 1등!' },
  { scene: amusement, match: /놀이동산/, title: '놀이동산', mood: 'good', friends: true, ages: ['adult'], span: [33, 48], sample: '아이들과 놀이동산에 갔다!' },
  { scene: gamenight, match: /게임을 했다/, title: '밤샘 게임', mood: 'good', ages: ['kid', 'adult'], sample: '밤새 게임을 했다!', samples: { kid: '친구네서 게임을 했다!' } },
  { scene: garden, match: /텃밭/, title: '텃밭', mood: 'good', ages: ['old'], sample: '텃밭에서 상추를 땄다!' },
  { scene: backpain, match: /허리 디스크가 왔다|허리가 아프기|무릎을 다쳤|무릎 수술/, title: '허리·무릎 삐끗', mood: 'bad', ages: ['adult', 'old'], span: [40, 80], sample: '허리 디스크가 왔다' },
  { scene: typhoon, match: /태풍 피해/, title: '태풍 피해', mood: 'bad', ages: ['adult', 'old'], sample: '태풍 피해' },
  { scene: scam, match: /보이스피싱/, title: '보이스피싱', mood: 'bad', ages: ['old'], sample: '보이스피싱 전화에 속았다' },
  { scene: date, match: /데이트[.!]/, title: '데이트', mood: 'good', ages: ['adult'], span: [22, 38], sample: '첫 데이트!' },
  // 11-28 추가 (장면 없는 사건 중 많이 나오는 것부터)
  { scene: birthday, match: /^(칠순|육순) 잔치/, title: '칠순·육순 잔치', mood: 'good', ages: ['old'], span: [60, 70], sample: '칠순 잔치', samples: {} },
  { scene: uniPass, match: /(일반대|체대|예대·방송대) 합격!/, title: '대학 합격', mood: 'good', ages: ['teen', 'adult'], span: [18, 20], sample: '일반대 합격!' },
  { scene: playground, match: /놀이터에서 신나게/, title: '놀이터에서 놀기', mood: 'good', friends: true, ages: ['kid'], sample: '놀이터에서 신나게 놀았다!' },
  { scene: cafeJob, match: /카페 알바/, title: '카페 알바', mood: 'good', ages: ['adult'], span: [20, 28], sample: '카페 알바를 했다.' },
  { scene: rest, match: /집에서 푹 쉬었다/, title: '집에서 푹 쉬기', mood: 'good', ages: ['adult'], span: [22, 40], sample: '집에서 푹 쉬었다.' },
  { scene: bbq, match: /맛집에 갔다/, title: '맛집 (고깃집)', mood: 'good', friends: true, ages: ['adult', 'old'], sample: '친구들과 맛집에 갔다!' },
  { scene: reunion, match: /옛 동창을|친구들과 동창회\./, title: '동창회', mood: 'good', friends: true, ages: ['adult', 'old'], span: [40, 80], sample: '오랜 친구들과 동창회.', samples: { old: '옛 동창을 오랜만에 만났다!' } },
  { scene: seniorCenter, match: /경로당/, title: '경로당 수다', mood: 'good', friends: true, ages: ['old'], sample: '경로당 친구들과 수다를 떨었다!' },
  { scene: campusCouple, match: /캠퍼스 커플/, title: '캠퍼스 커플', mood: 'good', ages: ['adult'], span: [20, 24], sample: '캠퍼스 커플!' },
  { scene: festival, match: /축제와 MT/, title: '축제·MT', mood: 'good', friends: true, ages: ['adult'], span: [20, 24], sample: '축제와 MT!' },
  { scene: grandchild, match: /손주 탄생!/, title: '손주 탄생', mood: 'good', ages: ['adult', 'old'], span: [55, 80], sample: '손주 탄생!' },
  { scene: kidWed, match: /자녀 결혼!/, title: '자녀 결혼', mood: 'good', ages: ['adult', 'old'], span: [52, 80], sample: '자녀 결혼!' },
  { scene: schoolTrip, match: /수학여행!/, title: '수학여행', mood: 'good', friends: true, ages: ['teen'], sample: '수학여행!' },
  { scene: classPresident, match: /반장 선거 당선/, title: '반장 선거', mood: 'good', friends: true, ages: ['teen'], sample: '반장 선거 당선!' },
  { scene: firstPhone, match: /첫 휴대폰/, title: '첫 휴대폰', mood: 'good', ages: ['teen'], sample: '첫 휴대폰이 생겼다.' },
  { scene: confessFail, match: /고백했다가 차였다/, title: '고백했다 차임', mood: 'bad', ages: ['teen'], sample: '짝사랑에게 고백했다가 차였다' },
  { scene: autobiography, match: /자서전을 썼다/, title: '자서전 쓰기', mood: 'good', ages: ['old'], sample: '자서전을 썼다.' },
  { scene: photos, match: /옛 사진을 정리/, title: '옛 사진 정리', mood: 'good', ages: ['old'], sample: '옛 사진을 정리했다.' },
  { scene: exam, match: /시험을 잘 봤다|시험을 망쳤다/, title: '대학 시험', mood: 'good', ages: ['adult'], span: [20, 24], sample: '시험을 잘 봤다!', samples: {} },
  { scene: grandkids, match: /손주들이 놀러|손주가 찾아왔다|손주에게 용돈/, title: '손주 방문', mood: 'good', ages: ['old'], sample: '손주들이 놀러 왔다!' },
  // 11-30 추가 (장면 없던 학생 잔일·노년·청년·사업)
  { scene: late, match: /지각해서 벌을/, title: '지각', mood: 'bad', ages: ['teen'], sample: '지각해서 벌을 섰다' },
  { scene: gymClothes, match: /체육복을 놓고 와서/, title: '체육복 벌점', mood: 'bad', friends: true, ages: ['teen'], sample: '체육복을 놓고 와서 벌점을 받았다' },
  { scene: puberty, match: /사춘기라 괜히/, title: '사춘기', mood: 'bad', ages: ['teen'], sample: '사춘기라 괜히 다 싫다' },
  { scene: gradeDrop, match: /게임하다 성적이 떨어졌다/, title: '성적 하락', mood: 'bad', ages: ['teen'], sample: '밤새 게임하다 성적이 떨어졌다' },
  { scene: partTime, match: /아르바이트 월급/, title: '아르바이트 월급', mood: 'good', ages: ['teen'], sample: '아르바이트 월급 +30만' },
  { scene: studyRoom, match: /독서실 등록/, title: '독서실 등록', mood: 'good', ages: ['teen'], sample: '독서실 등록. 지력 +1' },
  { scene: parentsParty, match: /부모님 칠순 잔치/, title: '부모님 칠순 잔치', mood: 'good', ages: ['adult'], span: [40, 55], sample: '부모님 칠순 잔치. 행복 +3' },
  { scene: seniorUni, match: /노인 대학에 입학/, title: '노인 대학', mood: 'good', friends: true, ages: ['old'], sample: '노인 대학에 입학했다. 행복 +3' },
  { scene: oldFriend, match: /옛 친구가 놀러/, title: '옛 친구 방문', mood: 'good', friends: true, ages: ['old'], sample: '옛 친구가 놀러 왔다. 행복 +3' },
  { scene: volunteer, match: /봉사활동을 했다/, title: '봉사활동', mood: 'good', friends: true, ages: ['kid', 'teen', 'adult', 'old'], sample: '봉사활동을 했다. 행복 +3 (선행)' },
  { scene: cert, match: /자격증 합격/, title: '자격증 합격', mood: 'good', ages: ['adult'], span: [22, 35], sample: '자격증 합격! 지력 +1' },
  { scene: picnicRain, match: /소풍 날 비가 왔다/, title: '소풍 날 비', mood: 'bad', friends: true, ages: ['kid'], sample: '소풍 날 비가 왔다' },
  // 사업 배너 (제목으로 고름)
  { scene: bizReview, match: /^사업 평가$|사업 평가 좋음/, title: '사업 평가', mood: 'good', ages: ['adult'], span: [30, 55], sample: '사업 평가' },
  { scene: bizSale, match: /^회사 매각$|를 팔고 은퇴/, title: '회사 매각', mood: 'good', ages: ['adult', 'old'], span: [55, 80], sample: '회사 매각' },
  // 11-30 AI 300판에서 많이 나온 순 1차 14개
  { scene: gambling, match: /빠졌다… 도박중독|도박중독에 걸렸다|^도박중독$/, title: '도박중독', mood: 'bad', ages: ['adult', 'old'], sample: '복권을 너무 자주 샀다… 도박중독에 걸렸다', samples: { old: '카지노에 빠졌다… 도박중독' } },
  { scene: bizGrow, match: /^회사 성장!$/, title: '회사 성장', mood: 'good', ages: ['adult', 'old'], span: [30, 75], sample: '회사 성장!' },
  { scene: investLoss, match: /^투자 손실/, title: '투자 손실', mood: 'bad', ages: ['adult', 'old'], sample: '투자 손실 -472만' },
  { scene: chanceCard, match: /^찬스 카드: .+ 획득/, title: '찬스 카드', mood: 'good', ages: ['kid', 'teen', 'adult', 'old'], sample: '찬스 카드: 다시 굴리기 획득' },
  { scene: sabotageCard, match: /^방해 카드: .+ 획득/, title: '방해 카드', mood: 'good', ages: ['adult', 'old'], sample: '방해 카드: 소문 퍼뜨리기 획득' },
  { scene: bookRead, match: /책을 많이 읽었다/, title: '책 읽기', mood: 'good', ages: ['kid', 'teen', 'adult'], sample: '책을 많이 읽었다. 지력 +1' },
  { scene: divorce, match: /^이혼$/, title: '이혼', mood: 'bad', ages: ['adult', 'old'], span: [30, 70], sample: '이혼' },
  { scene: exercise, match: /운동을 시작했다|헬스장 \d+년 등록/, title: '운동 시작', mood: 'good', ages: ['kid', 'teen', 'adult'], sample: '운동을 시작했다. 체력 +1' },
  { scene: jointPain, match: /관절이 쑤신다/, title: '관절이 쑤심', mood: 'bad', ages: ['old'], sample: '관절이 쑤신다' },
  { scene: phoneCrack, match: /휴대폰 액정이 깨졌다/, title: '휴대폰 액정 깨짐', mood: 'bad', ages: ['teen', 'adult', 'old'], sample: '휴대폰 액정이 깨졌다' },
  { scene: fashion, match: /패션 감각이 늘었다/, title: '패션 감각', mood: 'good', ages: ['teen', 'adult'], sample: '패션 감각이 늘었다. 매력 +1' },
  { scene: fortuneDown, match: /검은 고양이가 앞을 지나감|거울을 깨뜨림|불길한 꿈을 꿈/, title: '운세 나빠짐', mood: 'bad', ages: ['kid', 'teen', 'adult', 'old'], sample: '운세 포인트 -1 (검은 고양이가 앞을 지나감)', samples: { teen: '운세 포인트 -1 (거울을 깨뜨림)', old: '운세 포인트 -1 (불길한 꿈을 꿈)' } },
  { scene: sitAllDay, match: /하루 종일 앉아만/, title: '하루 종일 앉아만', mood: 'bad', ages: ['teen'], sample: '하루 종일 앉아만 있었다. 체력 -1' },
  { scene: test100, match: /시험 100점!/, title: '시험 100점', mood: 'good', friends: true, ages: ['teen'], sample: '시험 100점! 지력 +1, 행복 +2' },
  // 11-30 2차 콘티 묶음 A (docs/17-scene-plan.md)
  { scene: sebae, match: /세뱃돈을 받았다/, title: '세뱃돈', mood: 'good', ages: ['kid'], sample: '세뱃돈을 받았다 +4만' },
  { scene: toothCoin, match: /이를 뺐더니/, title: '이 빼고 동전', mood: 'good', ages: ['kid'], sample: '이를 뺐더니 베개 밑에 동전이 있었다 +2만' },
  { scene: dreamSpeech, match: /장래희망 발표/, title: '장래희망 발표', mood: 'good', friends: true, ages: ['kid'], sample: '장래희망 발표에서 박수를 받았다. 매력 +1' },
  { scene: dictation, match: /받아쓰기 100점/, title: '받아쓰기 100점', mood: 'good', friends: true, ages: ['kid'], sample: '받아쓰기 100점! 지력 +1' },
  { scene: sticker, match: /칭찬 스티커/, title: '칭찬 스티커', mood: 'good', friends: true, ages: ['kid'], sample: '선생님께 칭찬 스티커를 받았다. 행복 +3' },
  { scene: jumpRope, match: /줄넘기 2단/, title: '줄넘기 2단 뛰기', mood: 'good', friends: true, ages: ['kid'], sample: '줄넘기 2단 뛰기 성공! 체력 +1' },
  { scene: contest, match: /^(퀴즈 대회|체육대회|노래자랑|게이트볼 대회|운동회 달리기|동요 대회)(에 나갔지만| 1등| 준우승)/, title: '대회', mood: 'good', friends: true, ages: ['kid', 'teen', 'adult', 'old'], sample: '퀴즈 대회 1등! (지력 덕분) +30만', samples: { teen: '체육대회 준우승! +10만', adult: '노래자랑에 나갔지만 입상은 못 했다' } },
  // 11-30 2차 콘티 묶음 B (청년)
  { scene: noBook, match: /책을 한 권도 안 읽었다/, title: '책을 안 읽음', mood: 'bad', ages: ['adult'], span: [22, 40], sample: '책을 한 권도 안 읽었다. 지력 -1' },
  { scene: firstPayClothes, match: /첫 월급으로 옷을/, title: '첫 월급 옷', mood: 'good', ages: ['adult'], span: [22, 32], sample: '첫 월급으로 옷을 샀다. 매력 +1' },
  { scene: landlord, match: /자취방 보증금 문제|월세가 올랐다(?!는)/, title: '자취방 돈 문제', mood: 'bad', ages: ['adult'], span: [22, 40], sample: '자취방 보증금 문제', samples: {} },
  { scene: overtime, match: /야근이 이어져/, title: '야근', mood: 'bad', ages: ['adult'], span: [24, 45], sample: '야근이 이어져 운동을 못 했다. 체력 -1' },
  { scene: soloTrip, match: /혼자 여행을 떠났다/, title: '혼자 여행', mood: 'good', ages: ['adult'], span: [22, 40], sample: '혼자 여행을 떠났다. 행복 +4' },
  { scene: weddingGift, match: /친구 결혼식 축의금/, title: '축의금', mood: 'bad', friends: true, ages: ['adult'], span: [25, 40], sample: '친구 결혼식 축의금 -60만' },
  { scene: shortJob, match: /^단기 알바/, title: '단기 알바', mood: 'good', ages: ['adult'], span: [20, 45], sample: '단기 알바 +338만' },
  { scene: scholarship, match: /^장학금|장학금을 아깝게 놓쳤다/, title: '장학금', mood: 'good', ages: ['adult'], span: [19, 24], sample: '장학금! 학자금 대출 -300만', samples: {} },
  { scene: loanDone, match: /^대출 끝!$/, title: '대출 끝', mood: 'good', ages: ['adult', 'old'], span: [30, 75], sample: '대출 끝!' },
  // 11-30 2차 콘티 묶음 C (중년·노년)
  { scene: coupleTrip, match: /(와|과) 여행을 다녀왔다!/, title: '배우자와 여행', mood: 'good', ages: ['adult', 'old'], span: [30, 80], sample: '도윤과 여행을 다녀왔다! 행복 +6' },
  { scene: kidSuccess, match: /^자녀 대성공!$/, title: '자녀 대성공', mood: 'good', ages: ['adult', 'old'], span: [45, 80], sample: '자녀 대성공!' },
  { scene: checkup, match: /건강검진에서 재검/, title: '건강검진 재검', mood: 'bad', ages: ['adult'], span: [40, 60], sample: '건강검진에서 재검 판정' },
  { scene: belly, match: /배가 나오기 시작했다/, title: '배가 나옴', mood: 'bad', ages: ['adult'], span: [38, 60], sample: '배가 나오기 시작했다. 매력 -1' },
  { scene: marathon, match: /마라톤 완주/, title: '마라톤 완주', mood: 'good', friends: true, ages: ['adult'], span: [35, 60], sample: '마라톤 완주! 체력 +1, 행복 +2' },
  { scene: colleaguePromo, match: /동기가 먼저 승진/, title: '동기가 먼저 승진', mood: 'bad', ages: ['adult'], span: [35, 55], sample: '동기가 먼저 승진했다' },
  { scene: golf, match: /골프를 시작했다/, title: '골프 시작', mood: 'good', ages: ['adult'], span: [38, 60], sample: '골프를 시작했다. 매력 +1' },
  { scene: nephewTuition, match: /조카에게 학원비/, title: '조카 학원비 이야기', mood: 'good', friends: true, ages: ['adult'], span: [38, 60], sample: '조카에게 학원비 이야기를 들었다. 나는 홀가분' },
  { scene: lawsuit, match: /^법적 공방$/, title: '법적 공방', mood: 'bad', friends: true, ages: ['adult', 'old'], span: [30, 75], sample: '법적 공방\n나 vs 친구 · 원고 승소' },
  { scene: bizBankrupt, match: /사업 거래처가 부도/, title: '거래처 부도', mood: 'bad', ages: ['adult', 'old'], span: [30, 75], sample: '사업 거래처가 부도났다' },
  { scene: candy, match: /사탕을 나눠 줬다/, title: '사탕 나눠 주기', mood: 'good', ages: ['old'], sample: '동네 아이들에게 사탕을 나눠 줬다. 행복 +2' },
]
// 고른 뒤에 나오는 장면(12-27)은 앞에 둠: 고른 번호로 정확히 찾으니 글로 찾는 것보다 먼저
export const SCENES: SceneEntry[] = [...choiceEntries(EVENT_SCENES), ...EVENT_SCENES]
// 11-28 게임 연결: '감기 기운이 있었지만 멀쩡했다'·'허리 디스크가 올 뻔했지만'·'데이트 칸에서'·집 없는 사람의 '태풍이 왔다' 같은 문장은 장면이 안 나오게 좁힘
export const sceneFor = (text: string) => SCENES.find((s) => s.match.test(text))
