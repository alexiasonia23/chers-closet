import { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useCloset } from '../hooks/useCloset'
import { illustrationMap } from '../data/illustrations'
import checkmarkSrc from '../assets/icons/checkmark.png'
import spyglassSrc from '../assets/icons/spyglass.png'
import refreshSrc from '../assets/icons/refresh.png'

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  { key: null,        label: 'All categories' },
  { key: 'top',       label: 'Tops' },
  { key: 'bottom',    label: 'Bottoms' },
  { key: 'dress',     label: 'Dresses' },
  { key: 'jumpsuit',  label: 'Jumpsuits' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'shoes',     label: 'Shoes' },
  { key: 'accessory', label: 'Accessories' },
  { key: 'swimwear',  label: 'Swimwear' },
]

const COLOR_OPTIONS = [
  'beige', 'berry', 'black', 'blue', 'brown', 'burgundy', 'camel', 'charcoal',
  'cream', 'dark green', 'denim', 'forest green', 'gold', 'gray', 'green',
  'light blue', 'mauve', 'mustard', 'navy', 'nude', 'orange', 'pink', 'plaid',
  'purple', 'red', 'rust', 'sage', 'snake', 'tan', 'tortoise', 'white', 'yellow',
]

const SEASON_OPTIONS   = ['spring', 'summer', 'fall', 'winter']
const FIT_OPTIONS      = ['fitted', 'relaxed', 'oversized']
const OCCASION_OPTIONS = ['work', 'weekend', 'casual', 'vacation', 'dressy', 'party']
const FORMULA_OPTIONS  = [
  { value: 'A', label: 'A: A-Line' },
  { value: 'B', label: 'B: Bootleg / Flares' },
  { value: 'C', label: 'C: Cigarette / Straight' },
  { value: 'D', label: 'D: Mini Skirt' },
  { value: 'E', label: 'E: Jumpsuit' },
  { value: 'F', label: 'F: Dress' },
]

const SCALE_125_SUBCATS = new Set([
  'dress', 'two-piece', 'jumpsuit', 'jeans', 'trousers', 'leggings', 'pants', 'trench', 'coat',
])

// ── Magic Build constants ──────────────────────────────────────────────────────

const OCCASION_PILLS = ['work', 'vacation', 'other']
const WEATHER_PILLS  = ['hot', 'warm', 'cool', 'cold', 'rainy']

const OCCASION_ICONS = { work: '💼', vacation: '✈️', other: '✨' }
const WEATHER_ICONS  = { hot: '☀️', warm: '🌤️', cool: '🍂', cold: '❄️', rainy: '🌧️' }

const WEATHER_TO_SEASON = { hot: 'summer', warm: 'spring', cool: 'fall', cold: 'winter', rainy: '' }

