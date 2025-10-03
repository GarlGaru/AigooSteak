import { createContext, useContext } from 'react';
import { type Meat } from '../types';

interface MeatContextType {
  onMeatFlip: (meatId: number) => void;
  hoveredMeatId: number | null;
  setHoveredMeatId: (id: number | null) => void;
  meats: Meat[];
}

export const MeatContext = createContext<MeatContextType | null>(null);

export const useMeatContext = () => {
  const context = useContext(MeatContext);
  if (!context) {
    throw new Error('useMeatContext must be used within MeatContext.Provider');
  }
  return context;
};
