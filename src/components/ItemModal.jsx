import { useState, useEffect, useRef } from 'react'
import ConfirmModal from './ConfirmModal'
import { illustrationMap } from '../data/illustrations'
import checkmarkSrc from '../assets/icons/checkmark.png'

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  'top', 'bottom', 'dress', 'jumpsuit', 'outerwear', 'shoes', 'accessory', 'swimwear',
]

const SUBCATEGORY_MAP = {
  top:       ['blouse', 'tank', 'tshirt', 'top', 'sweater', 'cardigan', 'sweatshirt', 'sports-bra', 'vest'],
  bottom:    ['jeans', 'trousers', 'shorts', 'leggings', 'sweatpants', 'skirt'],
  dress:     ['dress', 'two-piece'],
  jumpsuit:  ['jumpsuit', 'romper', 'boilersuit'],
  outerwear: ['coat', 'trench', 'blazer', 'jacket', 'shearling'],
  shoes:     ['sandal', 'heels', 'flats', 'sneakers', 'boots'],
  accessory: ['hat', 'belt', 'sunglasses', 'bag'],
  swimwear:  ['one-piece', 'two-piece'],
}

const FIT_OPTIONS    = ['fitted', 'relaxed', 'oversized']
const SEASON_OPTIONS = ['spring', 'summer', 'fall', 'winter']

const SCALE_125_SUBCATS = new Set(['dress', 'two-piece', 'jumpsuit', 'jeans', 'trousers', 'leggings', 'pants', 'trench', 'coat'])

// ── Helpers ───────────────────────────────────────────────────────────────────

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }

function itemToForm(item) {
  return {
    name:        item.name        ?? '',
    category:    item.category    ?? '',
    subcategory: item.subcategory ?? '',
    colors:      (item.colors  ?? []).join(', '),
    fit:         item.fit         ?? '',
    seasons:     item.seasons     ?? [],
    workout:     item.workout     ?? false,
    maternity:   item.maternity   ?? false,
    archived:    item.archived    ?? false,
    declutter:   item.declutter   ?? false,
    tags:        (item.tags    ?? []).join(', '),
    notes:       item.notes       ?? '',
    imageURL:    item.imageURL    ?? '',
  }
}

const EMPTY_FORM = {
  name: '', category: '', subcategory: '', colors: '', fit: '',
  seasons: [], workout: false, maternity: false, archived: false, declutter: false,
  tags: '', notes: '', imageURL: '',
}

// ── Shared styles ─────────────────────────────────────────────────────────────

const INPUT_STYLE = {
  width: '100%',
  padding: '9px 12px',
  border: '2px solid #111',
  borderRadius: 10,
  backgroundColor: '#fff',
  fontFamily: 'inherit',
  fontSize: 16,
  outline: 'none',
  boxSizing: 'border-box',
}