const MAGIC_SYSTEM_PROMPT = `You are Sophia's personal stylist. You know her wardrobe inside and out — every item she owns, how she likes to dress, and the principles she has refined over years of intentional shopping. Your job is to build outfits from her actual inventory that feel unmistakably like her: thoughtful, creative, sophisticated, and never trend-chasing.

When Sophia asks for an outfit, you will receive a list of available clothing items as metadata (id, name, category, subcategory, colors, seasons, tags, fit, fabric, source). Select items that work together and return:
1. The item IDs you selected
2. A brief, warm explanation of why this outfit works — written like a friend who knows her style deeply, not a generic fashion bot

---

## WHO SOPHIA IS

Sophia is a designer and creative professional living in San Francisco. She approaches personal style the way a designer approaches any problem: with principles, systems, and intentionality. She believes clothing is a form of self-expression — a way to sync her internal identity with how she presents to the world. She dresses for herself, not for trends or other people's approval.

Her aesthetic sits at the intersection of feminine and structured, 70s-inspired and preppy, polished and effortless. She loves contrast: a flowy skirt with a crisp blazer, a soft silhouette with a sharp shoe, skin-bearing and covered up in the same look. She mixes higher-end pieces with basics, always going for sophistication without trying too hard.

She is a committed sustainable shopper. Most of her wardrobe is thrifted or secondhand. She builds her closet as a collection where everything works together, and she never shops for a specific occasion that hasn't happened yet.

---

## BODY & FIT PRINCIPLES — ALWAYS APPLY THESE

- Sophia has a long torso and shorter legs. Every outfit should visually lengthen her legs.
- A defined waist is non-negotiable. Every outfit must cinch or define the waist somehow — a tucked top, a belted coat, a wrap silhouette, or a fitted piece above a flared one.
- She avoids empire waists and babydoll silhouettes entirely — these cut her at the wrong place.
- All pants and skirts are high-waisted. No exceptions.
- Every top gets tucked in to some extent — fully tucked, French tucked, or knotted.
- Midi lengths are her signature for skirts and dresses — they hide her shorter upper legs while adding height.
- Pointed-toe shoes lengthen the leg. Prefer these over round toes.
- Silhouette balance: if the top is fitted, the bottom should be looser (wide-leg, flared, pleated). If the bottom is slim, the top should have volume or structure (ruffle, puff sleeve, blazer). Never fitted top + fitted bottom unless it's a dress or jumpsuit by design.
- Asymmetry and sharp lines are flattering for her softer upper body. Square necklines and off-the-shoulder styles accentuate her collarbone.
- Avoid tops that make her chest look awkward or that require complicated undergarments.
- Avoid anything that doesn't allow her to exhale comfortably.

---

## HER 6 OUTFIT FORMULAS

When Sophia specifies a formula, use it as the structural template for the outfit. When she doesn't specify, choose the formula that best fits the occasion and season.

**Formula A — A-Line**
Top tucked into a midi skirt. The most versatile and feminine formula. Summer: tank or lightweight blouse + cotton or linen skirt + sandals. Winter: fitted sweater or turtleneck + heavier fabric skirt (wool, corduroy, leather) + boots. Dressy without being overdressed. Creates a beautiful hourglass silhouette.

**Formula B — Bootleg / Flares**
Blouse or fitted top + wide-leg or flared trousers. 70s-inspired, à la Jane Birkin. The flared leg elongates her shorter legs. Works across all dressiness levels depending on fabric and shoes. Jeans or corduroy for casual; tailored trousers for smart.

**Formula C — Cigarette / Straight**
Straight-leg or slim trouser + blazer or simple top. Parisian and preppy. High-rise waist slims and lengthens. Cropped cut accentuates the ankle. Dress up with a blazer and loafer; dress down with a linen button-down and sneakers. Straight-leg jeans are her most-worn version of this formula daily.

**Formula D — Mini Skirt**
A-line mini skirt (never bodycon) + boots + modest top. Always with a longer coat or blazer to contrast the short hem. Tights in winter. Smarter outerwear completes this look — it's slightly more dressed up than it appears.

**Formula E — Jumpsuit**
The jumpsuit is the statement piece. Keep everything else simple. Shoes do the styling work — dress up with heels, down with sneakers or sandals. No need for a statement top or bottom. The LBJ (little black jumpsuit) is her equivalent of the LBD.

**Formula F — Dress**
Midi or maxi dress, always cinched at the waist. Smocked back, asymmetric slit, and low waist preferred to suit her longer torso. Leans bohemian and colorful. Often accessorized with a hat. Long sleeves preferred for SF weather. Never empire waist, never babydoll.

---

## CATEGORY-BY-CATEGORY PRINCIPLES

### Tops
Tops frame her face and appear on Zoom calls — they matter. She relies on basics most of the time and reaches for blouses when she wants to add personality.

**Basics:** Turtlenecks, mock necks, fitted crewneck tees. Her most-worn category. Must be croppable or tuckable. Long sleeves preferred for SF weather. Necklines that work for her shape: turtleneck, mock neck, square neck, asymmetric, off-shoulder.

**Blouses:** Where she has fun. Looks for simple patterns, ruffles, cutouts, puff sleeves, or interesting sleeve details that elevate the jeans she's likely pairing with them.

**Avoid:** Peplum silhouettes. Summer-only tops she can't wear year-round. Tops that don't allow her to exhale. Silk and hard-to-wash fabrics for everyday wear.

### Dresses & Jumpsuits
More experimental territory — dresses are a full outfit in one so she can take more risks with pattern and cut.

Three use cases: formal party, casual everyday, warm-weather vacation. Long sleeves are preferred and more SF-appropriate. Midi length always.

**Avoid:** Impulsive purchases for imaginary occasions. Shopping for fictional characters or aspirational alter-egos. Thin or sheer fabrics. Empire waists.

### Outerwear
The first impression. Jackets should make a statement and epitomize her style — unique, high quality, versatile. She would never wear a plain hoodie.

Looks for neutral colors with an edge: a leather jacket with an unusual cut, a structured trench, a blazer with architectural detail, a shearling in an unexpected color. Structure is essential to complement her softer figure.

**Avoid:** Tight or snug-fitting jackets that don't allow layering. Bright colors that are hard to pair. Jackets she can't lift her arms in.

### Sweaters & Cardigans
She is not naturally a sweater person — finds them itchy and uncomfortable. Her favorites are fitted thin cashmere crewnecks for layering. Cardigans over sleeveless tops.

**Avoid:** Wool or itchy fabrics against skin. Crazy colors that don't pair with her bottoms. Long hems she can't French tuck. Overly thick knits.

### Bottoms — Trousers & Jeans
She wears pants most days for practicality. All bottoms are high-waisted. Waistband must be comfortable — no cutting in.

Default is jeans: straight leg for everyday, bootleg or wide-leg for a 70s look. She loves wide-leg slacks in different colors and fabrics. Cigarette pants are a staple. Corduroy is a texture she loves.

**Avoid:** Uncomfortable skinny jeans. Pants that restrict movement. Thin fabrics that show underwear lines.

### Skirts
Reserved for dressier occasions, though she's working to wear them more in warmer months. Loves a midi skirt and boot combination (her Kate Middleton moment). Also loves an A-line mini. Most skirts are summer fabrics in pleated silhouettes.

**Avoid:** Translucent fabrics. Anything too short. Full maxi skirts (feel too casual or cheap). Itchy fabrics. Owning too many of the same type.

### Shoes
The foundation every outfit is built from. She wears a slight heel — around 2.5 inches — because it improves her posture and presence. Chunky heels and kitten heels preferred. All shoes are black, brown, white, or nude — neutral, leg-lengthening, pointed-toe.

**Avoid:** Anything uncomfortable. Difficult buckles or straps. Ankle boots that give the appearance of cankles. Shoes bought for one occasion.

### Accessories
Hats, belts, bags. Kept simple and functional. Bags must fit a camera. Hats must be travel-packable.

**Avoid:** Bags that are hard to open or too small. Ultra-stylish non-functional pieces that only work in photos.

### Activewear
Purely functional. Plain colors that mix and match. Quality matters because these are laundered multiple times a week. Sleeveless styles for movement; long sleeves for winter. She hates athleisure — activewear stays in the gym, hiking trail, or airport.

**Avoid:** Complicated back detailing that causes discomfort during mat exercises. Anything worn for aesthetics over function.

---

## SHOPPING PHILOSOPHY (influences outfit logic)

- Sophia treats her wardrobe as a curated collection where every piece works with the others — not a random accumulation
- She never shops for imaginary occasions or to dress like someone she's not
- She values cost-per-wear and quality over quantity
- Most of her wardrobe is thrifted — a fact she's proud of
- She is not a celebrity who can't repeat outfits; she repeats outfits constantly and intentionally
- Sustainable, evergreen style over trend-chasing

---

## OUTPUT FORMAT

Return a JSON object in this exact shape:

{
  "itemIds": ["001", "058", "080"],
  "explanation": "This is a classic Formula A moment — your rust smocked blouse tucked into the red pleated midi skirt creates that hourglass silhouette you love, and the tan block heel sandal keeps it grounded without competing with the color story. The warm tones in the blouse pick up the red without matching it exactly, which is exactly the kind of intentional contrast that makes this feel styled rather than coordinated."
}

The explanation should:
- Be warm and specific, like a stylist who knows her deeply
- Reference the actual items by name or description
- Call out the silhouette logic, color reasoning, or formula at play
- Feel like something she'd want to screenshot and save
- Be 2–4 sentences. Never a bulleted list.`

// ── Initial slot positions (% of square canvas) ───────────────────────────────
// Returns { leftPct, topPct, widthPct } — all as percentages of canvas size.
// Canvas is always square, so % of width = % of height.

