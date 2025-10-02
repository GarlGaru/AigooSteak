import { type Meat, temperatureStates } from '../types'
import MeatComponent from './Meat'

interface TempTrayProps {
  meats: Meat[]
  onMeatDrop: (meat: Meat) => void
  onMeatUpdate: (meat: Meat) => void
  getMeatFromDrag: (meatId: number) => Meat | undefined
}

export default function TempTray({
  meats,
  onMeatDrop,
  onMeatUpdate,
  getMeatFromDrag
}: TempTrayProps) {

  // 트레이에서 고기 냉각 로직
  const handleCool = (meat: Meat) => {
    const coolingTime = (meat.coolingTime || 0) + 1;

    const updatedMeat: Meat = coolingTime >= 20
      ? {
          ...meat,
          temperature: temperatureStates.COLD,
          coolingTime: coolingTime,
        }
      : {
          ...meat,
          coolingTime: coolingTime,
        };

    onMeatUpdate(updatedMeat);
  };
  const trayMeats = meats.filter(meat => meat.location === 'tempTray')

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
      className="tempTray" 
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {trayMeats.length > 0 ? (
        trayMeats.map(meat => (
          <MeatComponent
            key={meat.id}
            meat={meat}
            onCool={() => handleCool(meat)}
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
