import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingScreenProps {
  meats: Meat[]
  onClose: () => void
  onCutMeat: () => void
  onPlateMeat: () => void
}

export default function CuttingScreen({
  meats,
  onClose,
  onCutMeat,
  onPlateMeat
}: CuttingScreenProps) {
  const cuttingMeats = meats.filter(meat => meat.location === 'cuttingBoard')
  return (
    <div className="cuttingScreen">
      <div className="cuttingBoardLarge">
        <div className="cuttingMeatDisplay">
          {cuttingMeats.map(meat => (
            <MeatComponent
              key={meat.id}
              meat={meat}
            />
          ))}
        </div>
      </div>
      <div className="cuttingControls">
        <button className="controlBtn" onClick={onClose}>
          ◀ 돌아가기
        </button>
        <button className="controlBtn" onClick={onCutMeat}>
          ✂️ 썰기
        </button>
        <button className="controlBtn" onClick={onPlateMeat}>
          🍽️ 플레이팅
        </button>
      </div>
    </div>
  )
}
