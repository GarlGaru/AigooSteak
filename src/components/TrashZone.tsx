import { useState } from "react";
import { type Meat } from "../types";

interface TrashZoneProps {
  getMeatFromDrag: (meatId: number) => Meat | undefined;
  onMeatDelete: (meat: Meat) => void;
}

export default function TrashZone({
  getMeatFromDrag,
  onMeatDelete,
}: TrashZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const meatId = parseInt(e.dataTransfer.getData("text/plain"));
    const meat = getMeatFromDrag(meatId);

    if (meat) {
      console.log(`고기 폐기: ID=${meat.id}`);
      onMeatDelete(meat);
    }
  };

  return (
    <div
      className={`trashZone ${isDragOver ? "drag-over" : ""}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <span>🗑️ 폐기</span>
    </div>
  );
}
