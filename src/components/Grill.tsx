import { type Meat, meatStates } from '../types'
import MeatComponent from './Meat'

interface GrillProps {
  meats: Meat[]
  grillSlots: (number | null)[]
  onMeatDrop: (meatId: number | null, slotIndex: number) => void
  onMeatUpdate: (meat: Meat) => void
}

export default function Grill({
  meats,
  grillSlots,
  onMeatDrop,
  onMeatUpdate
}: GrillProps) {

  // 불판에서 고기 조리 로직
  const handleCook = (meat: Meat) => {
    const newCookingTime = meat.cookingTime + 1;
    const isBottomSideA = meat.flipCount % 2 === 0;

    const newSideACookingTime = isBottomSideA
      ? (meat.sideACookingTime || 0) + 1
      : meat.sideACookingTime || 0;
    const newSideBCookingTime = !isBottomSideA
      ? (meat.sideBCookingTime || 0) + 1
      : meat.sideBCookingTime || 0;

    let sideAState = meat.sideAState || meatStates.RAW;
    let sideBState = meat.sideBState || meatStates.RAW;

    const newContinuousCookingTime = (meat.continuousCookingTime || 0) + 1;

    // 현재 불판에 닿는 면만 상태 업데이트 (250 ticks = 25초)
    if (isBottomSideA) {
      if (newSideACookingTime >= 250) {
        sideAState = meatStates.BURNT;
      } else if (newSideACookingTime >= 200) {
        sideAState = meatStates.PERFECT;
      } else if (newSideACookingTime >= 100) {
        sideAState = meatStates.SEARED;
      } else if (newSideACookingTime > 0) {
        sideAState = meatStates.RAW;
      }
    } else {
      if (newSideBCookingTime >= 250) {
        sideBState = meatStates.BURNT;
      } else if (newSideBCookingTime >= 200) {
        sideBState = meatStates.PERFECT;
      } else if (newSideBCookingTime >= 100) {
        sideBState = meatStates.SEARED;
      } else if (newSideBCookingTime > 0) {
        sideBState = meatStates.RAW;
      }
    }

    // 한번에 150 ticks (15초) 이상 조리하면 그 면이 탐
    if (newContinuousCookingTime >= 150) {
      if (isBottomSideA) {
        sideAState = meatStates.BURNT;
      } else {
        sideBState = meatStates.BURNT;
      }
    }

    const updatedMeat: Meat = {
      ...meat,
      cookingTime: newCookingTime,
      sideACookingTime: newSideACookingTime,
      sideBCookingTime: newSideBCookingTime,
      sideAState: sideAState,
      sideBState: sideBState,
      continuousCookingTime: newContinuousCookingTime,
    };

    onMeatUpdate(updatedMeat);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault()
    const meatIdStr = e.dataTransfer.getData('text/plain')
    const meatId = meatIdStr ? parseInt(meatIdStr) : null

    onMeatDrop(meatId, slotIndex)
  }

  return (
    <div className="grill">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(slotIndex => {
        const meatId = grillSlots[slotIndex]
        const meat = meatId !== null ? meats.find(m => m.id === meatId) : null

        return (
          <div
            key={slotIndex}
            className="grillSlot"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, slotIndex)}
          >
            {meat && (
              <MeatComponent
                key={meat.id}
                meat={meat}
                onCook={() => handleCook(meat)}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
