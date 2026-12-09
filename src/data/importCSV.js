const BOOLEAN_FIELDS = ['workout', 'maternity', 'archived', 'declutter']
const ARRAY_FIELDS   = ['colors', 'seasons', 'tags']

const TODAY = new Date().toISOString()

function parseBoolean(value) {
  return value.trim().toUpperCase() === 'TRUE'
}

function parseArray(value) {
  if (!value.trim()) return []
  return value.split(',').map(v => v.trim()).filter(Boolean)
}

// Handles quoted fields and embedded commas per RFC 4180
function parseCSVLine(line) {
  const fields = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current)
  return fields
}

export function parseCSV(csvText) {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim())
  console.log(`[importCSV] Total lines (including header): ${lines.length}`)
  if (lines.length < 2) {
    console.warn('[importCSV] CSV has fewer than 2 lines — nothing to parse')
    return []
  }

  const headers = parseCSVLine(lines[0]).map(h => h.trim())
  console.log('[importCSV] Headers detected:', headers)

  return lines.slice(1).map((line, i) => {
    const values = parseCSVLine(line)
    if (i === 0) {
      console.log('[importCSV] First row raw values:', values)
    }
    const raw = {}
    headers.forEach((header, j) => {
      raw[header] = values[j] ?? ''
    })

    const item = {
      id:          raw.id          || crypto.randomUUID(),
      name:        raw.name        || '',
      category:    raw.category    || '',
      subcategory: raw.subcategory || '',
      colors:      parseArray(raw.colors   ?? ''),
      seasons:     parseArray(raw.seasons  ?? ''),
      workout:     parseBoolean(raw.workout   ?? ''),
      maternity:   parseBoolean(raw.maternity  ?? ''),
      archived:    parseBoolean(raw.archived   ?? ''),
      declutter:   parseBoolean(raw.declutter  ?? ''),
      fit:         raw.fit      || '',
      tags:        parseArray(raw.tags ?? ''),
      notes:       raw.notes    || '',
      imageURL:    raw.imageURL || '',
      createdAt:   TODAY,
    }

    return item
  })
}

export function readCSVFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      console.log(`[importCSV] FileReader loaded ${e.target.result.length} characters`)
      resolve(parseCSV(e.target.result))
    }
    reader.onerror = () => {
      console.error('[importCSV] FileReader error:', reader.error)
      reject(new Error('Failed to read file'))
    }
    reader.readAsText(file)
  })
}
