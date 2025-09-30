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

function App() {
  // 게임 상태
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    currentOrder: null,
    orderCount: 0,
    meats: [],
    cuttingMeats: [],
    isGameActive: false,
  });

  const [currentScreen, setCurrentScreen] = useState<"main" | "cutting">(
    "main"
  );
  const [message, setMessage] = useState<{ text: string; type: string } | null>(
    null
  );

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
  const createNewMeat = useCallback(() => {
    if (!gameState.isGameActive) return;

    const meat: Meat = {
      id: Date.now(),
      cookingTime: 0,
      location: "fridge",
      slotIndex: null,
      isHalf: false,
      flipCount: 0,
      sideCookingTime: 0,
      coolingTime: 0,
      sideACookingTime: 0,
      sideBCookingTime: 0,
      sideAState: meatStates.RAW,
      sideBState: meatStates.RAW,
      temperature: temperatureStates.COLD, // 냉장고에서 꺼낸 고기는 차가움
      continuousCookingTime: 0,
      isDragging: false,
    };

    setGameState((prev) => ({
      ...prev,
      meats: [...prev.meats, meat],
    }));
  }, [gameState.isGameActive]);

  // 냉장고로 고기 이동
  const handleFridgeDrop = useCallback((meat: Meat) => {
    // 양면 모두 날것이고 조리시간이 0이면 삭제
    if (
      meat.sideAState === meatStates.RAW &&
      meat.sideBState === meatStates.RAW &&
      meat.cookingTime === 0
    ) {
      setGameState((prev) => ({
        ...prev,
        meats: prev.meats.filter((m) => m.id !== meat.id),
      }));
      return;
    }

    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) =>
        m.id === meat.id
          ? {
              ...m,
              location: "fridge",
              slotIndex: null,
              isDragging: false,
              coolingTime: 0,
              temperature: temperatureStates.COLD,
            }
          : m
      ),
    }));
  }, []);

  // 고기 드래그 시작
  const handleMeatDragStart = useCallback((meat: Meat) => {
    // 드래그 중인 고기 표시
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) =>
        m.id === meat.id ? { ...m, isDragging: true } : m
      ),
    }));
  }, []);

  // 고기 드래그 종료
  const handleMeatDragEnd = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) => ({ ...m, isDragging: false })),
    }));
  }, []);

  // 고기 드롭 처리
  const handleMeatDrop = useCallback(
    (meat: Meat, slotIndex: number) => {
      // 해당 슬롯에 이미 고기가 있는지 확인
      const existingMeat = gameState.meats.find(
        (m) => m.slotIndex === slotIndex
      );
      if (existingMeat) {
        showMessage("이 슬롯에는 이미 고기가 있습니다!", "warning");
        return;
      }

      setGameState((prev) => ({
        ...prev,
        meats: prev.meats.map((m) =>
          m.id === meat.id
            ? {
                ...m,
                location: "grill",
                slotIndex,
                isDragging: false,
                temperature: temperatureStates.HOT,
              }
            : m
        ),
      }));
    },
    [gameState.meats, showMessage]
  );

  // 고기 뒤집기
  const handleMeatFlip = useCallback((meat: Meat) => {
    console.log(
      `앱에서 뒤집기 처리: sideAState=${meat.sideAState}, sideBState=${meat.sideBState}, flipCount=${meat.flipCount}`
    );

    // 모든 상태에서 뒤집기 가능
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) => {
        if (m.id === meat.id) {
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

  // 임시 트레이로 고기 이동
  const handleTempTrayDrop = useCallback((meat: Meat) => {
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) =>
        m.id === meat.id
          ? {
              ...m,
              location: "tempTray",
              slotIndex: null,
              isDragging: false,
              coolingTime: 0,
              continuousCookingTime: 0,
            }
          : m
      ),
    }));
  }, []);

  // 도마로 고기 이동
  const handleCuttingBoardDrop = useCallback((meat: Meat) => {
    setGameState((prev) => ({
      ...prev,
      meats: prev.meats.map((m) =>
        m.id === meat.id
          ? {
              ...m,
              location: "cuttingBoard",
              slotIndex: null,
              isDragging: false,
              coolingTime: 0,
              continuousCookingTime: 0,
            }
          : m
      ),
      cuttingMeats: [...prev.cuttingMeats, meat],
    }));
  }, []);

  // 썰기 화면 열기
  const openCuttingScreen = useCallback(() => {
    const cuttingMeats = gameState.meats.filter(
      (m) => m.location === "cuttingBoard"
    );
    if (cuttingMeats.length === 0) {
      showMessage("도마에 고기가 없습니다!", "warning");
      return;
    }
    setCurrentScreen("cutting");
  }, [gameState.meats, showMessage]);

  // 썰기 화면 닫기
  const closeCuttingScreen = useCallback(() => {
    setCurrentScreen("main");
  }, []);

  // 고기 썰기
  const cutMeat = useCallback(() => {
    const cuttingMeats = gameState.meats.filter(
      (m) => m.location === "cuttingBoard"
    );
    if (cuttingMeats.length === 0) {
      showMessage("썰 고기가 없습니다!", "warning");
      return;
    }

    // 모든 고기를 자르고 새로운 반쪽 고기들을 생성
    const newHalfMeats: Meat[] = [];
    const meatsToRemove: Meat[] = [];

    cuttingMeats.forEach((meat) => {
      // 기존 상태를 계승하는 2개의 새로운 고기 객체 생성
      const halfMeat1: Meat = {
        id: Date.now(),
        cookingTime: meat.cookingTime,
        location: "tempTray",
        slotIndex: null,
        isHalf: true,
        flipCount: meat.flipCount,
        sideCookingTime: meat.sideCookingTime,
        coolingTime: 0, // 썰기 직후엔 아직 식지 않음
        sideACookingTime: meat.sideACookingTime,
        sideBCookingTime: meat.sideBCookingTime,
        sideAState: meat.sideAState,
        sideBState: meat.sideBState,
        temperature: meat.temperature, // 기존 온도 상태 유지
        continuousCookingTime: meat.continuousCookingTime,
        isDragging: false,
      };

      const halfMeat2: Meat = {
        id: Date.now() + 1,
        cookingTime: meat.cookingTime,
        location: "tempTray",
        slotIndex: null,
        isHalf: true,
        flipCount: meat.flipCount,
        sideCookingTime: meat.sideCookingTime,
        coolingTime: 0, // 썰기 직후엔 아직 식지 않음
        sideACookingTime: meat.sideACookingTime,
        sideBCookingTime: meat.sideBCookingTime,
        sideAState: meat.sideAState,
        sideBState: meat.sideBState,
        temperature: meat.temperature, // 기존 온도 상태 유지
        continuousCookingTime: meat.continuousCookingTime,
        isDragging: false,
      };

      newHalfMeats.push(halfMeat1, halfMeat2);
      meatsToRemove.push(meat);
    });

    // 기존 고기들을 제거하고 새로운 반쪽 고기들을 추가
    setGameState((prev) => ({
      ...prev,
      meats: [
        ...prev.meats.filter((m) => !meatsToRemove.includes(m)),
        ...newHalfMeats,
      ],
      cuttingMeats: [],
    }));

    showMessage(
      `고기를 썰었습니다! ${newHalfMeats.length}개의 반쪽 고기가 생성되었습니다.`,
      "success"
    );
  }, [gameState.meats, showMessage]);

  // 플레이팅
  const plateMeat = useCallback(() => {
    const cuttingMeats = gameState.meats.filter(
      (m) => m.location === "cuttingBoard"
    );
    if (cuttingMeats.length === 0) {
      showMessage("플레이팅할 고기가 없습니다!", "warning");
      return;
    }

    // 점수 계산
    let scoreForThisOrder = 0;
    let perfectCount = 0;
    let message = "";

    // 점수 계산은 나중에 각 면의 상태를 고려해서 구현
    cuttingMeats.forEach((meat) => {
      // 임시로 A면 상태만 고려 (추후 양면 모두 고려하도록 수정 예정)
      const currentState = meat.sideAState || meatStates.RAW;
      const temperature = meat.temperature || temperatureStates.COLD;

      switch (currentState) {
        case meatStates.PERFECT:
          scoreForThisOrder += 20;
          perfectCount++;
          break;
        case meatStates.SEARED:
          scoreForThisOrder -= 5;
          message += "덜 익은 고기 -5점\n";
          break;
        case meatStates.RAW:
          scoreForThisOrder -= 20;
          message += "날 것 고기 -20점\n";
          break;
        case meatStates.BURNT:
          scoreForThisOrder -= 10;
          message += "탄 고기 -10점\n";
          break;
      }

      // 온도에 따른 추가 점수
      if (temperature === temperatureStates.COLD) {
        scoreForThisOrder -= 5;
        message += "식은 고기 -5점\n";
      }
    });

    // 주문 확인
    const requiredPieces = gameState.currentOrder?.pieces || 0;
    const providedPieces = cuttingMeats.length;

    if (providedPieces < requiredPieces) {
      message += `고기가 부족합니다! (${providedPieces}/${requiredPieces}장)\n`;
      scoreForThisOrder -= 10;
    } else if (providedPieces > requiredPieces) {
      message += `고기가 너무 많습니다! (${providedPieces}/${requiredPieces}장)\n`;
      scoreForThisOrder -= 5;
    }

    // 최종 점수 추가
    setGameState((prev) => ({
      ...prev,
      score: prev.score + scoreForThisOrder,
      cuttingMeats: [],
      meats: prev.meats.filter((m) => !cuttingMeats.includes(m)),
    }));

    // 완료 메시지
    if (perfectCount === requiredPieces && providedPieces === requiredPieces) {
      showMessage(`완벽한 스테이크! +${scoreForThisOrder}점`, "success");
    } else if (scoreForThisOrder > 0) {
      showMessage(
        `괜찮은 스테이크! +${scoreForThisOrder}점\n${message}`,
        "warning"
      );
    } else {
      showMessage(
        `실패한 스테이크! ${scoreForThisOrder}점\n${message}`,
        "error"
      );
    }

    closeCuttingScreen();

    // 새 주문 생성
    setTimeout(() => {
      generateOrder();
    }, 2000);
  }, [
    gameState.meats,
    gameState.currentOrder,
    showMessage,
    closeCuttingScreen,
    generateOrder,
  ]);

  // 타이머 클릭 처리

  // 게임 자동 시작
  useEffect(() => {
    startGame();
  }, [startGame]);

  // 고기 조리 로직
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState((prev) => ({
        ...prev,
        meats: prev.meats.map((meat) => {
          // 불판에 있는 고기만 조리
          if (meat.location === "grill") {
            const newCookingTime = meat.cookingTime + 1;

            // 현재 불판에 닿는 면 확인 (flipCount가 짝수면 A면이 아래, 홀수면 B면이 아래)
            const isBottomSideA = meat.flipCount % 2 === 0;
            // 불판에 닿는 면에만 1초 추가, 다른 면은 기존 시간 유지
            const newSideACookingTime = isBottomSideA
              ? (meat.sideACookingTime || 0) + 1
              : meat.sideACookingTime || 0;
            const newSideBCookingTime = !isBottomSideA
              ? (meat.sideBCookingTime || 0) + 1
              : meat.sideBCookingTime || 0;

            // 각 면의 상태 결정
            let sideAState = meat.sideAState || meatStates.RAW;
            let sideBState = meat.sideBState || meatStates.RAW;

            // 연속 조리 시간 업데이트 (한번에 15초 이상이면 탐)
            const newContinuousCookingTime =
              (meat.continuousCookingTime || 0) + 1;

            // 현재 불판에 닿는 면만 상태 업데이트
            if (isBottomSideA) {
              // A면이 아래에 있을 때만 A면 상태 업데이트
              if (newSideACookingTime >= 25) {
                sideAState = meatStates.BURNT;
              } else if (newSideACookingTime >= 20) {
                sideAState = meatStates.PERFECT;
              } else if (newSideACookingTime >= 10) {
                sideAState = meatStates.SEARED;
              } else if (newSideACookingTime > 0) {
                sideAState = meatStates.RAW;
              }
            } else {
              // B면이 아래에 있을 때만 B면 상태 업데이트
              if (newSideBCookingTime >= 25) {
                sideBState = meatStates.BURNT;
              } else if (newSideBCookingTime >= 20) {
                sideBState = meatStates.PERFECT;
              } else if (newSideBCookingTime >= 10) {
                sideBState = meatStates.SEARED;
              } else if (newSideBCookingTime > 0) {
                sideBState = meatStates.RAW;
              }
            }

            // 한번에 15초 이상 조리하면 그 면이 탐
            if (newContinuousCookingTime >= 15) {
              if (isBottomSideA) {
                sideAState = meatStates.BURNT;
              } else {
                sideBState = meatStates.BURNT;
              }
            }

            return {
              ...meat,
              cookingTime: newCookingTime,
              sideACookingTime: newSideACookingTime,
              sideBCookingTime: newSideBCookingTime,
              sideAState: sideAState,
              sideBState: sideBState,
              continuousCookingTime: newContinuousCookingTime,
            };
          }

          // 임시 트레이에 있는 고기는 시간에 따라 식음 (온도만 변경, 익힘 상태는 유지)
          if (meat.location === "tempTray") {
            const coolingTime = (meat.coolingTime || 0) + 1;
            if (coolingTime >= 20) {
              return {
                ...meat,
                temperature: temperatureStates.COLD,
                coolingTime: coolingTime,
              };
            }
            return {
              ...meat,
              coolingTime: coolingTime,
            };
          }

          return meat;
        }),
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="gameContainer">
      {/* HUD */}
      <div className="hud">
        <div className="hudItem">
          <span>🎯 점수:</span>
          <span>{gameState.score}</span>
        </div>
        <div className="hudItem">
          <span>📋 주문:</span>
          <span>{gameState.orderCount}</span>
        </div>
      </div>

      {/* 주문 표시 */}
      {gameState.currentOrder && (
        <div className="orderDisplay">
          주문 #{gameState.orderCount}: {gameState.currentOrder.name} 스테이크 (
          {gameState.currentOrder.pieces}장)
        </div>
      )}

      {/* 메인 플레이 화면 */}
      {currentScreen === "main" && (
        <div className="mainScreen">
          {/* 불판 */}
          <Grill
            meats={gameState.meats}
            onMeatDragStart={handleMeatDragStart}
            onMeatDragEnd={handleMeatDragEnd}
            onMeatDrop={handleMeatDrop}
            onMeatFlip={handleMeatFlip}
          />

          {/* 냉장고 */}
          <Fridge
            meats={gameState.meats}
            onMeatDragStart={handleMeatDragStart}
            onMeatDragEnd={handleMeatDragEnd}
            onMeatDrop={handleFridgeDrop}
            onMeatFlip={handleMeatFlip}
            onCreateMeat={createNewMeat}
          />

          {/* 하단 영역 */}
          <div className="bottomArea">
            {/* 타이머 */}
            <Timer />

            {/* 임시 트레이 */}
            <TempTray
              meats={gameState.meats}
              onMeatDragStart={handleMeatDragStart}
              onMeatDragEnd={handleMeatDragEnd}
              onMeatDrop={handleTempTrayDrop}
              onMeatFlip={handleMeatFlip}
            />

            {/* 도마 */}
            <CuttingBoard
              meats={gameState.meats}
              onMeatDragStart={handleMeatDragStart}
              onMeatDragEnd={handleMeatDragEnd}
              onMeatDrop={handleCuttingBoardDrop}
              onMeatFlip={handleMeatFlip}
              onCuttingBoardClick={openCuttingScreen}
            />
          </div>
        </div>
      )}

      {/* 고기 썰기 화면 */}
      {currentScreen === "cutting" && (
        <CuttingScreen
          meats={gameState.meats}
          onClose={closeCuttingScreen}
          onCutMeat={cutMeat}
          onPlateMeat={plateMeat}
          onMeatDragStart={handleMeatDragStart}
          onMeatDragEnd={handleMeatDragEnd}
          onMeatFlip={handleMeatFlip}
        />
      )}

      {/* 메시지 팝업 */}
      {message && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}
    </div>
  );
}

export default App;
