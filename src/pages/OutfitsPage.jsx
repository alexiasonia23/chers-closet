import React, { useState, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { illustrationMap } from '../data/illustrations'
import checkmarkSrc from '../assets/icons/checkmark.png'
import ConfirmModal from '../components/ConfirmModal'

// ── Constants ──────────────────────────────────────────────────────────────────

const SEASON_OPTIONS   = ['spring', 'summer', 'fall', 'winter']
const OCCASION_OPTIONS = ['work', 'weekend', 'casual', 'vacation', 'dressy', 'party']
const FORMULA_OPTIONS  = [
  { value: 'A', label: 'A — A-Line' },
  { value: 'B', label: 'B — Bootleg / Flares' },
  { value: 'C', label: 'C — Cigarette / Straight' },
  { value: 'D', label: 'D — Mini Skirt' },
  { value: 'E', label: 'E — Jumpsuit' },
  { value: 'F', label: 'F — Dress' },
]

// Flat-lay slot positions per category (% of card dimensions)
const SLOT = {
  top:       { left: 4,  top: 4,  width: 42 },
  bottom:    { left: 48, top: 2,  width: 47 },
  dress:     { left: 22, top: 2,  width: 54 },
  jumpsuit:  { left: 22, top: 2,  width: 54 },
  outerwear: { left: 16, top: 2,  width: 62 },
  shoes:     { left: 4,  top: 57, width: 34 },
  accessory: { left: 52, top: 57, width: 36 },
  swimwear:  { left: 22, top: 8,  width: 52 },
}

function getSlot(item, fallbackIndex) {
  return SLOT[item.category] ?? {
    left:  (fallbackIndex % 2) * 46 + 4,
    top:   Math.floor(fallbackIndex / 2) * 46 + 4,
    width: 40,
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }

// ── Shared pill / dropdown styles (matching ClosetPage) ───────────────────────

const PILL = {
  padding: '8px 16px',
  border: '2px solid #111',
  borderRadius: 14,
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 400,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  flexShrink: 0,
  lineHeight: 1,
  backgroundColor: '#fff',
}

function DropdownMenu({ children, anchorRect }) {
  const posStyle = anchorRect
    ? { position: 'fixed', top: anchorRect.bottom + 8, left: anchorRect.left }
    : { position: 'absolute', top: 'calc(100% + 8px)', left: 0 }
  return (
    <div style={{
      ...posStyle,
      zIndex: 200,
      backgroundColor: '#fde0d5',
      border: '2px solid #111',
      borderRadius: 12,
      minWidth: 180,
      maxHeight: 280,
      overflowY: 'auto',
      boxShadow: '4px 4px 0 #111',
    }}>
      {children}
    </div>
  )
}

function DropdownOption({ label, selected, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        padding: '10px 14px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
        backgroundColor: hovered ? 'rgba(0,0,0,0.06)' : 'transparent',
        borderBottom: '1px solid #111',
        fontSize: 16,
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{label}</span>
      <span style={{ marginLeft: 12, opacity: selected ? 1 : hovered ? 0.2 : 0, display: "flex", alignItems: "center" }}><img src={checkmarkSrc} alt="✓" style={{ width: 14, height: 14, objectFit: "contain", display: "block" }} /></span>
    </div>
  )
}

function FilterPill({ label, active, isOpen, onClick, children }) {
  const ref = useRef(null)
  const [anchorRect, setAnchorRect] = useState(null)

  function handleClick() {
    if (ref.current) setAnchorRect(ref.current.getBoundingClientRect())
    onClick()
  }

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button onClick={handleClick} style={{ ...PILL, backgroundColor: active ? '#fde0d5' : '#fff' }}>
        {label}
      </button>
      {isOpen && children && React.cloneElement(children, { anchorRect })}
    </div>
  )
}

// ── Trash icon ─────────────────────────────────────────────────────────────────

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ display: 'block' }}>
      <path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 7v5M10 7v5M3 4l1 9a1 1 0 001 1h6a1 1 0 001-1l1-9"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

// ── OutfitCard ─────────────────────────────────────────────────────────────────

