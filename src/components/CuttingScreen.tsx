import { type Meat, meatStates, temperatureStates } from "../types";
import MeatComponent from "./Meat";
import { useGameState } from "../hooks/useGameState";
import TempTray from "./TempTray";

interface CuttingScreenProps {
  onClose: () => void;
  onPlateMeat: (
    meatIdsToRemove: number[],
    scoreChange: number,
    resultMessage: string,
    messageType: string
  ) => void;
}

export default function CuttingScreen({
  onClose,
  onPlateMeat,
}: CuttingScreenProps) {
  const {
    meats,
    gameState,
    updateCuttingState,
    moveToPlating,
    moveToCuttingBoard,
  } = useGameState();
  const cuttingBoardSlots = gameState.cuttingBoardSlots;
  const currentOrder = gameState.currentOrder;

  const handleCuttingBoardDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleCuttingBoardDrop =
    (slotIndex: number) => (e: React.DragEvent) => {
      e.preventDefault();
      const meatIdStr = e.dataTransfer.getData("text/plain");
      const meatId = meatIdStr ? parseInt(meatIdStr) : null;

      moveToCuttingBoard(meatId, slotIndex);
    };

  // 드래그로 고기 썰기
  const handleCutAreaDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleCutAreaDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const meatIdStr = e.dataTransfer.getData("text/plain");
    const meatId = meatIdStr ? parseInt(meatIdStr) : null;

    if (meatId === null) return;

    const meat = meats.find((m) => m.id === meatId);
    if (!meat) return;

    // 이미 반으로 잘린 고기는 썰 수 없음
    if (meat.isHalf) return;

    // 도마에 있는 고기만 썰 수 있음
    const isOnCuttingBoard = cuttingBoardSlots.includes(meatId);
    if (!isOnCuttingBoard) return;

    cutSingleMeat(meat);
  };

  // 단일 고기 썰기 함수
  const cutSingleMeat = (meat: Meat) => {
    const newHalfMeats: Meat[] = [];
    const updatedMeats = [...meats];

    // 기존 고기를 isHalf: true, meatSize: HalfA로 변경
    const meatIndex = updatedMeats.findIndex((m) => m.id === meat.id);
    if (meatIndex !== -1) {
      updatedMeats[meatIndex] = {
        ...updatedMeats[meatIndex],
        isHalf: true,
        meatSize: "HalfA",
      };
    }

    // 복제본 생성 (HalfB)
    const halfMeat: Meat = {
      ...meat,
      id: Date.now(), // 고유 ID
      isHalf: true,
      meatSize: "HalfB",
      isDragging: false,
    };

    newHalfMeats.push(halfMeat);

    // 현재 도마 슬롯 유지하고, HalfB를 빈 슬롯에 배치
    const newCuttingSlots = [...cuttingBoardSlots];
    const overflowMeatIds: number[] = [];

    // 빈 슬롯 찾기
    const emptySlotIndex = newCuttingSlots.findIndex((id) => id === null);

    if (emptySlotIndex !== -1) {
      // 빈 슬롯에 HalfB 배치
      newCuttingSlots[emptySlotIndex] = halfMeat.id;
    } else {
      // 빈 슬롯이 없으면 임시 트레이로
      overflowMeatIds.push(halfMeat.id);
    }

    updateCuttingState(
      updatedMeats,
      newHalfMeats,
      newCuttingSlots,
      overflowMeatIds
    );
  };

  const handlePlatingSlotDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handlePlatingSlotDrop = (slotIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const meatIdStr = e.dataTransfer.getData("text/plain");
    const meatId = meatIdStr ? parseInt(meatIdStr) : null;

    moveToPlating(meatId, slotIndex);
  };

  const handlePlateMeat = () => {
    const platingMeats = gameState.platingSlots
      .map((id) => (id !== null ? meats.find((m) => m.id === id) : null))
      .filter((m): m is Meat => m !== undefined);

    if (platingMeats.length === 0) {
      return;
    }

    // 점수 계산
    let scoreForThisOrder = 0;
    let perfectCount = 0;
    let message = "";

    platingMeats.forEach((meat) => {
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

      if (temperature === temperatureStates.COLD) {
        scoreForThisOrder -= 5;
        message += "식은 고기 -5점\n";
      }
    });

    // 주문 확인
    const requiredPieces = currentOrder?.pieces || 0;
    const providedPieces = platingMeats.length;

    if (providedPieces < requiredPieces) {
      message += `고기가 부족합니다! (${providedPieces}/${requiredPieces}장)\n`;
      scoreForThisOrder -= 10;
    } else if (providedPieces > requiredPieces) {
      message += `고기가 너무 많습니다! (${providedPieces}/${requiredPieces}장)\n`;
      scoreForThisOrder -= 5;
    }

    // 결과 메시지
    let resultMessage = "";
    let messageType = "success";

    if (perfectCount === requiredPieces && providedPieces === requiredPieces) {
      resultMessage = `완벽한 스테이크! +${scoreForThisOrder}점`;
      messageType = "success";
    } else if (scoreForThisOrder > 0) {
      resultMessage = `괜찮은 스테이크! +${scoreForThisOrder}점\n${message}`;
      messageType = "warning";
    } else {
      resultMessage = `실패한 스테이크! ${scoreForThisOrder}점\n${message}`;
      messageType = "error";
    }

    const meatIdsToRemove = platingMeats.map((m) => m.id);
    onPlateMeat(meatIdsToRemove, scoreForThisOrder, resultMessage, messageType);
  };

  return (
    <div className="cuttingScreen">
      <div className="cuttingScreenLayout">
        {/* 1행 왼쪽: 임시 트레이 */}
        <div className="cuttingLeftPanel">
          <TempTray />
        </div>

        {/* 1행 가운데: 도마 */}
        <div className="cuttingCenterPanel">
          <div className="cuttingBoardLarge">
            <div className="cuttingMeatDisplay">
              {Array.from({ length: 4 }).map((_, slotIndex) => {
                const meatId = cuttingBoardSlots[slotIndex];
                const meat =
                  meatId !== null ? meats.find((m) => m.id === meatId) : null;

                return (
                  <div
                    key={slotIndex}
                    onDragOver={handleCuttingBoardDragOver}
                    onDrop={handleCuttingBoardDrop(slotIndex)}
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                    }}
                  >
                    {meat && <MeatComponent key={meat.id} meat={meat} />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 1행 오른쪽: 플레이팅 공간 */}
        <div className="cuttingRightPanel">
          <div className="platingArea">
            {Array.from({ length: 4 }).map((_, slotIndex) => {
              const meatId = gameState.platingSlots[slotIndex];
              const meat =
                meatId !== null ? meats.find((m) => m.id === meatId) : null;

              return (
                <div
                  key={slotIndex}
                  onDragOver={handlePlatingSlotDragOver}
                  onDrop={handlePlatingSlotDrop(slotIndex)}
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  {meat && <MeatComponent key={meat.id} meat={meat} />}
                </div>
              );
            })}
            {gameState.platingSlots.filter((id) => id !== null).length ===
              0 && (
              <span
                style={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: "18px",
                  textAlign: "center",
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none",
                }}
              >
                플레이팅
              </span>
            )}
          </div>
        </div>

        {/* 2행 왼쪽: 돌아가기 버튼 */}
        <div className="cuttingBottomLeft">
          <button className="controlBtn" onClick={onClose}>
            ◀ 돌아가기
          </button>
        </div>

        {/* 2행 가운데: 썰기 영역 (드래그 가능) */}
        <div
          className="cuttingBottomCenter cutArea"
          onDragOver={handleCutAreaDragOver}
          onDrop={handleCutAreaDrop}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "32px", marginBottom: "10px" }}>🔪</div>
            <div
              style={{ fontSize: "12px", color: "#bdc3c7", marginTop: "5px" }}
            >
              고기를 여기로 드래그
            </div>
          </div>
        </div>

        {/* 2행 오른쪽: 서빙 버튼 */}
        <div className="cuttingBottomRight">
          <button className="controlBtn" onClick={handlePlateMeat}>
            🍽️ 서빙
          </button>
        </div>
      </div>
    </div>
  );
}
