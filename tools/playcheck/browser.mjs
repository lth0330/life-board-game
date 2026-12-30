// Edge를 보이지 않게 띄워 화면을 읽고, 누르고, 찍음
import { spawn } from 'child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import path from 'path'

const EDGE = [process.env.PLAYCHECK_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => p && existsSync(p))
export const sleep = (n) => new Promise((r) => setTimeout(r, n))

// 화면에서 누를 수 있는 것, 제목, 이상한 점을 한 번에 읽음 (게임 화면 안에서 실행됨)
function look() {
  const point = (b) => {
    const r = b.getBoundingClientRect()
    if (r.width < 4 || r.height < 4) return null
    const x = Math.min(innerWidth - 2, Math.max(1, r.x + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.y + r.height / 2))
    const top = document.elementFromPoint(x, y)
    return top && (b === top || b.contains(top)) ? { x, y } : null
  }
  const short = (s, n) => (s || '').replace(/\s+/g, ' ').trim().slice(0, n)
  const buttons = [...document.querySelectorAll('button,input[type=range],.event-pop,.tower,.pitch-view,.shorts-view,[role=button]')]
    .filter((b) => !b.disabled).map((b) => { const p = point(b); return p && { ...p, t: short(b.innerText || b.getAttribute('aria-label'), 60), c: String(b.className) } }).filter(Boolean)
  const heads = [...document.querySelectorAll('h1,h2,.event-pop,.big-banner,.banner')].filter((x) => x.getBoundingClientRect().width).map((x) => short(x.innerText, 40)).join('|')
  const text = document.body.innerText, bad = []
  const odd = text.match(/.{0,30}(undefined|NaN|\[object|null원|Infinity).{0,30}/)
  if (odd) bad.push(['이상한글자', short(odd[0], 80)])
  if (!document.querySelector('#root')?.childElementCount) bad.push(['빈화면', '게임 화면이 비어 있음'])
  for (const i of document.images) if (i.complete && !i.naturalWidth) bad.push(['깨진그림', i.src.split('/').pop()])
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(['옆으로넘침', `${document.documentElement.scrollWidth} > ${innerWidth}`])
  for (const b of document.querySelectorAll('button,h2,.sheet p,.event-pop p')) {
    const r = b.getBoundingClientRect(), css = getComputedStyle(b), name = short(b.innerText || b.getAttribute('aria-label') || b.className, 30)
    if (r.width < 5 || r.height < 5 || css.visibility === 'hidden') continue
    if (r.left < innerWidth && r.right > 0 && (r.right > innerWidth + 3 || r.left < -3)) bad.push(['화면밖', name])
    if (b.tagName === 'BUTTON' && b.scrollWidth > b.clientWidth + 4 && css.overflow !== 'visible') bad.push(['잘린버튼', name])
  }
  return { buttons, heads, bad, sig: text.slice(0, 4000), over: /인생 결산/.test(text) }
}

export async function openPage({ name, w, h, dpr, mobile, url, out, problem }) {
  if (!EDGE) throw new Error('Edge를 못 찾음 (PLAYCHECK_BROWSER로 경로를 알려 주세요)')
  const prof = path.join(out, `prof-${name}`), shots = path.join(out, name)
  mkdirSync(shots, { recursive: true })
  // 이 컴퓨터와 글꼴 주소 말고는 어디에도 연결하지 못하게 막음 (글꼴이 없으면 글자 폭이 달라져 잘림을 잘못 봄)
  const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run', '--mute-audio', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE fonts.googleapis.com , EXCLUDE fonts.gstatic.com , EXCLUDE cdn.jsdelivr.net', 'about:blank'], { stdio: 'ignore' })
  let target
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(400)
    try {
      const port = readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page')
    } catch { /* 아직 켜지는 중 */ }
  }
  if (!target) { proc.kill(); throw new Error('Edge가 켜지지 않음') }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r, no) => { ws.onopen = r; ws.onerror = no })
  let id = 0, n = 0
  const waiting = new Map()
  ws.onclose = () => { for (const f of waiting.values()) f({}); waiting.clear() }
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id) { waiting.get(d.id)?.(d); waiting.delete(d.id) }
    else if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; problem('코드오류', (x.exception?.description ?? x.text).slice(0, 400)) }
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') problem('콘솔오류', d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300))
  }
  const send = (method, params = {}) => new Promise((r) => {
    if (ws.readyState !== 1) return r({})
    waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params }))
  })
  const run = async (code) => (await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true })).result?.result?.value
  // 찍는 중에 누르면 그 뒤로 누르기가 안 먹음 → 찍기와 누르기는 하나씩 차례로
  let turn = Promise.resolve()
  const oneByOne = (f) => (...a) => { const r = turn.then(() => f(...a)); turn = r.catch(() => {}); return r }
  const page = {
    name, run,
    look: () => run(`(${look})()`),
    fonts: () => run(`document.fonts.ready.then(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')).filter((x, i, a) => a.indexOf(x) === i).join(', '))`),
    shot: oneByOne(async (tag) => {
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 })
      if (!r.result?.data) return null
      const file = `${String(n++).padStart(4, '0')}_${tag.replace(/[^가-힣A-Za-z0-9]/g, '').slice(0, 28)}.jpg`
      writeFileSync(path.join(shots, file), Buffer.from(r.result.data, 'base64'))
      return `${name}/${file}`
    }),
    click: oneByOne(async (b) => {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x: b.x, y: b.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 })
        if (type === 'mousePressed') await sleep(40 + Math.random() * (/hold|pitch/.test(b.c) ? 500 : 30))
      }
    }),
    press: async (re) => {
      const p = await page.look(), b = p?.buttons.find((x) => re.test(x.t))
      if (!b) { await page.shot('버튼없음'); throw new Error(`${name}: ${re} 버튼이 없음 / 보이는 것: ${p?.buttons.map((x) => x.t).join(', ')}`) }
      await page.click(b); await sleep(1500)
    },
    reload: async () => { await send('Page.reload'); await sleep(4000) },
    close: async () => {
      await Promise.race([send('Browser.close'), sleep(3000)])
      await sleep(700); proc.kill()
      for (let i = 0; i < 5; i++) try { rmSync(prof, { recursive: true, force: true }); break } catch { await sleep(800) }
    },
  }
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile })
  await send('Page.navigate', { url }); await sleep(3500)
  return page
}
