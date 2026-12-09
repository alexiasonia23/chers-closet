import React, { useState, useMemo, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { illustrationMap } from '../data/illustrations'
import declutterTagSrc from '../assets/icons/declutter-tag.png'
import spyglassSrc from '../assets/icons/spyglass.png'
import checkmarkSrc from '../assets/icons/checkmark.png'
import ItemModal from '../components/ItemModal'

// ── Section definitions ───────────────────────────────────────────────────────

const SECTIONS = [
  {
    key: 'new',
    label: 'New',
    subcategories: null,
    matches: null, // handled via newIds
  },
  {
    key: 'tops',
    label: 'Tops',
    subcategories: ['sweater', 'cardigan', 'sweatshirt', 'blouse', 'shirt', 'top', 'tshirt', 'tank'],
    matches: item => item.category === 'top' && !item.workout,
  },
  {
    key: 'pants',
    label: 'Pants',
    subcategories: ['jeans', 'trousers', 'shorts', 'leggings', 'pants'],
    matches: item => item.category === 'bottom' && !item.workout && item.subcategory !== 'skirt',
  },
  {
    key: 'skirts',
    label: 'Skirts',
    subcategories: null,
    matches: item => item.category === 'bottom' && !item.workout && item.subcategory === 'skirt',
  },
  {
    key: 'dresses',
    label: 'Dresses & Jumpsuits',
    subcategories: ['dress', 'two-piece', 'jumpsuit', 'romper'],
    matches: item => (item.category === 'dress' || item.category === 'jumpsuit') && !item.workout,
  },
  {
    key: 'outerwear',
    label: 'Outerwear',
    subcategories: ['coat', 'trench', 'jacket', 'blazer', 'shearling'],
    matches: item => item.category === 'outerwear',
  },
  {
    key: 'shoes',
    label: 'Shoes',
    subcategories: ['sandal', 'heels', 'flats', 'sneakers', 'boots'],
    matches: item => item.category === 'shoes',
  },
  {
    key: 'accessories',
    label: 'Accessories',
    subcategories: ['hat', 'belt', 'sunglasses', 'bag'],
    matches: item => item.category === 'accessory',
  },
  {
    key: 'workout-tops',
    label: 'Workout Tops',
    subcategories: ['sweater', 'cardigan', 'sweatshirt', 'blouse', 'shirt', 'top', 'tshirt', 'tank', 'sports-bra'],
    matches: item => item.workout && item.category === 'top',
  },
  {
    key: 'workout-bottoms',
    label: 'Workout Bottoms',
    subcategories: ['skirt', 'jeans', 'trousers', 'shorts', 'leggings', 'pants'],
    matches: item => item.workout && item.category === 'bottom',
  },
  {
    key: 'swimwear',
    label: 'Swimwear',
    subcategories: null,
    matches: item => item.category === 'swimwear',
  },
]

const COLOR_OPTIONS = [
  'beige', 'berry', 'black', 'blue', 'brown', 'burgundy', 'camel', 'charcoal',
  'cream', 'dark green', 'denim', 'forest green', 'gold', 'gray', 'green',
  'light blue', 'mauve', 'mustard', 'navy', 'nude', 'orange', 'pink', 'plaid',
  'purple', 'red', 'rust', 'sage', 'snake', 'tan', 'tortoise', 'white', 'yellow',
]

const SEASON_OPTIONS = ['spring', 'summer', 'fall', 'winter']

const SCALE_125_SUBCATS = new Set(['dress', 'two-piece', 'jumpsuit', 'jeans', 'trousers', 'leggings', 'pants', 'trench', 'coat'])

const MORE_DEFAULTS = { workout: true, maternity: false, archived: false, declutter: true }
const MORE_LABELS   = { workout: 'Workout', maternity: 'Maternity', archived: 'Archived', declutter: 'Declutter' }

// ── Helpers ───────────────────────────────────────────────────────────────────

function shuffleArray(arr) {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function cap(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : ''
}

// ── ItemCard ──────────────────────────────────────────────────────────────────

function ItemCard({ item, onClick, small, disabled }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={disabled ? undefined : onClick}
      style={{
        width: small ? 130 : 200,
        height: small ? 195 : 300,
        flexShrink: 0,
        border: '2px solid #111',
        borderRadius: 12,
        backgroundColor: '#fff',
        position: 'relative',
        cursor: 'pointer',
        boxShadow: hovered ? '4px 4px 0 #000' : 'none',
        transform: hovered ? 'translate(-4px, -4px)' : 'translate(0, 0)',
        transition: 'transform 0.1s, box-shadow 0.1s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <img
        src={illustrationMap[item.imageURL]}
        alt={item.name}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          transform: `scale(${SCALE_125_SUBCATS.has(item.subcategory) ? 1.25 : 1.5})`,
          transformOrigin: 'center center',
        }}
      />
      {item.declutter && (
        <img
          src={declutterTagSrc}
          alt="Declutter"
          style={{ position: 'absolute', top: 10, right: 10, width: 20, height: 20, objectFit: 'contain' }}
        />
      )}
    </div>
  )
}

// ── Dropdown ──────────────────────────────────────────────────────────────────

function DropdownMenu({ children, anchorRect }) {
  const posStyle = anchorRect
    ? { position: 'fixed', top: anchorRect.bottom + 8, left: anchorRect.left }
    : { position: 'absolute', top: 'calc(100% + 8px)', left: 0 }
  return (
    <div
      style={{
        ...posStyle,
        zIndex: 200,
        backgroundColor: '#fde0d5',
        border: '2px solid #111',
        borderRadius: 12,
        minWidth: 180,
        maxHeight: 280,
        overflowY: 'auto',
        boxShadow: '4px 4px 0 #111',
      }}
    >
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

// ── FilterPill ────────────────────────────────────────────────────────────────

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

// ── ClosetPage ────────────────────────────────────────────────────────────────

export default function ClosetPage() {
  const navigate = useNavigate()
  const { items, addItem, updateItem, deleteItem } = useCloset()

  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  // null = closed, 'new' = add mode, item ID string = edit mode
  const [selectedItem, setSelectedItem] = useState(null)

  // Always derive the live item from the current items array so edits are reflected
  const selectedItemData = (selectedItem && selectedItem !== 'new')
    ? items.find(i => i.id === selectedItem) ?? null
    : null

  function handleSave(formData) {
    if (selectedItem === 'new') {
      addItem(formData)
    } else {
      updateItem(selectedItem, formData)
    }
    setSelectedItem(null)
  }

  function handleDelete(id) {
    deleteItem(id)
    setSelectedItem(null)
  }

  // Stable random order — computed once on mount, items already loaded from localStorage
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const shuffledAll = useMemo(() => shuffleArray(items), [])

  // Filter state
  const [activeCategory, setActiveCategory] = useState(null)
  const [activeSubcats,  setActiveSubcats]  = useState([])
  const [activeColors,   setActiveColors]   = useState([])
  const [activeSeasons,  setActiveSeasons]  = useState([])
  const [moreOptions,    setMoreOptions]    = useState(MORE_DEFAULTS)
  const [searchQuery,    setSearchQuery]    = useState('')
  const [searchOpen,     setSearchOpen]     = useState(false)
  const [openDropdown,   setOpenDropdown]   = useState(null)

  const toggleDropdown = name => setOpenDropdown(d => d === name ? null : name)
  const closeDropdown  = ()   => setOpenDropdown(null)

  // IDs of the 10 most recently added items
  const newIds = useMemo(() => new Set(
    [...items]
      .sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt) ||
        (Number(b.id) || 0) - (Number(a.id) || 0)
      )
      .slice(0, 10)
      .map(i => i.id)
  ), [items])

  // Items after applying all visibility + filter rules
  const visibleItems = useMemo(() => shuffledAll.filter(item => {
    if (item.archived  && !moreOptions.archived)  return false
    if (item.maternity && !moreOptions.maternity) return false
    if (item.workout   && !moreOptions.workout)   return false
    if (item.declutter && !moreOptions.declutter) return false
    if (activeColors.length  > 0 && !item.colors.some(c  => activeColors.includes(c)))  return false
    if (activeSeasons.length > 0 && !item.seasons.some(s => activeSeasons.includes(s))) return false
    if (searchQuery) {
      const q   = searchQuery.toLowerCase()
      const hay = `${item.name} ${(item.tags || []).join(' ')} ${item.notes}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  }), [shuffledAll, moreOptions, activeColors, activeSeasons, searchQuery])

  // Sections for the default carousel view
  const defaultSections = useMemo(() =>
    SECTIONS.map(s => ({
      ...s,
      items: s.key === 'new'
        ? visibleItems.filter(i => newIds.has(i.id))
        : visibleItems.filter(s.matches),
    })).filter(s => s.items.length > 0)
  , [visibleItems, newIds])

  // Active section and grid items (when category filter is on)
  const activeSection = SECTIONS.find(s => s.key === activeCategory) ?? null

  const gridItems = useMemo(() => {
    if (!activeSection) return []
    const base = activeSection.key === 'new'
      ? visibleItems.filter(i => newIds.has(i.id))
      : visibleItems.filter(activeSection.matches)
    return activeSubcats.length > 0
      ? base.filter(i => activeSubcats.includes(i.subcategory))
      : base
  }, [activeSection, visibleItems, activeSubcats, newIds])

  // Derived UI flags
  const categoryPillLabel = activeSection ? `${activeSection.label} ▾` : 'Category ▾'
  const showSubcatPill    = !!(activeSection?.subcategories?.length > 1)
  const moreActive        = Object.keys(MORE_DEFAULTS).some(k => moreOptions[k] !== MORE_DEFAULTS[k])
  const hasActiveFilters  = !!activeCategory || activeSubcats.length > 0 || activeColors.length > 0 || activeSeasons.length > 0 || moreActive || !!searchQuery

  // Handlers
  function selectCategory(key) {
    setActiveCategory(prev => (prev === key ? null : key))
    setActiveSubcats([])
    closeDropdown()
  }
  function toggleSubcat(s)  { setActiveSubcats(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]) }
  function toggleColor(c)   { setActiveColors(prev  => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]) }
  function toggleSeason(s)  { setActiveSeasons(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]) }
  function toggleMore(key)  { setMoreOptions(prev   => ({ ...prev, [key]: !prev[key] })) }
  function clearAllFilters() {
    setActiveCategory(null)
    setActiveSubcats([])
    setActiveColors([])
    setActiveSeasons([])
    setMoreOptions(MORE_DEFAULTS)
    setSearchQuery('')
    setSearchOpen(false)
  }

  return (
    <>
    {/* ── Page backdrop — home screen peeks through on all sides ── */}
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #9ecfcc 0%, #e8a882 58%, #e8874a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    }}>
      {/* Dot pattern matching home screen */}
      <div style={{
        position: 'absolute',
        inset: 0,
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
        backgroundColor: '#e2c96e',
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
          <span style={{ fontWeight: 400, fontSize: 20, marginLeft: 6 }}>Closet</span>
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
        {/* Click-outside overlay — below filter bar (zIndex 9) so pills remain clickable */}
        {openDropdown && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={closeDropdown} />
        )}
        <div className="hide-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: 10, overflowX: 'auto', flexWrap: 'nowrap', paddingLeft: 20 }}>

        {/* Category */}
        <FilterPill
          label={categoryPillLabel}
          active={!!activeCategory}
          isOpen={openDropdown === 'category'}
          onClick={() => toggleDropdown('category')}
        >
          <DropdownMenu>
            {SECTIONS.map(s => (
              <DropdownOption
                key={s.key}
                label={s.label}
                selected={activeCategory === s.key}
                onClick={() => selectCategory(s.key)}
              />
            ))}
          </DropdownMenu>
        </FilterPill>

        {/* Subcategory — only when applicable */}
        {showSubcatPill && (
          <FilterPill
            label="Subcategory ▾"
            active={activeSubcats.length > 0}
            isOpen={openDropdown === 'subcategory'}
            onClick={() => toggleDropdown('subcategory')}
          >
            <DropdownMenu>
              {activeSection.subcategories.map(s => (
                <DropdownOption
                  key={s}
                  label={cap(s)}
                  selected={activeSubcats.includes(s)}
                  onClick={() => toggleSubcat(s)}
                />
              ))}
            </DropdownMenu>
          </FilterPill>
        )}

        {/* Color */}
        <FilterPill
          label="Color"
          active={activeColors.length > 0}
          isOpen={openDropdown === 'color'}
          onClick={() => toggleDropdown('color')}
        >
          <DropdownMenu>
            {COLOR_OPTIONS.map(c => (
              <DropdownOption
                key={c}
                label={cap(c)}
                selected={activeColors.includes(c)}
                onClick={() => toggleColor(c)}
              />
            ))}
          </DropdownMenu>
        </FilterPill>

        {/* Season */}
        <FilterPill
          label="Season"
          active={activeSeasons.length > 0}
          isOpen={openDropdown === 'season'}
          onClick={() => toggleDropdown('season')}
        >
          <DropdownMenu>
            {SEASON_OPTIONS.map(s => (
              <DropdownOption
                key={s}
                label={cap(s)}
                selected={activeSeasons.includes(s)}
                onClick={() => toggleSeason(s)}
              />
            ))}
          </DropdownMenu>
        </FilterPill>

        {/* More... */}
        <FilterPill
          label="More..."
          active={moreActive}
          isOpen={openDropdown === 'more'}
          onClick={() => toggleDropdown('more')}
        >
          <DropdownMenu>
            {Object.keys(MORE_DEFAULTS).map(key => (
              <DropdownOption
                key={key}
                label={MORE_LABELS[key]}
                selected={moreOptions[key]}
                onClick={() => toggleMore(key)}
              />
            ))}
          </DropdownMenu>
        </FilterPill>

        {/* Search */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          {searchOpen ? (
            <input
              autoFocus
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onBlur={() => { if (!searchQuery) setSearchOpen(false) }}
              placeholder="Search..."
              style={{
                padding: '8px 16px',
                border: '2px solid #111',
                borderRadius: 14,
                backgroundColor: searchQuery ? '#fde0d5' : '#fff',
                fontFamily: 'inherit',
                fontSize: 16,
                outline: 'none',
                width: 180,
                lineHeight: 1,
              }}
            />
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              style={{ ...PILL, backgroundColor: searchQuery ? '#fde0d5' : '#fff' }}
            >
              <img src={spyglassSrc} alt="" style={{ width: 16, height: 16, objectFit: "contain" }} /> Search
            </button>
          )}
        </div>

        {/* Clear — only shown when filters are active */}
        {hasActiveFilters && (
          <button onClick={clearAllFilters} style={{ ...PILL, backgroundColor: '#fff' }}>
            ✕ Clear
          </button>
        )}

        {/* + Add item — desktop only */}
        {!isMobile && (
          <button
            onClick={() => setSelectedItem('new')}
            style={{ ...PILL, backgroundColor: '#111', color: '#fff', fontWeight: 500, marginLeft: 'auto' }}
          >
            + Add item
          </button>
        )}
        <div style={{ minWidth: 20, flexShrink: 0 }} />{/* right-edge spacer */}
        </div>{/* end scrollable pills row */}
      </div>

      {/* ── Content area ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}>
        {activeCategory ? (
          /* Filtered grid view */
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 4 }}>
            {gridItems.length === 0
              ? <p style={{ color: '#888', fontStyle: 'italic' }}>No items match these filters.</p>
              : gridItems.map(item => <ItemCard key={item.id} item={item} onClick={() => setSelectedItem(item.id)} small={isMobile} disabled={isMobile} />)
            }
          </div>
        ) : (
          /* Default carousel view */
          defaultSections.map(section => (
            <div key={section.key} style={{ marginBottom: 36 }}>
              <h2 style={{ margin: '0 0 14px', fontWeight: 700, fontSize: 19, color: '#111' }}>
                {section.label}
              </h2>
              <div className="hide-scrollbar" style={{ display: 'flex', gap: 12, overflowX: 'auto', margin: '0 -20px', padding: '4px 20px 8px' }}>
                {section.items.map(item => <ItemCard key={item.id} item={item} onClick={() => setSelectedItem(item.id)} small={isMobile} disabled={isMobile} />)}
              </div>
            </div>
          ))
        )}
      </div>

      </div>
    </div>

    <ItemModal
      isOpen={selectedItem !== null}
      item={selectedItemData}
      onClose={() => setSelectedItem(null)}
      onSave={handleSave}
      onDelete={handleDelete}
    />
    </>
  )
}
