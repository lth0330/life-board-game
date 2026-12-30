// 확인용 빌드: 게임 코드는 그대로 두고 서버 부분만 가짜로 바꿈 (진짜 서버·계정에 연결하지 않음)
import { createRequire } from 'module'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const here = path.dirname(fileURLToPath(import.meta.url)).replaceAll('\\', '/')
const app = process.env.PLAYCHECK_SRC
const need = createRequire(path.join(app, 'package.json'))
const react = (await import(pathToFileURL(need.resolve('@vitejs/plugin-react')).href)).default

export default {
  root: app,
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^aws-amplify(\/.*)?$/, replacement: `${here}/fake-amplify.ts` },
      { find: /^.*\/amplify_outputs\.json$/, replacement: `${here}/fake-outputs.json` },
    ],
  },
  build: { outDir: process.env.PLAYCHECK_DIST, emptyOutDir: true },
}
