// 배경 5 (11-30 장면 추가용): 학교 복도·편의점·독서실·내 방(학생)
// 기준: 처음부터 자세히 (창틀·창밖, 진열대 물건, 빈 곳 채우기)
import { GROUND, H, W } from './Stage'
import { INK } from './kit'
import { Window, WallClock } from './Backdrops4'

/** 학교 복도: 창문 줄(창밖 나무)·교실 미닫이문과 반 팻말·문 위 디지털 시계(지각 시각)·바닥부터 선 2단 사물함·게시판·복도 바닥 */
export function Hallway({ door = 0, sign = '2-3', time = '09:12' }: { door?: number; sign?: string; time?: string }) {
  return (
    <g>
      <rect width={W} height={H} fill="#EFE8D6" />
      <rect width={W} height="8" fill="#E2D8C0" /><path d={`M0 8 H${W}`} stroke={INK} strokeWidth="1.6" />
      {[70, 230].map((lx) => <rect key={lx} x={lx - 22} y="8" width="44" height="4" rx="1.5" fill="#FFFDF0" stroke={INK} strokeWidth="1" />)}
      {/* 왼쪽 창문 두 개 */}
      <Window x={10} y={26} w={56} h={46} id="hw-w1" view="trees" curtain={null} />
      <Window x={76} y={26} w={56} h={46} id="hw-w2" view="trees" curtain={null} />
      {/* 아래 벽 (판): 문보다 먼저 그려 문이 바닥까지 닿게 (7차: 문 아래 회색 띠가 구조적으로 이상했음) */}
      <rect y={GROUND - 40} width={W} height="34" fill="#C9D3DC" />
      <rect y={GROUND - 43} width={W} height="4" fill="#E9E2CF" stroke="rgba(42,33,24,0.4)" strokeWidth="1" />
      {/* 교실 문 (미닫이): 문틀 · 위 창 · 문짝이 오른쪽으로 밀림 · 반 팻말 */}
      <g transform="translate(150 0)">
        <rect x="0" y="34" width="62" height={GROUND - 34} fill="#3A3350" opacity="0.25" />
        <rect x="0" y="34" width="62" height={GROUND - 34} fill="#F6EED8" />
        {/* 안쪽 교실 (칠판 조금) */}
        <rect x="4" y="44" width="40" height="22" fill="#2F5A46" />
        <path d="M8 52 h14 M8 58 h22" stroke="#fff" strokeWidth="1" opacity="0.6" />
        <g transform={`translate(${door * 30} 0)`}>
          <rect x="2" y="36" width="30" height={GROUND - 36} fill="#C99A62" stroke={INK} strokeWidth="1.6" />
          <rect x="7" y="42" width="20" height="26" fill="#DDEFF8" stroke={INK} strokeWidth="1.2" />
          <path d="M7 55 H27" stroke={INK} strokeWidth="0.8" />
          <rect x="26" y="92" width="3" height="12" rx="1" fill="#8A5A34" stroke={INK} strokeWidth="0.6" />
        </g>
        <rect x="32" y="36" width="30" height={GROUND - 36} fill="#C99A62" stroke={INK} strokeWidth="1.6" />
        <rect x="37" y="42" width="20" height="26" fill="#DDEFF8" stroke={INK} strokeWidth="1.2" />
        <path d="M37 55 H57" stroke={INK} strokeWidth="0.8" />
        <rect x="-3" y="31" width="68" height="5" fill="#A86B3C" stroke={INK} strokeWidth="1.4" />
        <rect x="-3" y="31" width="4" height={GROUND - 31} fill="#A86B3C" stroke={INK} strokeWidth="1.2" />
        <rect x="61" y="31" width="4" height={GROUND - 31} fill="#A86B3C" stroke={INK} strokeWidth="1.2" />
        {/* 반 팻말 (벽에서 튀어나온 판) */}
        <g transform="translate(66 20)"><rect width="26" height="11" rx="1.5" fill="#FFFDF5" stroke={INK} strokeWidth="1.3" /><text x="13" y="8.4" textAnchor="middle" fontSize="7" fill={INK}>{sign}</text><path d="M0 5.5 H-3" stroke={INK} strokeWidth="1.4" /></g>
      </g>
      {/* 문 위 디지털 시계 (11-30 사용자: 지각한 시간을 확실하게) */}
      <g transform="translate(181 14)"><rect x="-22" y="-9" width="44" height="17" rx="3" fill="#2A2A2A" stroke={INK} strokeWidth="1.6" /><text textAnchor="middle" y="4.6" fontSize="11" fill="#FF5A4A">{time}</text></g>
      {/* 게시판 (공지 · 급식표) — 사물함 위 */}
      <g transform="translate(230 18)"><rect width="84" height="34" rx="2" fill="#7FA36A" stroke={INK} strokeWidth="1.6" />{[[4, 4, '#FFFDF5', '공지'], [30, 6, '#FFF3C0', '급식'], [58, 4, '#F7D3E2', '']].map(([px, py, c, sv], i) => <g key={i}><rect x={px as number} y={py as number} width="20" height="24" fill={c as string} stroke={INK} strokeWidth="0.6" transform={`rotate(${(i % 3) - 1} ${px} ${py})`} /><text x={(px as number) + 10} y={(py as number) + 8} textAnchor="middle" fontSize="4.6" fill={INK}>{sv}</text>{[12, 16, 20].map((ly) => <path key={ly} d={`M${(px as number) + 3} ${(py as number) + ly} h14`} stroke="#9A8A78" strokeWidth="0.7" />)}<circle cx={(px as number) + 10} cy={(py as number) + 1.6} r="1.2" fill="#E0533F" /></g>)}</g>
      {/* 사물함 1단 (7차: 2단 말고 크게): 바닥부터 키 큰 문 4개, 문마다 환기 구멍·이름표·손잡이 */}
      <g transform={`translate(226 ${GROUND - 6})`}>
        <rect x="0" y="-100" width="90" height="100" fill="#6E98BD" stroke={INK} strokeWidth="1.8" />
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i} transform={`translate(${2 + i * 22} -98)`}>
            <rect width="20" height="96" rx="1" fill="#7FA8C9" stroke={INK} strokeWidth="1.1" />
            {[5, 8, 11, 14].map((vy) => <path key={vy} d={`M4 ${vy} h12`} stroke="#5E86A8" strokeWidth="1" />)}
            <rect x="4" y="22" width="12" height="7" fill="#FFFDF5" stroke={INK} strokeWidth="0.6" /><text x="10" y="27.4" textAnchor="middle" fontSize="4.6" fill={INK}>{i + 1}</text>
            <rect x="15" y="46" width="2.6" height="12" rx="1" fill="#C9CED6" stroke={INK} strokeWidth="0.6" />
            {[82, 85, 88].map((vy) => <path key={vy} d={`M4 ${vy} h12`} stroke="#5E86A8" strokeWidth="1" />)}
          </g>
        ))}
      </g>
      {/* 복도 바닥 (반짝이는 타일) */}
      <rect y={GROUND - 6} width={W} height={H - GROUND + 6} fill="#D8CFC0" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND - 6} L${i * 32 - 16} ${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1.2" />)}
      <path d={`M0 ${GROUND + 8} H${W}`} stroke="rgba(42,33,24,0.1)" strokeWidth="1" />
      <path d={`M20 ${GROUND + 2} h30 M140 ${GROUND + 4} h24`} stroke="#fff" strokeWidth="1.4" opacity="0.5" />
      <path d={`M0 ${GROUND - 6} H${W}`} stroke={INK} strokeWidth="1.8" />
    </g>
  )
}

