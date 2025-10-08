import { useState, useEffect, useRef } from "react";
import { useMeatContext } from "../contexts/MeatContext";

export default function DebugTooltip() {
  const { hoveredMeatId, meats } = useMeatContext();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handlerRef = useRef<((e: MouseEvent) => void) | null>(null);

  // passive 이벤트 리스너 사용
  useEffect(() => {
    handlerRef.current = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const handler = (e: MouseEvent) => handlerRef.current?.(e);

    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  // dev 환경이 아니거나 hover된 고기가 없으면 숨김 (display: none)
  const shouldShow = import.meta.env.DEV && hoveredMeatId !== null;

  // ID로 최신 고기 정보 찾기
  const hoveredMeat = shouldShow ? meats.find(m => m.id === hoveredMeatId) : null;

  return (
    <div
      style={{
        display: shouldShow && hoveredMeat ? "block" : "none",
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
      {hoveredMeat && (
        <>
          <div>ID: {hoveredMeat.id}</div>
          <div>A면: {hoveredMeat.sideAState || "raw"} ({((hoveredMeat.sideACookingTime || 0) / 10).toFixed(1)}s)</div>
          <div>B면: {hoveredMeat.sideBState || "raw"} ({((hoveredMeat.sideBCookingTime || 0) / 10).toFixed(1)}s)</div>
          <div>온도: {hoveredMeat.temperature || "cold"}</div>
          <div>총 굽기: {((hoveredMeat.cookingTime || 0) / 10).toFixed(1)}s</div>
          <div>연속 굽기: {((hoveredMeat.continuousCookingTime || 0) / 10).toFixed(1)}s</div>
        </>
      )}
    </div>
  );
}
