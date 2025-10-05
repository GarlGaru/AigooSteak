import { type Meat } from '../types'
import MeatComponent from './Meat'

interface CuttingBoardProps {
  meats: Meat[]
  cuttingBoardSlots: (number | null)[]
  onMeatDrop: (meatId: number | null, slotIndex: number) => void
  onCuttingBoardClick: () => void
}

export default function CuttingBoard({
  meats,
  cuttingBoardSlots,
  onMeatDrop,
  onCuttingBoardClick
}: CuttingBoardProps) {
  const handleSlotDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleSlotDrop = (slotIndex: number) => (e: React.DragEvent) => {
    e.preventDefault()
    const meatIdStr = e.dataTransfer.getData('text/plain')
    const meatId = meatIdStr ? parseInt(meatIdStr) : null

    onMeatDrop(meatId, slotIndex)
  }

  const meatCount = cuttingBoardSlots.filter(id => id !== null).length

  return (
    <div className="cuttingBoard" onClick={onCuttingBoardClick}>
      {Array.from({ length: 4 }).map((_, slotIndex) => {
        const meatId = cuttingBoardSlots[slotIndex]
        const meat = meatId !== null ? meats.find(m => m.id === meatId) : null

        return (
          <div
            key={slotIndex}
            onDragOver={handleSlotDragOver}
            onDrop={handleSlotDrop(slotIndex)}
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
            }}
          >
            {meat && (
              <MeatComponent
                key={meat.id}
                meat={meat}
              />
            )}
          </div>
        )
      })}
      {meatCount === 0 && (
        <span style={{
          color: 'white',
          fontWeight: 'bold',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }}>🔪</span>
      )}
    </div>
  )
}
