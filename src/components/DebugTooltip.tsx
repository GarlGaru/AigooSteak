import { createPortal } from "react-dom";
import { useState, useEffect } from "react";
import { useMeatContext } from "../contexts/MeatContext";

export default function DebugTooltip() {
  const { hoveredMeatId, meats } = useMeatContext();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // 전역 마우스 이벤트 리스너
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // dev 환경이 아니거나 hover된 고기가 없으면 렌더링하지 않음
  if (!import.meta.env.DEV || hoveredMeatId === null) return null;

  // ID로 최신 고기 정보 찾기
  const hoveredMeat = meats.find(m => m.id === hoveredMeatId);
  if (!hoveredMeat) return null;

  return createPortal(
    <div
      style={{
        position: "fixed",
        top: `${mousePos.y + 15}px`,
        left: `${mousePos.x + 15}px`,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        color: "white",
        padding: "8px 12px",
        borderRadius: "4px",
        fontSize: "11px",
        whiteSpace: "nowrap",
        pointerEvents: "none",
        zIndex: 10000,
        fontFamily: "monospace",
      }}
    >
      <div>ID: {hoveredMeat.id}</div>
      <div>A면: {hoveredMeat.sideAState || "raw"} ({((hoveredMeat.sideACookingTime || 0) / 10).toFixed(1)}s)</div>
      <div>B면: {hoveredMeat.sideBState || "raw"} ({((hoveredMeat.sideBCookingTime || 0) / 10).toFixed(1)}s)</div>
      <div>온도: {hoveredMeat.temperature || "cold"}</div>
      <div>총 굽기: {((hoveredMeat.cookingTime || 0) / 10).toFixed(1)}s</div>
      <div>연속 굽기: {((hoveredMeat.continuousCookingTime || 0) / 10).toFixed(1)}s</div>
    </div>,
    document.body
  );
}
