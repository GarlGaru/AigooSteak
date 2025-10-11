import { useState, useRef, useEffect } from "react";
import { type Meat as MeatType, meatStates } from "../types";
import { useMeatContext } from "../contexts/MeatContext";
import { useGameState } from "../hooks/useGameState";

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
  const { setHoveredMeatId } = useMeatContext();
  const { updateMeat } = useGameState();
  const [isFlipping, setIsFlipping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const meatRef = useRef<HTMLDivElement>(null);

  // 조리 타이머 (불판에서만)
  useEffect(() => {
    if (!onCook) return;

    const interval = setInterval(() => {
      onCook();
    }, 100);

    return () => clearInterval(interval);
  }, [onCook]);

  // 냉각 타이머 (임시 트레이에서만)
  useEffect(() => {
    if (!onCool) return;

    const interval = setInterval(() => {
      onCool();
    }, 100);

    return () => clearInterval(interval);
  }, [onCool]);

  // 고기 상태에 따른 이미지 경로 결정 (현재 위쪽 면의 상태를 기준으로)
  const getMeatImage = () => {
    // meatSize에 따라 suffix 결정
    const meatSize = meat.meatSize || 'Whole';
    let sizeSuffix = "";

    if (meatSize === 'HalfA') {
      sizeSuffix = "-half-A";
    } else if (meatSize === 'HalfB') {
      sizeSuffix = "-half-B";
    }
    // Whole이면 suffix 없음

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
        return `/raw${sizeSuffix}.png`;
      case meatStates.SEARED: // 초벌
      case meatStates.PERFECT: // 익음
        return `/well${sizeSuffix}.png`;
      case meatStates.BURNT:
        return `/burnt${sizeSuffix}.png`;
      default:
        return `/raw${sizeSuffix}.png`;
    }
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

    setIsDragging(true);
    if (onDragStart) onDragStart(meat);
  };

  // 드래그 종료
  const handleDragEnd = () => {
    setIsDragging(false);
    if (onDragEnd) onDragEnd();
  };

  // 클릭 시 뒤집기
  const handleClick = () => {
    setIsFlipping(true);

    // 애니메이션 중간에 flipCount 업데이트 및 이미지 변경
    setTimeout(() => {
      updateMeat({
        ...meat,
        flipCount: meat.flipCount + 1,
        continuousCookingTime: 0,
      });
      setIsFlipping(false);
    }, 250);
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
      })()} ${isDragging ? "dragging" : ""} ${isFlipping ? "flipping" : ""}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onMouseEnter={() => setHoveredMeatId(meat.id)}
      onMouseLeave={() => setHoveredMeatId(null)}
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
    ></div>
  );
}
