// 게임을 켜서 한 판을 자동으로 하며 오류를 찾고 화면을 찍음. 쓰는 법: .claude/skills/verify/SKILL.md
//   node tools/playcheck/run.mjs solo pc|phone [--minutes N] [--src app폴더]
//   node tools/playcheck/run.mjs online [cut]   [--minutes N] [--src app폴더]
// 끝낼 때 번호: 0 끝까지 문제 없음, 1 문제 찾음, 2 도구가 못 돌림, 3 문제는 없지만 끝까지 못 봄
import { spawnSync } from 'child_process'
import { appendFileSync, mkdirSync, rmSync, writeFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { openPage, sleep } from './browser.mjs'
import { startServer } from './server.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PC = { w: 1280, h: 800, dpr: 1, mobile: false }, PHONE = { w: 360, h: 740, dpr: 2, mobile: true }
const args = process.argv.slice(2)
const option = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1] }
const minutesArg = option('--minutes'), src = path.resolve(option('--src') ?? path.join(HERE, '../../app'))
const [mode, kind] = args
const online = mode === 'online'
const minutes = Number(minutesArg ?? (online ? 60 : 45))
const fine = args.length <= 2 && minutes > 0 && (mode === 'solo' ? ['pc', 'phone'].includes(kind) : online && [undefined, 'cut'].includes(kind))
if (!fine) { console.error('쓰는 법: run.mjs solo pc|phone  또는  run.mjs online [cut]   (뒤에 --minutes N)'); process.exit(2) }

const copy = src !== path.resolve(HERE, '../../app') // 다른 폴더(복사본)를 보는 중이면 결과 폴더를 따로 둠
const name = [mode, kind, copy && 'copy'].filter(Boolean).join('-'), out = path.join(HERE, 'out', name), dist = path.join(HERE, 'out', `${name}-build`)
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
let t0 = Date.now()
const sec = () => Math.round((Date.now() - t0) / 1000)
const log = (m) => appendFileSync(path.join(out, 'log.txt'), `${sec()}초 ${m}\n`)

const problems = new Map(), windows = new Set(), pages = []
let fonts = '', cuts = 0, expected = 0, server = null, ending = 'tool', note = ''
// 같은 문제는 한 번만 적고, 처음 본 순간의 화면을 남김
const problemOn = (who, page) => (type, text) => {
  if (type === '코드오류' && kind === 'cut' && /^NetworkError/.test(text)) { expected++; return } // 일부러 끊어서 난 것
  const key = `${type} ${text.split('\n')[0]}`, old = problems.get(key)
  if (old) { old.count++; return }
  const p = { type, text, who, at: sec(), count: 1, shot: null }
  problems.set(key, p); log(`문제 [${who}] ${type}: ${text}`)
  void page()?.shot(`문제${type}`).then((f) => { p.shot = f })
}

const SKIP = /메일|로그인|회원가입|온라인으로|비밀번호|(?<!지)나가기|처음 메뉴|설정|⚙|채팅|랭킹|뒤로|메뉴|그만|설명|지도|전체 화면|새 게임|소리|표정|팁/
const GO = /건너뛰기|^확인|다음|계속|닫기|시작!?$|다 샀어요|그냥 지나가기|다시 열기|준비 완료|알겠|실전|바로 하기|연습 그만하기/
const SIDE = /^(가방|재테크|내 정보|정보|사람들|직업)$|접기|펴기/

