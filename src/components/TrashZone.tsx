import { useState } from "react";

interface TrashZoneProps {
  onMeatDelete: (meatId: number) => void;
}

export default function TrashZone({ onMeatDelete }: TrashZoneProps) {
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

    const meatIdStr = e.dataTransfer.getData("text/plain");
    const meatId = meatIdStr ? parseInt(meatIdStr) : null;

    if (meatId !== null) {
      console.log(`폐기 인식: ID=${meatId}`);
      onMeatDelete(meatId);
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
