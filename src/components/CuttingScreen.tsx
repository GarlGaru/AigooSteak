import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingScreenProps {
  meats: Meat[]
  onClose: () => void
  onCutMeat: () => void
  onPlateMeat: () => void
  onMeatDragStart: (meat: Meat) => void
  onMeatDragEnd: () => void
  onMeatFlip: (meat: Meat) => void
  onMeatDelete: (meat: Meat) => void
  onMeatStateChange: (meat: Meat) => void
}

export default function CuttingScreen({
  meats,
  onClose,
  onCutMeat,
  onPlateMeat,
  onMeatDragStart,
  onMeatDragEnd,
  onMeatFlip,
  onMeatDelete,
  onMeatStateChange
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
              onDragStart={onMeatDragStart}
              onDragEnd={onMeatDragEnd}
              onFlip={onMeatFlip}
              onDelete={onMeatDelete}
              onStateChange={onMeatStateChange}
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
