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
    cuttingBoardMeatIds: [],  // 도마에 있는 고기 ID들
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
        cuttingBoardMeatIds: prev.cuttingBoardMeatIds.filter((id) => id !== meatId),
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
            cuttingBoardMeatIds: prev.cuttingBoardMeatIds.filter(
              (id) => id !== meatId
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
          cuttingBoardMeatIds: prev.cuttingBoardMeatIds.filter(
            (id) => id !== meatId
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
      cuttingBoardMeatIds: prev.cuttingBoardMeatIds.filter((id) => id !== meatId),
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
          cuttingBoardMeatIds: prev.cuttingBoardMeatIds.filter((id) => id !== meatId),
        };
      });
    },
    [gameState.tempTraySlots, createNewMeat]
  );

  // 도마로 고기 이동
  const handleCuttingBoardDrop = useCallback(
    (meatId: number | null) => {
      if (meatId === null) return; // 냉장고에서는 도마로 직접 못 감

      setGameState((prev) => ({
        ...prev,
        meats: prev.meats.map((m) =>
          m.id === meatId ? { ...m, coolingTime: 0, continuousCookingTime: 0 } : m
        ),
        cuttingBoardMeatIds: [...prev.cuttingBoardMeatIds, meatId],
        grillSlots: prev.grillSlots.map((id) => (id === meatId ? null : id)),
        tempTraySlots: prev.tempTraySlots.map((id) => (id === meatId ? null : id)),
      }));
    },
    []
  );

  // 썰기 화면 열기
  const openCuttingScreen = useCallback(() => {
    if (gameState.cuttingBoardMeatIds.length === 0) {
      return;
    }
    setCurrentScreen("cutting");
  }, [gameState.cuttingBoardMeatIds]);

  // 썰기 화면 닫기
  const closeCuttingScreen = useCallback(() => {
    setCurrentScreen("main");
  }, []);

  // 고기 썰기
  const cutMeat = useCallback(() => {
    const cuttingMeats = gameState.cuttingBoardMeatIds
      .map(id => gameState.meats.find(m => m.id === id))
      .filter((m): m is Meat => m !== undefined);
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
    // TODO: 잘린 고기를 임시 트레이로 보내는 로직 추가 필요
    setGameState((prev) => ({
      ...prev,
      meats: [
        ...prev.meats.filter((m) => !meatsToRemove.includes(m)),
        ...newHalfMeats,
      ],
      cuttingBoardMeatIds: [],
    }));
  }, [gameState.meats, showMessage]);

  // 플레이팅
  const plateMeat = useCallback(() => {
    const cuttingMeats = gameState.cuttingBoardMeatIds
      .map(id => gameState.meats.find(m => m.id === id))
      .filter((m): m is Meat => m !== undefined);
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
    const meatIdsToRemove = cuttingMeats.map(m => m.id);
    setGameState((prev) => ({
      ...prev,
      score: prev.score + scoreForThisOrder,
      meats: prev.meats.filter((m) => !meatIdsToRemove.includes(m.id)),
      cuttingBoardMeatIds: [],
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
                  cuttingBoardMeatIds={gameState.cuttingBoardMeatIds}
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
            cuttingBoardMeatIds={gameState.cuttingBoardMeatIds}
            onClose={closeCuttingScreen}
            onCutMeat={cutMeat}
            onPlateMeat={plateMeat}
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
