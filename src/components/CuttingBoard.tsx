import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingBoardProps {
  meats: Meat[]
  onMeatDragStart: (meat: Meat) => void
  onMeatDragEnd: () => void
  onMeatDrop: (meat: Meat) => void
  onMeatFlip: (meat: Meat) => void
  onMeatDelete: (meat: Meat) => void
  onMeatStateChange: (meat: Meat) => void
  onCuttingBoardClick: () => void
}

export default function CuttingBoard({
  meats,
  onMeatDragStart,
  onMeatDragEnd,
  onMeatDrop,
  onMeatFlip,
  onMeatDelete,
  onMeatStateChange,
  onCuttingBoardClick
}: CuttingBoardProps) {
  const cuttingMeats = meats.filter(meat => meat.location === 'cuttingBoard')

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const meatId = parseInt(e.dataTransfer.getData('text/plain'))
    const meat = meats.find(m => m.id === meatId)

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
            onDragStart={onMeatDragStart}
            onDragEnd={onMeatDragEnd}
            onFlip={onMeatFlip}
            onDelete={onMeatDelete}
            onStateChange={onMeatStateChange}
          />
        ))
      ) : (
        <span>🔪</span>
      )}
    </div>
  )
}