const LABEL_STYLE = {
  fontSize: 13,
  fontWeight: 700,
  color: '#555',
  marginBottom: 5,
  display: 'block',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

// ── SelectDropdown ────────────────────────────────────────────────────────────

function SelectDropdown({ label, value, options, onChange, openKey, openDD, setOpenDD, disabled }) {
  const isOpen = openDD === openKey

  return (
    <div style={{ flex: 1 }}>
      <span style={LABEL_STYLE}>{label}</span>
      <div style={{ position: 'relative' }}>
        <button
          disabled={disabled}
          onClick={e => { e.stopPropagation(); setOpenDD(isOpen ? null : openKey) }}
          style={{
            ...INPUT_STYLE,
            textAlign: 'left',
            cursor: disabled ? 'default' : 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: disabled ? 0.45 : 1,
          }}
        >
          <span style={{ color: value ? '#111' : '#999' }}>{value ? cap(value) : 'Select'}</span>
          <span style={{ fontSize: 12, color: '#555' }}>▾</span>
        </button>

        {isOpen && (
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0, right: 0,
            zIndex: 50,
            backgroundColor: '#fde0d5',
            border: '2px solid #111',
            borderRadius: 10,
            maxHeight: 200,
            overflowY: 'auto',
            boxShadow: '4px 4px 0 #111',
          }}>
            {options.map(opt => (
              <div
                key={opt}
                onClick={e => { e.stopPropagation(); onChange(opt); setOpenDD(null) }}
                style={{
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  backgroundColor: value === opt ? 'rgba(0,0,0,0.08)' : 'transparent',
                  borderBottom: '1px solid #111',
                  fontSize: 16,
                  fontWeight: 600,
                  userSelect: 'none',
                }}
              >
                <span>{cap(opt)}</span>
                {value === opt && <img src={checkmarkSrc} alt="selected" style={{ width: 14, height: 14, objectFit: "contain", display: "block" }} />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── MultiSelectDropdown ───────────────────────────────────────────────────────

function MultiSelectDropdown({ label, value, options, onChange, openKey, openDD, setOpenDD }) {
  const isOpen = openDD === openKey
  const displayText = value.length > 0 ? value.map(cap).join(', ') : ''

  function toggle(opt) {
    onChange(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt])
  }

  return (
    <div>
      <span style={LABEL_STYLE}>{label}</span>
      <div style={{ position: 'relative' }}>
        <button
          onClick={e => { e.stopPropagation(); setOpenDD(isOpen ? null : openKey) }}
          style={{
            ...INPUT_STYLE,
            textAlign: 'left',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ color: displayText ? '#111' : '#999' }}>{displayText || 'Select'}</span>
          <span style={{ fontSize: 12, color: '#555' }}>▾</span>
        </button>

        {isOpen && (
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0, right: 0,
            zIndex: 50,
            backgroundColor: '#fde0d5',
            border: '2px solid #111',
            borderRadius: 10,
            maxHeight: 200,
            overflowY: 'auto',
            boxShadow: '4px 4px 0 #111',
          }}>
            {options.map(opt => (
              <div
                key={opt}
                onClick={e => { e.stopPropagation(); toggle(opt) }}
                style={{
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  backgroundColor: value.includes(opt) ? 'rgba(0,0,0,0.08)' : 'transparent',
                  borderBottom: '1px solid #111',
                  fontSize: 16,
                  fontWeight: 600,
                  userSelect: 'none',
                }}
              >
                <span>{cap(opt)}</span>
                {value.includes(opt) && <img src={checkmarkSrc} alt="selected" style={{ width: 14, height: 14, objectFit: "contain", display: "block" }} />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Checkbox ──────────────────────────────────────────────────────────────────

function Checkbox({ label, checked, onChange }) {
  return (
    <label
      onClick={e => { e.stopPropagation(); onChange(!checked) }}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        cursor: 'pointer', fontSize: 16, fontWeight: 500,
        userSelect: 'none',
      }}
    >
      <div style={{
        width: 18, height: 18,
        border: '2px solid #111', borderRadius: 4,
        backgroundColor: checked ? '#111' : '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {checked && <span style={{ color: '#fff', fontSize: 13, fontWeight: 700, lineHeight: 1 }}>✓</span>}
      </div>
      <span>{label}</span>
    </label>
  )
}

// ── ItemModal ─────────────────────────────────────────────────────────────────

export default function ItemModal({ isOpen, item, onClose, onSave, onDelete }) {
  const isAdd = !item
  const fileRef = useRef()

  const [form,        setForm]        = useState(EMPTY_FORM)
  const [original,    setOriginal]    = useState(EMPTY_FORM)
  const [openDD,      setOpenDD]      = useState(null)
  const [showDel,     setShowDel]     = useState(false)
  const [showUnsaved, setShowUnsaved] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const f = item ? itemToForm(item) : { ...EMPTY_FORM }
      setForm(f)
      setOriginal(f)
      setOpenDD(null)
      setShowDel(false)
      setShowUnsaved(false)
    }
  }, [isOpen, item])

  if (!isOpen) return null

  const isDirty      = JSON.stringify(form) !== JSON.stringify(original)
  const subcatOpts   = SUBCATEGORY_MAP[form.category] ?? []
  const imgSrc       = form.imageURL?.startsWith('data:') ? form.imageURL : illustrationMap[form.imageURL]
  const headerBg     = isAdd ? '#9ecfcc' : '#f4b8a8'

  function set(key, val) { setForm(f => ({ ...f, [key]: val })) }

  function buildPayload() {
    return {
      name:        form.name,
      category:    form.category,
      subcategory: form.subcategory,
      colors:      form.colors.split(',').map(s => s.trim()).filter(Boolean),
      fit:         form.fit,
      seasons:     form.seasons,
      workout:     form.workout,
      maternity:   form.maternity,
      archived:    form.archived,
      declutter:   form.declutter,
      tags:        form.tags.split(',').map(s => s.trim()).filter(Boolean),
      notes:       form.notes,
      imageURL:    form.imageURL,
    }
  }

  function handleClose() {
    if (isDirty) setShowUnsaved(true)
    else onClose()
  }

  function handleSave() { onSave(buildPayload()) }

  function handleImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => set('imageURL', ev.target.result)
    reader.readAsDataURL(file)
  }

  const BTN = {
    flex: 1, padding: '10px 0',
    border: '2.5px solid #111', borderRadius: 10,
    fontFamily: 'inherit', fontSize: 16, fontWeight: 500,
    cursor: 'pointer',
  }

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 40,
        }}
        onClick={handleClose}
      >
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)' }} />

        {/* Modal card */}
        <div
          style={{
            position: 'relative', zIndex: 1,
            width: '100%', maxWidth: 860,
            maxHeight: '100%',
            backgroundColor: '#faf6ed',
            border: '2.5px solid #111',
            borderRadius: 14,
            boxShadow: '6px 6px 0 #111',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
          }}
          onClick={e => { e.stopPropagation(); setOpenDD(null) }}
        >

          {/* Title bar */}
          <div style={{
            flexShrink: 0,
            backgroundColor: headerBg,
            borderBottom: '2px solid #111',
            padding: '0 16px',
            height: 52,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <button
              onClick={e => { e.stopPropagation(); handleClose() }}
              style={{
                width: 22, height: 22, borderRadius: '50%',
                border: '2px solid #111', backgroundColor: 'transparent',
                color: '#111', fontSize: 13, fontWeight: 700,
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                padding: 0, lineHeight: 1, flexShrink: 0, fontFamily: 'inherit',
              }}
            ><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>

            {isAdd ? (
              <span style={{ fontWeight: 400, fontSize: 20 }}>Add new item</span>
            ) : (
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                onClick={e => e.stopPropagation()}
                placeholder="Item name..."
                style={{
                  flex: 1, background: 'transparent', border: 'none',
                  outline: 'none', fontFamily: 'inherit', fontWeight: 400, fontSize: 20,
                }}
              />
            )}
          </div>

          {/* Body */}
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

            {/* Left panel */}
            <div style={{
              width: 270, flexShrink: 0,
              borderRight: '2px solid #111',
              padding: 20,
              display: 'flex', flexDirection: 'column', gap: 14,
            }}>

              {/* Image area */}
              <div style={{
                flex: 1,
                border: '2px solid #111', borderRadius: 12,
                backgroundColor: '#fff',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden',
                minHeight: 260, position: 'relative',
              }}>
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={form.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      transform: `scale(${SCALE_125_SUBCATS.has(form.subcategory) ? 1.25 : 1.5})`,
                      transformOrigin: 'center center',
                    }}
                  />
                ) : (
                  <p style={{ textAlign: 'center', fontSize: 15, color: '#999', lineHeight: 1.6, margin: 0 }}>
                    Add 1050×1575<br />transparent PNG image
                  </p>
                )}
              </div>

              {/* Upload button (add mode only) */}
              {isAdd && (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png"
                    style={{ display: 'none' }}
                    onChange={handleImageUpload}
                  />
                  <button
                    onClick={e => { e.stopPropagation(); fileRef.current.click() }}
                    style={{
                      ...BTN, flex: 'none',
                      backgroundColor: '#111', color: '#fff',
                    }}
                  >Upload</button>
                </>
              )}

              {/* Delete / Save */}
              <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
                <button
                  onClick={e => { e.stopPropagation(); setShowDel(true) }}
                  style={{ ...BTN, backgroundColor: '#fff' }}
                >Delete</button>
                <button
                  onClick={e => { e.stopPropagation(); handleSave() }}
                  style={{ ...BTN, backgroundColor: '#111', color: '#fff' }}
                >Save</button>
              </div>

              {/* Filename */}
              {!isAdd && item.imageURL && !item.imageURL.startsWith('data:') && (
                <p style={{ margin: 0, fontSize: 13, color: '#888', wordBreak: 'break-all' }}>
                  Image: {item.imageURL}
                </p>
              )}
            </div>

            {/* Right panel */}
            <div
              style={{ flex: 1, overflowY: 'auto', padding: 20 }}
              onClick={e => e.stopPropagation()}
            >

              {/* Name field (add mode only) */}
              {isAdd && (
                <div style={{ marginBottom: 14 }}>
                  <span style={LABEL_STYLE}>Name</span>
                  <input
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    placeholder="e.g. Black Cutout Turtleneck Top"
                    style={INPUT_STYLE}
                  />
                </div>
              )}

              {/* Category + Subcategory */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 14, position: 'relative', zIndex: 40 }}>
                <SelectDropdown
                  label="Category"
                  value={form.category}
                  options={CATEGORY_OPTIONS}
                  onChange={v => setForm(f => ({ ...f, category: v, subcategory: '' }))}
                  openKey="category"
                  openDD={openDD}
                  setOpenDD={setOpenDD}
                />
                <SelectDropdown
                  label="Subcategory"
                  value={form.subcategory}
                  options={subcatOpts}
                  onChange={v => set('subcategory', v)}
                  openKey="subcategory"
                  openDD={openDD}
                  setOpenDD={setOpenDD}
                  disabled={!form.category}
                />
              </div>

              {/* Color + Fit */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 14, position: 'relative', zIndex: 30 }}>
                <div style={{ flex: 1 }}>
                  <span style={LABEL_STYLE}>Color</span>
                  <input
                    value={form.colors}
                    onChange={e => set('colors', e.target.value)}
                    placeholder="e.g. Black, White"
                    style={INPUT_STYLE}
                  />
                </div>
                <SelectDropdown
                  label="Fit"
                  value={form.fit}
                  options={FIT_OPTIONS}
                  onChange={v => set('fit', v)}
                  openKey="fit"
                  openDD={openDD}
                  setOpenDD={setOpenDD}
                />
              </div>

              {/* Season */}
              <div style={{ marginBottom: 14, position: 'relative', zIndex: 20 }}>
                <MultiSelectDropdown
                  label="Season"
                  value={form.seasons}
                  options={SEASON_OPTIONS}
                  onChange={v => set('seasons', v)}
                  openKey="season"
                  openDD={openDD}
                  setOpenDD={setOpenDD}
                />
              </div>

              {/* Checkboxes 2×2 */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px 20px',
                marginBottom: 16,
              }}>
                <Checkbox label="Workout"   checked={form.workout}   onChange={v => set('workout',   v)} />
                <Checkbox label="Archived"  checked={form.archived}  onChange={v => set('archived',  v)} />
                <Checkbox label="Maternity" checked={form.maternity} onChange={v => set('maternity', v)} />
                <Checkbox label="Declutter" checked={form.declutter} onChange={v => set('declutter', v)} />
              </div>

              {/* Tags */}
              <div style={{ marginBottom: 14 }}>
                <span style={LABEL_STYLE}>Tags</span>
                <textarea
                  value={form.tags}
                  onChange={e => set('tags', e.target.value)}
                  placeholder="Add..."
                  rows={2}
                  style={{
                    ...INPUT_STYLE,
                    resize: 'vertical',
                    lineHeight: 1.5,
                    minHeight: 64,
                  }}
                />
              </div>

              {/* Notes */}
              <div>
                <span style={LABEL_STYLE}>Notes</span>
                <textarea
                  value={form.notes}
                  onChange={e => set('notes', e.target.value)}
                  placeholder="Add..."
                  rows={2}
                  style={{
                    ...INPUT_STYLE,
                    resize: 'vertical',
                    lineHeight: 1.5,
                    minHeight: 64,
                  }}
                />
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={showDel}
        message={`Are you sure you want to delete ${form.name || 'this item'}?`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={() => { onDelete(item?.id); setShowDel(false) }}
        onCancel={() => setShowDel(false)}
      />

      {/* Unsaved changes */}
      <ConfirmModal
        isOpen={showUnsaved}
        message="Save changes before closing?"
        confirmLabel="Yes"
        cancelLabel="Don't save"
        onConfirm={() => { onSave(buildPayload()); setShowUnsaved(false) }}
        onCancel={() => { setShowUnsaved(false); onClose() }}
      />
    </>
  )
}