function player(page, problem) {
  const st = { page, over: false, sig: '', moved: Date.now(), shotAt: 0, seen: new Set(), side: 0, heads: '' }
  st.step = async () => {
    const p = await page.look()
    if (!p) return
    st.heads = p.heads
    for (const [type, text] of p.bad) problem(type, text)
    if (p.sig !== st.sig) { st.sig = p.sig; st.moved = Date.now() }
    const kindOf = p.heads.replace(/[0-9,.]+/g, '#')
    if (kindOf && !st.seen.has(kindOf)) { st.seen.add(kindOf); windows.add(kindOf); log(`[${page.name}] 창 ${p.heads}`); await sleep(300); await page.shot(p.heads) }
    else if (Date.now() - st.shotAt > 20000) { st.shotAt = Date.now(); await page.shot('판') }
    if (p.over) { if (!st.over) { await sleep(2500); await page.shot('끝'); st.over = true; log(`[${page.name}] 인생 결산`) } return }
    if (Math.random() < 0.15) await page.run(`document.querySelectorAll('.sheet,.sheet-backdrop').forEach((x) => { x.scrollTop = ${Math.random() < 0.8 ? 99999 : 0} })`)
    const can = p.buttons.filter((b) => /tower|pitch|shorts/.test(b.c) || (b.t && (GO.test(b.t) || !SKIP.test(b.t)) && !(/잠깐 내리기/.test(b.t) && Math.random() < 0.95)))
    const go = can.find((b) => GO.test(b.t)), roll = can.find((b) => /주사위\s?던지기|굴리/.test(b.t))
    let b = null
    if (go && Math.random() < 0.6) b = go
    else if (roll && can.length < 14 && Math.random() < 0.85) b = roll
    else if (can.length) b = can[Math.floor(Math.random() * can.length)]
    if (b && SIDE.test(b.t) && (st.side >= 12 || Math.random() < 0.8)) b = null // 정보 창만 열고 있느라 멈춘 것을 못 보는 일이 없게
    if (b) { if (SIDE.test(b.t)) st.side++; await page.click(b) }
  }
  return st
}

async function open(who, size, query = '') {
  let page = null
  const problem = problemOn(who, () => page)
  page = await openPage({ name: who, ...size, url: `http://127.0.0.1:${server.port}/${query}`, out, problem })
  pages.push(page)
  return player(page, problem)
}

