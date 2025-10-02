export default function TrashZone() {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    // 로직은 나중에 구현
    console.log("폐기 영역에 드롭됨");
  };

  return (
    <div
      className="trashZone"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <span>🗑️ 폐기</span>
    </div>
  );
}
