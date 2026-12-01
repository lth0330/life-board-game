// 배경 7 (11-30, 바깥): 주택 마당(대문) · 소풍 잔디밭 · 강변 산책로
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Bush, Flowers, Grass, Tree } from './Nature'

/** 단독주택 마당 (할머니·할아버지 집): 집 앞면(기와 처마·툇마루·미닫이 유리문) · 감나무 · 장독대 · 꽃밭 · 오른쪽 철 대문(열림 open 0~1) · 담장 */
export function Yard({ open = 0 }: { open?: number }) {
  return (
    <g>
      <defs><linearGradient id="yd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DCF5" /><stop offset="1" stopColor="#EAF7FB" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#yd-sky)" />
      <path d="M40 22 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H40Z M190 14 q4 -6 10 -3 q4 -5 10 0 q6 0 4 4 H190Z" fill="#fff" />
      {/* 담장 (뒤) */}
      <rect x="150" y="96" width={W - 150} height="32" fill="#D6C8AE" stroke={INK} strokeWidth="1.4" />
      {Array.from({ length: 9 }, (_, i) => Array.from({ length: 3 }, (_, r) => <rect key={`${i}${r}`} x={150 + i * 20 + (r % 2) * 10} y={98 + r * 10} width="20" height="10" fill="none" stroke="rgba(120,100,70,0.4)" strokeWidth="0.8" />))}
      <rect x="148" y="92" width={W - 146} height="5" fill="#A86B3C" stroke={INK} strokeWidth="1" />
      {/* 감나무 (주황 감) */}
      <Tree x={190} y={128} s={1.05} c="#6FAF5E" />
      {[[176, 62], [196, 54], [206, 72], [184, 78], [212, 60]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r="3.2" fill="#F2A33A" stroke={INK} strokeWidth="0.8" />)}
      {/* 장독대 */}
      <g transform="translate(232 128)">
        <rect x="-26" y="-4" width="52" height="6" fill="#B9B4AA" stroke={INK} strokeWidth="1" />
        {[[-14, 1.1], [4, 0.9], [18, 0.75]].map(([jx, k], i) => <g key={i} transform={`translate(${jx} -4) scale(${k})`}><path d="M-9 0 Q-13 -12 -6 -18 H6 Q13 -12 9 0Z" fill="#7A4A2A" stroke={INK} strokeWidth="1.2" /><path d="M-8 -18 Q0 -23 8 -18Z" fill="#6A3E22" stroke={INK} strokeWidth="1" /><path d="M-6 -10 q6 2 12 0" stroke="#9A6A4A" strokeWidth="1" fill="none" /></g>)}
      </g>
      {/* 마당 흙바닥 + 디딤돌 */}
      <rect y="128" width={W} height={H - 128} fill="#D9C49A" />
      <path d={`M0 128 H${W}`} stroke={INK} strokeWidth="1.6" />
      {[[80, 150], [120, 146], [160, 150], [200, 146], [240, 150]].map(([sx, sy], i) => <ellipse key={i} cx={sx} cy={sy} rx="11" ry="3.4" fill="#BDB6A8" stroke={INK} strokeWidth="0.8" />)}
      {/* 집 앞면 (왼쪽, 10차: 흙바닥 위에 그려야 툇마루가 보임): 기와 지붕 · 흰 벽 · 미닫이 유리문 · 툇마루 */}
      <g>
        <path d="M-10 52 Q60 40 150 50 L156 62 H-14Z" fill="#4A5A6A" stroke={INK} strokeWidth="2" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${i * 12 - 8} 56 q6 -4 12 0`} stroke="#6A7A8A" strokeWidth="1.2" fill="none" />)}
        <rect x="-4" y="62" width="150" height={GROUND - 84} fill="#F6EEDC" stroke={INK} strokeWidth="1.8" />
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={8 + i * 32} y="70" width="28" height="48" fill="#DDEFF8" stroke="#8A5A34" strokeWidth="1.8" />{[82, 94, 106].map((gy) => <path key={gy} d={`M${8 + i * 32} ${gy} h28`} stroke="#8A5A34" strokeWidth="0.8" />)}<path d={`M${22 + i * 32} 70 v48`} stroke="#8A5A34" strokeWidth="0.8" /></g>)}
        {/* 툇마루 */}
        <rect x="-6" y={GROUND - 22} width="154" height="7" fill="#C98B55" stroke={INK} strokeWidth="1.6" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 16} ${GROUND - 22} v7`} stroke="#A86B3C" strokeWidth="0.8" />)}
        {[4, 140].map((px) => <rect key={px} x={px} y={GROUND - 15} width="5" height="15" fill="#8A5A34" stroke={INK} strokeWidth="1" />)}
        {/* 신발 두 켤레 */}
        <g transform={`translate(54 ${GROUND - 1})`}><path d="M0 0 q0 -4 6 -4 h4 q3 0 3 4Z M16 0 q0 -4 6 -4 h4 q3 0 3 4Z" fill="#FFFFFF" stroke={INK} strokeWidth="0.8" /></g>
      </g>
      <Flowers x0={150} x1={220} y={130} seed={3} />
      {/* 철 대문 (오른쪽, 담장 끝): 문틀 기둥 · 두 짝 · 우편함 */}
      <g transform={`translate(${W - 26} ${GROUND})`}>
        <rect x="-26" y="-72" width="52" height="72" fill="#EAF7FB" />
        <path d="M-26 -12 H26 V0 H-26Z" fill="#C9C2B4" />
        <g transform={`translate(-26 0) scale(${1 - open * 0.8} 1) translate(26 0)`}><rect x="-26" y="-70" width="52" height="70" fill="#2E6A4A" stroke={INK} strokeWidth="1.6" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-22 + i * 9} -66 V-4`} stroke="#4E8A6A" strokeWidth="1.4" />)}<path d="M0 -70 V0" stroke={INK} strokeWidth="1" /><circle cx="4" cy="-34" r="2" fill="#F2C230" stroke={INK} strokeWidth="0.6" /></g>
        <rect x="-32" y="-78" width="6" height="78" fill="#B9B4AA" stroke={INK} strokeWidth="1.4" /><rect x="26" y="-78" width="6" height="78" fill="#B9B4AA" stroke={INK} strokeWidth="1.4" />
        <g transform="translate(-44 -60)"><rect width="10" height="12" rx="1" fill="#E0533F" stroke={INK} strokeWidth="1" /><path d="M2 3 h6" stroke={INK} strokeWidth="1.2" /></g>
      </g>
    </g>
  )
}

/** 소풍 잔디밭: 넓은 들판 · 겹친 먼 산 · 큰 느티나무(왼쪽) · 들꽃 · 작은 개울 다리. dark = 비구름 어두움 0~1 */
export function Meadow({ dark = 0 }: { dark?: number }) {
  return (
    <g>
      <defs><linearGradient id="md-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9AD4F2" /><stop offset="1" stopColor="#EAF7E6" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#md-sky)" />
      <path d="M-10 104 Q40 60 100 92 Q150 56 210 88 Q260 60 330 96 V130 H-10Z" fill="#8FB3A0" stroke="rgba(42,33,24,0.25)" strokeWidth="1.2" />
      <path d="M-10 112 Q60 86 140 108 Q220 90 330 110 V130 H-10Z" fill="#9CC98A" />
      <rect y="118" width={W} height={H - 118} fill="#A9D98F" />
      <path d={`M0 118 Q160 112 ${W} 118`} stroke="rgba(42,33,24,0.3)" strokeWidth="1.2" fill="none" />
      {/* 먼 곳 나무 줄 */}
      {[90, 120, 240, 270, 296].map((tx, i) => <g key={i}><path d={`M${tx} 118 V108`} stroke="#7A5232" strokeWidth="1.6" /><circle cx={tx} cy="104" r="7" fill="#6FAF5E" stroke="rgba(42,33,24,0.4)" strokeWidth="0.8" /></g>)}
      {/* 개울 + 나무 다리 (오른쪽 뒤) */}
      <path d="M200 132 Q240 126 330 130 V138 Q240 134 200 140Z" fill="#7FB7E8" stroke="rgba(42,33,24,0.35)" strokeWidth="1" />
      <path d="M244 132 Q256 124 268 132" stroke="#8A5A34" strokeWidth="3" fill="none" /><path d="M246 131 V136 M266 131 V136" stroke="#8A5A34" strokeWidth="1.6" />
      <Tree x={58} y={GROUND} s={1.55} />
      {Array.from({ length: 14 }, (_, i) => <Grass key={i} x={(i * 41) % W} y={GROUND - 1} c="#5E9A50" />)}
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 53 + 20) % W} cy={124 + (i * 11) % 30} r="1.6" fill={['#FFFFFF', '#F2C230', '#F7A3C0'][i % 3]} />)}
      <Bush x={300} y={GROUND} s={0.8} flowers="#F2708A" />
      <rect width={W} height={H} fill="#3E4A5C" opacity={0.38 * dark} />
    </g>
  )
}

/** 강변 산책로: 강물(물결) · 건너편 아파트 · 다리 · 갈대 · 자전거 길 표지 · 산책로 난간 */
export function Riverside() {
  return (
    <g>
      <defs><linearGradient id="rv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DCF5" /><stop offset="1" stopColor="#EEF8FB" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#rv-sky)" />
      <path d="M220 20 q6 -8 14 -4 q6 -7 14 0 q8 0 6 6 H220Z" fill="#fff" />
      {/* 건너편 아파트 */}
      {[[0, 40, 34], [38, 30, 30], [72, 46, 36], [112, 34, 30], [146, 48, 34], [184, 36, 32], [220, 44, 34], [258, 32, 30], [292, 42, 32]].map(([bx, by, bw], i) => <g key={i}><rect x={bx} y={by} width={bw} height={100 - by} fill={['#E6E0D6', '#DCE4EE', '#EDE6DA'][i % 3]} stroke="rgba(42,33,24,0.35)" strokeWidth="1" />{Array.from({ length: Math.floor((100 - by) / 9) }, (_, r) => Array.from({ length: 3 }, (_, k) => <rect key={`${r}${k}`} x={bx + 4 + k * ((bw - 8) / 3)} y={by + 4 + r * 9} width={(bw - 8) / 3 - 3} height="4" fill="#BFD8E8" />))}</g>)}
      {/* 다리 */}
      <path d="M0 78 H320" stroke="#9AA4AE" strokeWidth="5" /><path d="M0 75 H320" stroke={INK} strokeWidth="1" />
      {[40, 120, 200, 280].map((px) => <path key={px} d={`M${px} 80 V100`} stroke="#9AA4AE" strokeWidth="5" />)}
      {/* 강물 */}
      <rect y="100" width={W} height="22" fill="#6FA8D8" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${(i * 37) % W} ${104 + (i % 3) * 6} q6 -2 12 0`} stroke="#DDEFF8" strokeWidth="1" fill="none" />)}
      {/* 둑 풀 · 갈대 */}
      <rect y="122" width={W} height="14" fill="#9CC98A" />
      {Array.from({ length: 18 }, (_, i) => <g key={i} transform={`translate(${i * 18 + 6} 128)`}><path d="M0 0 Q-2 -12 1 -20" stroke="#B89A5A" strokeWidth="1.2" fill="none" /><ellipse cx="1" cy="-21" rx="1.6" ry="4" fill="#D9C08A" /></g>)}
      {/* 난간 + 표지 */}
      <path d={`M0 128 H${W}`} stroke="#8A5A34" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40 + 10} 128 V138`} stroke="#8A5A34" strokeWidth="2" />)}
      <g transform="translate(284 104)"><path d="M0 0 V34" stroke="#5A6A7A" strokeWidth="2" /><rect x="-12" y="-12" width="24" height="14" rx="2" fill="#2E6FD8" stroke={INK} strokeWidth="1" /><text y="-2" textAnchor="middle" fontSize="5" fill="#fff">자전거길</text></g>
      {/* 산책로 (붉은 우레탄) */}
      <rect y="138" width={W} height={H - 138} fill="#D98A6A" />
      <path d={`M0 ${GROUND + 6} H${W}`} stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="10 8" opacity="0.8" />
      <path d={`M0 138 H${W}`} stroke={INK} strokeWidth="1.6" />
    </g>
  )
}
