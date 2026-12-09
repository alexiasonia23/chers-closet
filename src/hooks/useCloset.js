import { useState } from 'react'
import demoData from '../data/demoData.json'

const KEYS = {
  items:   'closet_items',
  outfits: 'closet_outfits',
  trips:   'closet_trips',
}

// Reads from sessionStorage (resets on refresh). Seeds from demoData on first load.
function load(key, seed) {
  try {
    const raw = sessionStorage.getItem(key)
    if (raw) return JSON.parse(raw)
    sessionStorage.setItem(key, JSON.stringify(seed))
    return seed
  } catch {
    return seed
  }
}

function save(key, data) {
  try { sessionStorage.setItem(key, JSON.stringify(data)) } catch {}
}

function outfitDefaults(fields = {}) {
  return {
    id:            crypto.randomUUID(),
    name:          '',
    occasion:      '',
    season:        '',
    itemIds:       [],
    formulaType:   '',
    aiExplanation: '',
    notes:         '',
    createdAt:     new Date().toISOString(),
    ...fields,
  }
}

function tripDefaults(fields = {}) {
  return {
    id:              crypto.randomUUID(),
    tripName:        '',
    destination:     '',
    destinationVibe: '',
    startDate:       '',
    endDate:         '',
    itemIds:         [],
    outfitIds:       [],
    packed:          [],
    ...fields,
  }
}

export function useCloset() {
  const [items,   setItems]   = useState(() => load(KEYS.items,   demoData.items))
  const [outfits, setOutfits] = useState(() => load(KEYS.outfits, demoData.outfits))
  const [trips,   setTrips]   = useState(() => load(KEYS.trips,   demoData.trips))

  // ── Items ────────────────────────────────────────────────────────────────

  function updateItem(id, changes) {
    const next = items.map(item => item.id === id ? { ...item, ...changes } : item)
    setItems(next); save(KEYS.items, next)
  }

  function deleteItem(id) {
    const next = items.map(item => item.id === id ? { ...item, archived: true } : item)
    setItems(next); save(KEYS.items, next)
  }

  // ── Outfits ──────────────────────────────────────────────────────────────

  function saveOutfit(fields = {}) {
    let next
    if (fields.id && outfits.some(o => o.id === fields.id)) {
      next = outfits.map(o => o.id === fields.id ? { ...o, ...fields } : o)
    } else {
      next = [...outfits, outfitDefaults(fields)]
    }
    setOutfits(next); save(KEYS.outfits, next)
    return next.find(o => o.id === (fields.id ?? next.at(-1).id))
  }

  function deleteOutfit(id) {
    const next = outfits.filter(o => o.id !== id)
    setOutfits(next); save(KEYS.outfits, next)
  }

  // ── Trips ────────────────────────────────────────────────────────────────

  function saveTrip(fields = {}) {
    let next
    if (fields.id && trips.some(t => t.id === fields.id)) {
      next = trips.map(t => t.id === fields.id ? { ...t, ...fields } : t)
    } else {
      next = [...trips, tripDefaults(fields)]
    }
    setTrips(next); save(KEYS.trips, next)
    return next.find(t => t.id === (fields.id ?? next.at(-1).id))
  }

  function deleteTrip(id) {
    const next = trips.filter(t => t.id !== id)
    setTrips(next); save(KEYS.trips, next)
  }

  // ── Export ───────────────────────────────────────────────────────────────

  function exportJSON() {
    const blob = new Blob(
      [JSON.stringify({ items, outfits, trips }, null, 2)],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const a   = document.createElement('a')
    a.href     = url
    a.download = `chers-closet-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Import ───────────────────────────────────────────────────────────────

  function loadFromJSON(data) {
    if (Array.isArray(data.items))   { setItems(data.items);     save(KEYS.items,   data.items) }
    if (Array.isArray(data.outfits)) { setOutfits(data.outfits); save(KEYS.outfits, data.outfits) }
    if (Array.isArray(data.trips))   { setTrips(data.trips);     save(KEYS.trips,   data.trips) }
  }

  return {
    items,   updateItem, deleteItem,
    outfits, saveOutfit, deleteOutfit,
    trips,   saveTrip,   deleteTrip,
    exportJSON, loadFromJSON,
  }
}
