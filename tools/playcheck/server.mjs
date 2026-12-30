// 빌드한 게임을 보여 주고, 가짜 온라인 서버 노릇도 함. 실제 서버의 한도(신호 240KB, 저장 400KB)도 흉내
import { randomUUID } from 'crypto'
import { readFile } from 'fs/promises'
import http from 'http'
import path from 'path'

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' }

export async function startServer(dist, { log, problem }) {
  const db = {}, subs = new Set(), cut = {}
  const wait = (a, b) => new Promise((r) => setTimeout(r, a + Math.random() * b))

  const push = async (ev, row) => {
    const s = JSON.stringify({ ev, row })
    if (s.length > 240000) return problem('서버한도', `신호가 너무 큼 ${ev} ${s.length}`)
    await wait(40, 120)
    for (const x of subs) if (!cut[x.user]) x.res.write(`data: ${s}\n\n`)
  }

  const call = (who, { m, op, a }, size) => {
    const table = (db[m] ??= {}), owner = `sub-${who}::${who}`, now = new Date().toISOString()
    if (op === 'create') {
      const row = { id: randomUUID(), createdAt: now, updatedAt: now, owner, ...a }
      table[row.id] = row
      if (m === 'Action' && a.kind !== 'beat' && a.kind !== 'mini') log(`${who} 보냄 ${a.kind} ${(a.payload ?? '').slice(0, 140)}`)
      void push(`${m}.onCreate`, row)
      return row
    }
    if (op === 'update') {
      if (table[a.id]?.owner !== owner) { log(`${who} 권한 없는 저장 ${m}`); return null }
      if (size > 400000) problem('서버한도', `저장이 너무 큼 ${m} ${size}`)
      table[a.id] = { ...table[a.id], ...a, updatedAt: now }
      void push(`${m}.onUpdate`, table[a.id])
      return table[a.id]
    }
    if (op === 'get') return table[a.id] ?? null
    if (op === 'list') return Object.values(table).filter((r) => Object.entries(a ?? {}).every(([k, v]) => r[k] === (v?.eq ?? v)) && (m !== 'Profile' || r.owner === owner))
    return null
  }

  const server = http.createServer(async (q, s) => {
    const u = new URL(q.url, 'http://x'), who = u.searchParams.get('u')
    try {
      if (u.pathname === '/__fake/sse') {
        s.writeHead(200, { 'content-type': 'text/event-stream' }); s.write(':\n\n')
        const x = { user: who, res: s }; subs.add(x); q.on('close', () => subs.delete(x)); return
      }
      if (u.pathname === '/__fake/call') {
        let body = ''; for await (const c of q) body += c
        await wait(60, 140)
        if (cut[who] === 'all') { s.writeHead(503); return s.end() }
        return s.end(JSON.stringify({ data: call(who, JSON.parse(body), body.length) }))
      }
      const file = path.join(dist, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname))
      if (!file.startsWith(path.resolve(dist) + path.sep)) throw new Error('폴더 밖')
      const body = await readFile(file)
      s.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }); s.end(body)
    } catch (e) {
      if (!/favicon|\/sw\.js/.test(u.pathname)) problem('없는파일', `${u.pathname} ${e.code ?? e.message}`)
      s.writeHead(404); s.end()
    }
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  return {
    port: server.address().port,
    setCut: (user, mode) => { cut[user] = mode },
    roomStamp: () => Object.values(db.Room ?? {}).map((r) => r.version).join(),
    close: () => { server.closeAllConnections(); server.close() },
  }
}
