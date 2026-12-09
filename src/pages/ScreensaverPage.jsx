import { useState, useEffect, useRef, useMemo, useReducer } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { illustrationMap } from '../data/illustrations'

// ── Colour sort order ─────────────────────────────────────────────────────────
const COLOR_ORDER = {
  white: 0, cream: 1, nude: 2, beige: 3, tan: 4, camel: 5,
  gold: 6, mustard: 7, yellow: 8,
  orange: 9, rust: 10,
  red: 11, burgundy: 12, berry: 13,
  pink: 14, mauve: 15, purple: 16,
  'light blue': 17, blue: 18, denim: 19, navy: 20,
  sage: 21, green: 22, 'dark green': 23, 'forest green': 24,
  brown: 25, charcoal: 26, gray: 27, black: 28,
  plaid: 29, snake: 30, tortoise: 31,
}

// ── Constants ─────────────────────────────────────────────────────────────────
const EXCLUDED = new Set(['shoes', 'accessory'])
const ITEM_W   = 320              // base image width at full (front) scale
const ITEM_H   = ITEM_W * 1.5    // 1050:1575 = 2:3 aspect ratio
const TOP_PAD  = 0.12             // fraction of image height that is transparent at top
const WINDOW   = 30               // items visible on-screen at once
const SPEED    = 0.35 / 1000     // items per millisecond (0.35 items/second)
const N_RAIL   = 600              // rail path smoothness

// ── Helpers ───────────────────────────────────────────────────────────────────
function colorKey(item) {
  return COLOR_ORDER[(item.colors?.[0] ?? '').toLowerCase()] ?? 99
}

function getImgSrc(item) {
  if (!item.imageURL) return null
  if (item.imageURL.startsWith('data:')) return item.imageURL
  return illustrationMap[item.imageURL] ?? null
}

// ── ScreensaverPage ───────────────────────────────────────────────────────────
export default function ScreensaverPage() {
  const navigate = useNavigate()
  const { items } = useCloset()

  const W = window.innerWidth
  const H = window.innerHeight

  // Helix geometry — same fixed structure as before; items flow through it
  const cx     = W / 2
  const rx     = W * 0.42
  const ry     = rx * 0.11
  const startY = -H * 0.08   // helix starts above the viewport
  const step   = H * 0.54    // vertical descent per revolution
  const TOTAL  = 4 * Math.PI // 2 full revolutions

  // ── Animation ─────────────────────────────────────────────────────────────
  // scrollRef holds the continuous "items passed" count.
  // We drive re-renders via a reducer rather than useState to avoid stale closures.
  const scrollRef = useRef(0)
  const lastRef   = useRef(null)
  const [, tick]  = useReducer(n => n + 1, 0)

  useEffect(() => {
    let id
    function frame(now) {
      if (lastRef.current !== null) {
        scrollRef.current += (now - lastRef.current) * SPEED
      }
      lastRef.current = now
      tick()
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [])

  // ── Filter + colour-sort items (stable across frames) ─────────────────────
  const sortedItems = useMemo(() =>
    items
      .filter(i => !EXCLUDED.has(i.category) && !i.archived)
      .sort((a, b) => colorKey(a) - colorKey(b)),
  [items])

  const N = sortedItems.length

  // ── Compute visible placements for this frame ─────────────────────────────
  // Each item has a "slot index" k.  Its progress through the helix is:
  //   progress = (T - k) / WINDOW
  //   progress=0  → entering above screen (angle≈0,  y≈startY)
  //   progress=1  → exiting  below screen (angle≈4π, y≈startY+2*step)
  // As T increases by 1, k-indices shift by 1, bringing a new item in at the top.

  const T      = scrollRef.current
  const kFloor = Math.floor(T)

  const placements = []
  if (N > 0) {
    for (let k = kFloor - WINDOW; k <= kFloor + 1; k++) {
      const progress = (T - k) / WINDOW
      if (progress <= 0 || progress >= 1.1) continue   // outside helix range

      const a     = progress * TOTAL
      const x     = cx + rx * Math.cos(a)
      const y     = startY + (a / (2 * Math.PI)) * step + ry * Math.sin(a)
      const sinA  = Math.sin(a)
      const depth = (sinA + 1) / 2             // 0=back, 1=front
      const scale = 0.82 + 0.18 * depth
      const w     = ITEM_W * scale
      const h     = ITEM_H * scale

      placements.push({
        key:     k,
        item:    sortedItems[((k % N) + N) % N],
        x, y, w, h,
        sinA,
        opacity: 1,
      })
    }
  }

  // Painter's algorithm: back items first, front items on top
  const byDepth    = placements.slice().sort((a, b) => a.sinA - b.sinA)
  const backItems  = byDepth.filter(p => p.sinA <  0)
  const frontItems = byDepth.filter(p => p.sinA >= 0)

  // ── Static rail geometry (memoised — doesn't change with animation) ────────
  const { backRail, frontRail } = useMemo(() => {
    const pts = []
    for (let i = 0; i <= N_RAIL; i++) {
      const t = i / N_RAIL
      const a = t * TOTAL
      pts.push({
        x:     cx + rx * Math.cos(a),
        y:     startY + (a / (2 * Math.PI)) * step + ry * Math.sin(a),
        front: Math.sin(a) >= 0,
      })
    }
    const segs = []
    let cur = [pts[0]]
    for (let i = 1; i <= N_RAIL; i++) {
      const p = pts[i]
      if (p.front === cur[0].front) {
        cur.push(p)
      } else {
        cur.push(p)
        segs.push({ pts: cur, front: cur[0].front })
        cur = [p]
      }
    }
    segs.push({ pts: cur, front: cur[0].front })
    return {
      backRail:  segs.filter(s => !s.front),
      frontRail: segs.filter(s =>  s.front),
    }
  }, [cx, rx, ry, startY, step, N_RAIL, TOTAL])

  const toPath = pts =>
    pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

  const svgStyle = {
    position: 'absolute', inset: 0,
    width: W, height: H,
    pointerEvents: 'none', overflow: 'visible',
  }

  function renderItem(p) {
    const src = getImgSrc(p.item)
    if (!src) return null
    return (
      <img
        key={p.key}
        src={src}
        alt={p.item.name}
        loading="eager"
        style={{
          position:        'absolute',
          left:             p.x - p.w / 2,
          top:              p.y - p.h * TOP_PAD,
          width:            p.w,
          height:           p.h,
          objectFit:        'contain',
          objectPosition:   'top center',
          opacity:          p.opacity,
          pointerEvents:    'none',
          userSelect:       'none',
        }}
      />
    )
  }

  return (
    <div
      onClick={() => navigate(-1)}
      style={{
        width: '100vw', height: '100vh',
        backgroundColor: '#FFFAEE',
        overflow: 'hidden',
        position: 'relative',
        cursor: 'pointer',
      }}
    >

      {/* 1. Back items */}
      {backItems.map(renderItem)}

      {/* 2. Back rail arc — solid, on top of back items */}
      <svg style={svgStyle}>
        {backRail.map((s, i) => (
          <path key={i} d={toPath(s.pts)} fill="none"
            stroke="#111" strokeWidth="5" strokeLinecap="round" />
        ))}
      </svg>

      {/* 3. Front items — in front of back rail */}
      {frontItems.map(renderItem)}

      {/* 4. Front rail arc — solid, on top of everything */}
      <svg style={svgStyle}>
        {frontRail.map((s, i) => (
          <path key={i} d={toPath(s.pts)} fill="none"
            stroke="#111" strokeWidth="5" strokeLinecap="round" />
        ))}
      </svg>

    </div>
  )
}
