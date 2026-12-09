// Synthesizes a soft notification "pop" using the Web Audio API.

let _ctx = null

function getCtx() {
  if (!_ctx || _ctx.state === 'closed') {
    _ctx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return _ctx
}

export function playPop() {
  try {
    const ctx = getCtx()
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    // Start high and drop quickly — the characteristic "pop" pitch sweep
    osc.frequency.setValueAtTime(520, now)
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.08)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.28, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.12)
  } catch {
    // Silently skip if audio is unavailable
  }
}