async function startSolo() {
  const one = await open(kind, kind === 'pc' ? PC : PHONE)
  await one.page.shot('첫화면'); await one.page.press(/로그인 없이/)
  await one.page.shot('메뉴'); await one.page.press(/혼자 하기/)
  await one.page.shot('게임설정'); await one.page.press(/시작/)
  return [one]
}
async function startOnline() {
  const all = [await open('host', PC, '?u=host'), await open('guest', PHONE, '?u=guest')]
  for (const { page } of all) {
    await page.run(`localStorage.setItem('dgl:account', JSON.stringify('${page.name}'))`); await page.reload()
    await page.shot('메뉴'); await page.press(/온라인으로/)
  }
  const [host, guest] = all.map((x) => x.page)
  await host.press(/방 만들기/); await sleep(1500)
  const code = await host.run(`document.querySelector('.room-code')?.innerText`)
  if (!code) throw new Error('방 코드가 안 보임')
  await guest.run(`(() => { const i = document.querySelector('.code-input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(code)}); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
  await guest.press(/들어가기/); await sleep(2500)
  await host.shot('대기실'); await guest.shot('대기실'); await host.press(/^시작/)
  return all
}

async function watch(all) {
  const until = t0 + minutes * 60000
  let stop = false, stamp = '', stampAt = Date.now(), stalls = 0, cutEnd = 0, nextCut = Date.now() + 40000
  const done = () => stop || Date.now() > until || all.every((x) => x.over)
  const plan = [['guest', 'signal'], ['guest', 'all'], ['host', 'all'], ['host', 'signal']]
  const play = async (x) => { while (!done()) { await x.step(); await sleep(180 + Math.random() * 250) } }
  const guard = async () => {
    while (!done()) {
      await sleep(1000)
      if (kind === 'cut') {
        if (cutEnd && Date.now() > cutEnd) { server.setCut('host'); server.setCut('guest'); cutEnd = 0; nextCut = Date.now() + 35000; log('다시 연결') }
        else if (!cutEnd && Date.now() > nextCut) { const [u, m] = plan[cuts++ % 4]; server.setCut(u, m); cutEnd = Date.now() + 12000; log(`끊기 ${u} ${m}`) }
      }
      // 멈춤: 글자(남은 시간 포함)가 45초 그대로이거나, 온라인에서 방 상태가 3분 그대로
      const now = online ? server.roomStamp() : ''
      if (now !== stamp) { stamp = now; stampAt = Date.now() }
      const still = Date.now() - Math.max(...all.map((x) => x.moved)) > 45000 || (online && Date.now() - stampAt > 180000)
      if (!still || cutEnd) { if (!still) stalls = 0; continue }
      stalls++; log(`멈춤 의심 ${stalls} ${all.map((x) => `${x.page.name}[${x.heads}]`).join(' ')}`)
      if (stalls < 3) { await sleep(15000); continue }
      problemOn('도구', () => all[0].page)('멈춤', all.map((x) => `${x.page.name}: ${x.heads || '창 없음'}`).join(' / '))
      if (all[1]) await all[1].page.shot('문제멈춤')
      stop = true
    }
  }
  await Promise.all([...all.map(play), guard()])
  await Promise.all(all.map((x) => x.page.shot('마지막')))
  return stop ? 'stuck' : all.every((x) => x.over) ? 'over' : 'time'
}

const hard = setTimeout(() => { console.error('도구가 끝나지 않아 강제로 닫음'); process.exit(2) }, (minutes + 5) * 60000)
try {
  console.log(`확인용 빌드: ${src}`)
  const b = spawnSync(process.execPath, [path.join(src, 'node_modules/vite/bin/vite.js'), 'build', '--config', path.join(HERE, 'vite.config.mjs'), '--logLevel', 'error'], { cwd: src, encoding: 'utf8', env: { ...process.env, PLAYCHECK_SRC: src.replaceAll('\\', '/'), PLAYCHECK_DIST: dist } })
  if (b.status !== 0) throw new Error('빌드 실패\n' + (b.stderr || b.stdout || b.error))
  server = await startServer(dist, { log, problem: problemOn('서버', () => pages[0]) })
  t0 = Date.now()
  const all = online ? await startOnline() : await startSolo()
  await sleep(2500); for (const x of all) await x.page.shot('게임시작')
  fonts = await all[0].page.fonts()
  ending = await watch(all)
} catch (e) { note = e.message; log('도구 오류 ' + e.stack) }
await sleep(500)
for (const p of pages) await p.close().catch(() => {})
server?.close(); clearTimeout(hard); rmSync(dist, { recursive: true, force: true })

const list = [...problems.values()]
const END = { over: '끝까지 (인생 결산)', time: `${minutes}분까지만 봄, 게임은 안 끝남`, stuck: '게임이 멈춤', tool: '도구가 못 돌림' }
writeFileSync(path.join(out, 'result.json'), JSON.stringify({ name, src, when: new Date().toISOString(), ending, note, fonts, seconds: sec(), windows: windows.size, cuts, expected, problems: list }, null, 1))
console.log(`\n[${name}] ${END[ending]} · ${sec()}초 · 서로 다른 창 ${windows.size}개${cuts ? ` · 인터넷 끊기 ${cuts}번(그때 난 연결 오류 ${expected}번은 정상)` : ''}`)
if (note) console.log(note)
if (!/Jua/.test(fonts)) console.log('주의: 게임 글꼴을 못 받아 글자 폭이 실제와 다를 수 있음')
console.log(list.length ? `문제 ${list.length}가지:` : '문제 못 찾음')
for (const p of list) console.log(`- [${p.who}] ${p.type}: ${p.text.split('\n')[0]} (${p.at}초, ${p.count}번, 캡처 ${p.shot ?? '없음'})`)
console.log(`캡처·기록: ${out}`)
process.exit(ending === 'tool' ? 2 : list.length ? 1 : ending === 'over' ? 0 : 3)
