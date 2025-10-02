import { type Order } from "../types";

interface OrderDisplayProps {
  currentOrder: Order | null;
  orderCount: number;
}

export default function OrderDisplay({
  currentOrder,
  orderCount,
}: OrderDisplayProps) {
  if (!currentOrder) return null;

  return (
    <div className="orderDisplay">
      주문 #{orderCount}: {currentOrder.name} 스테이크 ({currentOrder.pieces}장)
    </div>
  );
}