function OutfitCard({ outfit, itemsById, onEdit, onDelete }) {
  const [hovered, setHovered] = useState(false)

  const outfitItems = outfit.itemIds.map(id => itemsById[id]).filter(Boolean)

  return (
    <div
      style={{ position: 'relative', aspectRatio: '1', cursor: 'pointer' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onEdit}
    >
      <div style={{
        width: '100%',
        height: '100%',
        border: '2px solid #111',
        borderRadius: 14,
        backgroundColor: '#fff',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: hovered ? '4px 4px 0 #111' : 'none',
        transform: hovered ? 'translate(-2px, -2px)' : 'translate(0,0)',
        transition: 'transform 0.1s, box-shadow 0.1s',
      }}>

        {/* Mini flat-lay — use saved positions when available, fall back to category slots */}
        {outfitItems.map((item, i) => {
          const saved = outfit.positions?.[item.id]
          const pos = saved ?? getSlot(item, i)
          return (
            <img
              key={item.id}
              src={illustrationMap[item.imageURL]}
              alt={item.name}
              style={{
                position: 'absolute',
                left:  `${saved ? pos.leftPct  : pos.left}%`,
                top:   `${saved ? pos.topPct   : pos.top}%`,
                width: `${saved ? pos.widthPct : pos.width}%`,
                objectFit: 'contain',
                pointerEvents: 'none',
              }}
            />
          )
        })}

        {/* Hover actions */}
        {hovered && (
          <div style={{
            position: 'absolute',
            bottom: 10,
            right: 10,
            display: 'flex',
            gap: 8,
            zIndex: 10,
          }}>
            <button
              onClick={e => { e.stopPropagation(); onDelete() }}
              style={{
                width: 36, height: 36,
                border: '2px solid #111',
                borderRadius: 10,
                backgroundColor: '#111',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <TrashIcon />
            </button>
            <button
              onClick={e => { e.stopPropagation(); onEdit() }}
              style={{
                height: 36,
                padding: '0 18px',
                border: '2px solid #111',
                borderRadius: 10,
                backgroundColor: '#111',
                color: '#fff',
                fontFamily: 'inherit',
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Edit
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── OutfitsPage ────────────────────────────────────────────────────────────────

export default function OutfitsPage() {
  const navigate = useNavigate()
  const { items, outfits, deleteOutfit } = useCloset()

  const [deletingId,      setDeletingId]      = useState(null)
  const [openDropdown,    setOpenDropdown]    = useState(null)
  const [activeSeasons,   setActiveSeasons]   = useState([])
  const [activeOccasions, setActiveOccasions] = useState([])
  const [activeFormulas,  setActiveFormulas]  = useState([])

  const itemsById = useMemo(() => Object.fromEntries(items.map(i => [i.id, i])), [items])

  const toggleDropdown = name => setOpenDropdown(d => d === name ? null : name)
  const closeDropdown  = ()   => setOpenDropdown(null)

  const toggleSeason   = s => setActiveSeasons(p   => p.includes(s) ? p.filter(x => x !== s) : [...p, s])
  const toggleOccasion = o => setActiveOccasions(p => p.includes(o) ? p.filter(x => x !== o) : [...p, o])
  const toggleFormula  = f => setActiveFormulas(p  => p.includes(f) ? p.filter(x => x !== f) : [...p, f])

  const filteredOutfits = useMemo(() => outfits.filter(o => {
    if (activeSeasons.length   > 0 && !activeSeasons.includes(o.season))       return false
    if (activeOccasions.length > 0 && !activeOccasions.includes(o.occasion))   return false
    if (activeFormulas.length  > 0 && !activeFormulas.includes(o.formulaType)) return false
    return true
  }), [outfits, activeSeasons, activeOccasions, activeFormulas])

  const hasActiveFilters = activeSeasons.length > 0 || activeOccasions.length > 0 || activeFormulas.length > 0

  const outfitToDelete = deletingId ? outfits.find(o => o.id === deletingId) : null

  function handleConfirmDelete() {
    deleteOutfit(deletingId)
    setDeletingId(null)
  }

  return (
    <>
      {/* ── Page backdrop ── */}
      <div style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #9ecfcc 0%, #e8a882 58%, #e8874a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.13) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
          pointerEvents: 'none',
        }} />

        {/* ── Modal ── */}
        <div style={{
          position: 'relative',
          width: 'calc(100vw - 64px)',
          height: 'calc(100vh - 64px)',
          backgroundColor: '#f5edda',
          border: '2.5px solid #111',
          borderRadius: 14,
          boxShadow: '5px 5px 0px #111',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}>

          {/* ── Title bar ── */}
          <div style={{
            flexShrink: 0,
            height: 56,
            backgroundColor: '#9ecfcc',
            borderBottom: '2px solid #111',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => navigate('/')}
                style={{
                  width: 22, height: 22, borderRadius: '50%',
                  border: '2px solid #111', backgroundColor: 'transparent',
                  color: '#111', fontSize: 13, fontWeight: 700,
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', padding: 0, lineHeight: 1,
                }}
              ><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
              <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #111', backgroundColor: 'transparent' }} />
              <span style={{ fontWeight: 400, fontSize: 20, marginLeft: 6 }}>Saved outfits</span>
            </div>
          </div>

          {/* ── Filter bar ── */}
          <div style={{
            flexShrink: 0,
            position: 'relative',
            zIndex: 10,
            padding: '12px 0',
            borderBottom: '2px solid #111',
            backgroundColor: '#f5edda',
          }}>
            {openDropdown && (
              <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={closeDropdown} />
            )}
            <div className="hide-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: 10, overflowX: 'auto', flexWrap: 'nowrap', paddingLeft: 20 }}>

            <FilterPill
              label={activeSeasons.length > 0 ? `Season (${activeSeasons.length}) ▾` : 'Season ▾'}
              active={activeSeasons.length > 0}
              isOpen={openDropdown === 'season'}
              onClick={() => toggleDropdown('season')}
            >
              <DropdownMenu>
                {SEASON_OPTIONS.map(s => (
                  <DropdownOption key={s} label={cap(s)} selected={activeSeasons.includes(s)} onClick={() => toggleSeason(s)} />
                ))}
              </DropdownMenu>
            </FilterPill>

            <FilterPill
              label={activeOccasions.length > 0 ? `Occasion (${activeOccasions.length}) ▾` : 'Occasion ▾'}
              active={activeOccasions.length > 0}
              isOpen={openDropdown === 'occasion'}
              onClick={() => toggleDropdown('occasion')}
            >
              <DropdownMenu>
                {OCCASION_OPTIONS.map(o => (
                  <DropdownOption key={o} label={cap(o)} selected={activeOccasions.includes(o)} onClick={() => toggleOccasion(o)} />
                ))}
              </DropdownMenu>
            </FilterPill>

            <FilterPill
              label={activeFormulas.length > 0 ? `Formula type (${activeFormulas.length}) ▾` : 'Formula type ▾'}
              active={activeFormulas.length > 0}
              isOpen={openDropdown === 'formula'}
              onClick={() => toggleDropdown('formula')}
            >
              <DropdownMenu>
                {FORMULA_OPTIONS.map(f => (
                  <DropdownOption key={f.value} label={f.label} selected={activeFormulas.includes(f.value)} onClick={() => toggleFormula(f.value)} />
                ))}
              </DropdownMenu>
            </FilterPill>

            {hasActiveFilters && (
              <button
                onClick={() => { setActiveSeasons([]); setActiveOccasions([]); setActiveFormulas([]) }}
                style={{ ...PILL, backgroundColor: '#fff' }}
              >
                ✕ Clear
              </button>
            )}
            <div style={{ minWidth: 20, flexShrink: 0 }} />{/* right-edge spacer */}
            </div>
          </div>

          {/* ── Grid ── */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}>
            {filteredOutfits.length === 0 ? (
              <p style={{ color: '#888', fontStyle: 'italic', margin: 0 }}>
                {outfits.length === 0
                  ? 'No saved outfits yet. Build one in the Outfit Creator!'
                  : 'No outfits match these filters.'}
              </p>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: 16,
              }}>
                {filteredOutfits.map(outfit => (
                  <OutfitCard
                    key={outfit.id}
                    outfit={outfit}
                    itemsById={itemsById}
                    onEdit={() => navigate('/create', { state: { outfitId: outfit.id } })}
                    onDelete={() => setDeletingId(outfit.id)}
                  />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      <ConfirmModal
        isOpen={!!deletingId}
        message={outfitToDelete ? `Delete "${outfitToDelete.name}"?` : 'Delete this outfit?'}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </>
  )
}
