import { type Meat, temperatureStates } from "../types";
import MeatComponent from "./Meat";

interface TempTrayProps {
  meats: Meat[];
  tempTraySlots: (number | null)[];
  onMeatDrop: (meatId: number | null, slotIndex: number) => void;
  onMeatUpdate: (meat: Meat) => void;
}

export default function TempTray({
  meats,
  tempTraySlots,
  onMeatDrop,
  onMeatUpdate,
}: TempTrayProps) {
  // 트레이에서 고기 냉각 로직
  const handleCool = (meat: Meat) => {
    const coolingTime = (meat.coolingTime || 0) + 1;

    const updatedMeat: Meat =
      coolingTime >= 200 // 200 ticks = 20초
        ? {
            ...meat,
            temperature: temperatureStates.COLD,
            coolingTime: coolingTime,
          }
        : {
            ...meat,
            coolingTime: coolingTime,
          };

    onMeatUpdate(updatedMeat);
  };

  const handleSlotDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleSlotDrop = (slotIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const meatIdStr = e.dataTransfer.getData("text/plain");
    const meatId = meatIdStr ? parseInt(meatIdStr) : null;

    onMeatDrop(meatId, slotIndex);
  };

  const meatCount = tempTraySlots.filter((id) => id !== null).length;

  return (
    <div className="tempTray">
      {Array.from({ length: 10 }).map((_, slotIndex) => {
        const meatId = tempTraySlots[slotIndex];
        const meat =
          meatId !== null ? meats.find((m) => m.id === meatId) : null;

        return (
          <div
            key={slotIndex}
            onDragOver={handleSlotDragOver}
            onDrop={handleSlotDrop(slotIndex)}
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
            }}
          >
            {meat && (
              <MeatComponent
                key={meat.id}
                meat={meat}
                onCool={() => handleCool(meat)}
              />
            )}
          </div>
        );
      })}
      {meatCount === 0 && (
        <span
          style={{
            color: "white",
            fontWeight: "bold",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          임시 트레이
        </span>
      )}
    </div>
  );
}
