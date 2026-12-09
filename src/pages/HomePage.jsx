import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { getWelcomeMessage } from '../utils/welcomeMessage'
import { playKeyClick } from '../utils/keyClick'
import { playPop } from '../utils/popSound'
import closetIconSrc       from '../assets/icons/closet-icon.png'
import outfitsIconSrc      from '../assets/icons/outfits-icon.png'
import outfitCreatorIconSrc from '../assets/icons/outfit-creator-icon.png'
import packingIconSrc      from '../assets/icons/packing-icon.png'
import downloadIconSrc     from '../assets/icons/download-icon.png'

function NavIcon({ src, alt }) {
  return <img src={src} alt={alt} style={{ width: 64, height: 64, objectFit: 'contain' }} />
}

// ── Nav Item ─────────────────────────────────────────────────────────────────

function NavItem({ icon, label, onClick, animDelay = 0, animate = true }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        opacity: hovered ? 0.7 : 1,
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'opacity 0.15s, transform 0.15s',
        animation: animate ? `navSlideIn 0.5s ease-out ${animDelay}s both` : 'none',
      }}
    >
      {icon}
      <span style={{ fontWeight: 400, fontSize: 15, color: '#111', letterSpacing: '0.01em' }}>
        {label}
      </span>
    </button>
  )
}

// ── Draggable hook ────────────────────────────────────────────────────────────

