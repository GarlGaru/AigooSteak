import { type Meat } from "../types";
import MeatComponent from "./Meat";
import { useMemo } from "react";
import { meatStates, temperatureStates } from "../types";

interface FridgeProps {
  meats: Meat[];
  onMeatDragStart: (meat: Meat) => void;
  onMeatDragEnd: () => void;
  onMeatDrop: (meat: Meat) => void;
  onMeatFlip: (meat: Meat) => void;
  onMeatDelete: (meat: Meat) => void;
  onCreateMeat: () => void;
}

export default function Fridge({
  meats,
  onMeatDragStart,
  onMeatDragEnd,
  onMeatDrop,
  onMeatFlip,
  onMeatDelete,
  onCreateMeat,
}: FridgeProps) {
  const fridgeMeats = meats.filter((meat) => meat.location === "fridge");

  // 냉장고에 항상 고기가 표시되도록 더미 고기 생성
  const displayMeat = useMemo(() => {
    if (fridgeMeats.length > 0) {
      return fridgeMeats[0]; // 실제 고기가 있으면 첫 번째 고기 표시
    } else {
      // 더미 고기 생성 (표시용)
      const dummyMeat: Meat = {
        id: -1, // -1 ID로 더미 구분
        cookingTime: 0,
        location: "fridge",
        slotIndex: null,
        isHalf: false,
        flipCount: 0,
        sideCookingTime: 0,
        sideAState: meatStates.RAW,
        sideBState: meatStates.RAW,
        temperature: temperatureStates.COLD, // 냉장고 고기는 차가움
        isDragging: false,
      };
      return dummyMeat;
    }
  }, [fridgeMeats]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const meatId = parseInt(e.dataTransfer.getData("text/plain"));
    const meat = meats.find((m) => m.id === meatId);

    if (meat) {
      onMeatDrop(meat);
    }
  };

  const handleMouseDown = () => {
    // 더미 고기가 표시된 경우에만 새 고기 생성
    if (fridgeMeats.length === 0) {
      onCreateMeat();
    }
  };

  return (
    <div
      className="fridge"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onMouseDown={handleMouseDown}
    >
      <span>
        냉장고
        <br />
        드래그해서 고기 꺼내기
      </span>
      <MeatComponent
        key={displayMeat.id}
        meat={displayMeat}
        onDragStart={displayMeat.id === -1 ? () => {} : onMeatDragStart} // 더미 고기는 드래그 불가
        onDragEnd={onMeatDragEnd}
        onFlip={onMeatFlip}
        onDelete={onMeatDelete}
        isDragging={false}
      />
    </div>
  );
}
