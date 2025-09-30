import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import StartScreen from './components/StartScreen.tsx'

export default function Main() {
  const [currentScreen, setCurrentScreen] = useState<'start' | 'game'>('start')

  const startGame = () => {
    setCurrentScreen('game')
  }

  return (
    <>
      {currentScreen === 'start' ? (
        <StartScreen onStartGame={startGame} />
      ) : (
        <App />
      )}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<Main />)
