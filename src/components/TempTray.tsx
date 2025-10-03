import { type Meat, temperatureStates } from '../types'
import MeatComponent from './Meat'

interface TempTrayProps {
  meats: Meat[]
  onMeatDrop: (meat: Meat, slotIndex: number) => void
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

  const handleSlotDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleSlotDrop = (slotIndex: number) => (e: React.DragEvent) => {
    e.preventDefault()
    const meatId = parseInt(e.dataTransfer.getData('text/plain'))

    // 해당 슬롯에 이미 고기가 있는지 확인
    const existingMeat = trayMeats.find(m => m.tempTraySlotIndex === slotIndex)
    if (existingMeat) {
      return
    }

    // 새 고기(-1)이고 트레이가 10개 이상이면 드랍 거부
    if (meatId === -1 && trayMeats.length >= 10) {
      return
    }

    const meat = getMeatFromDrag(meatId)

    if (meat) {
      // 기존 고기의 경우에도 10개 체크
      if (meatId !== -1 && trayMeats.length >= 10) {
        return
      }
      onMeatDrop(meat, slotIndex)
    }
  }

  return (
    <div className="tempTray">
      {Array.from({ length: 10 }).map((_, slotIndex) => {
        const meatInSlot = trayMeats.find(m => m.tempTraySlotIndex === slotIndex)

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
            {meatInSlot ? (
              <MeatComponent
                key={meatInSlot.id}
                meat={meatInSlot}
                onCool={() => handleCool(meatInSlot)}
              />
            ) : null}
          </div>
        )
      })}
      {trayMeats.length === 0 && (
        <span style={{
          color: 'white',
          fontWeight: 'bold',
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }}>임시 트레이</span>
      )}
    </div>
  )
}
