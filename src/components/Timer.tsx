import { useState, useEffect, useRef } from 'react'

interface SingleTimerProps {
  timerIndex: number
}

function SingleTimer({ timerIndex }: SingleTimerProps) {
  const [time, setTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const handleClick = () => {
    if (isRunning) {
      // 타이머 정지
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      setIsRunning(false)
      setTime(0)
    } else {
      // 타이머 시작
      setTime(0)
      setIsRunning(true)
      intervalRef.current = window.setInterval(() => {
        setTime(prev => prev + 1)
      }, 1000)
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  return (
    <div
      className="timer"
      onClick={handleClick}
    >
      <span>타이머 {timerIndex + 1}</span>
      <div className="timerDisplay">
        {Math.floor(time / 60)}:
        {(time % 60).toString().padStart(2, '0')}
      </div>
    </div>
  )
}

export default function Timer() {
  return (
    <div className="timerArea">
      <SingleTimer timerIndex={0} />
      <SingleTimer timerIndex={1} />
    </div>
  )
}
