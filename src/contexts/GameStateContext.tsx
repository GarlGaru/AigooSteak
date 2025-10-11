import { useReducer, useCallback, type ReactNode } from 'react';
import { type GameState, type Meat, meatStates, temperatureStates, orderTypes, createMeat } from '../types';
import { GameStateContext } from './GameStateContextDefinition';

type GameAction =
  | { type: 'START_GAME' }
  | { type: 'GENERATE_ORDER'; payload: { order: typeof orderTypes[0]; orderCount: number } }
  | { type: 'MOVE_TO_GRILL'; payload: { meatId: number | null; slotIndex: number; newMeat?: Meat } }
  | { type: 'MOVE_TO_TRAY'; payload: { meatId: number | null; slotIndex: number; newMeat?: Meat } }
  | { type: 'MOVE_TO_CUTTING_BOARD'; payload: { meatId: number | null; slotIndex: number; newMeat?: Meat } }
  | { type: 'MOVE_TO_PLATING'; payload: { meatId: number | null; slotIndex: number } }
  | { type: 'MOVE_TO_FRIDGE'; payload: { meatId: number } }
  | { type: 'UPDATE_MEAT'; payload: { meat: Meat } }
  | { type: 'DELETE_MEAT'; payload: { meatId: number } }
  | { type: 'UPDATE_CUTTING_STATE'; payload: { updatedMeats: Meat[]; newHalfMeats: Meat[]; newCuttingSlots: (number | null)[]; overflowMeatIds: number[] } }
  | { type: 'PLATE_MEAT'; payload: { meatIdsToRemove: number[]; scoreChange: number } };

