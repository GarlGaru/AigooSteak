import { useState, useEffect, useCallback } from "react";
import "./App.css";
import {
  type GameState,
  type Meat,
  orderTypes,
  meatStates,
  temperatureStates,
} from "./types";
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

function App() {
  // 게임 상태
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    currentOrder: null,
    orderCount: 0,
    meats: [],
    grillSlots: Array(9).fill(null),  // 불판 9개 슬롯
    tempTraySlots: Array(10).fill(null),  // 임시 트레이 10개 슬롯
    cuttingBoardSlots: Array(4).fill(null),  // 도마 4개 슬롯
    isGameActive: false,
  });

  const [currentScreen, setCurrentScreen] = useState<"main" | "cutting">(
    "main"
  );
  const [message, setMessage] = useState<{ text: string; type: string } | null>(
    null
  );
  const [hoveredMeatId, setHoveredMeatId] = useState<number | null>(null);

  // 메시지 표시
  const showMessage = useCallback((text: string, type: string = "success") => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage(null);
    }, 2000);
  }, []);

  // 주문 생성
  const generateOrder = useCallback(() => {
    const randomOrder =
      orderTypes[Math.floor(Math.random() * orderTypes.length)];
    setGameState((prev) => ({
      ...prev,
      currentOrder: randomOrder,
      orderCount: prev.orderCount + 1,
    }));
    showMessage(`새 주문: ${randomOrder.name} 스테이크!`, "success");
  }, [showMessage]);

  // 게임 시작
  const startGame = useCallback(() => {
    setGameState((prev) => ({ ...prev, isGameActive: true }));
    generateOrder();
  }, [generateOrder]);

  // 새 고기 생성
  const createNewMeat = useCallback((): Meat => {
    const meat: Meat = {
      id: Date.now(),
      cookingTime: 0,
      isHalf: false,
      flipCount: 0,
      sideCookingTime: 0,
      coolingTime: 0,
      sideACookingTime: 0,
      sideBCookingTime: 0,
      sideAState: meatStates.RAW,
      sideBState: meatStates.RAW,
      temperature: temperatureStates.COLD,
      continuousCookingTime: 0,
      isDragging: false,
    };

    console.log(`고기 생성: ID=${meat.id}`);

    return meat;
  }, []);


  // 냉장고로 고기 이동 (생고기만 삭제)
  const handleFridgeDrop = useCallback((meatId: number) => {
    const meat = gameState.meats.find((m) => m.id === meatId);
    if (!meat) return;

    // 양면 모두 날것이고 조리시간이 0이면 삭제
    if (
      meat.sideAState === meatStates.RAW &&
      meat.sideBState === meatStates.RAW &&
      meat.cookingTime === 0
    ) {
      console.log(`고기 삭제 (냉장고 반납): ID=${meat.id}`);
      setGameState((prev) => ({
        ...prev,
        meats: prev.meats.filter((m) => m.id !== meatId),
        grillSlots: prev.grillSlots.map((id) => (id === meatId ? null : id)),
        tempTraySlots: prev.tempTraySlots.map((id) => (id === meatId ? null : id)),
        cuttingBoardSlots: prev.cuttingBoardSlots.map((id) => (id === meatId ? null : id)),
      }));
    }
  }, [gameState.meats]);

  // 불판에 고기 드롭
  const handleGrillDrop = useCallback(
    (meatId: number | null, slotIndex: number) => {
      // 슬롯이 이미 차있으면 거부
      if (gameState.grillSlots[slotIndex] !== null) {
        return;
      }

      setGameState((prev) => {
        // 새 고기 생성 (냉장고에서 드래그, meatId === null)
        if (meatId === null) {
          const newMeat = createNewMeat();
          const newGrillSlots = [...prev.grillSlots];
          newGrillSlots[slotIndex] = newMeat.id;

          return {
            ...prev,
            meats: [
              ...prev.meats,
              { ...newMeat, temperature: temperatureStates.HOT },
            ],
            grillSlots: newGrillSlots,
            // 다른 위치에서 옮긴 경우 해당 위치에서 제거
            tempTraySlots: prev.tempTraySlots.map((id) =>
              id === meatId ? null : id
            ),
            cuttingBoardSlots: prev.cuttingBoardSlots.map((id) =>
              id === meatId ? null : id
            ),
          };
        }

        // 기존 고기 이동
        const newGrillSlots = [...prev.grillSlots];
        // 기존 위치에서 제거 (불판 내 이동)
        const oldSlotIndex = newGrillSlots.findIndex(id => id === meatId);
        if (oldSlotIndex !== -1) {
          newGrillSlots[oldSlotIndex] = null;
        }
        newGrillSlots[slotIndex] = meatId;

        return {
          ...prev,
          meats: prev.meats.map((m) =>
            m.id === meatId
              ? { ...m, temperature: temperatureStates.HOT }
              : m
          ),
          grillSlots: newGrillSlots,
          tempTraySlots: prev.tempTraySlots.map((id) =>
            id === meatId ? null : id
          ),
          cuttingBoardSlots: prev.cuttingBoardSlots.map((id) =>
            id === meatId ? null : id
          ),
        };
      });
    },
    [gameState.grillSlots, createNewMeat]
  );

  // 고기 뒤집기
  const handleMeatFlip = useCallback((meatId: number) => {
    // 모든 상태에서 뒤집기 가능
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) => {
        if (m.id === meatId) {
          const newFlipCount = m.flipCount + 1;

          return {
            ...m,
            flipCount: newFlipCount, // 제한 없이 계속 뒤집기 가능
            continuousCookingTime: 0, // 뒤집을 때 연속 조리 시간 리셋
          };
        }
        return m;
      }),
    }));
  }, []);

  // 고기 삭제 (폐기)
  const handleMeatDelete = useCallback((meatId: number) => {
    console.log(`고기 삭제: ID=${meatId}`);
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.filter((m) => m.id !== meatId),
      grillSlots: prev.grillSlots.map((id) => (id === meatId ? null : id)),
      tempTraySlots: prev.tempTraySlots.map((id) => (id === meatId ? null : id)),
      cuttingBoardSlots: prev.cuttingBoardSlots.map((id) => (id === meatId ? null : id)),
    }));
  }, []);

  // 임시 트레이로 고기 이동
  const handleTempTrayDrop = useCallback(
    (meatId: number | null, slotIndex: number) => {
      // 슬롯이 이미 차있으면 거부
      if (gameState.tempTraySlots[slotIndex] !== null) {
        return;
      }

      setGameState((prev) => {
        // 새 고기 생성 (냉장고에서)
        if (meatId === null) {
          const newMeat = createNewMeat();
          const newTraySlots = [...prev.tempTraySlots];
          newTraySlots[slotIndex] = newMeat.id;

          return {
            ...prev,
            meats: [...prev.meats, newMeat],
            tempTraySlots: newTraySlots,
          };
        }

        // 기존 고기 이동
        const newTraySlots = [...prev.tempTraySlots];
        // 기존 위치에서 제거 (트레이 내 이동)
        const oldSlotIndex = newTraySlots.findIndex(id => id === meatId);
        if (oldSlotIndex !== -1) {
          newTraySlots[oldSlotIndex] = null;
        }
        newTraySlots[slotIndex] = meatId;

        return {
          ...prev,
          meats: prev.meats.map((m) =>
            m.id === meatId ? { ...m, coolingTime: 0, continuousCookingTime: 0 } : m
          ),
          tempTraySlots: newTraySlots,
          grillSlots: prev.grillSlots.map((id) => (id === meatId ? null : id)),
          cuttingBoardSlots: prev.cuttingBoardSlots.map((id) => (id === meatId ? null : id)),
        };
      });
    },
    [gameState.tempTraySlots, createNewMeat]
  );

  // 도마로 고기 이동
  const handleCuttingBoardDrop = useCallback(
    (meatId: number | null, slotIndex: number) => {
      // 슬롯이 이미 차있으면 거부
      if (gameState.cuttingBoardSlots[slotIndex] !== null) {
        return;
      }

      setGameState((prev) => {
        // 새 고기 생성 (냉장고에서)
        if (meatId === null) {
          const newMeat = createNewMeat();
          const newCuttingSlots = [...prev.cuttingBoardSlots];
          newCuttingSlots[slotIndex] = newMeat.id;

          return {
            ...prev,
            meats: [...prev.meats, newMeat],
            cuttingBoardSlots: newCuttingSlots,
          };
        }

        // 기존 고기 이동
        const newCuttingSlots = [...prev.cuttingBoardSlots];
        // 기존 위치에서 제거 (도마 내 이동)
        const oldSlotIndex = newCuttingSlots.findIndex(id => id === meatId);
        if (oldSlotIndex !== -1) {
          newCuttingSlots[oldSlotIndex] = null;
        }
        newCuttingSlots[slotIndex] = meatId;

        return {
          ...prev,
          meats: prev.meats.map((m) =>
            m.id === meatId ? { ...m, coolingTime: 0, continuousCookingTime: 0 } : m
          ),
          cuttingBoardSlots: newCuttingSlots,
          grillSlots: prev.grillSlots.map((id) => (id === meatId ? null : id)),
          tempTraySlots: prev.tempTraySlots.map((id) => (id === meatId ? null : id)),
        };
      });
    },
    [gameState.cuttingBoardSlots, createNewMeat]
  );

  // 썰기 화면 열기
  const openCuttingScreen = useCallback(() => {
    setCurrentScreen("cutting");
  }, []);

  // 썰기 화면 닫기
  const closeCuttingScreen = useCallback(() => {
    setCurrentScreen("main");
  }, []);

  // 고기 썰기 (상태 업데이트만)
  const handleCutMeat = useCallback((
    updatedMeats: Meat[],
    newHalfMeats: Meat[],
    newCuttingSlots: (number | null)[],
    overflowMeatIds: number[]
  ) => {
    setGameState((prev) => {
      const newTempTraySlots = [...prev.tempTraySlots];
      overflowMeatIds.forEach(meatId => {
        const emptySlotIndex = newTempTraySlots.findIndex(id => id === null);
        if (emptySlotIndex !== -1) {
          newTempTraySlots[emptySlotIndex] = meatId;
        }
      });

      return {
        ...prev,
        meats: [...updatedMeats, ...newHalfMeats],
        cuttingBoardSlots: newCuttingSlots,
        tempTraySlots: newTempTraySlots,
      };
    });
  }, []);

  // 플레이팅 (상태 업데이트만)
  const handlePlateMeat = useCallback((
    meatIdsToRemove: number[],
    scoreChange: number,
    resultMessage: string,
    messageType: string
  ) => {
    setGameState((prev) => ({
      ...prev,
      score: prev.score + scoreChange,
      meats: prev.meats.filter((m) => !meatIdsToRemove.includes(m.id)),
      cuttingBoardSlots: Array(4).fill(null),
    }));

    showMessage(resultMessage, messageType);
    closeCuttingScreen();

    // 새 주문 생성
    setTimeout(() => {
      generateOrder();
    }, 2000);
  }, [showMessage, closeCuttingScreen, generateOrder]);

  // 타이머 클릭 처리

  // 게임 자동 시작
  useEffect(() => {
    startGame();
  }, [startGame]);

  // 고기 상태 업데이트 (컨테이너에서 계산된 결과 반영)
  const handleMeatUpdate = useCallback((updatedMeat: Meat) => {
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) => (m.id === updatedMeat.id ? updatedMeat : m)),
    }));
  }, []);

  return (
    <MeatContext.Provider
      value={{ onMeatFlip: handleMeatFlip, hoveredMeatId, setHoveredMeatId, meats: gameState.meats }}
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
              <Grill
                meats={gameState.meats}
                grillSlots={gameState.grillSlots}
                onMeatDrop={handleGrillDrop}
                onMeatUpdate={handleMeatUpdate}
              />

              {/* 냉장고 */}
              <Fridge
                onMeatDrop={handleFridgeDrop}
              />

              {/* 하단 영역 */}
              <div className="bottomArea">
                {/* 타이머 */}
                <Timer />

                {/* 임시 트레이 */}
                <TempTray
                  meats={gameState.meats}
                  tempTraySlots={gameState.tempTraySlots}
                  onMeatDrop={handleTempTrayDrop}
                  onMeatUpdate={handleMeatUpdate}
                />

                {/* 도마 */}
                <CuttingBoard
                  meats={gameState.meats}
                  cuttingBoardSlots={gameState.cuttingBoardSlots}
                  onMeatDrop={handleCuttingBoardDrop}
                  onCuttingBoardClick={openCuttingScreen}
                />
              </div>
            </div>

            {/* 폐기 영역 */}
            <TrashZone
              onMeatDelete={handleMeatDelete}
            />
          </>
        )}

        {/* 고기 썰기 화면 */}
        {currentScreen === "cutting" && (
          <CuttingScreen
            meats={gameState.meats}
            cuttingBoardSlots={gameState.cuttingBoardSlots}
            currentOrder={gameState.currentOrder}
            tempTraySlots={gameState.tempTraySlots}
            onClose={closeCuttingScreen}
            onCutMeat={handleCutMeat}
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

export default App;
