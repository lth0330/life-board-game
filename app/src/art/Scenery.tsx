import type { ReactElement } from 'react'
import { artFile } from './slots'

// 배경 그림 (2026-10-22 사용자: 게임 시작 전·게임 안 배경 꾸미기). 잉크 테두리 그림체, 구름은 천천히 흘러감
const K = '#2A2118'

// 테두리 있는 구름
const cloud = (x: number, y: number, s: number, key: string) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M10 30a12 12 0 0 1 6-22 16 16 0 0 1 30-2 12 12 0 0 1 20 8 10 10 0 0 1-2 16z" fill="#fff" stroke={K} strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M18 14q4-4 10-3" stroke="#D8ECF6" strokeWidth="3" strokeLinecap="round" fill="none" />
  </g>
)
const tree = (x: number, y: number, s: number, key: string, dark = false) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-3" y="0" width="6" height="14" rx="2" fill="#8A5A3B" stroke={K} strokeWidth="2" />
    <circle cx="0" cy="-6" r="12" style={{ fill: dark ? 'var(--tree-b, #4F9A5E)' : 'var(--tree-c, #6DBB5A)' }} stroke={K} strokeWidth="2" />
    <path d="M-6 -10q2-5 7-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
  </g>
)
const house = (x: number, y: number, s: number, roof: string, key: string) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeWidth="2" strokeLinejoin="round">
    <path d="M18 2l12-5v20l-12 5z" fill="#DDBF8E" />
    <rect x="-12" y="2" width="30" height="22" fill="#F6E3BE" />
    <path d="M3 -16l12-5 20 18-12 5z" fill={roof} opacity="0.75" />
    <path d="M-16 4L3 -16 22 4z" fill={roof} />
    <rect x="-1" y="10" width="8" height="14" fill="#8A5A3B" />
    <rect x="-9" y="7" width="6" height="6" fill="#CFE7F5" strokeWidth="1.5" />
  </g>
)

// 시작 전 화면 배경: 하늘·해·구름·산·언덕·보드게임 칸으로 된 꼬불꼬불 길·집·나무
export function TitleScenery() {
  const tiles = ['#FFD45C', '#FF9DB8', '#7FE0A8', '#C9B6F0', '#8FC8F0', '#FFB27A']
  const path: [number, number][] = [[60, 560], [130, 540], [200, 548], [270, 532], [330, 510], [380, 488], [440, 478], [510, 486], [580, 500], [650, 494], [710, 474], [760, 452], [820, 440], [890, 446], [950, 460]]
  return (
    <svg className="scenery" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="titleSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD0F2" /><stop offset="0.7" stopColor="#D4EEF8" /></linearGradient>
      </defs>
      <rect width="1000" height="620" fill="url(#titleSky)" />
      <g className="sun-rays"><circle cx="840" cy="110" r="70" fill="#FFE9A0" opacity="0.5" /></g>
      <circle cx="840" cy="110" r="42" fill="#FFD45C" stroke={K} strokeWidth="3" />
      <g className="drift slow">{cloud(90, 80, 1.6, 'c1')}{cloud(560, 60, 1.1, 'c2')}</g>
      <g className="drift">{cloud(300, 150, 1.2, 'c3')}{cloud(700, 190, 0.9, 'c4')}</g>
      <path d="M0 380L120 300 220 350 340 270 470 340 560 290 690 350 800 280 920 330 1000 300V620H0z" fill="#A9C8E8" stroke={K} strokeWidth="3" strokeLinejoin="round" opacity="0.9" />
      <path d="M300 286l40-16 20 14-16 6z M780 292l20-12 16 10z" fill="#fff" opacity="0.8" />
      <path d="M0 440Q160 360 330 420T680 400 1000 380V620H0z" fill="#7FB8A0" stroke={K} strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 520Q200 450 420 490T820 450 1000 470V620H0z" fill="#8CC67A" stroke={K} strokeWidth="3" strokeLinejoin="round" />
      {tree(140, 398, 1, 't1', true)}{tree(600, 388, 0.9, 't2', true)}{tree(905, 378, 1, 't3', true)}
      {house(250, 404, 1, '#E2553B', 'h1')}{house(760, 392, 0.9, '#4C8FD6', 'h2')}
      {/* 보드게임 칸 길 */}
      {path.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="6" rx="30" ry="12" fill={K} opacity="0.18" />
          <rect x="-26" y="-14" width="52" height="24" rx="8" fill={tiles[i % tiles.length]} stroke={K} strokeWidth="3" />
          <path d="M-18 -8h20" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
        </g>
      ))}
      <g transform="translate(950 410)"><path d="M0 40V0" stroke={K} strokeWidth="4" /><path d="M2 2h30l-8 9 8 9H2z" fill="#E2553B" stroke={K} strokeWidth="3" strokeLinejoin="round" /></g>
      {tree(40, 590, 1.3, 't4')}{tree(470, 600, 1.1, 't5')}{tree(980, 590, 1.2, 't6')}
      {/* 꽃: 폰(세로)에선 가운데 360~640만 보여서 끝에 걸린 꽃이 잘린 동그라미로 보였음 → 안쪽으로 (12-01) */}
      {[[180, 600, '#FF7AA2'], [420, 596, '#FFD45C'], [575, 606, '#fff'], [820, 596, '#FF7AA2']].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><circle r="6" fill={c as string} stroke={K} strokeWidth="1.8" /><circle r="2.4" fill="#E2A92C" /></g>
      ))}
    </svg>
  )
}

