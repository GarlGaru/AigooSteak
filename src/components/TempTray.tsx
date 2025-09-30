import { type Meat } from '../types'
import MeatComponent from './Meat'

interface TempTrayProps {
  meats: Meat[]
  onMeatDragStart: (meat: Meat) => void
  onMeatDragEnd: () => void
  onMeatDrop: (meat: Meat) => void
  onMeatFlip: (meat: Meat) => void
  onMeatDelete: (meat: Meat) => void
  onMeatStateChange: (meat: Meat) => void
}

export default function TempTray({
  meats,
  onMeatDragStart,
  onMeatDragEnd,
  onMeatDrop,
  onMeatFlip,
  onMeatDelete,
  onMeatStateChange
}: TempTrayProps) {
  const trayMeats = meats.filter(meat => meat.location === 'tempTray')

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
      className="tempTray" 
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {trayMeats.length > 0 ? (
        trayMeats.map(meat => (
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
        <span style={{
          color: 'white',
          fontWeight: 'bold',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)'
        }}>임시 트레이</span>
      )}
    </div>
  )
}
