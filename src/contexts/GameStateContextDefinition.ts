import { createContext } from 'react';
import { type GameState, type Meat } from '../types';

export interface GameStateContextType {
  gameState: GameState;
  meats: Meat[];

  // 슬롯 이동
  moveToGrill: (meatId: number | null, slotIndex: number) => void;
  moveToTray: (meatId: number | null, slotIndex: number) => void;
  moveToCuttingBoard: (meatId: number | null, slotIndex: number) => void;
  moveToPlating: (meatId: number | null, slotIndex: number) => void;
  moveToFridge: (meatId: number) => void;

  // 고기 관리
  updateMeat: (meat: Meat) => void;
  deleteMeat: (meatId: number) => void;

  // 게임 관리
  startGame: () => void;
  generateOrder: () => void;

  // 도마/플레이팅
  updateCuttingState: (
    updatedMeats: Meat[],
    newHalfMeats: Meat[],
    newCuttingSlots: (number | null)[],
    overflowMeatIds: number[]
  ) => void;
  plateMeat: (
    meatIdsToRemove: number[],
    scoreChange: number
  ) => void;
}

export const GameStateContext = createContext<GameStateContextType | undefined>(undefined);
