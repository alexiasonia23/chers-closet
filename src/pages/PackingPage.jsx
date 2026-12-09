import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { illustrationMap } from '../data/illustrations'
import checkmarkSrc from '../assets/icons/checkmark.png'
import trashcanSrc from '../assets/icons/trashcan.png'
import spyglassSrc from '../assets/icons/spyglass.png'
import ConfirmModal from '../components/ConfirmModal'

// ── Constants ──────────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = ['top', 'bottom', 'dress', 'jumpsuit', 'outerwear', 'shoes', 'accessory', 'swimwear']

const PACKING_CATEGORY_OPTIONS = [
  { key: '',           label: 'All categories' },
  { key: 'top',        label: 'Tops' },
  { key: 'bottom',     label: 'Bottoms' },
  { key: 'dress',      label: 'Dresses' },
  { key: 'jumpsuit',   label: 'Jumpsuits' },
  { key: 'outerwear',  label: 'Outerwear' },
  { key: 'shoes',      label: 'Shoes' },
  { key: 'accessory',  label: 'Accessories' },
  { key: 'swimwear',   label: 'Swimwear' },
]

const COLOR_OPTIONS = [
  'beige', 'berry', 'black', 'blue', 'brown', 'burgundy', 'camel', 'charcoal',
  'cream', 'dark green', 'denim', 'forest green', 'gold', 'gray', 'green',
  'light blue', 'mauve', 'mustard', 'navy', 'nude', 'orange', 'pink', 'plaid',
  'purple', 'red', 'rust', 'sage', 'snake', 'tan', 'tortoise', 'white', 'yellow',
]

const SEASON_OPTIONS   = ['spring', 'summer', 'fall', 'winter']
const FIT_OPTIONS      = ['fitted', 'relaxed', 'oversized']

// ── Helpers ────────────────────────────────────────────────────────────────────

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }

function getDayRange(startDate, endDate) {
  if (!startDate || !endDate) return []
  const days = []
  const cur = new Date(startDate + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  while (cur <= end) {
    days.push(cur.toISOString().slice(0, 10))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

function getSeason(dateStr) {
  if (!dateStr) return ''
  const m = new Date(dateStr + 'T00:00:00').getMonth() + 1
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && m <= 8) return 'summer'
  if (m >= 9 && m <= 11) return 'fall'
  return 'winter'
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function formatDateRange(startStr, endStr) {
  if (!startStr || !endStr) return ''
  const s = new Date(startStr + 'T00:00:00')
  const e = new Date(endStr   + 'T00:00:00')
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    if (s.getDate() === e.getDate()) return `${MONTHS[s.getMonth()]} ${s.getDate()}, ${s.getFullYear()}`
    return `${MONTHS[s.getMonth()]} ${s.getDate()}–${e.getDate()}, ${s.getFullYear()}`
  }
  return `${MONTHS[s.getMonth()]} ${s.getDate()} – ${MONTHS[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`
}

const CARD_SCALE_125 = new Set(['dress', 'two-piece', 'jumpsuit', 'jeans', 'trousers', 'leggings', 'pants', 'trench', 'coat'])

function IllustrationStack({ items: previewItems }) {
  if (!previewItems || previewItems.length === 0) return null
  const topItem = previewItems[0]
  const scale = CARD_SCALE_125.has(topItem.subcategory) ? 1.25 : 1.5
  const cardStyle = {
    position: 'absolute',
    width: 108, height: 128,
    border: '2px solid #111',
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
  }
  return (
    <div style={{ position: 'relative', width: 108, height: 128, flexShrink: 0 }}>
      {/* Back card */}
      <div style={{ ...cardStyle, transform: 'rotate(5deg)', zIndex: 1 }} />
      {/* Front card with illustration */}
      <div style={{ ...cardStyle, transform: 'rotate(-2.5deg)', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img
          src={illustrationMap[topItem.imageURL]}
          alt={topItem.name}
          style={{
            width: '100%', height: '100%',
            objectFit: 'contain',
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        />
      </div>
    </div>
  )
}

function formatDayHeader(dateStr, index) {
  if (!dateStr) return ''
  const d   = new Date(dateStr + 'T00:00:00')
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]
  const mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]
  return `Day ${index + 1} · ${dow} ${mon} ${d.getDate()}`
}

// ── Style constants ────────────────────────────────────────────────────────────

const PILL = {
  padding: '7px 14px',
  border: '2px solid #111',
  borderRadius: 14,
  fontFamily: 'inherit',
  fontSize: 15,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  flexShrink: 0,
  lineHeight: 1,
  backgroundColor: '#fff',
}

const INPUT_STYLE = {
  padding: '9px 12px',
  border: '2px solid #111',
  borderRadius: 8,
  fontFamily: 'inherit',
  fontSize: 16,
  backgroundColor: '#fff',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
}

// ── Small components ───────────────────────────────────────────────────────────

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ display: 'block' }}>
      <path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 7v5M10 7v5M3 4l1 9a1 1 0 001 1h6a1 1 0 001-1l1-9"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function DropdownMenu({ children }) {
  return (
    <div style={{
      position: 'absolute',
      top: 'calc(100% + 6px)',
      left: 0,
      zIndex: 50,
      backgroundColor: '#fde0d5',
      border: '2px solid #111',
      borderRadius: 12,
      minWidth: 160,
      maxHeight: 240,
      overflowY: 'auto',
      boxShadow: '4px 4px 0 #111',
    }}>
      {children}
    </div>
  )
}

function DropdownOption({ label, selected, onClick }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        padding: '9px 13px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        backgroundColor: hov ? 'rgba(0,0,0,0.06)' : 'transparent',
        borderBottom: '1px solid #111',
        fontSize: 15,
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{label}</span>
      <span style={{ opacity: selected ? 1 : hov ? 0.2 : 0, display: "flex", alignItems: "center" }}><img src={checkmarkSrc} alt="✓" style={{ width: 14, height: 14, objectFit: "contain", display: "block" }} /></span>
    </div>
  )
}