// initialPos: { left, top } | null (null = use default CSS positioning)
// Supports lazy function initializer the same way useState does.
function useDraggable(initialPos = null) {
  const [pos, setPos] = useState(initialPos)
  const dialogRef    = useRef(null)
  const isDragging   = useRef(false)
  const dragOffset   = useRef({ x: 0, y: 0 })

  function onHeaderMouseDown(e) {
    // Let clicks on the close button through without starting a drag
    if (e.target.closest('button')) return
    e.preventDefault()

    const rect = dialogRef.current.getBoundingClientRect()
    isDragging.current  = true
    dragOffset.current  = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    setPos({ left: rect.left, top: rect.top })
    document.body.style.cursor = 'grabbing'

    function onMouseMove(e) {
      if (!isDragging.current) return
      setPos({ left: e.clientX - dragOffset.current.x, top: e.clientY - dragOffset.current.y })
    }

    function onMouseUp() {
      isDragging.current = false
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  return { pos, dialogRef, onHeaderMouseDown }
}

// ── Welcome Dialog ────────────────────────────────────────────────────────────

// phases: 'hidden' → 'header' → 'body' → 'typing' → 'done'
function WelcomeDialog({ onClose, message, onTypingDone, isMobile }) {
  const [phase, setPhase]   = useState('hidden')
  const [charCount, setCharCount] = useState(0)
  const { pos, dialogRef, onHeaderMouseDown } = useDraggable()

  // Phase progression: header unrolls, then body, then typing begins
  useEffect(() => {
    const t1 = setTimeout(() => setPhase('header'),  1600)
    const t2 = setTimeout(() => setPhase('body'),    1950)
    const t3 = setTimeout(() => setPhase('typing'), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  // Typewriter: one character at a time with a key click per character
  useEffect(() => {
    if (phase !== 'typing') return
    if (charCount >= message.length) { setPhase('done'); onTypingDone?.(); return }
    const t = setTimeout(() => {
      setCharCount(c => c + 1)
      playKeyClick()
    }, 48)
    return () => clearTimeout(t)
  }, [phase, charCount, message])

  const isVisible  = phase !== 'hidden'
  const showBody   = phase === 'body' || phase === 'typing' || phase === 'done'
  const showCursor = phase === 'typing' || phase === 'done'

  // maxHeight drives the blind-draw unroll
  const maxHeight = phase === 'hidden' ? 0 : phase === 'header' ? 52 : 300
  const transition = phase === 'header'
    ? 'max-height 0.28s ease-out'
    : 'max-height 0.38s ease-out'

  // After first drag, switch from CSS centering to pixel coords
  const posStyle = pos
    ? { top: pos.top, left: pos.left, transform: 'none' }
    : { top: '50%', left: isMobile ? '50%' : '43%', transform: 'translate(-50%, -50%)' }

  return (
    <div
      ref={dialogRef}
      style={{
        position: 'absolute',
        ...posStyle,
        width: 320,
        border: isVisible ? '2.5px solid #111' : 'none',
        borderRadius: 14,
        boxShadow: isVisible ? '5px 5px 0px #111' : 'none',
        overflow: 'hidden',
        maxHeight,
        transition,
        zIndex: 50,
      }}
    >
      {/* Header — always rendered so it's present when maxHeight opens */}
      <div
        onMouseDown={onHeaderMouseDown}
        style={{
          backgroundColor: '#d9887a',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          borderBottom: '2.5px solid #111',
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 400,
            fontSize: 20,
            color: '#111',
            lineHeight: 1,
            padding: '0 2px',
          }}
        >
          ✕
        </button>
      </div>

      {/* Body — rendered once body phase starts */}
      {showBody && (
        <div style={{ backgroundColor: '#fdf6ed', padding: '24px 20px 32px' }}>
          <p style={{ fontWeight: 400, fontSize: 18, color: '#111', lineHeight: 1.5, margin: 0 }}>
            {message.slice(0, charCount)}
            {showCursor && (
              <span style={{ animation: 'cursorBlink 0.9s infinite', marginLeft: 1 }}>|</span>
            )}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Demo Dialog ───────────────────────────────────────────────────────────────

function DemoDialog({ onClose, onUpload }) {
  const [phase, setPhase] = useState('hidden')
  const { pos, dialogRef, onHeaderMouseDown } = useDraggable()

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('header'), 0)
    const t2 = setTimeout(() => setPhase('done'),   300)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const isVisible = phase !== 'hidden'
  const showBody  = phase === 'done'
  const maxHeight = phase === 'hidden' ? 0 : phase === 'header' ? 52 : 300
  const transition = phase === 'header'
    ? 'max-height 0.28s ease-out'
    : 'max-height 0.38s ease-out'

  const posStyle = pos
    ? { top: pos.top, left: pos.left, transform: 'none' }
    : { top: '68%', left: '60%', transform: 'translate(-50%, -50%)' }

  return (
    <div
      ref={dialogRef}
      style={{
        position: 'absolute',
        ...posStyle,
        width: 320,
        border: isVisible ? '2.5px solid #111' : 'none',
        borderRadius: 14,
        boxShadow: isVisible ? '5px 5px 0px #111' : 'none',
        overflow: 'hidden',
        maxHeight,
        transition,
        zIndex: 200,
      }}
    >
      <div
        onMouseDown={onHeaderMouseDown}
        style={{
          backgroundColor: '#9ecfcc',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2.5px solid #111',
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        <span style={{ fontWeight: 400, fontSize: 18, color: '#111' }}>Hello from Alexia & Irina!!</span>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 400,
            fontSize: 20,
            color: '#111',
            lineHeight: 1,
            padding: '0 2px',
          }}
        >
          ✕
        </button>
      </div>
      {showBody && (
        <div style={{ backgroundColor: '#fdf6ed', padding: '20px 20px 28px' }}>
          <p style={{ fontWeight: 400, fontSize: 18, color: '#111', lineHeight: 1.5, margin: '0 0 20px' }}>
            Welcome to our demo mode closet! Try things on and play around. Nothing breaks and nothing saves.{' '}
            <a
              href="http://studiosophy.com/blog/2026/2/25/i-built-chers-closet-from-clueless"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#111', fontWeight: 400, textDecoration: 'underline' }}
            >
              Learn more
            </a>
            {' '}about this project.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onUpload}
              style={{
                flex: 1,
                padding: '10px 0',
                backgroundColor: 'transparent',
                color: '#111',
                border: '2px solid #111',
                borderRadius: 14,
                fontSize: 17,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                letterSpacing: '0.01em',
              }}
            >
              Upload data
            </button>
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: '10px 0',
                backgroundColor: '#111',
                color: '#fff',
                border: '2px solid #111',
                borderRadius: 14,
                fontSize: 17,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                letterSpacing: '0.01em',
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Download Confirm Dialog ───────────────────────────────────────────────────

const DIALOG_W = 320
const DIALOG_H = 230
const EDGE_PAD = 24

function randomPos() {
  const maxX = Math.max(EDGE_PAD, window.innerWidth  - DIALOG_W - EDGE_PAD)
  const maxY = Math.max(EDGE_PAD, window.innerHeight - DIALOG_H - EDGE_PAD)
  return {
    left: Math.floor(Math.random() * (maxX - EDGE_PAD) + EDGE_PAD),
    top:  Math.floor(Math.random() * (maxY - EDGE_PAD) + EDGE_PAD),
  }
}

function DownloadDialog({ onClose, onConfirm }) {
  const [hovered, setHovered] = useState(false)
  const { pos, dialogRef, onHeaderMouseDown } = useDraggable(randomPos)

  return (
    <div
      ref={dialogRef}
      style={{
        position: 'absolute',
        left: pos.left,
        top:  pos.top,
        width: DIALOG_W,
        border: '2.5px solid #111',
        borderRadius: 14,
        boxShadow: '5px 5px 0px #111',
        overflow: 'hidden',
        zIndex: 100,
      }}
    >
      {/* Header */}
      <div
        onMouseDown={onHeaderMouseDown}
        style={{
          backgroundColor: '#9ecfcc',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          borderBottom: '2.5px solid #111',
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 20,
            color: '#111',
            lineHeight: 1,
            padding: '0 2px',
          }}
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div style={{ backgroundColor: '#fdf6ed', padding: '24px 20px 28px' }}>
        <p style={{ fontWeight: 400, fontSize: 18, color: '#111', lineHeight: 1.5, margin: '0 0 20px' }}>
          Package the whole closet in a file? Smart move. Exporting all items, outfits, and trips.
        </p>
        <button
          onClick={onConfirm}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{
            display: 'block',
            margin: '0 auto',
            padding: '12px 40px',
            backgroundColor: hovered ? '#333' : '#111',
            color: '#fff',
            border: 'none',
            borderRadius: 14,
            fontSize: 17,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background-color 0.15s',
            letterSpacing: '0.01em',
          }}
        >
          Confirm
        </button>
      </div>
    </div>
  )
}

// Both flags reset on page load/refresh but survive client-side navigations.
// Only read during render — written in useEffect to avoid StrictMode's
// double-invocation of lazy initializers corrupting the flags.
let welcomeShownThisLoad = false
let navAnimatedThisLoad   = false

// ── HomePage ──────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [dialogOpen, setDialogOpen] = useState(() => !welcomeShownThisLoad)
  const [demoOpen,   setDemoOpen]   = useState(false)
  const animateNav = !navAnimatedThisLoad
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)

  useEffect(() => {
    welcomeShownThisLoad = true
    navAnimatedThisLoad  = true
  }, [])

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  const [downloadOpen, setDownloadOpen] = useState(false)
  const importJSONRef = useRef()
  const navigate = useNavigate()
  const { items, trips, exportJSON, loadFromJSON } = useCloset()
  const message = useMemo(() => getWelcomeMessage(items, trips), [])

  async function handleJSONFile(e) {
    const file = e.target.files[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      loadFromJSON(data)
      navigate('/closet')
    } catch {
      alert('Could not read the file. Make sure it\'s a valid Cher\'s Closet export.')
    }
    e.target.value = ''
  }

  const handleConfirmDownload = useCallback(() => {
    setDownloadOpen(false)
    exportJSON()
  }, [exportJSON])

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #9ecfcc 0%, #e8a882 58%, #e8874a 100%)',
      }}
    >
      {/* Dot pattern overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.13) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          pointerEvents: 'none',
        }}
      />

      {/* Welcome dialog */}
      {dialogOpen && (
        <WelcomeDialog
          onClose={() => setDialogOpen(false)}
          message={message}
          onTypingDone={() => setTimeout(() => { setDemoOpen(true); playPop() }, 1000)}
          isMobile={isMobile}
        />
      )}

      {/* Demo info dialog */}
      <input
        ref={importJSONRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleJSONFile}
      />
      {demoOpen && (
        <DemoDialog
          onClose={() => setDemoOpen(false)}
          onUpload={() => { setDemoOpen(false); importJSONRef.current.click() }}
        />
      )}

      {/* Download confirm dialog */}
      {downloadOpen && (
        <DownloadDialog
          onClose={() => setDownloadOpen(false)}
          onConfirm={handleConfirmDownload}
        />
      )}


      {/* Nav — vertical sidebar on desktop, centered icon grid on mobile */}
      <div
        style={isMobile ? {
          position: 'absolute',
          top: 60,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 80px)',
          gap: '28px 20px',
          justifyItems: 'center',
        } : {
          position: 'absolute',
          right: 48,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <NavItem icon={<NavIcon src={closetIconSrc}        alt="Closet" />}        label="Closet"         onClick={() => navigate('/closet')}   animDelay={0.1} animate={animateNav} />
        <NavItem icon={<NavIcon src={outfitsIconSrc}       alt="Outfits" />}       label="Outfits"        onClick={() => navigate('/outfits')}  animDelay={0.2} animate={animateNav} />
        <NavItem icon={<NavIcon src={outfitCreatorIconSrc} alt="Outfit Creator" />} label="Outfit Creator" onClick={() => navigate('/create')}   animDelay={0.3} animate={animateNav} />
        <NavItem icon={<NavIcon src={packingIconSrc}       alt="Packing" />}       label="Packing"        onClick={() => navigate('/packing')}  animDelay={0.4} animate={animateNav} />
        <NavItem icon={<NavIcon src={downloadIconSrc}      alt="Download" />}      label="Download"       onClick={() => setDownloadOpen(true)} animDelay={0.5} animate={animateNav} />
      </div>
    </div>
  )
}