/** 편의점: 간판 줄·과자 진열대·음료 냉장고(병·캔)·컵라면 선반·창밖 거리. 계산대는 장면에서 */
export function Store({ night = false }: { night?: boolean }) {
  const snack = ['#E0533F', '#F2C230', '#5E8FC9', '#7FCB8A', '#F2708A', '#C98B55']
  return (
    <g>
      <rect width={W} height={H} fill="#F4F6F2" />
      {/* 천장 · 띠 간판 */}
      <rect width={W} height="12" fill="#2E8A5A" /><rect y="12" width={W} height="4" fill="#F2A33A" /><path d={`M0 16 H${W}`} stroke={INK} strokeWidth="1.6" />
      <text x="40" y="9.6" fontSize="7.6" fill="#fff">데굴마트 24</text>
      {[150, 250].map((lx) => <rect key={lx} x={lx - 22} y="16" width="44" height="3" rx="1" fill="#FFFDF0" stroke={INK} strokeWidth="0.8" />)}
      {/* 창밖 거리 (유리창 · 붙은 행사 포스터) */}
      <g transform="translate(8 26)">
        <rect width="74" height="66" rx="2" fill={night ? '#2E3A66' : '#CFE9F7'} stroke={INK} strokeWidth="2" />
        <rect x="6" y="34" width="18" height="32" fill={night ? '#4A5478' : '#E6D8C2'} stroke="rgba(42,33,24,0.3)" strokeWidth="0.8" /><rect x="28" y="26" width="22" height="40" fill={night ? '#3E4A6E' : '#D8C8B0'} stroke="rgba(42,33,24,0.3)" strokeWidth="0.8" />
        {[0, 1, 2].map((r) => <rect key={r} x="31" y={30 + r * 10} width="16" height="4" fill={night ? '#FFE27A' : '#fff'} opacity="0.7" />)}
        <path d="M0 58 H74" stroke="#9A9A9A" strokeWidth="2" />
        <path d="M37 0 V66" stroke={INK} strokeWidth="1.6" />
        <g transform="translate(44 6) rotate(3)"><rect width="22" height="18" fill="#FFF3C0" stroke={INK} strokeWidth="0.9" /><text x="11" y="8" textAnchor="middle" fontSize="5" fill="#E0533F">1+1</text><text x="11" y="14.4" textAnchor="middle" fontSize="4" fill={INK}>행사</text></g>
      </g>
      {/* 음료 냉장고 (문 손잡이 · 병 · 캔) */}
      <g transform="translate(92 24)">
        <rect width="80" height={GROUND - 24} rx="2" fill="#DDE5EE" stroke={INK} strokeWidth="2" />
        {[0, 1, 2, 3].map((r) => <g key={r}>
          <rect x="4" y={6 + r * 26} width="72" height="22" fill="#EAF4FB" stroke="rgba(42,33,24,0.25)" strokeWidth="0.8" />
          {Array.from({ length: 8 }, (_, i) => r % 2
            ? <rect key={i} x={7 + i * 8.6} y={14 + r * 26} width="6" height="13" rx="1.4" fill={snack[(i + r) % 6]} stroke={INK} strokeWidth="0.6" />
            : <path key={i} d={`M${9 + i * 8.6} ${27 + r * 26} v-10 q0 -3 1.4 -4 v-3 h2 v3 q1.4 1 1.4 4 v10z`} fill={['#9ED3F0', '#A6D98F', '#F7D3A6', '#F7B8C8'][(i + r) % 4]} stroke={INK} strokeWidth="0.6" />)}
          <path d={`M4 ${28 + r * 26} H76`} stroke="#9AA4AE" strokeWidth="1.4" />
        </g>)}
        <path d={`M40 2 V${GROUND - 26}`} stroke={INK} strokeWidth="1.4" />
        <rect x="35" y="44" width="2.4" height="20" rx="1" fill="#9AA4AE" stroke={INK} strokeWidth="0.6" /><rect x="43" y="44" width="2.4" height="20" rx="1" fill="#9AA4AE" stroke={INK} strokeWidth="0.6" />
        <path d="M8 8 L18 8 L8 22Z" fill="#fff" opacity="0.5" />
      </g>
      {/* 과자 선반 (봉지 · 상자 · 컵라면) */}
      <g transform="translate(184 30)">
        <rect width="128" height={GROUND - 30} fill="#E9E2D2" stroke={INK} strokeWidth="1.8" />
        {[0, 1, 2, 3].map((r) => <g key={r}>
          {Array.from({ length: 9 }, (_, i) => r === 2
            ? <g key={i} transform={`translate(${8 + i * 13.4} ${22 + r * 30})`}><path d="M-5 0 L-4 -10 H4 L5 0Z" fill="#FFFDF5" stroke={INK} strokeWidth="0.7" /><rect x="-4.6" y="-12" width="9.2" height="2.6" rx="0.8" fill={snack[i % 6]} stroke={INK} strokeWidth="0.6" /><path d="M-3 -5 h6" stroke={snack[(i + 2) % 6]} strokeWidth="1.6" /></g>
            : <g key={i} transform={`translate(${8 + i * 13.4} ${22 + r * 30})`}><path d="M-5.4 0 Q-6 -8 -5 -16 L5 -16 Q6 -8 5.4 0Z" fill={snack[(i + r * 2) % 6]} stroke={INK} strokeWidth="0.7" /><path d="M-5 -16 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6 l1 -1.6 l1 1.6" fill="none" stroke={INK} strokeWidth="0.5" /><circle cy="-8" r="2.6" fill="#FFFDF5" opacity="0.8" /></g>)}
          <rect x="0" y={24 + r * 30} width="128" height="4" fill="#C9B89A" stroke={INK} strokeWidth="1" />
          <rect x="6" y={24.6 + r * 30} width="12" height="3" fill="#FFF3A6" stroke={INK} strokeWidth="0.4" />
        </g>)}
      </g>
      <rect y={GROUND} width={W} height={H - GROUND} fill="#D8DCD6" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 32} ${GROUND} V${H}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1.2" />)}
      <path d={`M0 ${GROUND + 11} H${W}`} stroke="rgba(42,33,24,0.12)" strokeWidth="1" />
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 편의점 계산대 (앞판 · 상판 · 포스기 화면 · 바코드 스캐너 · 껌 진열대). (x, y) = 바닥 가운데 */
export function StoreCounter({ x, y, beep = 0, total = '' }: { x: number; y: number; beep?: number; total?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <rect x="-50" y="-36" width="100" height="36" fill="#2E8A5A" stroke={INK} strokeWidth="2" />
      <rect x="-46" y="-32" width="92" height="10" fill="#F2A33A" stroke={INK} strokeWidth="1" />
      <text y="-24.6" textAnchor="middle" fontSize="7" fill="#fff">데굴마트</text>
      {/* 껌·사탕 진열 */}
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-42 + i * 12} y="-18" width="9" height="12" rx="1" fill={['#E0533F', '#7FCB8A', '#F2C230', '#5E8FC9'][i % 4]} stroke={INK} strokeWidth="0.6" />)}
      <rect x="-54" y="-40" width="108" height="5" rx="1.5" fill="#E9E2D2" stroke={INK} strokeWidth="1.6" />
      {/* 포스기 (화면은 손님 쪽 = 오른쪽) */}
      <g transform="translate(-18 -40)">
        <rect x="-10" y="-4" width="20" height="4" fill="#5A5A64" stroke={INK} strokeWidth="1" />
        <path d="M0 -4 V-8" stroke={INK} strokeWidth="2" />
        <rect x="-11" y="-22" width="22" height="15" rx="1.5" fill="#3A3A44" stroke={INK} strokeWidth="1.2" />
        <rect x="-9" y="-20" width="18" height="11" fill="#BFE6F7" />
        <text y="-12" textAnchor="middle" fontSize="5" fill={INK}>{total}</text>
      </g>
      {/* 바코드 스캐너 (빨간 빛) */}
      <g transform="translate(12 -40)">
        <path d="M-4 0 L-2 -8 H4 L6 0Z" fill="#3A3A44" stroke={INK} strokeWidth="1" />
        {beep > 0 && <path d="M1 -8 L-6 -20 H10Z" fill="#FF5A4A" opacity={0.45 * beep} />}
      </g>
    </g>
  )
}

