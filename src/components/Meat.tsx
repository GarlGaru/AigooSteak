import { useState, useRef, useEffect } from "react";
import { type Meat as MeatType, meatStates, temperatureStates } from "../types";

interface MeatProps {
  meat: MeatType;
  onDragStart: (meat: MeatType) => void;
  onDragEnd: () => void;
  onFlip: (meat: MeatType) => void;
  onDelete: (meat: MeatType) => void;
  onStateChange: (meat: MeatType) => void;
  isDragging?: boolean;
}

export default function MeatComponent({
  meat,
  onDragStart,
  onDragEnd,
  onFlip,
  onDelete,
  onStateChange,
  isDragging = false,
}: MeatProps) {
  const [isFlipping, setIsFlipping] = useState(false);
  const [isLongPressing, setIsLongPressing] = useState(false);
  const [localMeat, setLocalMeat] = useState<MeatType>(meat);
  const meatRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  // props가 변경되면 로컬 상태 업데이트
  useEffect(() => {
    setLocalMeat(meat);
  }, [meat]);

  // 조리 및 상태 변화 로직
  useEffect(() => {
    const interval = setInterval(() => {
      setLocalMeat((prev) => {
        let updated = { ...prev };
        let hasChanged = false;

        // 불판에 있는 고기만 조리
        if (prev.location === "grill") {
          const newCookingTime = prev.cookingTime + 1;
          const isBottomSideA = prev.flipCount % 2 === 0;

          const newSideACookingTime = isBottomSideA
            ? (prev.sideACookingTime || 0) + 1
            : prev.sideACookingTime || 0;
          const newSideBCookingTime = !isBottomSideA
            ? (prev.sideBCookingTime || 0) + 1
            : prev.sideBCookingTime || 0;

          let sideAState = prev.sideAState || meatStates.RAW;
          let sideBState = prev.sideBState || meatStates.RAW;

          const newContinuousCookingTime = (prev.continuousCookingTime || 0) + 1;

          // 현재 불판에 닿는 면만 상태 업데이트
          if (isBottomSideA) {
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

          updated = {
            ...updated,
            cookingTime: newCookingTime,
            sideACookingTime: newSideACookingTime,
            sideBCookingTime: newSideBCookingTime,
            sideAState: sideAState,
            sideBState: sideBState,
            continuousCookingTime: newContinuousCookingTime,
          };
          hasChanged = true;
        }

        // 임시 트레이에 있는 고기는 시간에 따라 식음
        if (prev.location === "tempTray") {
          const coolingTime = (prev.coolingTime || 0) + 1;
          if (coolingTime >= 20) {
            updated = {
              ...updated,
              temperature: temperatureStates.COLD,
              coolingTime: coolingTime,
            };
            hasChanged = true;
          } else {
            updated = {
              ...updated,
              coolingTime: coolingTime,
            };
            hasChanged = true;
          }
        }

        // 상태가 변경되었으면 부모에게 알림
        if (hasChanged) {
          onStateChange(updated);
        }

        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onStateChange]);

  // 고기 상태에 따른 이미지 경로 결정 (현재 위쪽 면의 상태를 기준으로)
  const getMeatImage = () => {
    const currentMeat = localMeat;
    const isHalf = currentMeat.isHalf || false;
    const halfSuffix = isHalf ? "-half" : "";

    // 애니메이션 중에는 현재 flipCount를 그대로 사용 (아직 업데이트되지 않음)
    const effectiveFlipCount = currentMeat.flipCount;

    // 현재 뒤집기 횟수에 따라 위쪽 면 결정 (짝수: B면이 위, 홀수: A면이 위)
    // 처음에는 A면이 아래(익음), B면이 위(보임)
    const isTopSideA = effectiveFlipCount % 2 === 1;
    const topSideState = isTopSideA
      ? currentMeat.sideAState || meatStates.RAW
      : currentMeat.sideBState || meatStates.RAW;

    switch (topSideState) {
      case meatStates.RAW:
        return `/raw${halfSuffix}.png`;
      case meatStates.SEARED: // 초벌
      case meatStates.PERFECT: // 익음
        return `/well${halfSuffix}.png`;
      case meatStates.BURNT:
        return `/burnt${halfSuffix}.png`;
      default:
        return `/raw${halfSuffix}.png`;
    }
  };

  // 고기 뒤집기 애니메이션
  const handleFlip = () => {
    console.log(
      `뒤집기 시도: sideAState=${meat.sideAState}, sideBState=${meat.sideBState}, flipCount=${meat.flipCount}`
    );

    // 모든 상태에서 뒤집기 가능
    console.log("뒤집기 가능");
    setIsFlipping(true);

    // 애니메이션 중간에 flipCount 업데이트 및 이미지 변경
    setTimeout(() => {
      onFlip(meat);
      setIsFlipping(false);
    }, 250);
  };

  // 드래그 시작
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", meat.id.toString());

    // 빈 투명한 이미지를 드래그 이미지로 설정하여 기본 드래그 미리보기 제거
    const emptyImg = new Image();
    emptyImg.src =
      "data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=";
    e.dataTransfer.setDragImage(emptyImg, 0, 0);

    onDragStart(meat);
  };

  // 드래그 종료
  const handleDragEnd = () => {
    onDragEnd();
  };

  // 길게 누르기 시작
  const handleMouseDown = () => {
    setIsLongPressing(false);
    longPressTimer.current = setTimeout(() => {
      setIsLongPressing(true);
      onDelete(meat);
    }, 1000); // 1초 동안 누르면 폐기
  };

  // 길게 누르기 취소
  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }

    // 길게 누르지 않았으면 뒤집기
    if (!isLongPressing) {
      handleFlip();
    }
    setIsLongPressing(false);
  };

  // 마우스가 벗어나면 길게 누르기 취소
  const handleMouseLeave = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsLongPressing(false);
  };


  return (
    <div
      ref={meatRef}
      className={`meat ${(() => {
        // 현재 위쪽 면의 상태를 클래스명으로 사용
        const effectiveFlipCount = localMeat.flipCount;
        const isTopSideA = effectiveFlipCount % 2 === 1;
        const topSideState = isTopSideA
          ? localMeat.sideAState || meatStates.RAW
          : localMeat.sideBState || meatStates.RAW;
        return topSideState;
      })()} ${isDragging ? "dragging" : ""} ${isFlipping ? "flipping" : ""} ${
        isLongPressing ? "long-pressing" : ""
      }`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={{
        backgroundImage: `url(${getMeatImage()})`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        cursor: "pointer", // 모든 상태에서 뒤집기 가능
        transform: isFlipping
          ? "rotateY(180deg)"
          : `rotateY(${localMeat.flipCount % 2 === 1 ? "180deg" : "0deg"})`,
        transition: "transform 0.5s ease-in-out",
        opacity: 1, // 드래그 중에도 불투명하게 유지
      }}
      title={`고기 상태: A면=${localMeat.sideAState || "raw"}, B면=${
        localMeat.sideBState || "raw"
      }, 온도=${localMeat.temperature || "cold"}${localMeat.isHalf ? " (절반)" : ""}`}
    ></div>
  );
}
