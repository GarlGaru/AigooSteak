import { type Meat } from "../types";

interface FridgeProps {
  meats: Meat[];
  onMeatDrop: (meat: Meat) => void;
}

export default function Fridge({
  meats,
  onMeatDrop,
}: FridgeProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const meatId = parseInt(e.dataTransfer.getData("text/plain"));

    // 가상 고기(-1)가 냉장고로 돌아옴 - 무시
    if (meatId === -1) {
      return;
    }

    const meat = meats.find((m) => m.id === meatId);

    if (meat) {
      onMeatDrop(meat);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    // 가상 고기 id인 -1 전달
    e.dataTransfer.setData("text/plain", "-1");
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
        style={{ cursor: "grab", width: "100px", height: "auto" }}
      />
    </div>
  );
}