/** 독서실: 어두운 방에 칸막이 책상 줄(스탠드 불빛)·'정숙' 팻말·벽시계·뒷줄 학생 뒤통수. 내 자리는 장면에서 */
export function StudyHall({ late = 0 }: { late?: number }) {
  return (
    <g>
      <rect width={W} height={H} fill="#3E4056" />
      <rect width={W} height={H} fill="#1E2034" opacity={0.3 * late} />
      <rect width={W} height="8" fill="#2E3044" /><path d={`M0 8 H${W}`} stroke={INK} strokeWidth="1.4" />
      {/* 정숙 팻말 · 시계 */}
      <g transform="translate(140 16)"><rect width="40" height="16" rx="2" fill="#FFFDF5" stroke={INK} strokeWidth="1.4" /><text x="20" y="11.6" textAnchor="middle" fontSize="9" fill="#E0533F">정 숙</text></g>
      <g transform="translate(206 24)"><WallClock x={0} y={0} r={8} /></g>
      {/* 뒤쪽 칸막이 줄 (각 칸 스탠드 불빛 + 앉은 학생 뒤통수) */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 8 + i * 52
        return (
          <g key={i} transform={`translate(${x} 60)`}>
            <path d="M6 30 L22 6 L38 30Z" fill="#FFF3A6" opacity="0.22" />
            <rect width="46" height="44" fill="#6A6E86" stroke={INK} strokeWidth="1.4" />
            <rect x="3" y="3" width="40" height="38" fill="#8A8EA6" />
            <rect x="8" y="8" width="30" height="5" rx="1" fill="#FFF3A6" opacity="0.8" />
            <rect x="0" y="30" width="46" height="4" fill="#C9A273" stroke={INK} strokeWidth="1" />
            {i % 2 === 0 && <g><circle cx="23" cy="26" r="7" fill="#2A1E17" stroke={INK} strokeWidth="1" /><path d="M14 34 Q23 24 32 34Z" fill={['#5E8FC9', '#E0533F', '#7FCB8A'][i % 3]} stroke={INK} strokeWidth="1" /></g>}
          </g>
        )
      })}
      <rect y={GROUND - 54} width={W} height="4" fill="#2E3044" />
      <rect y={GROUND} width={W} height={H - GROUND} fill="#5A4A44" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 40 + 10} ${GROUND} L${i * 40 - 6} ${H}`} stroke="rgba(0,0,0,0.2)" strokeWidth="1.2" />)}
      <path d={`M0 ${GROUND} H${W}`} stroke={INK} strokeWidth="2" />
    </g>
  )
}

/** 독서실 내 자리 (옆에서: 칸막이 벽 + 책상 + 스탠드 불빛 + 책꽂이). (x, y) = 바닥, 칸막이는 오른쪽 */
export function Carrel({ x, y, lit = 1 }: { x: number; y: number; lit?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <path d="M-6 -70 L-40 -40 H16Z" fill="#FFF3A6" opacity={0.35 * lit} />
      <rect x="18" y="-92" width="10" height="92" fill="#6A6E86" stroke={INK} strokeWidth="1.8" />
      <rect x="-36" y="-44" width="58" height="5" rx="1.5" fill="#C9A273" stroke={INK} strokeWidth="1.6" />
      <path d="M-30 -39 V0 M14 -39 V0" stroke={INK} strokeWidth="3" />
      {/* 책꽂이 칸 (칸막이에 붙음) */}
      <rect x="-10" y="-80" width="28" height="4" fill="#C9A273" stroke={INK} strokeWidth="1.2" />
      {['#E0533F', '#5E8FC9', '#F2C230', '#7FCB8A', '#C77FD0'].map((c, i) => <rect key={i} x={-8 + i * 5} y={-96 + (i % 2) * 2} width="4.4" height={16 - (i % 2) * 2} fill={c} stroke={INK} strokeWidth="0.6" />)}
      {/* 스탠드 */}
      <g transform="translate(10 -44)">
        <ellipse cy="-1" rx="5" ry="1.6" fill="#3A4250" stroke={INK} strokeWidth="1" />
        <path d="M0 -2 L-2 -18 L-10 -24" stroke={INK} strokeWidth="2.4" fill="none" />
        <path d="M-4 -30 L-16 -22 L-6 -18Z" fill="#E9E2D2" stroke={INK} strokeWidth="1.2" />
        {lit > 0 && <circle cx="-11" cy="-21" r="2" fill="#FFF3A6" opacity={lit} />}
      </g>
    </g>
  )
}

/** 내 방 (학생): 벽 포스터·별 스티커·창문·옷걸이(교복). variant마다 벽 색·포스터·소품이 다름 ('a' 보라 벽 · 'b' 민트 벽 + 책장 · 'c' 하늘 벽 + 게임 포스터·피규어 선반) */
export function TeenRoom({ dusk = 0, variant = 'a' }: { dusk?: number; variant?: 'a' | 'b' | 'c' }) {
  const wall = { a: '#E6E4F2', b: '#DDF0E8', c: '#DCE8F6' }[variant]
  const low = { a: '#D2CCE2', b: '#C6E2D6', c: '#C8D8EC' }[variant]
  return (
    <g>
      <rect width={W} height={H} fill={wall} />
      {variant === 'b' && Array.from({ length: 20 }, (_, i) => <circle key={i} cx={(i * 47) % W} cy={20 + (i * 29) % 90} r="1.6" fill="#FFFFFF" opacity="0.6" />)}
      <rect width={W} height={H} fill="#3A3350" opacity={0.25 * dusk} />
      <rect width={W} height="10" fill={low} /><path d={`M0 10 H${W}`} stroke={INK} strokeWidth="1.6" />
      {variant === 'a' && <g>
        <g transform="translate(20 26) rotate(-3)"><rect width="34" height="44" fill="#2E3A66" stroke={INK} strokeWidth="1.4" /><circle cx="17" cy="16" r="8" fill="#F2C230" /><path d="M4 40 L14 24 L22 34 L30 26 V40Z" fill="#7FCB8A" /><text x="17" y="38" textAnchor="middle" fontSize="5" fill="#fff">DREAM</text></g>
        <g transform="translate(64 30) rotate(4)"><rect width="28" height="22" fill="#F7D3E2" stroke={INK} strokeWidth="1.2" />{[0, 1, 2].map((i) => <circle key={i} cx={7 + i * 7} cy="11" r="3" fill={['#E0533F', '#5E8FC9', '#F2C230'][i]} />)}</g>
        {[[104, 22], [112, 34], [100, 42]].map(([sx, sy], i) => <path key={i} d={`M${sx} ${sy - 3} L${sx + 1} ${sy - 1} L${sx + 3} ${sy} L${sx + 1} ${sy + 1} L${sx} ${sy + 3} L${sx - 1} ${sy + 1} L${sx - 3} ${sy} L${sx - 1} ${sy - 1}Z`} fill="#F2C230" stroke={INK} strokeWidth="0.5" />)}
      </g>}
      {variant === 'b' && <g>
        {/* 시간표 · 대학 목표 쪽지 · 코르크판 */}
        <g transform="translate(18 24)"><rect width="56" height="40" rx="2" fill="#C99A62" stroke={INK} strokeWidth="1.4" /><rect x="4" y="4" width="22" height="16" fill="#FFF3C0" stroke={INK} strokeWidth="0.5" transform="rotate(-4 15 12)" /><text x="15" y="14" textAnchor="middle" fontSize="4.4" fill="#E0533F">목표 대학!</text><rect x="30" y="6" width="20" height="14" fill="#FFFFFF" stroke={INK} strokeWidth="0.5" /><rect x="8" y="24" width="18" height="12" fill="#BFE4F7" stroke={INK} strokeWidth="0.5" /><rect x="30" y="23" width="20" height="13" fill="#F7D3E2" stroke={INK} strokeWidth="0.5" transform="rotate(3 40 30)" />{[[15, 4], [40, 6], [17, 24], [40, 23]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r="1.2" fill="#E0533F" />)}</g>
        <g transform="translate(84 22)"><rect width="30" height="40" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" /><rect width="30" height="8" fill="#2E8A5A" /><text x="15" y="6" textAnchor="middle" fontSize="4.4" fill="#fff">D-30</text>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${4 + (i % 4) * 6} ${14 + Math.floor(i / 4) * 8} l3 3 l3 -5`} stroke="#E0533F" strokeWidth="0.8" fill="none" />)}</g>
      </g>}
      {variant === 'c' && <g>
        <g transform="translate(22 22) rotate(-2)"><rect width="38" height="50" fill="#2B3A6B" stroke={INK} strokeWidth="1.4" /><path d="M8 38 L19 16 L30 38Z" fill="#E0533F" /><circle cx="19" cy="26" r="4" fill="#F2C230" /><text x="19" y="46" textAnchor="middle" fontSize="5.4" fill="#fff">GAME</text></g>
        {/* 7차: 벽 헤드셋·선 그래프는 뺌 → 선반 위 피규어 */}
        <g transform="translate(70 52)"><rect width="40" height="3" fill="#B07A44" stroke={INK} strokeWidth="1" /><path d="M8 0 v-8 a3 3 0 0 1 6 0 v8z" fill="#E0533F" stroke={INK} strokeWidth="0.8" /><circle cx="11" cy="-11" r="3" fill="#F4D9A8" stroke={INK} strokeWidth="0.7" /><rect x="22" y="-10" width="10" height="10" fill="#7FCBE8" stroke={INK} strokeWidth="0.8" /></g>
      </g>}
      <Window x={variant === 'b' ? 214 : 200} y={24} w={60} h={46} id={`tr-win-${variant}`} view={variant === 'c' ? 'city' : 'trees'} curtain={{ a: '#9DB7E8', b: '#F7D36A', c: '#5E5A8A' }[variant]} night={dusk > 0.6} />
      {/* 옷걸이 (교복 재킷) */}
      <g transform="translate(296 30)"><path d="M0 0 V100" stroke="#8A5A34" strokeWidth="3" /><circle r="3" fill="#8A5A34" stroke={INK} strokeWidth="1" /><path d="M-10 8 L0 4 L10 8" stroke={INK} strokeWidth="1.4" fill="none" /><path d="M-11 8 H11 L13 40 H-13Z" fill="#1E2A44" stroke={INK} strokeWidth="1.4" /><path d="M0 8 V40 M-3 8 L0 16 L3 8" stroke="#F4EBD6" strokeWidth="1.2" fill="none" /><path d="M-6 44 q6 3 12 0 v30 h-12z" fill="#2C3A5C" stroke={INK} strokeWidth="1" opacity="0.9" /></g>
      <rect y={GROUND - 30} width={W} height="24" fill={low} />
      <rect y={GROUND - 33} width={W} height="4" fill="#F4F2FA" stroke="rgba(42,33,24,0.35)" strokeWidth="1" />
      <rect y={GROUND - 6} width={W} height={H - GROUND + 6} fill="#C9A273" />
      {[GROUND + 4, GROUND + 12].map((fy) => <path key={fy} d={`M0 ${fy} H${W}`} stroke="rgba(42,33,24,0.15)" strokeWidth="1" />)}
      <path d={`M0 ${GROUND - 6} H${W}`} stroke={INK} strokeWidth="1.8" />
      {/* 러그 */}
      {/* 12-04 사용자: 바닥에 뭐냐(반투명 타원이 얼룩 같음) → 테두리 있는 줄무늬 깔개 */}
      <g>
        <ellipse cx="160" cy={GROUND + 8} rx="70" ry="6" fill={{ a: '#C9B8E8', b: '#A6D9C8', c: '#9DB7E8' }[variant]} stroke={INK} strokeWidth="1.4" />
        <ellipse cx="160" cy={GROUND + 8} rx="52" ry="4" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.9" />
      </g>
    </g>
  )
}

