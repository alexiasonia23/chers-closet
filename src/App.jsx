import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import LoadingScreen from './components/LoadingScreen'
import PixelDissolve from './components/PixelDissolve'
import { playStartupJingle } from './utils/startupJingle'
import HomePage from './pages/HomePage'
import ClosetPage from './pages/ClosetPage'
import OutfitsPage from './pages/OutfitsPage'
import OutfitCreatorPage from './pages/OutfitCreatorPage'
import PackingPage from './pages/PackingPage'
import ScreensaverPage from './pages/ScreensaverPage'

const IDLE_MS = 30_000
const IDLE_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll']

function IdleWatcher() {
  const navigate = useNavigate()
  const location = useLocation()
  const timerRef = useRef(null)

  useEffect(() => {
    if (location.pathname === '/screensaver') return

    function reset() {
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => navigate('/screensaver'), IDLE_MS)
    }

    IDLE_EVENTS.forEach(e => window.addEventListener(e, reset, { passive: true }))
    reset()

    return () => {
      clearTimeout(timerRef.current)
      IDLE_EVENTS.forEach(e => window.removeEventListener(e, reset))
    }
  }, [location.pathname, navigate])

  return null
}

function App() {
  // 'loading' → 'dissolving' → 'done'
  const [phase, setPhase] = useState('loading')

  return (
    <BrowserRouter>
      {phase === 'loading' && (
        <LoadingScreen onComplete={() => { playStartupJingle(); setPhase('dissolving') }} />
      )}
      {phase === 'dissolving' && (
        <PixelDissolve onComplete={() => setPhase('done')} />
      )}
      {phase !== 'loading' && (
        <>
          <IdleWatcher />
          <Routes>
            <Route path="/"            element={<HomePage />} />
            <Route path="/closet"      element={<ClosetPage />} />
            <Route path="/outfits"     element={<OutfitsPage />} />
            <Route path="/create"      element={<OutfitCreatorPage />} />
            <Route path="/packing"     element={<PackingPage />} />
            <Route path="/screensaver" element={<ScreensaverPage />} />
          </Routes>
        </>
      )}
    </BrowserRouter>
  )
}

export default App
