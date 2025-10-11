import { useGameState } from '../hooks/useGameState';

export default function Fridge() {
  const { moveToFridge } = useGameState();
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const meatIdStr = e.dataTransfer.getData("text/plain");
    const meatId = meatIdStr ? parseInt(meatIdStr) : null;

    if (meatId !== null) {
      moveToFridge(meatId);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    // 빈 문자열 전달 (새 고기 생성 신호)
    e.dataTransfer.setData("text/plain", "");
  };

  return (
    <div className="fridge" onDragOver={handleDragOver} onDrop={handleDrop}>
      <span>드래그해서 고기 꺼내기</span>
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
