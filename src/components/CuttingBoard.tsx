import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingBoardProps {
  meats: Meat[]
  onMeatDrop: (meat: Meat) => void
  onCuttingBoardClick: () => void
  getMeatFromDrag: (meatId: number) => Meat | undefined
}

export default function CuttingBoard({
  meats,
  onMeatDrop,
  onCuttingBoardClick,
  getMeatFromDrag
}: CuttingBoardProps) {
  const cuttingMeats = meats.filter(meat => meat.location === 'cuttingBoard')

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const meatId = parseInt(e.dataTransfer.getData('text/plain'))
    const meat = getMeatFromDrag(meatId)

    if (meat) {
      onMeatDrop(meat)
    }
  }

  return (
    <div 
      className="cuttingBoard" 
      onClick={onCuttingBoardClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {cuttingMeats.length > 0 ? (
        cuttingMeats.map(meat => (
          <MeatComponent
            key={meat.id}
            meat={meat}
          />
        ))
      ) : (
        <span>🔪</span>
      )}
    </div>
  )
}