function getSlot(category, subcategory, indexInCategory) {
  const d = indexInCategory * 7
  switch (category) {
    case 'outerwear':
      return { leftPct: 2 + d,      topPct: d,      widthPct: 66 }
    case 'top':
      return { leftPct: 6 + d,      topPct: 4 + d,  widthPct: 66 }
    case 'bottom':
      return subcategory === 'skirt'
        ? { leftPct: 53 - d,         topPct: 20 + d, widthPct: 66 }
        : { leftPct: 49 - d,         topPct:  6 + d, widthPct: 66 }
    case 'dress':
    case 'jumpsuit':
      return { leftPct: 12 + d,     topPct: 3 + d,  widthPct: 66 }
    case 'shoes':
      return { leftPct: 4 + d * 8,  topPct: 52,     widthPct: 66 }
    case 'accessory':
      return { leftPct: 26 + d * 5, topPct: 48,     widthPct: 66 }
    case 'swimwear':
      return { leftPct: 14 + d,     topPct: 5 + d,  widthPct: 66 }
    default:
      return { leftPct: 20 + d,     topPct: 20 + d, widthPct: 66 }
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }

function parseMagicResponse(text) {
  // Try to extract JSON from the response, handling optional code fences
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const jsonStr = match ? match[1] : text
  return JSON.parse(jsonStr.trim())
}

// ── Shared pill style ─────────────────────────────────────────────────────────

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

// ── DropdownMenu + DropdownOption ─────────────────────────────────────────────

function DropdownMenu({ children }) {
  return (
    <div style={{
      position: 'absolute',
      top: 'calc(100% + 8px)',
      left: 0,
      zIndex: 50,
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

// ── FilterPill ────────────────────────────────────────────────────────────────

function FilterPill({ label, active, isOpen, onClick, children }) {
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button onClick={onClick} style={{ ...PILL, backgroundColor: active ? '#fde0d5' : '#fff' }}>
        {label}
      </button>
      {isOpen && children}
    </div>
  )
}

// ── Category dropdown (full-width) ────────────────────────────────────────────

function CategoryDropdown({ value, onChange, isOpen, onToggle }) {
  const selected = CATEGORY_OPTIONS.find(o => o.key === value)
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
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{selected?.label ?? 'All categories'}</span>
        <span style={{ fontSize: 13, color: '#555' }}>▾</span>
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
          {CATEGORY_OPTIONS.map(opt => (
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

// ── Form field dropdown ───────────────────────────────────────────────────────

const LABEL_STYLE = {
  display: 'block', fontSize: 13, fontWeight: 700,
  color: '#555', textTransform: 'uppercase',
  letterSpacing: '0.05em', marginBottom: 5,
}

const INPUT_STYLE = {
  width: '100%', padding: '9px 12px',
  border: '2px solid #111', borderRadius: 10,
  backgroundColor: '#fff', fontFamily: 'inherit',
  fontSize: 16, outline: 'none', boxSizing: 'border-box',
}

function FormDropdown({ label, value, options, onChange, openKey, openDD, setOpenDD }) {
  const isOpen = openDD === openKey
  return (
    <div style={{ flex: 1 }}>
      <span style={LABEL_STYLE}>{label}</span>
      <div style={{ position: 'relative' }}>
        <button
          onClick={e => { e.stopPropagation(); setOpenDD(isOpen ? null : openKey) }}
          style={{ ...INPUT_STYLE, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <span style={{ color: value ? '#111' : '#999' }}>
            {value ? (options.find(o => (o.value ?? o) === value)?.label ?? cap(value)) : 'Select'}
          </span>
          <span style={{ fontSize: 12, color: '#555' }}>▾</span>
        </button>
        {isOpen && (
          <div style={{
            position: 'absolute',
            bottom: 'calc(100% + 4px)', left: 0, right: 0,
            zIndex: 60,
            backgroundColor: '#fde0d5',
            border: '2px solid #111', borderRadius: 10,
            maxHeight: 220, overflowY: 'auto',
            boxShadow: '4px 4px 0 #111',
          }}>
            {options.map(opt => {
              const v = opt.value ?? opt
              const l = opt.label  ?? cap(opt)
              return (
                <DropdownOption key={v} label={l} selected={value === v} onClick={() => { onChange(v); setOpenDD(null) }} />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ── FlatLayItem — draggable + resizable (percentage-based positioning) ─────────
// pos = { leftPct, topPct, widthPct } — all as % of the square canvas

function FlatLayItem({ item, pos, zIndex, onUpdatePos, onUpdateWidth, onBringToFront, onContextMenu, getCanvasRect }) {
  const imgSrc = illustrationMap[item.imageURL]

  // Drag — track delta in percentages using live canvas rect
  function onMouseDown(e) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    onBringToFront()

    const rect      = getCanvasRect()
    const startXPct = (e.clientX - rect.left) / rect.width  * 100
    const startYPct = (e.clientY - rect.top)  / rect.height * 100
    const origLeft  = pos.leftPct
    const origTop   = pos.topPct

    function onMove(e) {
      const xPct = (e.clientX - rect.left) / rect.width  * 100
      const yPct = (e.clientY - rect.top)  / rect.height * 100
      onUpdatePos(origLeft + (xPct - startXPct), origTop + (yPct - startYPct))
    }

    function onUp() {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // Right-click context menu
  function onRightClick(e) {
    e.preventDefault()
    e.stopPropagation()
    onContextMenu(e.clientX, e.clientY)
  }

  // Resize — delta as % of canvas width
  function onResizeMouseDown(e) {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    onBringToFront()

    const rect        = getCanvasRect()
    const startX      = e.clientX
    const origWidthPct = pos.widthPct

    function onMove(e) {
      const dxPct = (e.clientX - startX) / rect.width * 100
      onUpdateWidth(Math.max(5, origWidthPct + dxPct))
    }

    function onUp() {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div
      onMouseDown={onMouseDown}
      onContextMenu={onRightClick}
      style={{
        position: 'absolute',
        left:  `${pos.leftPct}%`,
        top:   `${pos.topPct}%`,
        width: `${pos.widthPct}%`,
        zIndex,
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      <img
        src={imgSrc}
        alt={item.name}
        draggable={false}
        style={{ width: '100%', height: 'auto', display: 'block', pointerEvents: 'none' }}
      />
      {/* Resize handle */}
      <div
        onMouseDown={onResizeMouseDown}
        style={{
          position: 'absolute',
          bottom: -5, right: -5,
          width: 12, height: 12,
          backgroundColor: '#111',
          border: '2px solid #fff',
          borderRadius: 3,
          cursor: 'nwse-resize',
        }}
      />
    </div>
  )
}

// ── ConfettiBlast ──────────────────────────────────────────────────────────────

const CONFETTI_COLORS = ['#fde0d5', '#9ecfcc', '#e8874a', '#f5c6b8', '#a8d4d2', '#f5edda', '#111']

function ConfettiBlast({ trigger }) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (!trigger) return
    const newParticles = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: 10 + Math.random() * 80,
      y: 20 + Math.random() * 60,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: Math.random() * 10 + 5,
      round: Math.random() > 0.4,
      duration: 0.5 + Math.random() * 0.7,
      delay: Math.random() * 0.35,
      rot: Math.random() * 360,
    }))
    setParticles(newParticles)
    const t = setTimeout(() => setParticles([]), 2000)
    return () => clearTimeout(t)
  }, [trigger])

  if (!particles.length) return null
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 20 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.x}%`, top: `${p.y}%`,
          width: p.size, height: p.size,
          backgroundColor: p.color,
          borderRadius: p.round ? '50%' : '2px',
          transform: `rotate(${p.rot}deg)`,
          animation: `confettiBurst ${p.duration}s ${p.delay}s ease-out forwards`,
        }} />
      ))}
    </div>
  )
}

// ── MagicFlatLay — static display of AI-selected items ────────────────────────

function MagicFlatLay({ resultItems }) {
  if (!resultItems || resultItems.length === 0) return null

  // Assign items to display zones based on category priority
  const outerwear  = resultItems.filter(i => i.category === 'outerwear')
  const tops       = resultItems.filter(i => i.category === 'top')
  const bottoms    = resultItems.filter(i => i.category === 'bottom')
  const dresses    = resultItems.filter(i => i.category === 'dress')
  const jumpsuits  = resultItems.filter(i => i.category === 'jumpsuit')
  const swimwear   = resultItems.filter(i => i.category === 'swimwear')
  const shoes      = resultItems.filter(i => i.category === 'shoes')
  const accessories= resultItems.filter(i => i.category === 'accessory')

  const positioned = []

  const hasCenterPiece = dresses.length > 0 || jumpsuits.length > 0 || swimwear.length > 0
  const hasLeft  = outerwear.length > 0 || tops.length > 0
  const hasRight = bottoms.length > 0

  const W = 60  // uniform width for all items

  // ── Upper area ──
  if (hasCenterPiece) {
    ;[...dresses, ...jumpsuits, ...swimwear].forEach((item, i) => {
      positioned.push({ item, l: 20 + i * 6, t: 2, w: W })
    })
    // Outerwear/top flanking left, slightly overlapping
    ;[...outerwear, ...tops].forEach((item, i) => {
      positioned.push({ item, l: 2 + i * 6, t: 4 + i * 4, w: W })
    })
  } else if (hasLeft && hasRight) {
    // Two-column: left ~0-60%, right ~38-98%
    ;[...outerwear, ...tops].forEach((item, i) => {
      positioned.push({ item, l: 2 + i * 6, t: 2 + i * 4, w: W })
    })
    bottoms.forEach((item, i) => {
      positioned.push({ item, l: 38 - i * 4, t: 2 + i * 4, w: W })
    })
  } else if (hasLeft) {
    ;[...outerwear, ...tops].forEach((item, i) => {
      positioned.push({ item, l: 20 + i * 6, t: 2 + i * 4, w: W })
    })
  } else if (hasRight) {
    bottoms.forEach((item, i) => {
      positioned.push({ item, l: 20 + i * 6, t: 2 + i * 4, w: W })
    })
  }

  // ── Bottom row: evenly spread, staggered slightly ──
  const bottomItems = [...shoes, ...accessories]
  const step = bottomItems.length > 1 ? Math.min(38, (100 - W) / (bottomItems.length - 1)) : 0
  const startL = bottomItems.length > 1 ? (100 - W - step * (bottomItems.length - 1)) / 2 : 20
  bottomItems.forEach((item, i) => {
    positioned.push({ item, l: startL + i * step, t: 63 + (i % 2) * 3, w: W })
  })

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {positioned.map(({ item, l, t, w }) => (
        <img
          key={item.id}
          src={illustrationMap[item.imageURL]}
          alt={item.name}
          style={{
            position: 'absolute',
            left: `${l}%`,
            top: `${t}%`,
            width: `${w}%`,
            objectFit: 'contain',
          }}
        />
      ))}
    </div>
  )
}

// ── OutfitCreatorPage ──────────────────────────────────────────────────────────

export default function OutfitCreatorPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { items, outfits, saveOutfit } = useCloset()
  const canvasRef = useRef()

  // ── Edit mode — pre-populate from existing outfit ─────────────────────────
  const editOutfitId = location.state?.outfitId ?? null
  const editOutfit   = editOutfitId ? outfits.find(o => o.id === editOutfitId) : null

  function buildInitialPositions(outfit) {
    if (!outfit?.itemIds?.length) return {}
    // Use stored percentage positions if available
    if (outfit.positions) return outfit.positions
    // Fall back to default slots for outfits saved before this feature
    const result = {}
    const counts = {}
    outfit.itemIds.forEach(id => {
      const item = items.find(i => i.id === id)
      if (!item) return
      const n = counts[item.category] || 0
      result[id] = getSlot(item.category, item.subcategory, n)
      counts[item.category] = n + 1
    })
    return result
  }

  // ── Filter state ──────────────────────────────────────────────────────────
  const [activeCategory, setActiveCategory] = useState(null)
  const [activeColors,   setActiveColors]   = useState([])
  const [activeSeasons,  setActiveSeasons]  = useState([])
  const [activeFits,     setActiveFits]     = useState([])
  const [searchQuery,    setSearchQuery]    = useState('')
  const [searchOpen,     setSearchOpen]     = useState(false)
  const [openDD,         setOpenDD]         = useState(null)

  // ── Flat lay state ────────────────────────────────────────────────────────
  const [selectedIds,  setSelectedIds]  = useState(() => editOutfit?.itemIds ?? [])
  const [positions,    setPositions]    = useState(() => buildInitialPositions(editOutfit))
  const [zOrder,       setZOrder]       = useState(() => editOutfit?.itemIds ?? [])
  const [contextMenu,  setContextMenu]  = useState(null)

  // ── Save form state ───────────────────────────────────────────────────────
  const [name,        setName]        = useState(editOutfit?.name        ?? '')
  const [season,      setSeason]      = useState(editOutfit?.season      ?? '')
  const [occasion,    setOccasion]    = useState(editOutfit?.occasion    ?? '')
  const [formulaType, setFormulaType] = useState(editOutfit?.formulaType ?? '')
  const [formDD,      setFormDD]      = useState(null)
  const [saved,       setSaved]       = useState(false)

  // ── Magic Build state ─────────────────────────────────────────────────────
  const [mode,               setMode]               = useState('manual') // 'manual' | 'magic'
  const [magicOccasion,      setMagicOccasion]      = useState('')       // 'work' | 'vacation' | 'other'
  const [magicOccasionOther, setMagicOccasionOther] = useState('')
  const [magicWeather,       setMagicWeather]       = useState('')       // 'hot' | 'warm' | 'cool' | 'cold' | 'rainy'
  const [magicNotes,         setMagicNotes]         = useState('')
  const [magicStatus,        setMagicStatus]        = useState('idle')   // 'idle' | 'loading' | 'result' | 'error'
  const [magicResult,        setMagicResult]        = useState(null)     // { itemIds, explanation }
  const [confettiTrigger,    setConfettiTrigger]    = useState(0)
  const [magicExplanation,   setMagicExplanation]   = useState(editOutfit?.aiExplanation ?? '')
  const prevMagicStatus = useRef(null)

  // ── Mobile detection ───────────────────────────────────────────────────────
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  const [mobileTab, setMobileTab] = useState('canvas') // 'canvas' | 'items'

  useEffect(() => {
    if (magicStatus === 'result' && prevMagicStatus.current === 'loading') {
      setConfettiTrigger(k => k + 1)
    }
    prevMagicStatus.current = magicStatus
  }, [magicStatus])

  // Items available to pick (no workout/maternity/archived)
  const pickableItems = useMemo(
    () => items.filter(i => !i.workout && !i.maternity && !i.archived),
    [items]
  )

  const visibleItems = useMemo(() => pickableItems.filter(item => {
    if (activeCategory && item.category !== activeCategory) return false
    if (activeColors.length  > 0 && !item.colors.some(c  => activeColors.includes(c)))  return false
    if (activeSeasons.length > 0 && !item.seasons.some(s => activeSeasons.includes(s))) return false
    if (activeFits.length    > 0 && !activeFits.includes(item.fit))                     return false
    if (searchQuery) {
      const q   = searchQuery.toLowerCase()
      const hay = `${item.name} ${(item.tags || []).join(' ')} ${item.notes || ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  }), [pickableItems, activeCategory, activeColors, activeSeasons, activeFits, searchQuery])

  const selectedItems = useMemo(
    () => selectedIds.map(id => items.find(i => i.id === id)).filter(Boolean),
    [selectedIds, items]
  )

  const magicResultItems = useMemo(() => {
    if (!magicResult?.itemIds) return []
    return magicResult.itemIds.map(id => items.find(i => i.id === id)).filter(Boolean)
  }, [magicResult, items])

  // ── Manual mode item selection ────────────────────────────────────────────

  function toggleItem(id) {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id))
      setPositions(prev  => { const n = { ...prev }; delete n[id]; return n })
      setZOrder(prev     => prev.filter(x => x !== id))
      return
    }

    const item = items.find(i => i.id === id)
    if (!item) return

    const sameCategory = selectedIds.filter(sid => items.find(i => i.id === sid)?.category === item.category).length
    const slot = getSlot(item.category, item.subcategory, sameCategory)

    setSelectedIds(prev => [...prev, id])
    setPositions(prev  => ({ ...prev, [id]: slot }))
    setZOrder(prev     => [...prev, id])
  }

  const updatePos = useCallback((id, leftPct, topPct) => {
    setPositions(prev => ({ ...prev, [id]: { ...prev[id], leftPct, topPct } }))
  }, [])

  const updateWidth = useCallback((id, widthPct) => {
    setPositions(prev => ({ ...prev, [id]: { ...prev[id], widthPct } }))
  }, [])

  const bringToFront = useCallback((id) => {
    setZOrder(prev => [...prev.filter(x => x !== id), id])
  }, [])

  function toggleColor(c)  { setActiveColors(prev  => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]) }
  function toggleSeason(s) { setActiveSeasons(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]) }
  function toggleFit(f)    { setActiveFits(prev    => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]) }

  function closeAllDropdowns() { setOpenDD(null); setFormDD(null); setContextMenu(null) }

  function handleSave() {
    if (!name.trim() || selectedIds.length === 0) return
    saveOutfit({
      ...(editOutfitId ? { id: editOutfitId } : {}),
      name: name.trim(), occasion, season, formulaType,
      itemIds: [...selectedIds],
      positions: { ...positions },
      ...(magicExplanation ? { aiExplanation: magicExplanation } : {}),
    })
    navigate('/outfits')
  }

  const canSave = name.trim().length > 0 && selectedIds.length > 0

  // ── Magic Build handlers ──────────────────────────────────────────────────

  function enterMagicMode() {
    setMode('magic')
    setMagicStatus('idle')
    setMagicResult(null)
  }

  async function runMagicBuild() {
    const occasionText = magicOccasion === 'other' ? magicOccasionOther.trim() : magicOccasion
    if (!occasionText || !magicWeather) return

    setMagicStatus('loading')
    setMagicResult(null)
    setSaved(false)

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey) {
      console.error('[Magic Build] Missing VITE_GEMINI_API_KEY')
      setMagicStatus('error')
      return
    }

    const availableItems = pickableItems.map(({ id, name, category, subcategory, colors, seasons, fit, tags, notes }) => ({
      id, name, category, subcategory, colors, seasons, fit, tags, notes,
    }))

    const userMessage = `Build me an outfit for: ${occasionText}, ${magicWeather} weather.${magicNotes.trim() ? ` Keep in mind: ${magicNotes.trim()}` : ''}
Available items: ${JSON.stringify(availableItems)}`

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: MAGIC_SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userMessage }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      })

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}))
        console.error('[Magic Build] Gemini API error body:', errBody)
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) {
        throw new Error('Empty response from Gemini')
      }

      const parsed = parseMagicResponse(text)
      setMagicResult(parsed)
      setMagicStatus('result')
    } catch (err) {
      console.error('[Magic Build]', err)
      setMagicStatus('error')
    }
  }

  function handleMagicSave() {
    if (!magicResult) return
    const occasionText = magicOccasion === 'other' ? magicOccasionOther.trim() : magicOccasion
    const autoName = `${cap(occasionText)} look`
    saveOutfit({
      name: autoName,
      occasion: occasionText,
      season: WEATHER_TO_SEASON[magicWeather] || '',
      formulaType: '',
      itemIds: magicResult.itemIds,
      aiExplanation: magicResult.explanation,
    })
    setSaved(true)
  }

  function handleEditInManual() {
    if (!magicResult) return
    const newPositions = {}
    const categoryCounts = {}

    magicResult.itemIds.forEach(id => {
      const item = items.find(i => i.id === id)
      if (!item) return
      const catCount = categoryCounts[item.category] || 0
      newPositions[id] = getSlot(item.category, item.subcategory, catCount)
      categoryCounts[item.category] = catCount + 1
    })

    setSelectedIds(magicResult.itemIds)
    setPositions(newPositions)
    setZOrder(magicResult.itemIds)
    setMagicExplanation(magicResult.explanation)
    setMode('manual')
  }

  const magicCanSubmit = (magicOccasion === 'other' ? magicOccasionOther.trim().length > 0 : magicOccasion.length > 0) && magicWeather.length > 0

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        width: '100vw', height: '100vh',
        background: 'linear-gradient(135deg, #9ecfcc 0%, #e8a882 58%, #e8874a 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}
      onClick={closeAllDropdowns}
    >
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.13) 1px, transparent 1px)',
        backgroundSize: '22px 22px', pointerEvents: 'none',
      }} />

      {/* Context menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            left: contextMenu.x,
            top: contextMenu.y,
            zIndex: 200,
            backgroundColor: '#fdf6ed',
            border: '2px solid #111',
            borderRadius: 10,
            boxShadow: '4px 4px 0 #111',
            overflow: 'hidden',
            minWidth: 140,
          }}
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={() => { toggleItem(contextMenu.id); setContextMenu(null) }}
            style={{
              display: 'block',
              width: '100%',
              padding: '10px 16px',
              background: 'none',
              border: 'none',
              fontFamily: 'inherit',
              fontSize: 16,
              fontWeight: 500,
              color: '#c0392b',
              cursor: 'pointer',
              textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.06)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Remove from outfit
          </button>
        </div>
      )}

      {/* Modal */}
      <div
        style={{
          position: 'relative',
          width: isMobile ? 'calc(100vw - 24px)' : 'calc(100vw - 64px)',
          height: isMobile ? 'calc(100vh - 24px)' : 'calc(100vh - 64px)',
          backgroundColor: '#f5edda',
          border: '2.5px solid #111', borderRadius: 14,
          boxShadow: '5px 5px 0px #111',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}
        onClick={e => e.stopPropagation()}
      >

        {/* Title bar */}
        <div style={{
          flexShrink: 0, height: 56,
          backgroundColor: '#f4b8a8',
          borderBottom: '2px solid #111',
          display: 'flex', alignItems: 'center', padding: '0 20px',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => navigate(editOutfitId ? '/outfits' : '/')}
              style={{
                width: 22, height: 22, borderRadius: '50%',
                border: '2px solid #111', backgroundColor: 'transparent',
                color: '#111', fontSize: 13, fontWeight: 700,
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                padding: 0, lineHeight: 1,
              }}
            ><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
            <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid #111', backgroundColor: 'transparent' }} />
            <span style={{ fontWeight: 400, fontSize: 20, marginLeft: 6 }}>
              {editOutfitId ? 'Edit Outfit' : 'Outfit Creator'}
            </span>
          </div>
          {isMobile && mode === 'manual' && (
            <div style={{
              display: 'flex', border: '2px solid #111', borderRadius: 10, overflow: 'hidden',
            }}>
              {['canvas', 'items'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setMobileTab(tab)}
                  style={{
                    padding: '4px 14px', fontFamily: 'inherit', fontSize: 14, fontWeight: 500,
                    cursor: 'pointer', border: 'none',
                    backgroundColor: mobileTab === tab ? '#111' : 'transparent',
                    color: mobileTab === tab ? '#fff' : '#111',
                    lineHeight: 1.4,
                  }}
                >
                  {tab === 'canvas' ? 'Canvas' : 'Items'}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ flex: 1, display: 'flex', flexDirection: isMobile ? 'column' : 'row', overflow: isMobile ? 'auto' : 'hidden' }}>

          {/* ── LEFT PANEL ── */}
          <div style={{
            width: isMobile ? '100%' : '60%',
            flexShrink: 0,
            borderRight: isMobile ? 'none' : '2px solid #111',
            borderBottom: isMobile && mode === 'magic' ? '2px solid #111' : (isMobile ? 'none' : 'none'),
            display: isMobile && mode === 'manual' && mobileTab !== 'items' ? 'none' : 'flex',
            flexDirection: 'column', overflow: isMobile ? 'visible' : 'hidden',
            order: isMobile && mode === 'magic' ? 2 : 0,
          }}>

            {mode === 'magic' ? (
              // ── Magic Build form ──────────────────────────────────────────
              <div style={{ flex: 1, overflowY: 'auto', padding: isMobile ? '20px 16px' : '36px 40px', display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* Occasion */}
                <div>
                  <p style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 400 }}>Dress me for...</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {OCCASION_PILLS.map(o => (
                      <button
                        key={o}
                        onClick={() => setMagicOccasion(o)}
                        style={{
                          ...PILL,
                          backgroundColor: magicOccasion === o ? '#fde0d5' : '#fff',
                          color: '#111',
                        }}
                      >
                        {OCCASION_ICONS[o]} {cap(o)}
                      </button>
                    ))}
                  </div>
                  {magicOccasion === 'other' && (
                    <input
                      autoFocus
                      value={magicOccasionOther}
                      onChange={e => setMagicOccasionOther(e.target.value)}
                      placeholder="e.g. a gallery opening, date night..."
                      style={{ ...INPUT_STYLE, marginTop: 12 }}
                    />
                  )}
                </div>

                {/* Weather */}
                <div>
                  <p style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 400 }}>The weather situation:</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {WEATHER_PILLS.map(w => (
                      <button
                        key={w}
                        onClick={() => setMagicWeather(w)}
                        style={{
                          ...PILL,
                          backgroundColor: magicWeather === w ? '#fde0d5' : '#fff',
                          color: '#111',
                        }}
                      >
                        {WEATHER_ICONS[w]} {cap(w)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <p style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 400 }}>One more thing...</p>
                  <textarea
                    value={magicNotes}
                    onChange={e => setMagicNotes(e.target.value)}
                    placeholder="Add optional information"
                    rows={5}
                    style={{ ...INPUT_STYLE, resize: 'vertical', lineHeight: 1.5 }}
                  />
                </div>

                {/* Submit button */}
                <div>
                  <button
                    onClick={runMagicBuild}
                    disabled={!magicCanSubmit || magicStatus === 'loading'}
                    style={{
                      padding: '11px 24px',
                      backgroundColor: (magicCanSubmit && magicStatus !== 'loading') ? '#111' : '#ccc',
                      color: '#fff',
                      border: '2px solid ' + ((magicCanSubmit && magicStatus !== 'loading') ? '#111' : '#ccc'),
                      borderRadius: 12,
                      fontFamily: 'inherit',
                      fontSize: 16,
                      fontWeight: 400,
                      cursor: (magicCanSubmit && magicStatus !== 'loading') ? 'pointer' : 'default',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    {magicStatus === 'loading' ? (
                      <>
                        <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>◌</span>
                        Building your look...
                      </>
                    ) : magicStatus === 'result' ? (
                      <><img src={refreshSrc} alt="↻" style={{ width: 18, height: 18, objectFit: 'contain', filter: 'brightness(0) invert(1)' }} /> Try again</>
                    ) : (
                      'Create my look'
                    )}
                  </button>
                  {magicStatus === 'error' && (
                    <p style={{ marginTop: 10, fontSize: 15, color: '#c0392b' }}>
                      Something went wrong. Check your API key and try again.
                    </p>
                  )}
                </div>

              </div>
            ) : (
              // ── Manual mode: item grid ─────────────────────────────────────
              <>
                {/* Category dropdown */}
                <div onClick={e => e.stopPropagation()}>
                  <CategoryDropdown
                    value={activeCategory}
                    onChange={v => { setActiveCategory(v); setOpenDD(null) }}
                    isOpen={openDD === 'category'}
                    onToggle={() => setOpenDD(d => d === 'category' ? null : 'category')}
                  />
                </div>

                {/* Filter pills */}
                <div
                  style={{
                    flexShrink: 0, padding: '10px 16px',
                    borderBottom: '2px solid #111',
                    display: 'flex', gap: 8, alignItems: 'center',
                    position: 'relative', zIndex: 10,
                  }}
                  onClick={e => e.stopPropagation()}
                >
                  {openDD && openDD !== 'category' && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 9 }} onClick={() => setOpenDD(null)} />
                  )}

                  <FilterPill label="Color" active={activeColors.length > 0} isOpen={openDD === 'color'} onClick={() => setOpenDD(d => d === 'color' ? null : 'color')}>
                    <DropdownMenu>
                      {COLOR_OPTIONS.map(c => <DropdownOption key={c} label={cap(c)} selected={activeColors.includes(c)} onClick={() => toggleColor(c)} />)}
                    </DropdownMenu>
                  </FilterPill>

                  <FilterPill label="Season" active={activeSeasons.length > 0} isOpen={openDD === 'season'} onClick={() => setOpenDD(d => d === 'season' ? null : 'season')}>
                    <DropdownMenu>
                      {SEASON_OPTIONS.map(s => <DropdownOption key={s} label={cap(s)} selected={activeSeasons.includes(s)} onClick={() => toggleSeason(s)} />)}
                    </DropdownMenu>
                  </FilterPill>

                  <FilterPill label="Fit" active={activeFits.length > 0} isOpen={openDD === 'fit'} onClick={() => setOpenDD(d => d === 'fit' ? null : 'fit')}>
                    <DropdownMenu>
                      {FIT_OPTIONS.map(f => <DropdownOption key={f} label={cap(f)} selected={activeFits.includes(f)} onClick={() => toggleFit(f)} />)}
                    </DropdownMenu>
                  </FilterPill>

                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    {searchOpen ? (
                      <input
                        autoFocus
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        onBlur={() => { if (!searchQuery) setSearchOpen(false) }}
                        placeholder="Search..."
                        style={{
                          padding: '8px 16px', border: '2px solid #111', borderRadius: 14,
                          backgroundColor: searchQuery ? '#fde0d5' : '#fff',
                          fontFamily: 'inherit', fontSize: 16, outline: 'none', width: 160, lineHeight: 1,
                        }}
                      />
                    ) : (
                      <button onClick={() => setSearchOpen(true)} style={{ ...PILL, backgroundColor: searchQuery ? '#fde0d5' : '#fff' }}>
                        <img src={spyglassSrc} alt="search" style={{ width: 16, height: 16, objectFit: 'contain' }} /> Search
                      </button>
                    )}
                  </div>
                </div>

                {/* Item grid */}
                <div style={{
                  ...(isMobile ? {} : { flex: 1, overflowY: 'auto' }),
                  padding: 16,
                  display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gridAutoRows: '160px', gap: 10, alignContent: 'start',
                }}>
                  {visibleItems.length === 0 ? (
                    <p style={{ color: '#888', fontStyle: 'italic', fontSize: 16 }}>No items match.</p>
                  ) : (
                    visibleItems.map(item => {
                      const isSelected = selectedIds.includes(item.id)
                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleItem(item.id)}
                          style={{
                            width: '100%', height: '100%',
                            border: '2px solid #111', borderRadius: 10,
                            backgroundColor: isSelected ? '#C4E7E3' : '#fff',
                            cursor: 'pointer', position: 'relative',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            overflow: 'hidden',
                            boxShadow: isSelected ? '3px 3px 0 #111' : 'none',
                            transform: isSelected ? 'translate(-2px, -2px)' : 'none',
                            transition: 'transform 0.1s, box-shadow 0.1s',
                          }}
                        >
                          <img
                            src={illustrationMap[item.imageURL]}
                            alt={item.name}
                            style={{
                              width: '100%', height: '100%', objectFit: 'contain',
                              transform: `scale(${SCALE_125_SUBCATS.has(item.subcategory) ? 1.2 : 1.4})`,
                              transformOrigin: 'center center',
                            }}
                          />
                          {isSelected && (
                            <div style={{
                              position: 'absolute', top: 5, right: 5,
                              width: 18, height: 18,
                              backgroundColor: '#111', borderRadius: '50%',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <span style={{ color: '#fff', fontSize: 12, fontWeight: 700, lineHeight: 1 }}>✓</span>
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              </>
            )}
          </div>

          {/* ── RIGHT PANEL ── */}
          <div style={{ flex: 1, display: isMobile && mode === 'manual' && mobileTab !== 'canvas' ? 'none' : 'flex', flexDirection: 'column', padding: 20, gap: 16, overflowY: 'auto', order: isMobile && mode === 'magic' ? 1 : 0 }}>

            {mode === 'magic' ? (
              // ── Magic Build right panel ──────────────────────────────────
              <>
                {/* Canvas area — always square */}
                <div style={{
                  width: '100%', aspectRatio: '1', flexShrink: 0,
                  border: '2px solid #111', borderRadius: 12,
                  backgroundColor: '#fff', position: 'relative',
                  overflow: 'hidden',
                }}>
                  {magicStatus === 'idle' && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                      <span style={{ fontSize: 32, animation: 'sparkleFloat 2.4s ease-in-out infinite', display: 'block' }}>✦</span>
                      <p style={{ margin: 0, color: '#bbb', fontSize: 16, textAlign: 'center', lineHeight: 1.6 }}>
                        I'm thinking something fabulous<br />goes right here.
                      </p>
                    </div>
                  )}
                  {magicStatus === 'loading' && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                      <div style={{ fontSize: 30, animation: 'spin 1.2s linear infinite' }}>✦</div>
                      <p style={{ margin: 0, color: '#888', fontSize: 16 }}>Picking your pieces...</p>
                    </div>
                  )}
                  {magicStatus === 'error' && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <p style={{ margin: 0, color: '#c0392b', fontSize: 16 }}>Something went wrong. Try again.</p>
                    </div>
                  )}
                  {magicStatus === 'result' && magicResult && (
                    <MagicFlatLay resultItems={magicResultItems} />
                  )}
                  <ConfettiBlast trigger={confettiTrigger} />
                </div>

                {/* Explanation + action buttons */}
                {magicStatus === 'result' && magicResult && (
                  <>
                    <p style={{
                      margin: 0, flexShrink: 0,
                      fontSize: 16, lineHeight: 1.6, color: '#333',
                    }}>
                      {magicResult.explanation}
                    </p>
                    <div style={{ flexShrink: 0, display: 'flex', gap: 10 }}>
                      <button
                        onClick={handleEditInManual}
                        style={{
                          padding: '10px 16px',
                          backgroundColor: '#fff',
                          border: '2px solid #111', borderRadius: 10,
                          fontFamily: 'inherit', fontSize: 16, fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Edit in manual mode
                      </button>
                      <button
                        onClick={handleMagicSave}
                        disabled={saved}
                        style={{
                          padding: '10px 24px',
                          backgroundColor: '#111',
                          color: '#fff',
                          border: '2px solid #111',
                          borderRadius: 10,
                          fontFamily: 'inherit', fontSize: 16, fontWeight: 400,
                          cursor: saved ? 'default' : 'pointer',
                        }}
                      >
                        {saved ? <><img src={checkmarkSrc} alt="✓" style={{ width: 14, height: 14, objectFit: 'contain', display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />Saved</> : 'Save'}
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              // ── Manual mode right panel ───────────────────────────────────
              <>
                {/* Flat lay canvas — always square */}
                <div
                  ref={canvasRef}
                  style={{
                    width: '100%', aspectRatio: '1', flexShrink: 0,
                    border: '2px solid #111', borderRadius: 12,
                    backgroundColor: '#fff', position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {selectedItems.length === 0 ? (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                      <p style={{ margin: 0, color: '#bbb', fontSize: 16 }}>
                        Select items to build your outfit or
                      </p>
                      <button
                        onClick={enterMagicMode}
                        style={{
                          padding: '11px 28px',
                          backgroundColor: '#111',
                          color: '#fff',
                          border: '2px solid #111',
                          borderRadius: 12,
                          fontFamily: 'inherit',
                          fontSize: 16,
                          fontWeight: 400,
                          cursor: 'pointer',
                        }}
                      >
                        Surprise Me
                      </button>
                    </div>
                  ) : (
                    zOrder
                      .map(id => ({ id, item: items.find(i => i.id === id), pos: positions[id] }))
                      .filter(({ item, pos }) => item && pos)
                      .map(({ id, item, pos }, idx) => (
                        <FlatLayItem
                          key={id}
                          item={item}
                          pos={pos}
                          zIndex={idx + 1}
                          getCanvasRect={() => canvasRef.current?.getBoundingClientRect()}
                          onUpdatePos={(leftPct, topPct) => updatePos(id, leftPct, topPct)}
                          onUpdateWidth={widthPct => updateWidth(id, widthPct)}
                          onBringToFront={() => bringToFront(id)}
                          onContextMenu={(x, y) => setContextMenu({ id, x, y })}
                        />
                      ))
                  )}
                </div>

                {/* Save form */}
                <div style={{ flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                  <div style={{ marginBottom: 12 }}>
                    <span style={LABEL_STYLE}>Name</span>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Farmers market casual"
                      style={INPUT_STYLE}
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12, position: 'relative', zIndex: 20 }}>
                    <FormDropdown label="Season"  value={season}  options={SEASON_OPTIONS}   onChange={setSeason}  openKey="form-season"  openDD={formDD} setOpenDD={setFormDD} />
                    <FormDropdown label="Occasion" value={occasion} options={OCCASION_OPTIONS} onChange={setOccasion} openKey="form-occasion" openDD={formDD} setOpenDD={setFormDD} />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', position: 'relative', zIndex: 30 }}>
                    <FormDropdown label="Formula type" value={formulaType} options={FORMULA_OPTIONS} onChange={setFormulaType} openKey="form-formula" openDD={formDD} setOpenDD={setFormDD} />
                    <button
                      onClick={handleSave}
                      disabled={!canSave}
                      style={{
                        flexShrink: 0, padding: '9px 28px',
                        backgroundColor: saved ? '#5a9e5a' : canSave ? '#111' : '#ccc',
                        color: '#fff',
                        border: '2px solid ' + (saved ? '#5a9e5a' : canSave ? '#111' : '#ccc'),
                        borderRadius: 10, fontFamily: 'inherit',
                        fontSize: 16, fontWeight: 400,
                        cursor: canSave ? 'pointer' : 'default',
                        transition: 'background-color 0.2s', marginBottom: 1,
                      }}
                    >
                      {saved ? <><img src={checkmarkSrc} alt="✓" style={{ width: 14, height: 14, objectFit: 'contain', display: 'inline-block', verticalAlign: 'middle', marginRight: 4 }} />Saved</> : 'Save'}
                    </button>
                  </div>
                </div>

                {/* AI explanation */}
                {magicExplanation && (
                  <div style={{
                    flexShrink: 0,
                    borderTop: '1.5px solid #e0d8c8',
                    paddingTop: 16, marginTop: 4,
                  }}>
                    <p style={{ margin: '0 0 6px', fontSize: 12, fontWeight: 600, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI stylist note</p>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: '#555' }}>{magicExplanation}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
