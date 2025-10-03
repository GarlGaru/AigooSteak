import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingBoardProps {
  meats: Meat[]
  cuttingBoardMeatIds: number[]
  onMeatDrop: (meatId: number | null) => void
  onCuttingBoardClick: () => void
}

export default function CuttingBoard({
  meats,
  cuttingBoardMeatIds,
  onMeatDrop,
  onCuttingBoardClick
}: CuttingBoardProps) {
  const cuttingMeats = cuttingBoardMeatIds
    .map(id => meats.find(m => m.id === id))
    .filter((m): m is Meat => m !== undefined)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const meatIdStr = e.dataTransfer.getData('text/plain')
    const meatId = meatIdStr ? parseInt(meatIdStr) : null

    onMeatDrop(meatId)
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
