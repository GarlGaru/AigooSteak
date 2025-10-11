import { useState, useEffect } from "react";
import "./App.css";
import Grill from "./components/Grill";
import Fridge from "./components/Fridge";
import Timer from "./components/Timer";
import TempTray from "./components/TempTray";
import CuttingBoard from "./components/CuttingBoard";
import CuttingScreen from "./components/CuttingScreen";
import ScoreDisplay from "./components/ScoreDisplay";
import OrderDisplay from "./components/OrderDisplay";
import TrashZone from "./components/TrashZone";
import { MeatContext } from "./contexts/MeatContext";
import DebugTooltip from "./components/DebugTooltip";
import { GameStateProvider } from "./contexts/GameStateContext";
import { useGameState } from "./hooks/useGameState";

function GameContent() {
  const {
    gameState,
    meats,
    startGame,
    generateOrder,
    updateMeat,
    plateMeat,
  } = useGameState();

  const [currentScreen, setCurrentScreen] = useState<"main" | "cutting">("main");
  const [message, setMessage] = useState<{ text: string; type: string } | null>(null);
  const [hoveredMeatId, setHoveredMeatId] = useState<number | null>(null);

  // 메시지 표시
  const showMessage = (text: string, type: string = "success") => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage(null);
    }, 2000);
  };

  // 고기 뒤집기
  const handleMeatFlip = (meatId: number) => {
    const meat = meats.find((m) => m.id === meatId);
    if (!meat) return;

    const newFlipCount = meat.flipCount + 1;
    updateMeat({
      ...meat,
      flipCount: newFlipCount,
      continuousCookingTime: 0,
    });
  };

  // 플레이팅 처리
  const handlePlateMeat = (
    meatIdsToRemove: number[],
    scoreChange: number,
    resultMessage: string,
    messageType: string
  ) => {
    plateMeat(meatIdsToRemove, scoreChange);
    showMessage(resultMessage, messageType);
    setCurrentScreen("main");

    setTimeout(() => {
      generateOrder();
      showMessage(`새 주문이 들어왔습니다!`, "success");
    }, 2000);
  };

  // 게임 자동 시작
  useEffect(() => {
    startGame();
    setTimeout(() => {
      generateOrder();
      showMessage(`새 주문이 들어왔습니다!`, "success");
    }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MeatContext.Provider
      value={{ onMeatFlip: handleMeatFlip, hoveredMeatId, setHoveredMeatId, meats }}
    >
      <div className="gameContainer">
        {/* 점수 표시 */}
        <ScoreDisplay score={gameState.score} />

        {/* 주문 표시 */}
        <OrderDisplay
          currentOrder={gameState.currentOrder}
          orderCount={gameState.orderCount}
        />

        {/* 메인 플레이 화면 */}
        {currentScreen === "main" && (
          <>
            <div className="mainGrid">
              {/* 불판 */}
              <Grill />

              {/* 냉장고 */}
              <Fridge />

              {/* 하단 영역 */}
              <div className="bottomArea">
                {/* 타이머 */}
                <Timer />

                {/* 임시 트레이 */}
                <TempTray />

                {/* 도마 */}
                <CuttingBoard onCuttingBoardClick={() => setCurrentScreen("cutting")} />
              </div>
            </div>

            {/* 폐기 영역 */}
            <TrashZone />
          </>
        )}

        {/* 고기 썰기 화면 */}
        {currentScreen === "cutting" && (
          <CuttingScreen
            onClose={() => setCurrentScreen("main")}
            onPlateMeat={handlePlateMeat}
          />
        )}

        {/* 메시지 팝업 */}
        {message && (
          <div className={`message ${message.type}`}>{message.text}</div>
        )}
      </div>
      <DebugTooltip />
    </MeatContext.Provider>
  );
}

function App() {
  return (
    <GameStateProvider>
      <GameContent />
    </GameStateProvider>
  );
}

export default App;
