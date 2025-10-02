interface StartScreenProps {
  onStartGame: () => void;
}

export default function StartScreen({ onStartGame }: StartScreenProps) {
  return (
    <div className="startScreen">
      <h1>🥩 아이고 스테이크 🥩</h1>
      <p style={{ color: "white", fontSize: "18px", marginBottom: "20px" }}>
        완벽한 스테이크를 구워보세요!
      </p>
      <button className="startBtn" onClick={onStartGame}>
        게임 시작
      </button>
    </div>
  );
}
