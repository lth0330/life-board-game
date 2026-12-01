# 데굴데굴 라이프 (웹)

기획은 `../docs/` (먼저 `docs/spec.md`). 이 폴더가 실제 게임이다 (배포: GitHub main → AWS Amplify 자동).

- 실행: `npm install` → `npm run dev` → 브라우저에서 표시된 주소 (폰 크기로 보면 좋음)
- 테스트: `npm test` (AI끼리 여러 판을 끝까지 돌려 멈추거나 숫자가 깨지지 않는지, 갈림길·대출·자녀·주사위 아이템 등 규칙 흐름 확인. 78개, 2026-12-01)
- 구조
  - `src/engine/` 게임 규칙 (화면과 분리. 나중에 3D 화면으로 바꿔도 그대로 씀)
    - `data.ts` 단계·직업·집·차·보험 등 숫자, `game.ts` 규칙(차례·이동·칸·결정), 주제별 `mini.ts`(미니게임·대회·대결) `romance.ts` `kids.ts` `biz.ts` `money.ts` `bag.ts`, `board.ts` 판 길, `ai.ts` AI 판단, `rng.ts` 난수
  - `src/ui/` 보드(판 안 시점, CSS 3D 흉내), 시트(재테크·카드·사람들·결산), 미니게임, 설명서
  - `src/art/` 그림(캐릭터·옷은 코드 그림, 판·건물·칸·사건 창은 `src/assets/art/`의 그림 파일을 `art/slots.ts`가 찾음), `src/scenes/` 사건 장면 100개, `src/online/` 온라인(AWS), `src/account/` 로그인·관리자, `src/sound.ts` 효과음·배경음, `src/storage.ts` 저장
  - 서비스 워커: `sw-template.js` → 빌드 때 `sw-plugin.mjs`가 `dist/sw.js` (와이파이 없이 하기)
  - 서버 설정: `amplify/` (먼저 `npx ampx sandbox --once`로 시험)
  - `src/App.tsx` 시작 화면, 게임 화면, 진행
