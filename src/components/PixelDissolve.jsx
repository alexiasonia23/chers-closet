import { useEffect, useMemo } from 'react'

const COLS = 24
const ROWS = 14
const MAX_DELAY = 800     // ms — last tile starts fading at this point
const TILE_DURATION = 200 // ms — how long each tile takes to fade

export default function PixelDissolve({ onComplete }) {
  const delays = useMemo(
    () => Array.from({ length: COLS * ROWS }, () => Math.random() * MAX_DELAY),
    []
  )

  useEffect(() => {
    const t = setTimeout(onComplete, MAX_DELAY + TILE_DURATION + 100)
    return () => clearTimeout(t)
  }, [onComplete])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 49,
        display: 'grid',
        gridTemplateColumns: `repeat(${COLS}, 1fr)`,
        gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        pointerEvents: 'none',
      }}
    >
      {delays.map((delay, i) => (
        <div
          key={i}
          style={{
            backgroundColor: '#aecfc7',
            animation: `tileDissolve ${TILE_DURATION}ms ease-in ${delay}ms forwards`,
          }}
        />
      ))}
    </div>
  )
}