function FilterPill({ label, active, isOpen, onClick, children }) {
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button onClick={onClick} style={{ ...PILL, backgroundColor: active ? '#fde0d5' : '#fff' }}>
        {label}
      </button>
      {isOpen && <DropdownMenu>{children}</DropdownMenu>}
    </div>
  )
}

function PackingCategoryDropdown({ value, onChange, isOpen, onToggle }) {
  const selected = PACKING_CATEGORY_OPTIONS.find(o => o.key === value)
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          padding: '13px 16px',
          backgroundColor: '#f5edda',
          border: 'none',
          borderBottom: '2px solid #111',
          fontFamily: 'inherit',
          fontSize: 17,
          fontWeight: 600,
          color: '#111',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{selected?.label ?? 'All categories'}</span>
        <span style={{ fontSize: 13, color: '#111' }}>▾</span>
      </button>
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%', left: 0, right: 0,
          zIndex: 50,
          backgroundColor: '#fde0d5',
          borderBottom: '2px solid #111',
          maxHeight: 300,
          overflowY: 'auto',
        }}>
          {PACKING_CATEGORY_OPTIONS.map(opt => (
            <DropdownOption
              key={String(opt.key)}
              label={opt.label}
              selected={value === opt.key}
              onClick={() => onChange(opt.key)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function PackingItemTile({ item, onClick, packed }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        width: '100%', height: '100%',
        border: '2px solid #111', borderRadius: 10,
        backgroundColor: '#fff',
        cursor: 'pointer', position: 'relative',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
        boxShadow: hov ? '4px 4px 0 #111' : 'none',
        transform: hov ? 'translate(-2px, -2px)' : 'none',
        transition: 'transform 0.1s, box-shadow 0.1s',
      }}
    >
      <img
        src={illustrationMap[item.imageURL]}
        alt={item.name}
        style={{
          width: '100%', height: '100%', objectFit: 'contain',
          transform: `scale(${CARD_SCALE_125.has(item.subcategory) ? 1.2 : 1.4})`,
          transformOrigin: 'center center',
        }}
      />
      {packed && (
        <div style={{
          position: 'absolute', top: 6, right: 6,
          width: 20, height: 20,
          backgroundColor: '#111', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <img src={checkmarkSrc} alt="✓" style={{ width: 11, height: 11, objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
        </div>
      )}
    </div>
  )
}

function TitleBar({ title, bgColor = '#9ecfcc', onClose, rightContent }) {
  return (
    <div style={{
      flexShrink: 0,
      height: 56,
      backgroundColor: bgColor,
      borderBottom: '2px solid #111',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={onClose}
          style={{
            width: 22, height: 22, borderRadius: '50%',
            border: '2px solid #111', backgroundColor: 'transparent',
            color: '#111', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: 0, lineHeight: 1,
          }}
        ><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
        <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #111', backgroundColor: 'transparent' }} />
        <span style={{ fontWeight: 400, fontSize: 20, marginLeft: 6 }}>{title}</span>
      </div>
      {rightContent && <div>{rightContent}</div>}
    </div>
  )
}

// Small thumbnail card used inside day columns
function ItemMiniCard({ item, onContextMenu }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onContextMenu={onContextMenu}
      title={item.name}
      style={{
        width: '100%',
        aspectRatio: '2/3',
        border: '1.5px solid #111',
        borderRadius: 6,
        backgroundColor: '#fff',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'context-menu',
        opacity: hov ? 0.8 : 1,
        flexShrink: 0,
      }}
    >
      {illustrationMap[item.imageURL]
        ? <img src={illustrationMap[item.imageURL]} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${CARD_SCALE_125.has(item.subcategory) ? 1.2 : 1.4})`, transformOrigin: 'center center' }} />
        : <span style={{ fontSize: 11, color: '#aaa', textAlign: 'center', padding: 4 }}>{item.name}</span>
      }
    </div>
  )
}

// Full item card — fluid fills its grid cell; small is 130×195; fixed is 200×300
function ItemCard({ item, onClick, packed, onTogglePacked, showPackedCheckbox, fluid, small }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        ...(fluid ? { width: '100%', aspectRatio: '2/3' } : small ? { width: 130, height: 195, flexShrink: 0 } : { width: 200, height: 300, flexShrink: 0 }),
        border: '2px solid #111',
        borderRadius: 14,
        backgroundColor: '#fff',
        position: 'relative',
        overflow: 'hidden',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hov && onClick ? '4px 4px 0 #111' : 'none',
        transform: hov && onClick ? 'translate(-2px,-2px)' : 'translate(0,0)',
        transition: 'transform 0.1s, box-shadow 0.1s',
      }}
    >
      {illustrationMap[item.imageURL]
        ? <img src={illustrationMap[item.imageURL]} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none', transform: `scale(${CARD_SCALE_125.has(item.subcategory) ? 1.25 : 1.5})`, transformOrigin: 'center center' }} />
        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 14, color: '#aaa', textAlign: 'center', padding: 8 }}>{item.name}</span>
          </div>
      }

      {/* Item name on hover */}
      {hov && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          color: '#fff', fontSize: 13, padding: '5px 8px', lineHeight: 1.3,
        }}>
          {item.name}
        </div>
      )}

      {/* Packing checkbox */}
      {showPackedCheckbox && (
        <button
          onClick={e => { e.stopPropagation(); onTogglePacked?.() }}
          style={{
            position: 'absolute', top: 8, right: 8,
            width: 24, height: 24, borderRadius: '50%',
            border: '2px solid #111',
            backgroundColor: packed ? '#111' : '#fff',
            color: packed ? '#fff' : 'transparent',
            fontSize: 15, fontWeight: 700,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 0,
          }}
        >
          {packed ? '✓' : ''}
        </button>
      )}
    </div>
  )
}

// ── PackingPage ────────────────────────────────────────────────────────────────

export default function PackingPage() {
  const navigate = useNavigate()
  const { items, trips, saveTrip, deleteTrip } = useCloset()

  // ── Mobile detection ─────────────────────────────────────────────────────
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // ── View state ──────────────────────────────────────────────────────────
  const [view,           setView]           = useState('index') // 'index' | 'trip'
  const [selectedTripId, setSelectedTripId] = useState(null)
  const [panelOpen,      setPanelOpen]      = useState(true)
  const [rightView,      setRightView]      = useState('outfits') // 'outfits' | 'items'
  const [selectedDay,    setSelectedDay]    = useState(null) // date string

  // ── Index form ──────────────────────────────────────────────────────────
  const [formName,  setFormName]  = useState('')
  const [formDest,  setFormDest]  = useState('')
  const [formStart, setFormStart] = useState('')
  const [formEnd,   setFormEnd]   = useState('')
  const [formVibe,  setFormVibe]  = useState('')

  // ── Left panel filters ──────────────────────────────────────────────────
  const [filterCategory, setFilterCategory] = useState('')
  const [filterColors,   setFilterColors]   = useState([])
  const [filterSeasons,  setFilterSeasons]  = useState([])
  const [filterFit,      setFilterFit]      = useState('')
  const [searchText,     setSearchText]     = useState('')
  const [searchOpen,     setSearchOpen]     = useState(false)
  const [openDropdown,   setOpenDropdown]   = useState(null)

  // ── Context menu + confirm ──────────────────────────────────────────────
  const [contextMenu,    setContextMenu]    = useState(null) // { x, y, itemId, day }
  const [deletingTripId, setDeletingTripId] = useState(null)

  // ── Derived ─────────────────────────────────────────────────────────────
  const selectedTrip  = trips.find(t => t.id === selectedTripId) ?? null
  const tripDayItems  = selectedTrip?.dayItems  ?? {}
  const tripPackedIds = selectedTrip?.packedIds ?? []

  const days = useMemo(
    () => selectedTrip ? getDayRange(selectedTrip.startDate, selectedTrip.endDate) : [],
    [selectedTrip],
  )

  const itemsById = useMemo(() => Object.fromEntries(items.map(i => [i.id, i])), [items])

  const panelItems = useMemo(() => items.filter(item => {
    if (item.archived) return false
    if (filterCategory && item.category !== filterCategory) return false
    if (filterColors.length > 0 && !filterColors.some(c => (item.colors ?? []).includes(c))) return false
    if (filterSeasons.length > 0 && !filterSeasons.some(s => (item.seasons ?? []).includes(s))) return false
    if (filterFit && item.fit !== filterFit) return false
    if (searchText) {
      const q   = searchText.toLowerCase()
      const hay = [item.name, ...(item.tags ?? []), item.notes ?? ''].join(' ').toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  }), [items, filterCategory, filterColors, filterSeasons, filterFit, searchText])

  const allDayItemIds = useMemo(() => {
    const ids = new Set()
    Object.values(tripDayItems).forEach(arr => arr.forEach(id => ids.add(id)))
    return [...ids]
  }, [tripDayItems])

  const tripToDelete = deletingTripId ? trips.find(t => t.id === deletingTripId) : null

  // ── Effects ─────────────────────────────────────────────────────────────

  // Dismiss context menu on outside click
  useEffect(() => {
    if (!contextMenu) return
    function dismiss() { setContextMenu(null) }
    window.addEventListener('click', dismiss)
    return () => window.removeEventListener('click', dismiss)
  }, [contextMenu])

  // Dismiss dropdown on outside click
  useEffect(() => {
    if (!openDropdown) return
    function dismiss() { setOpenDropdown(null) }
    window.addEventListener('click', dismiss)
    return () => window.removeEventListener('click', dismiss)
  }, [openDropdown])

  // ── Actions ─────────────────────────────────────────────────────────────

  function openTrip(trip) {
    setSelectedTripId(trip.id)
    setView('trip')
    const tripDays = getDayRange(trip.startDate, trip.endDate)
    setSelectedDay(tripDays[0] ?? null)
    const season = getSeason(trip.startDate)
    setFilterSeasons(season ? [season] : [])
    setFilterCategory('')
    setFilterColors([])
    setFilterFit('')
    setSearchText('')
    setSearchOpen(false)
    setPanelOpen(true)
    setRightView('outfits')
  }

  function handleCreateTrip(e) {
    e.preventDefault()
    if (!formName.trim() || !formStart || !formEnd) return
    const trip = saveTrip({
      tripName:        formName.trim(),
      destination:     formDest.trim(),
      startDate:       formStart,
      endDate:         formEnd,
      destinationVibe: formVibe.trim(),
      dayItems:        {},
      packedIds:       [],
    })
    setFormName(''); setFormDest(''); setFormStart('')
    setFormEnd('');  setFormVibe('')
    openTrip(trip)
  }

  function addItemToDay(itemId) {
    if (!selectedDay || !selectedTrip) return
    const current = tripDayItems[selectedDay] ?? []
    if (current.includes(itemId)) return
    saveTrip({ id: selectedTrip.id, dayItems: { ...tripDayItems, [selectedDay]: [...current, itemId] } })
  }

  function removeItemFromDay(itemId, day) {
    if (!selectedTrip) return
    saveTrip({
      id: selectedTrip.id,
      dayItems: { ...tripDayItems, [day]: (tripDayItems[day] ?? []).filter(id => id !== itemId) },
    })
    setContextMenu(null)
  }

  function togglePacked(itemId) {
    if (!selectedTrip) return
    const next = tripPackedIds.includes(itemId)
      ? tripPackedIds.filter(id => id !== itemId)
      : [...tripPackedIds, itemId]
    saveTrip({ id: selectedTrip.id, packedIds: next })
  }

  function handleConfirmDeleteTrip() {
    deleteTrip(deletingTripId)
    if (selectedTripId === deletingTripId) { setView('index'); setSelectedTripId(null) }
    setDeletingTripId(null)
  }

  const toggleDropdown = name => setOpenDropdown(d => d === name ? null : name)

  const hasActiveFilters = filterCategory || filterColors.length > 0 || filterSeasons.length > 0 || filterFit || searchText

  const toggleColor = c => setFilterColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      {/* Page backdrop */}
      <div style={{
        width: '100vw', height: '100vh',
        background: 'linear-gradient(135deg, #9ecfcc 0%, #e8a882 58%, #e8874a 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.13) 1px, transparent 1px)',
          backgroundSize: '22px 22px', pointerEvents: 'none',
        }} />

        {/* Modal */}
        <div style={{
          position: 'relative',
          width: isMobile ? 'calc(100vw - 24px)' : 'calc(100vw - 64px)',
          height: isMobile ? 'calc(100vh - 24px)' : 'calc(100vh - 64px)',
          backgroundColor: '#f5edda',
          border: '2.5px solid #111', borderRadius: 14,
          boxShadow: '5px 5px 0px #111',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}>

          {/* ════════════════════════════════════════════════════
              INDEX VIEW
          ════════════════════════════════════════════════════ */}
          {view === 'index' && (
            <>
              <TitleBar title={isMobile ? '' : 'Packing Planner'} onClose={() => navigate('/')} />

              <div style={{ flex: 1, display: 'flex', flexDirection: isMobile ? 'column' : 'row', overflow: 'hidden' }}>

                {/* Left: trip list */}
                <div style={{
                  width: isMobile ? '100%' : '40%',
                  borderRight: isMobile ? 'none' : '2px solid #111',
                  borderBottom: isMobile ? '2px solid #111' : 'none',
                  overflowY: 'auto',
                  display: 'flex', flexDirection: 'column',
                  flexShrink: 0,
                }}>
                  {trips.length === 0 ? (
                    <p style={{ color: '#888', fontSize: 16, margin: 0, padding: 20 }}>
                      No trips yet. Create one on the right!
                    </p>
                  ) : trips.map(trip => {
                    const tripDays    = getDayRange(trip.startDate, trip.endDate)
                    const uniqueIds   = [...new Set(Object.values(trip.dayItems ?? {}).flat())]
                    const previewItems = uniqueIds.slice(0, 3).map(id => items.find(i => i.id === id)).filter(Boolean)
                    return (
                      <div
                        key={trip.id}
                        onClick={() => openTrip(trip)}
                        style={{
                          borderBottom: '1.5px solid #111',
                          padding: '18px 20px',
                          display: 'flex', gap: 16, alignItems: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        {/* Left: trip info + buttons */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 400, fontSize: 20, marginBottom: 4 }}>{trip.tripName}</div>
                          {trip.destination && (
                            <div style={{ fontSize: 15, color: '#555', fontWeight: 400 }}>{trip.destination}</div>
                          )}
                          <div style={{ fontSize: 15, color: '#555', fontWeight: 400 }}>
                            {formatDateRange(trip.startDate, trip.endDate)}
                            {' | '}{tripDays.length} {tripDays.length === 1 ? 'day' : 'days'}
                            {' | '}{uniqueIds.length} {uniqueIds.length === 1 ? 'item' : 'items'}
                          </div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                            <button
                              onClick={e => { e.stopPropagation(); openTrip(trip) }}
                              style={{
                                padding: '8px 20px',
                                border: '2px solid #111', borderRadius: 10,
                                backgroundColor: '#111', color: '#fff',
                                fontFamily: 'inherit', fontSize: 15, fontWeight: 400,
                                cursor: 'pointer',
                              }}
                            >View</button>
                            <button
                              onClick={e => { e.stopPropagation(); setDeletingTripId(trip.id) }}
                              style={{
                                padding: '8px 12px',
                                border: '2px solid #111', borderRadius: 10,
                                backgroundColor: '#111', color: '#fff',
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center',
                              }}
                            >
                              <img src={trashcanSrc} alt="delete" style={{ width: 16, height: 16, objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                            </button>
                          </div>
                        </div>

                        {/* Right: illustration stack */}
                        <IllustrationStack items={previewItems} />
                      </div>
                    )
                  })}
                </div>

                {/* Right: create form — desktop only */}
                {!isMobile && <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px' }}>
                  <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 400 }}>Create new trip</h2>
                  <form onSubmit={handleCreateTrip} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span style={{ fontSize: 15, fontWeight: 600 }}>Trip name *</span>
                      <input
                        type="text" value={formName}
                        onChange={e => setFormName(e.target.value)}
                        placeholder="e.g. Tokyo Spring 2026"
                        required style={INPUT_STYLE}
                      />
                    </label>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span style={{ fontSize: 15, fontWeight: 600 }}>Destination</span>
                      <input
                        type="text" value={formDest}
                        onChange={e => setFormDest(e.target.value)}
                        placeholder="e.g. Tokyo, Japan"
                        style={INPUT_STYLE}
                      />
                    </label>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 12 }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                          <span style={{ fontSize: 15, fontWeight: 600 }}>Start date *</span>
                          <input type="date" value={formStart} onChange={e => setFormStart(e.target.value)} required style={INPUT_STYLE} />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                          <span style={{ fontSize: 15, fontWeight: 600 }}>End date *</span>
                          <input type="date" value={formEnd} min={formStart} onChange={e => setFormEnd(e.target.value)} required style={INPUT_STYLE} />
                        </label>
                      </div>
                      {formStart && formEnd && (() => {
                        const days = getDayRange(formStart, formEnd).length
                        return days > 0 ? (
                          <p style={{ margin: 0, fontSize: 14, color: '#888' }}>
                            That's {days} {days === 1 ? 'day' : 'days'} — pack wisely.
                          </p>
                        ) : null
                      })()}
                    </div>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span style={{ fontSize: 15, fontWeight: 600 }}>What's the vibe?</span>
                      <textarea
                        value={formVibe} onChange={e => setFormVibe(e.target.value)}
                        placeholder="e.g. Chic city days, lots of walking, dinners out..."
                        rows={3} style={{ ...INPUT_STYLE, resize: 'vertical' }}
                      />
                    </label>

                    <button
                      type="submit"
                      style={{
                        padding: '8px 20px', border: '2px solid #111', borderRadius: 10,
                        backgroundColor: '#111', color: '#fff',
                        fontFamily: 'inherit', fontSize: 15, fontWeight: 400,
                        cursor: 'pointer', alignSelf: 'flex-start',
                      }}
                    >Create</button>
                  </form>
                </div>}
              </div>
            </>
          )}

          {/* ════════════════════════════════════════════════════
              TRIP DETAIL VIEW
          ════════════════════════════════════════════════════ */}
          {view === 'trip' && (
            <>
              <TitleBar
                bgColor="#f4b8a8"
                title={isMobile ? '' : (selectedTrip ? `Packing Planner | ${selectedTrip.tripName}` : 'Packing Planner')}
                onClose={() => { setView('index'); setSelectedTripId(null) }}
                rightContent={
                  (!panelOpen || isMobile) ? (
                    <div style={{
                      display: 'flex',
                      border: '2px solid #111',
                      borderRadius: 10,
                      overflow: 'hidden',
                    }}>
                      {['outfits', 'items'].map(v => (
                        <button
                          key={v}
                          onClick={() => setRightView(v)}
                          style={{
                            padding: '7px 16px',
                            border: 'none',
                            borderRight: v === 'outfits' ? '2px solid #111' : 'none',
                            backgroundColor: rightView === v ? '#111' : '#fff',
                            color: rightView === v ? '#fff' : '#111',
                            fontFamily: 'inherit',
                            fontSize: 15,
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                        >
                          {v === 'outfits' ? 'Outfits' : 'Items'}
                        </button>
                      ))}
                    </div>
                  ) : null
                }
              />

              {/* Body */}
              <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>

                {/* Left: closet panel — desktop only */}
                {panelOpen && !isMobile && (
                  <div style={{
                    width: '52%', borderRight: '2px solid #111',
                    display: 'flex', flexDirection: 'column', overflow: 'hidden',
                  }}>

                    {/* Category dropdown */}
                    <div onClick={e => e.stopPropagation()}>
                      <PackingCategoryDropdown
                        value={filterCategory}
                        onChange={v => { setFilterCategory(v); setOpenDropdown(null) }}
                        isOpen={openDropdown === 'category'}
                        onToggle={() => setOpenDropdown(d => d === 'category' ? null : 'category')}
                      />
                    </div>

                    {/* Filter pills */}
                    <div style={{
                      flexShrink: 0, padding: '10px 16px',
                      borderBottom: '2px solid #111',
                      display: 'flex', gap: 8, alignItems: 'center',
                      position: 'relative', zIndex: 10,
                    }}>
                      {openDropdown && openDropdown !== 'category' && (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={() => setOpenDropdown(null)} />
                      )}

                      <FilterPill label="Color" active={filterColors.length > 0} isOpen={openDropdown === 'color'} onClick={e => { e.stopPropagation(); toggleDropdown('color') }}>
                        {COLOR_OPTIONS.map(c => <DropdownOption key={c} label={cap(c)} selected={filterColors.includes(c)} onClick={() => toggleColor(c)} />)}
                      </FilterPill>

                      <FilterPill label="Season" active={filterSeasons.length > 0} isOpen={openDropdown === 'season'} onClick={e => { e.stopPropagation(); toggleDropdown('season') }}>
                        {SEASON_OPTIONS.map(s => <DropdownOption key={s} label={cap(s)} selected={filterSeasons.includes(s)} onClick={() => setFilterSeasons(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])} />)}
                      </FilterPill>

                      <FilterPill label="Fit" active={!!filterFit} isOpen={openDropdown === 'fit'} onClick={e => { e.stopPropagation(); toggleDropdown('fit') }}>
                        {[{ value: '', label: 'All fits' }, ...FIT_OPTIONS.map(f => ({ value: f, label: cap(f) }))].map(opt => (
                          <DropdownOption key={opt.value} label={opt.label} selected={filterFit === opt.value} onClick={() => { setFilterFit(opt.value); setOpenDropdown(null) }} />
                        ))}
                      </FilterPill>

                      <div style={{ position: 'relative', flexShrink: 0 }}>
                        {searchOpen ? (
                          <input
                            autoFocus
                            value={searchText}
                            onChange={e => setSearchText(e.target.value)}
                            onBlur={() => { if (!searchText) setSearchOpen(false) }}
                            placeholder="Search..."
                            style={{
                              padding: '7px 14px', border: '2px solid #111', borderRadius: 14,
                              backgroundColor: searchText ? '#fde0d5' : '#fff',
                              fontFamily: 'inherit', fontSize: 15, outline: 'none', width: 140, lineHeight: 1,
                            }}
                          />
                        ) : (
                          <button onClick={() => setSearchOpen(true)} style={{ ...PILL, backgroundColor: searchText ? '#fde0d5' : '#fff' }}>
                            <img src={spyglassSrc} alt="search" style={{ width: 15, height: 15, objectFit: 'contain' }} /> Search
                          </button>
                        )}
                      </div>

                      {hasActiveFilters && (
                        <button
                          onClick={() => { setFilterCategory(''); setFilterColors([]); setFilterSeasons([]); setFilterFit(''); setSearchText(''); setSearchOpen(false) }}
                          style={{ ...PILL, backgroundColor: '#fff' }}
                        >✕ Clear</button>
                      )}
                    </div>

                    {/* Item grid */}
                    <div style={{
                      flex: 1, overflowY: 'auto', padding: 16,
                      display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gridAutoRows: '160px', gap: 10, alignContent: 'start',
                    }}>
                      {panelItems.length === 0 ? (
                        <p style={{ color: '#888', fontStyle: 'italic', fontSize: 15 }}>No items match.</p>
                      ) : (
                        panelItems.map(item => (
                          <PackingItemTile key={item.id} item={item} onClick={() => addItemToDay(item.id)} packed={allDayItemIds.includes(item.id)} />
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* Right: day grid or items view */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                  {/* Trip info strip */}
                  {selectedTrip && (
                    <div style={{
                      flexShrink: 0, padding: '7px 16px',
                      borderBottom: '2px solid #111', backgroundColor: '#f5edda',
                      display: 'flex', flexDirection: 'row', alignItems: 'center',
                      fontSize: 15, color: '#111', fontWeight: 400,
                    }}>
                      {(!isMobile || rightView === 'outfits') && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                            {selectedTrip.destination && <><span>{selectedTrip.destination}</span><span>•</span></>}
                            <span>{formatDateRange(selectedTrip.startDate, selectedTrip.endDate)}</span>
                            <span>•</span>
                            <span>{days.length} {days.length === 1 ? 'day' : 'days'}</span>
                          </div>
                          {selectedTrip.destinationVibe && (
                            <span>{selectedTrip.destinationVibe}</span>
                          )}
                        </div>
                      )}
                      {rightView === 'items' && allDayItemIds.length > 0 && (
                        <span style={{ fontSize: 15, color: '#111', fontWeight: 400, flexShrink: 0 }}>
                          {tripPackedIds.length}/{allDayItemIds.length} packed
                        </span>
                      )}
                    </div>
                  )}

                  <div style={{ flex: 1, overflowY: 'auto' }}>

                    {/* ── Outfits view: day grid ── */}
                    {rightView === 'outfits' && (() => {
                      const cols = panelOpen ? 2 : 4
                      return (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${cols}, 1fr)`,
                        gap: 0,
                      }}>
                        {days.map((day, i) => {
                          const dayIds     = tripDayItems[day] ?? []
                          const isSelected = panelOpen && day === selectedDay
                          const isLastCol  = (i + 1) % cols === 0
                          const isLastRow  = i >= days.length - cols
                          return (
                            <div
                              key={day}
                              onClick={() => setSelectedDay(day)}
                              style={{
                                borderRight:  isLastCol ? 'none' : '2px solid #111',
                                borderBottom: isLastRow ? 'none' : '2px solid #111',
                                cursor: 'pointer',
                              }}
                            >
                              {/* Day header */}
                              <div style={{
                                padding: '8px 12px',
                                borderBottom: '2px solid #111',
                                backgroundColor: isSelected ? '#111' : '#f5edda',
                                color: isSelected ? '#fff' : '#111',
                                fontSize: 13, fontWeight: 600,
                              }}>
                                {formatDayHeader(day, i)}
                              </div>

                              {/* Items */}
                              <div style={{
                                padding: 10,
                                display: 'grid',
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                gap: 8,
                                minHeight: 56,
                              }}>
                                {dayIds.length === 0 ? (
                                  <p style={{ margin: 0, gridColumn: '1/-1', fontSize: 13, color: '#bbb', fontStyle: 'italic', textAlign: 'center', paddingTop: 4 }}>
                                    No items
                                  </p>
                                ) : dayIds.map(id => {
                                  const item = itemsById[id]
                                  if (!item) return null
                                  return (
                                    <ItemMiniCard
                                      key={id}
                                      item={item}
                                      onContextMenu={e => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        setContextMenu({ x: e.clientX, y: e.clientY, itemId: id, day })
                                      }}
                                    />
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      )
                    })()}

                    {/* ── Items view: deduplicated, grouped by category ── */}
                    {rightView === 'items' && (
                      <div style={{ padding: 16 }}>
                        {allDayItemIds.length === 0 ? (
                          <p style={{ color: '#888', fontStyle: 'italic', margin: 0 }}>
                            No items added yet. Switch to Outfits view to add items to days.
                          </p>
                        ) : <>
                          {CATEGORY_OPTIONS.filter(cat =>
                            allDayItemIds.some(id => itemsById[id]?.category === cat)
                          ).map(cat => {
                            const catItems = allDayItemIds
                              .map(id => itemsById[id]).filter(Boolean)
                              .filter(item => item.category === cat)
                            return (
                              <div key={cat} style={{ marginBottom: 24 }}>
                                <h3 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#555' }}>
                                  {cap(cat)}
                                </h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                                  {catItems.map(item => (
                                    <ItemCard
                                      key={item.id}
                                      item={item}
                                      packed={tripPackedIds.includes(item.id)}
                                      showPackedCheckbox
                                      onTogglePacked={() => togglePacked(item.id)}
                                      small
                                    />
                                  ))}
                                </div>
                              </div>
                            )
                          })}
                        </>}
                      </div>
                    )}

                  </div>
                </div>

                {/* FAB — collapse / expand panel (hidden in items view and on mobile) */}
                {rightView !== 'items' && !isMobile && <button
                  onClick={() => {
                    if (panelOpen) {
                      setPanelOpen(false)
                    } else {
                      setPanelOpen(true)
                      setRightView('outfits')
                    }
                  }}
                  style={{
                    position: 'absolute', bottom: 20, left: 20, zIndex: 20,
                    width: 44, height: 44, borderRadius: '50%',
                    border: '2px solid #111', backgroundColor: '#111', color: '#fff',
                    fontSize: 20, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '3px 3px 0 rgba(0,0,0,0.25)',
                  }}
                >
                  {panelOpen ? '←' : '→'}
                </button>}

              </div>
            </>
          )}

        </div>
      </div>

      {/* Right-click context menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed', top: contextMenu.y, left: contextMenu.x,
            zIndex: 1000, backgroundColor: '#fff',
            border: '2px solid #111', borderRadius: 10,
            boxShadow: '4px 4px 0 #111', overflow: 'hidden',
          }}
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={() => removeItemFromDay(contextMenu.itemId, contextMenu.day)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', border: 'none',
              backgroundColor: 'transparent', fontFamily: 'inherit',
              fontSize: 15, cursor: 'pointer', width: '100%',
              color: '#c00',
            }}
          >
            <TrashIcon /> Remove from this day
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingTripId}
        message={tripToDelete ? `Delete "${tripToDelete.tripName}"?` : 'Delete this trip?'}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDeleteTrip}
        onCancel={() => setDeletingTripId(null)}
      />
    </>
  )
}
