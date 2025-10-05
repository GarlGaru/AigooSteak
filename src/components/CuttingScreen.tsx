import { type Meat, type Order, meatStates, temperatureStates } from "../types";
import MeatComponent from "./Meat";

interface CuttingScreenProps {
  meats: Meat[];
  cuttingBoardSlots: (number | null)[];
  currentOrder: Order | null;
  tempTraySlots: (number | null)[];
  onClose: () => void;
  onCutMeat: (
    updatedMeats: Meat[],
    newHalfMeats: Meat[],
    newCuttingSlots: (number | null)[],
    overflowMeatIds: number[]
  ) => void;
  onPlateMeat: (
    meatIdsToRemove: number[],
    scoreChange: number,
    resultMessage: string,
    messageType: string
  ) => void;
}

export default function CuttingScreen({
  meats,
  cuttingBoardSlots,
  currentOrder,
  tempTraySlots,
  onClose,
  onCutMeat,
  onPlateMeat,
}: CuttingScreenProps) {
  const handleCutMeat = () => {
    const cuttingMeats = cuttingBoardSlots
      .map((id) => (id !== null ? meats.find((m) => m.id === id) : null))
      .filter((m): m is Meat => m !== undefined);

    if (cuttingMeats.length === 0) {
      return;
    }

    const newHalfMeats: Meat[] = [];
    const updatedMeats = [...meats];

    // 각 고기를 isHalf: true로 변경하고 복제본 생성
    cuttingMeats.forEach((meat) => {
      // 기존 고기를 isHalf: true로 변경
      const meatIndex = updatedMeats.findIndex((m) => m.id === meat.id);
      if (meatIndex !== -1) {
        updatedMeats[meatIndex] = { ...updatedMeats[meatIndex], isHalf: true };
      }

      // 복제본 생성
      const halfMeat: Meat = {
        ...meat,
        id: Date.now() + Math.random(), // 고유 ID
        isHalf: true,
        isDragging: false,
      };

      newHalfMeats.push(halfMeat);
    });

    // 모든 반쪽 고기들 (기존 + 복제본)
    const allHalfMeats = [
      ...cuttingMeats.map((m) => m.id),
      ...newHalfMeats.map((m) => m.id),
    ];

    // 도마 슬롯에 배치 (최대 4개)
    const newCuttingSlots = Array(4).fill(null);
    const overflowMeatIds: number[] = [];

    allHalfMeats.forEach((meatId, index) => {
      if (index < 4) {
        newCuttingSlots[index] = meatId;
      } else {
        overflowMeatIds.push(meatId);
      }
    });

    onCutMeat(updatedMeats, newHalfMeats, newCuttingSlots, overflowMeatIds);
  };

  const handlePlateMeat = () => {
    const cuttingMeats = cuttingBoardSlots
      .map((id) => (id !== null ? meats.find((m) => m.id === id) : null))
      .filter((m): m is Meat => m !== undefined);

    if (cuttingMeats.length === 0) {
      return;
    }

    // 점수 계산
    let scoreForThisOrder = 0;
    let perfectCount = 0;
    let message = "";

    cuttingMeats.forEach((meat) => {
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
    const providedPieces = cuttingMeats.length;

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

    const meatIdsToRemove = cuttingMeats.map((m) => m.id);
    onPlateMeat(meatIdsToRemove, scoreForThisOrder, resultMessage, messageType);
  };

  return (
    <div className="cuttingScreen">
      <div className="cuttingBoardLarge">
        <div className="cuttingMeatDisplay">
          {Array.from({ length: 4 }).map((_, slotIndex) => {
            const meatId = cuttingBoardSlots[slotIndex];
            const meat =
              meatId !== null ? meats.find((m) => m.id === meatId) : null;

            return (
              <div
                key={slotIndex}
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
      <div className="cuttingControls">
        <button className="controlBtn" onClick={onClose}>
          ◀ 돌아가기
        </button>
        <button className="controlBtn" onClick={handleCutMeat}>
          🔪 썰기
        </button>
        <button className="controlBtn" onClick={handlePlateMeat}>
          🍽️ 플레이팅
        </button>
      </div>
    </div>
  );
}