/** 침대 (머리판 왼쪽): (x0 ~ x1), 매트 윗면 높이 top. 이불은 장면에서 */
export function Bed({ x0, x1, top, quilt = '#9DB7E8', pillow = true }: { x0: number; x1: number; top: number; quilt?: string; pillow?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <rect x={x0 - 8} y={top - 30} width="12" height={GROUND - top + 30} rx="4" fill="#B07A44" stroke={INK} strokeWidth="2" />
      <rect x={x1 - 6} y={top - 8} width="10" height={GROUND - top + 8} rx="3" fill="#B07A44" stroke={INK} strokeWidth="2" />
      <rect x={x0} y={top + 8} width={x1 - x0} height="12" fill="#C98B55" stroke={INK} strokeWidth="1.8" />
      <rect x={x0} y={top} width={x1 - x0} height="10" rx="3" fill="#FFFDF5" stroke={INK} strokeWidth="1.8" />
      <path d={`M${x0 + 30} ${top + 10} Q${(x0 + x1) / 2} ${top + 22} ${x1 - 4} ${top + 10}`} fill={quilt} stroke={INK} strokeWidth="1.4" />
      <path d={`M${x0 + 4} ${GROUND} V${top + 20} M${x1 - 4} ${GROUND} V${top + 20}`} stroke={INK} strokeWidth="3" />
      {pillow && <rect x={x0 + 2} y={top - 9} width="28" height="11" rx="5.5" fill="#FFF3C0" stroke={INK} strokeWidth="1.6" />}
    </g>
  )
}