const initialState: GameState = {
  score: 0,
  currentOrder: null,
  orderCount: 0,
  meats: [],
  grillSlots: Array(9).fill(null),
  tempTraySlots: Array(10).fill(null),
  cuttingBoardSlots: Array(4).fill(null),
  platingSlots: Array(4).fill(null),
  isGameActive: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return { ...state, isGameActive: true };

    case 'GENERATE_ORDER':
      return {
        ...state,
        currentOrder: action.payload.order,
        orderCount: action.payload.orderCount,
      };

    case 'MOVE_TO_GRILL': {
      const { meatId, slotIndex, newMeat } = action.payload;

      // 슬롯이 이미 차있으면 무시
      if (state.grillSlots[slotIndex] !== null) {
        return state;
      }

      const newGrillSlots = [...state.grillSlots];

      // 새 고기 생성
      if (meatId === null && newMeat) {
        newGrillSlots[slotIndex] = newMeat.id;

        return {
          ...state,
          meats: [...state.meats, { ...newMeat, temperature: temperatureStates.HOT }],
          grillSlots: newGrillSlots,
          tempTraySlots: state.tempTraySlots.map((id) => id === meatId ? null : id),
          cuttingBoardSlots: state.cuttingBoardSlots.map((id) => (meatId !== null && (id === meatId || id === -meatId)) ? null : id),
          platingSlots: state.platingSlots.map((id) => id === meatId ? null : id),
        };
      }

      // 기존 고기 이동
      const oldSlotIndex = newGrillSlots.findIndex(id => id === meatId);
      if (oldSlotIndex !== -1) {
        newGrillSlots[oldSlotIndex] = null;
      }
      newGrillSlots[slotIndex] = meatId;

      return {
        ...state,
        meats: state.meats.map((m) =>
          m.id === meatId ? { ...m, temperature: temperatureStates.HOT } : m
        ),
        grillSlots: newGrillSlots,
        tempTraySlots: state.tempTraySlots.map((id) => id === meatId ? null : id),
        cuttingBoardSlots: state.cuttingBoardSlots.map((id) => (meatId !== null && (id === meatId || id === -meatId)) ? null : id),
        platingSlots: state.platingSlots.map((id) => id === meatId ? null : id),
      };
    }

    case 'MOVE_TO_TRAY': {
      const { meatId, slotIndex, newMeat } = action.payload;

      if (state.tempTraySlots[slotIndex] !== null) {
        return state;
      }

      const newTraySlots = [...state.tempTraySlots];

      // 새 고기 생성
      if (meatId === null && newMeat) {
        newTraySlots[slotIndex] = newMeat.id;

        return {
          ...state,
          meats: [...state.meats, newMeat],
          tempTraySlots: newTraySlots,
        };
      }

      // 기존 고기 이동
      const oldSlotIndex = newTraySlots.findIndex(id => id === meatId);
      if (oldSlotIndex !== -1) {
        newTraySlots[oldSlotIndex] = null;
      }
      newTraySlots[slotIndex] = meatId;

      return {
        ...state,
        meats: state.meats.map((m) =>
          m.id === meatId ? { ...m, coolingTime: 0, continuousCookingTime: 0 } : m
        ),
        tempTraySlots: newTraySlots,
        grillSlots: state.grillSlots.map((id) => id === meatId ? null : id),
        cuttingBoardSlots: state.cuttingBoardSlots.map((id) => (meatId !== null && (id === meatId || id === -meatId)) ? null : id),
        platingSlots: state.platingSlots.map((id) => id === meatId ? null : id),
      };
    }

    case 'MOVE_TO_CUTTING_BOARD': {
      const { meatId, slotIndex, newMeat } = action.payload;

      // 이동하려는 고기 찾기
      const meat = meatId !== null
        ? state.meats.find(m => m.id === meatId)
        : newMeat;

      if (!meat) return state;

      const meatSize = meat.meatSize || 'Whole';
      const newCuttingSlots = [...state.cuttingBoardSlots];

      // 기존 위치에서 제거 (이동하는 경우)
      if (meatId !== null) {
        for (let i = 0; i < newCuttingSlots.length; i++) {
          if (newCuttingSlots[i] === meatId || newCuttingSlots[i] === -meatId) {
            newCuttingSlots[i] = null;
          }
        }
      }

      if (meatSize === 'Whole') {
        // Whole은 0번 또는 2번(짝수 슬롯)에만 배치
        let targetSlot: number;

        if (slotIndex === 0 || slotIndex === 1) {
          targetSlot = 0;
        } else if (slotIndex === 2 || slotIndex === 3) {
          targetSlot = 2;
        } else {
          return state; // 잘못된 위치
        }

        const nextSlot = targetSlot + 1;

        // 두 슬롯이 모두 비어있어야 함
        if (newCuttingSlots[targetSlot] !== null || newCuttingSlots[nextSlot] !== null) {
          return state;
        }

        newCuttingSlots[targetSlot] = meat.id;      // 실제 고기
        newCuttingSlots[nextSlot] = -meat.id;       // 보조 슬롯 (음수)
      } else {
        // Half는 양수 슬롯에만 배치 가능 (음수 슬롯은 불가)
        if (newCuttingSlots[slotIndex] !== null) {
          return state;
        }
        newCuttingSlots[slotIndex] = meat.id;
      }

      // 새 고기 생성
      if (meatId === null && newMeat) {
        return {
          ...state,
          meats: [...state.meats, newMeat],
          cuttingBoardSlots: newCuttingSlots,
        };
      }
      
      return {
        ...state,
        meats: state.meats.map((m) =>
          m.id === meatId ? { ...m, coolingTime: 0, continuousCookingTime: 0 } : m
        ),
        cuttingBoardSlots: newCuttingSlots,
        grillSlots: state.grillSlots.map((id) => id === meatId ? null : id),
        tempTraySlots: state.tempTraySlots.map((id) => id === meatId ? null : id),
        platingSlots: state.platingSlots.map((id) => id === meatId ? null : id),
      };
    }

    case 'MOVE_TO_PLATING': {
      const { meatId, slotIndex } = action.payload;

      if (state.platingSlots[slotIndex] !== null) {
        return state;
      }

      const newPlatingSlots = [...state.platingSlots];

      // 기존 고기 이동
      const oldSlotIndex = newPlatingSlots.findIndex(id => id === meatId);
      if (oldSlotIndex !== -1) {
        newPlatingSlots[oldSlotIndex] = null;
      }
      newPlatingSlots[slotIndex] = meatId;

      return {
        ...state,
        platingSlots: newPlatingSlots,
        cuttingBoardSlots: state.cuttingBoardSlots.map((id) => (meatId !== null && (id === meatId || id === -meatId)) ? null : id),
        tempTraySlots: state.tempTraySlots.map((id) => id === meatId ? null : id),
      };
    }

    case 'MOVE_TO_FRIDGE': {
      const { meatId } = action.payload;
      const meat = state.meats.find((m) => m.id === meatId);

      if (!meat) return state;

      // 양면 모두 날것이고 조리시간이 0이면 삭제
      if (
        meat.sideAState === meatStates.RAW &&
        meat.sideBState === meatStates.RAW &&
        meat.cookingTime === 0
      ) {
        return {
          ...state,
          meats: state.meats.filter((m) => m.id !== meatId),
          grillSlots: state.grillSlots.map((id) => id === meatId ? null : id),
          tempTraySlots: state.tempTraySlots.map((id) => id === meatId ? null : id),
          cuttingBoardSlots: state.cuttingBoardSlots.map((id) => id === meatId ? null : id),
        };
      }

      return state;
    }

    case 'UPDATE_MEAT':
      return {
        ...state,
        meats: state.meats.map((m) =>
          m.id === action.payload.meat.id ? action.payload.meat : m
        ),
      };

    case 'DELETE_MEAT':
      return {
        ...state,
        meats: state.meats.filter((m) => m.id !== action.payload.meatId),
        grillSlots: state.grillSlots.map((id) => id === action.payload.meatId ? null : id),
        tempTraySlots: state.tempTraySlots.map((id) => id === action.payload.meatId ? null : id),
        cuttingBoardSlots: state.cuttingBoardSlots.map((id) => id === action.payload.meatId ? null : id),
        platingSlots: state.platingSlots.map((id) => id === action.payload.meatId ? null : id),
      };

    case 'UPDATE_CUTTING_STATE': {
      const { updatedMeats, newHalfMeats, newCuttingSlots, overflowMeatIds } = action.payload;
      const newTempTraySlots = [...state.tempTraySlots];

      overflowMeatIds.forEach(meatId => {
        const emptySlotIndex = newTempTraySlots.findIndex(id => id === null);
        if (emptySlotIndex !== -1) {
          newTempTraySlots[emptySlotIndex] = meatId;
        }
      });

      return {
        ...state,
        meats: [...updatedMeats, ...newHalfMeats],
        cuttingBoardSlots: newCuttingSlots,
        tempTraySlots: newTempTraySlots,
      };
    }

    case 'PLATE_MEAT':
      return {
        ...state,
        score: state.score + action.payload.scoreChange,
        meats: state.meats.filter((m) => !action.payload.meatIdsToRemove.includes(m.id)),
        platingSlots: Array(4).fill(null),
      };

    default:
      return state;
  }
}

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialState);

  const moveToGrill = useCallback((meatId: number | null, slotIndex: number) => {
    const newMeat = meatId === null ? createMeat() : undefined;
    dispatch({ type: 'MOVE_TO_GRILL', payload: { meatId, slotIndex, newMeat } });
  }, []);

  const moveToTray = useCallback((meatId: number | null, slotIndex: number) => {
    const newMeat = meatId === null ? createMeat() : undefined;
    dispatch({ type: 'MOVE_TO_TRAY', payload: { meatId, slotIndex, newMeat } });
  }, []);

  const moveToCuttingBoard = useCallback((meatId: number | null, slotIndex: number) => {
    const newMeat = meatId === null ? createMeat() : undefined;
    dispatch({ type: 'MOVE_TO_CUTTING_BOARD', payload: { meatId, slotIndex, newMeat } });
  }, []);

  const moveToPlating = useCallback((meatId: number | null, slotIndex: number) => {
    dispatch({ type: 'MOVE_TO_PLATING', payload: { meatId, slotIndex } });
  }, []);

  const moveToFridge = useCallback((meatId: number) => {
    dispatch({ type: 'MOVE_TO_FRIDGE', payload: { meatId } });
  }, []);

  const updateMeat = useCallback((meat: Meat) => {
    dispatch({ type: 'UPDATE_MEAT', payload: { meat } });
  }, []);

  const deleteMeat = useCallback((meatId: number) => {
    dispatch({ type: 'DELETE_MEAT', payload: { meatId } });
  }, []);

  const startGame = useCallback(() => {
    dispatch({ type: 'START_GAME' });
  }, []);

  const generateOrder = useCallback(() => {
    const randomOrder = orderTypes[Math.floor(Math.random() * orderTypes.length)];
    dispatch({
      type: 'GENERATE_ORDER',
      payload: { order: randomOrder, orderCount: gameState.orderCount + 1 }
    });
  }, [gameState.orderCount]);

  const updateCuttingState = useCallback((
    updatedMeats: Meat[],
    newHalfMeats: Meat[],
    newCuttingSlots: (number | null)[],
    overflowMeatIds: number[]
  ) => {
    dispatch({
      type: 'UPDATE_CUTTING_STATE',
      payload: { updatedMeats, newHalfMeats, newCuttingSlots, overflowMeatIds }
    });
  }, []);

  const plateMeat = useCallback((meatIdsToRemove: number[], scoreChange: number) => {
    dispatch({ type: 'PLATE_MEAT', payload: { meatIdsToRemove, scoreChange } });
  }, []);

  const value = {
    gameState,
    meats: gameState.meats,
    moveToGrill,
    moveToTray,
    moveToCuttingBoard,
    moveToPlating,
    moveToFridge,
    updateMeat,
    deleteMeat,
    startGame,
    generateOrder,
    updateCuttingState,
    plateMeat,
  };

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}