// 게임 안 하늘 (지평선 위): 해·흘러가는 구름·산·새. 색은 단계마다 CSS 변수로
// 테마 게임 창 위 그림 (2026-10-29): 봄 벚나무, 여름 파라솔, 가을 단풍나무, 겨울 눈사람
export type ThemeArtKind = 'bloom' | 'sun' | 'fall' | 'snow'
export function ThemeArt({ kind }: { kind: ThemeArtKind }) {
  const file = artFile(`theme-art-${kind}`)
  if (file) return <img src={file} width="100%" height="100%" alt="" draggable={false} style={{ objectFit: 'contain' }} />
  return (
    <svg viewBox="0 0 260 200" width="100%" height="100%" aria-hidden="true">
      <g stroke={K} strokeWidth="3" strokeLinejoin="round">
        {kind === 'bloom' ? (
          <>
            <ellipse cx="130" cy="186" rx="110" ry="14" fill="#9ED37A" />
            <rect x="120" y="110" width="20" height="76" rx="5" fill="#8A5A3B" />
            <circle cx="96" cy="92" r="38" fill="#F7B6C8" /><circle cx="164" cy="90" r="40" fill="#F49AB4" /><circle cx="130" cy="58" r="44" fill="#FFD1DC" />
            {[[70, 40], [196, 60], [150, 20], [210, 130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#FFD1DC" strokeWidth="2" />)}
          </>
        ) : kind === 'sun' ? (
          <>
            <ellipse cx="130" cy="186" rx="110" ry="14" fill="#F3DFA4" />
            <path d="M20 186q30-10 60 0t60 0 60 0 50 0" fill="none" stroke="#4C8FD6" strokeWidth="5" />
            <path d="M130 186V70" strokeWidth="5" />
            <path d="M60 80q70-60 140 0z" fill="#E2553B" /><path d="M95 80q35-50 70 0" fill="#fff" />
            <path d="M176 176a26 18 0 0 1 52 0z" fill="#3E9A4E" /><path d="M182 176a20 12 0 0 1 40 0z" fill="#E2553B" strokeWidth="2" />
            <circle cx="224" cy="40" r="20" fill="#FFD45C" />
          </>
        ) : kind === 'fall' ? (
          <>
            <ellipse cx="130" cy="186" rx="110" ry="14" fill="#D8C377" />
            <rect x="120" y="110" width="20" height="76" rx="5" fill="#8A5A3B" />
            <circle cx="96" cy="92" r="38" fill="#E07A2E" /><circle cx="164" cy="90" r="40" fill="#C9452B" /><circle cx="130" cy="58" r="44" fill="#F0B53A" />
            {[[60, 176, '#E07A2E'], [196, 180, '#C9452B'], [150, 182, '#F0B53A'], [88, 184, '#C9452B']].map(([x, y, c], i) => <path key={i} d={`M${x} ${y}q8-10 16 0q-8 8-16 0z`} fill={c as string} strokeWidth="2" />)}
          </>
        ) : (
          <>
            <ellipse cx="130" cy="186" rx="110" ry="14" fill="#F4F8FB" />
            <circle cx="130" cy="148" r="40" fill="#fff" /><circle cx="130" cy="84" r="28" fill="#fff" />
            <path d="M104 62h52l-6-26h-40z" fill="#C2452D" /><path d="M98 64h64" strokeWidth="6" />
            <circle cx="120" cy="80" r="3" fill={K} /><circle cx="140" cy="80" r="3" fill={K} /><path d="M130 88l14 4-14 3z" fill="#F08A3A" strokeWidth="2" />
            <path d="M104 104q26 12 52 0" fill="none" stroke="#4C8FD6" strokeWidth="8" strokeLinecap="round" />
            <path d="M92 138l-34-20M168 138l34-20" fill="none" stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  )
}

// 테마 맵 날씨: 가을은 떨어지는 낙엽, 겨울은 눈 (2026-10-29). 위치·속도는 고정 값이라 매번 같은 모양
export function Weather({ kind }: { kind: 'leaves' | 'snow' | 'petals' }) {
  return (
    <div className={`weather ${kind}`} aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => ( // 눈도 14개 (11-29: 28개는 폰 그래픽 부담)
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${(kind === 'snow' ? 7 : 9) + ((i * 13) % 6)}s`, animationDelay: `${-((i * 7) % 11)}s`, transform: `scale(${0.6 + ((i * 5) % 5) / 8})` }} />
      ))}
    </div>
  )
}

export function SkyScenery({ theme }: { theme?: string | null }) {
  const file = artFile('sky', theme) // 하늘 그림 (가로로 긴 그림, 아래쪽이 지평선)
  // 12-11 사용자: 판이 다 멈춰 있음 → 하늘 그림 위로 새 떼가 천천히 지나가고 구름이 흘러감 (하늘 위쪽만, 판은 그대로)
  if (file) return (
    <>
      <img className="sky-scenery" src={file} alt="" draggable={false} style={{ objectFit: 'cover', objectPosition: 'bottom' }} />
      <svg className="sky-life" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <g className="sky-cloud-move a">{cloud(0, 30, 0.9, 'la')}</g>
        <g className="sky-cloud-move b">{cloud(0, 62, 0.7, 'lb')}</g>
        <g className="sky-birds-move" fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round">
          <g className="flap"><path d="M0 40q6-6 12 0q6-6 12 0" /><path d="M30 28q5-5 10 0q5-5 10 0" /><path d="M-22 26q4-4 8 0q4-4 8 0" /></g>
        </g>
      </svg>
    </>
  )
  return (
    <svg className="sky-scenery" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="sun-rays"><circle cx="820" cy="70" r="52" className="sky-sun-glow" /></g>
      <circle cx="820" cy="70" r="30" className="sky-sun" stroke={K} strokeWidth="3" />
      <g className="drift slow">{cloud(80, 40, 1.1, 'a')}{cloud(520, 24, 0.8, 'b')}</g>
      <g className="drift">{cloud(300, 70, 0.9, 'c')}{cloud(680, 96, 0.7, 'd')}</g>
      <g className="birds" fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round">
        <path d="M420 60q6-6 12 0q6-6 12 0" /><path d="M452 44q5-5 10 0q5-5 10 0" /><path d="M396 40q4-4 8 0q4-4 8 0" />
      </g>
      <path d="M0 170L90 120 170 150 270 96 380 150 470 110 590 160 700 104 820 150 920 116 1000 140V200H0z" className="sky-mtn-far" stroke={K} strokeWidth="3" strokeLinejoin="round" />
      <path d="M230 106l40-10 18 14-14 4z M690 112l14-8 14 10z" fill="#fff" opacity="0.7" />
      <path d="M0 190Q140 140 300 172T620 160 1000 168V200H0z" className="sky-mtn-near" stroke={K} strokeWidth="3" strokeLinejoin="round" />
      {[[60, 176], [180, 168], [420, 176], [560, 170], [760, 172], [900, 168]].map(([x, y], i) => tree(x, y, 0.55, `st${i}`, true))}
    </svg>
  )
}

// 판 바깥쪽 잔디 꾸미기 (2026-10-22: 게임 안 배경. 넓은 화면에서 양옆 잔디가 비어 보여서)
const CITY_STUB = <rect x="10" y="10" width="60" height="60" rx="8" fill="#E9E2D0" stroke="#2A2118" strokeWidth="3" />
const DECOR: Record<string, { w: number; h: number; body: ReactElement }> = {
  bush: { w: 120, h: 70, body: <g stroke={K} strokeWidth="3" strokeLinejoin="round"><path d="M10 64a20 20 0 0 1 14-34 26 26 0 0 1 46-10 22 22 0 0 1 38 18 16 16 0 0 1 2 26z" style={{ fill: 'var(--bush, #5DAA5E)' }} /><path className="snow-cap" d="M14 34a26 26 0 0 1 46-14 22 22 0 0 1 38 18q-8 5-16 0-8 6-16 0-8 6-16 0-8 6-16 0-8 6-20-4z" /><path d="M30 34q6-8 16-8" stroke="#fff" strokeWidth="3" fill="none" opacity="0.45" /><circle cx="44" cy="48" r="4" fill="#FF7AA2" strokeWidth="2" /><circle cx="78" cy="40" r="4" fill="#FFD45C" strokeWidth="2" /></g> },
  flowers: { w: 130, h: 60, body: <g stroke={K} strokeWidth="2.2">{[[16, 40, '#FF7AA2'], [40, 26, '#FFD45C'], [62, 44, '#fff'], [86, 30, '#C9B6F0'], [108, 46, '#FF7AA2'], [30, 52, '#FFB27A'], [96, 54, '#fff']].map(([x, y, c], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M0 4v12" stroke="#4F9A5E" strokeWidth="3" /><circle r="7" fill={c as string} /><circle r="2.8" fill="#E2A92C" strokeWidth="1.2" /></g>)}</g> },
  pond: { w: 200, h: 90, body: <g stroke={K} strokeWidth="3" strokeLinejoin="round"><path d="M14 46c0-22 40-38 90-38s92 14 92 36-44 40-96 40S14 68 14 46z" style={{ fill: 'var(--pond, #8FC8F0)' }} /><path d="M50 40q20-8 44-4M120 56q20-4 34 2" stroke="#fff" strokeWidth="3" fill="none" opacity="0.7" /><ellipse cx="150" cy="34" rx="14" ry="7" fill="#5DAA5E" strokeWidth="2.4" /><path d="M36 74l-6-26M44 76l2-30" stroke="#4F9A5E" strokeWidth="3" /><ellipse cx="30" cy="46" rx="4" ry="9" fill="#8A5A3B" strokeWidth="2" /></g> },
  fence: { w: 190, h: 60, body: <g stroke={K} strokeWidth="3" strokeLinejoin="round" fill="#E9D3A8"><path d="M6 26h178M6 44h178" strokeWidth="8" stroke={K} /><path d="M6 26h178M6 44h178" strokeWidth="4" stroke="#E9D3A8" />{[10, 50, 90, 130, 170].map((x) => <path key={x} d={`M${x} 56V14l6-8 6 8v42z`} />)}</g> },
  rocks: { w: 110, h: 50, body: <g stroke={K} strokeWidth="3" strokeLinejoin="round"><path d="M8 44q2-22 24-26 20 2 22 26z" fill="#B9B5A6" /><path d="M48 44q4-30 32-32 22 6 22 32z" fill="#A5A294" /><path d="M60 22q8-6 16-4" stroke="#fff" strokeWidth="2.6" fill="none" opacity="0.6" /></g> },
  // 12-01 도시 배경: 길가 소품 (그림 파일 decor-*.webp, 코드 그림은 그림이 없을 때만 쓰는 단순한 자리표시)
  lamp: { w: 36, h: 94, body: CITY_STUB }, // 12-03: 그림 오른쪽에 붙어 있던 옆 그림 조각(파란 지붕·검은 테두리)을 잘라 내 폭이 좁아짐
  busstop: { w: 160, h: 142, body: CITY_STUB },
  bench: { w: 120, h: 99, body: CITY_STUB },
  planter: { w: 110, h: 133, body: CITY_STUB },
  hydrant: { w: 120, h: 96, body: CITY_STUB },
  pots: { w: 100, h: 91, body: CITY_STUB },
  traffic: { w: 40, h: 150, body: CITY_STUB },
  grove: { w: 133, h: 100, body: CITY_STUB },
  slide: { w: 116, h: 100, body: CITY_STUB },
  fountain: { w: 105, h: 100, body: CITY_STUB },
  bushes: { w: 162, h: 100, body: CITY_STUB },
  swing: { w: 125, h: 100, body: CITY_STUB },
  flowerbed: { w: 150, h: 100, body: CITY_STUB },
  streettree: { w: 100, h: 145, body: CITY_STUB },
  // 12-27 사용자: 나무가 다 똑같음 → 벚나무·은행나무·소나무·단풍나무·포플러
  cherry: { w: 102, h: 145, body: CITY_STUB }, ginkgo: { w: 92, h: 155, body: CITY_STUB }, pine: { w: 104, h: 151, body: CITY_STUB }, maple: { w: 104, h: 148, body: CITY_STUB }, poplar: { w: 52, h: 176, body: CITY_STUB },
  tuft: { w: 70, h: 40, body: <g stroke={K} strokeWidth="2.4" strokeLinejoin="round" style={{ fill: 'var(--tuft, #5DAA5E)' }}><path d="M8 36l8-26 6 24 8-30 6 30 8-24 6 26z" /></g> },
}
const TL_CYCLE = 10 // 신호등 한 바퀴(초): App.css .tl-off 와 같게
/** 꾸미기 그림 크기(px, 판 위) */
export const decorSize = (kind: string): [number, number] => { const d = DECOR[kind] ?? DECOR.tuft; return [d.w * 1.6, d.h * 1.6] }
export function GroundDecor({ kind, theme }: { kind: string; theme?: string | null }) {
  const d = DECOR[kind] ?? DECOR.tuft
  const file = artFile(`decor-${kind}`, theme)
  // 12-11 사용자: 신호등 불빛이 바뀌게 → 그림은 세 불이 다 켜져 있어서, 꺼진 불 위에 어두운 덮개를 씌움 (초록 → 노랑 → 빨강, 시계로 맞춰 모든 기기에서 같게)
  if (file && kind === 'traffic') return (
    // 12-11 사용자: 신호등이 길에 잘려 보임 → 이 틀이 원래 크기(240px)라 작게 세운 자리(0.58배)보다 아래로 삐져나가 기둥이 땅 밑으로 들어갔음 → 바깥 크기에 맞춤
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <img className="decor-traffic" src={file} width={d.w * 1.6} height={d.h * 1.6} alt="" draggable={false} style={{ display: 'block', objectFit: 'contain' }} />
      {(['r', 'y', 'g'] as const).map((c) => <i key={c} className={`tl-off ${c}`} style={{ animationDelay: `${-((Date.now() / 1000) % TL_CYCLE).toFixed(2)}s` }} />)}
    </div>
  )
  if (file) return <img className={`decor-${kind}`} src={file} width={d.w * 1.6} height={d.h * 1.6} alt="" draggable={false} style={{ display: 'block', objectFit: 'contain' }} />
  return <svg className={`decor-${kind}`} viewBox={`0 0 ${d.w + 10} ${d.h + 10}`} width={d.w * 1.6} height={d.h * 1.6} aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>{d.body}</svg>
}
