import { type Meat } from "../types";

interface FridgeProps {
  meats: Meat[];
  onMeatDragStart: (meat: Meat) => void;
  onMeatDragEnd: () => void;
  onMeatDrop: (meat: Meat) => void;
  onMeatFlip: (meat: Meat) => void;
  onMeatDelete: (meat: Meat) => void;
  onCreateMeat: () => Meat;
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

  const handleDragStart = (e: React.DragEvent) => {
    // 냉장고 이미지를 드래그할 때 새 고기 생성
    const newMeat = onCreateMeat();
    e.dataTransfer.setData("text/plain", newMeat.id.toString());
    onMeatDragStart(newMeat);
  };

  return (
    <div className="fridge" onDragOver={handleDragOver} onDrop={handleDrop}>
      <span>
        냉장고
        <br />
        드래그해서 고기 꺼내기
      </span>
      <img
        src="/raw.png"
        alt="생고기"
        draggable={true}
        onDragStart={handleDragStart}
        onDragEnd={onMeatDragEnd}
        style={{ cursor: "grab", width: "100px", height: "auto" }}
      />
    </div>
  );
}
