import { useState } from 'react'
import { type Meat } from '../types'
import MeatComponent from './Meat'

interface GrillProps {
  meats: Meat[]
  onMeatDragStart: (meat: Meat) => void
  onMeatDragEnd: () => void
  onMeatDrop: (meat: Meat, slotIndex: number) => void
  onMeatFlip: (meat: Meat) => void
  onMeatDelete: (meat: Meat) => void
  onMeatStateChange: (meat: Meat) => void
}

export default function Grill({
  meats,
  onMeatDragStart,
  onMeatDragEnd,
  onMeatDrop,
  onMeatFlip,
  onMeatDelete,
  onMeatStateChange
}: GrillProps) {
  const [draggedMeat, setDraggedMeat] = useState<Meat | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault()
    const meatId = parseInt(e.dataTransfer.getData('text/plain'))
    const meat = meats.find(m => m.id === meatId)

    if (meat) {
      onMeatDrop(meat, slotIndex)
    }
  }

  const handleMeatDragStart = (meat: Meat) => {
    setDraggedMeat(meat)
    onMeatDragStart(meat)
  }

  const handleMeatDragEnd = () => {
    setDraggedMeat(null)
    onMeatDragEnd()
  }

  return (
    <div className="grill">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(slotIndex => (
        <div 
          key={slotIndex}
          className="grillSlot" 
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, slotIndex)}
        >
          {meats
            .filter(meat => meat.slotIndex === slotIndex)
            .map(meat => (
              <MeatComponent
                key={meat.id}
                meat={meat}
                onDragStart={handleMeatDragStart}
                onDragEnd={handleMeatDragEnd}
                onFlip={onMeatFlip}
                onDelete={onMeatDelete}
                onStateChange={onMeatStateChange}
                isDragging={draggedMeat?.id === meat.id}
              />
            ))
          }
        </div>
      ))}
    </div>
  )
}
