// 찬스 카드를 얻었을 때: 카드가 뒷면으로 나왔다가 뒤집혀 무엇인지 보여 줌 (12-15 사용자)
import { useEffect } from 'react'
import { CHANCE_DESC, CHANCE_NAMES } from '../engine/data'
import type { ChanceCard } from '../engine/types'

const ICON: Record<ChanceCard, string> = { reroll: '🎲', block: '🛡️', charm: '🍀', coupon: '🎟️' }
const AUTO_CLOSE_MS = 12000 // 온라인에서 안 눌러도 게임이 멈추지 않게

export function CardReveal({ card, onClose }: { card: ChanceCard; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, AUTO_CLOSE_MS); return () => clearTimeout(t) }, [onClose])
  return (
    <div className="card-reveal" role="dialog" aria-label={`찬스 카드: ${CHANCE_NAMES[card]}`}>
      <h2 className="jua">찬스 카드를 얻었어요!</h2>
      <div className="card-flip"><div>
        <div className="card-face back jua" aria-hidden="true">?</div>
        <div className="card-face front"><i>{ICON[card]}</i><b className="jua">{CHANCE_NAMES[card]}</b><p>{CHANCE_DESC[card]}</p></div>
      </div></div>
      <button className="wide big" onClick={onClose}>확인</button>
    </div>
  )
}
