import { useEffect } from 'react'
import hangerSrc from '../assets/icons/hanger.png'

const SIZE = 130
const CELL = 148
const ROWS = 8
const COLS = 10

export default function LoadingScreen({ onComplete }) {
  useEffect(() => {
    const t = setTimeout(onComplete, 2500)
    return () => clearTimeout(t)
  }, [onComplete])

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        backgroundColor: '#aecfc7',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {Array.from({ length: ROWS }).map((_, row) => {
        const isOffsetRow = row % 2 === 1
        return (
          <div
            key={row}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              marginLeft: isOffsetRow ? '-80px' : '0px',
            }}
          >
            {Array.from({ length: COLS + (isOffsetRow ? 1 : 0) }).map((_, col) => {
              const size = SIZE
              return (
                <div
                  key={col}
                  style={{ width: CELL, flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                >
                  <img
                    src={hangerSrc}
                    alt=""
                    style={{
                      width: size,
                      height: 'auto',
                      animation: `hangerSway 800ms ease-in-out infinite ${col % 2 === 0 ? 'alternate' : 'alternate-reverse'}`,
                    }}
                  />
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
