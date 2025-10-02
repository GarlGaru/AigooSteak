import { useState, useRef, useEffect } from "react";
import { type Meat as MeatType, meatStates } from "../types";
import { useMeatContext } from "../contexts/MeatContext";

interface MeatProps {
  meat: MeatType;
  onCook?: () => void;
  onCool?: () => void;
  onDragStart?: (meat: MeatType) => void;
  onDragEnd?: () => void;
}

export default function MeatComponent({
  meat,
  onCook,
  onCool,
  onDragStart,
  onDragEnd,
}: MeatProps) {
  const { onMeatFlip, onMeatDelete } = useMeatContext();
  const [isFlipping, setIsFlipping] = useState(false);
  const [isLongPressing, setIsLongPressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const meatRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 조리 타이머 (불판에서만)
  useEffect(() => {
    if (!onCook) return;

    const interval = setInterval(() => {
      onCook();
    }, 1000);

    return () => clearInterval(interval);
  }, [onCook]);

  // 냉각 타이머 (임시 트레이에서만)
  useEffect(() => {
    if (!onCool) return;

    const interval = setInterval(() => {
      onCool();
    }, 1000);

    return () => clearInterval(interval);
  }, [onCool]);

  // 고기 상태에 따른 이미지 경로 결정 (현재 위쪽 면의 상태를 기준으로)
  const getMeatImage = () => {
    const isHalf = meat.isHalf || false;
    const halfSuffix = isHalf ? "-half" : "";

    // 애니메이션 중에는 현재 flipCount를 그대로 사용 (아직 업데이트되지 않음)
    const effectiveFlipCount = meat.flipCount;

    // 현재 뒤집기 횟수에 따라 위쪽 면 결정 (짝수: B면이 위, 홀수: A면이 위)
    // 처음에는 A면이 아래(익음), B면이 위(보임)
    const isTopSideA = effectiveFlipCount % 2 === 1;
    const topSideState = isTopSideA
      ? meat.sideAState || meatStates.RAW
      : meat.sideBState || meatStates.RAW;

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
    setIsFlipping(true);

    // 애니메이션 중간에 flipCount 업데이트 및 이미지 변경
    setTimeout(() => {
      onMeatFlip(meat);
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

    // 드래그 시작 시 길게 누르기 타이머 취소
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsLongPressing(false);

    setIsDragging(true);
    if (onDragStart) onDragStart(meat);
  };

  // 드래그 종료
  const handleDragEnd = () => {
    setIsDragging(false);
    if (onDragEnd) onDragEnd();
  };

  // 길게 누르기 시작
  const handleMouseDown = () => {
    setIsLongPressing(false);
    longPressTimer.current = setTimeout(() => {
      setIsLongPressing(true);
      onMeatDelete(meat);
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
        const effectiveFlipCount = meat.flipCount;
        const isTopSideA = effectiveFlipCount % 2 === 1;
        const topSideState = isTopSideA
          ? meat.sideAState || meatStates.RAW
          : meat.sideBState || meatStates.RAW;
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
          : `rotateY(${meat.flipCount % 2 === 1 ? "180deg" : "0deg"})`,
        transition: "transform 0.5s ease-in-out",
        opacity: 1, // 드래그 중에도 불투명하게 유지
      }}
      title={`고기 상태: A면=${meat.sideAState || "raw"}, B면=${
        meat.sideBState || "raw"
      }, 온도=${meat.temperature || "cold"}${meat.isHalf ? " (절반)" : ""}`}
    ></div>
  );
}
