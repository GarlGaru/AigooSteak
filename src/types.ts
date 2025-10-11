// 게임 상태 타입 정의
export interface GameState {
  score: number
  currentOrder: Order | null
  orderCount: number
  meats: Meat[]
  grillSlots: (number | null)[]  // 불판 슬롯 (9개) - 고기 ID 저장
  tempTraySlots: (number | null)[]  // 임시 트레이 슬롯 (10개) - 고기 ID 저장
  cuttingBoardSlots: (number | null)[]  // 도마 슬롯 (4개) - 고기 ID 저장
  platingSlots: (number | null)[]  // 플레이팅 슬롯 (4개) - 고기 ID 저장
  isGameActive: boolean
}

export interface Order {
  name: string
  pieces: number
}

export interface Meat {
  id: number
  cookingTime: number
  isHalf: boolean
  flipCount: number
  sideCookingTime: number
  coolingTime?: number
  sideACookingTime?: number // A면 조리 시간
  sideBCookingTime?: number // B면 조리 시간
  sideAState?: string // A면 익힘 상태
  sideBState?: string // B면 익힘 상태
  temperature?: string // 온도 상태 (cold/hot)
  continuousCookingTime?: number // 연속 조리 시간 (한번에 조리되는 시간)
  isDragging?: boolean
  meatSize?: 'Whole' | 'HalfA' | 'HalfB' // 고기 크기 (기본값 'Whole')
}

// 주문 타입
export const orderTypes: Order[] = [
  { name: '일반', pieces: 1 },
  { name: '특', pieces: 1.5 },
  { name: '특대', pieces: 2 }
]

// 고기 익힘 상태
export const meatStates = {
  RAW: 'raw',
  SEARED: 'seared', // 초벌
  PERFECT: 'perfect', // 익음
  BURNT: 'burnt'
}

// 고기 온도 상태
export const temperatureStates = {
  COLD: 'cold', // 차가움 (기본값)
  HOT: 'hot'    // 뜨거움
}

// 고기 생성 팩토리 함수
export const createMeat = (): Meat => ({
  id: Date.now(),
  cookingTime: 0,
  isHalf: false,
  flipCount: 0,
  sideCookingTime: 0,
  coolingTime: 0,
  sideACookingTime: 0,
  sideBCookingTime: 0,
  sideAState: meatStates.RAW,
  sideBState: meatStates.RAW,
  temperature: temperatureStates.COLD,
  continuousCookingTime: 0,
  isDragging: false,
  meatSize: 'Whole',
})
