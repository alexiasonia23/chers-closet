// Synthesizes a soft mechanical keyboard click using the Web Audio API.
// AudioContext is reused across calls to avoid per-keystroke overhead.

let _ctx = null

function getCtx() {
  if (!_ctx || _ctx.state === 'closed') {
    _ctx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return _ctx
}

export function playKeyClick() {
  try {
    const ctx = getCtx()
    const now = ctx.currentTime

    // 22ms of white noise with a fast exponential decay — the "snap" of the key
    const sampleCount = Math.floor(ctx.sampleRate * 0.022)
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data   = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.18))
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer

    // High-pass filter removes the low thud — keeps only the crisp click
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 1800

    const gain = ctx.createGain()
    gain.gain.value = 0.08

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(now)
  } catch {
    // Silently skip if audio is unavailable
  }
}
