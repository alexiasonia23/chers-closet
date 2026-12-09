// Generates a Windows 95-inspired startup chord using the Web Audio API.
// A rising G major arpeggio with soft sine tones and a warm harmonic overtone.
// No audio file needed — synthesized entirely in the browser.

function playNote(ctx, output, freq, startTime, duration, volume) {
  // Primary sine tone
  const osc  = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq

  // Subtle harmonic one octave up — adds the warmth/shimmer of a synth pad
  const osc2  = ctx.createOscillator()
  const gain2 = ctx.createGain()
  osc2.type = 'sine'
  osc2.frequency.value = freq * 2
  gain2.gain.value = 0.07
  osc2.connect(gain2)
  gain2.connect(gain)

  // Envelope: quick soft attack → hold → slow exponential fade
  gain.gain.setValueAtTime(0, startTime)
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.04)
  gain.gain.setValueAtTime(volume, startTime + duration * 0.35)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.connect(gain)
  gain.connect(output)

  osc.start(startTime)
  osc.stop(startTime + duration)
  osc2.start(startTime)
  osc2.stop(startTime + duration)
}

export function playStartupJingle() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()

    // Master gain — keeps overall volume gentle
    const master = ctx.createGain()
    master.gain.value = 0.55
    master.connect(ctx.destination)

    const t = ctx.currentTime

    // G major arpeggio rising over ~450ms
    // [frequency Hz, start offset s, duration s, volume]
    const notes = [
      [392.0, 0.00, 2.20, 0.30],  // G4  — root
      [493.9, 0.11, 2.10, 0.30],  // B4  — major third
      [587.3, 0.21, 2.00, 0.30],  // D5  — fifth
      [784.0, 0.31, 1.90, 0.32],  // G5  — octave
      [987.8, 0.41, 1.75, 0.26],  // B5  — major third, top shimmer
    ]

    notes.forEach(([freq, offset, duration, vol]) => {
      playNote(ctx, master, freq, t + offset, duration, vol)
    })

    // Master gain fades the whole chord out slowly after the arpeggio lands
    master.gain.setValueAtTime(0.55, t + 0.7)
    master.gain.linearRampToValueAtTime(0, t + 2.5)

    // Release the audio context after the jingle finishes
    setTimeout(() => ctx.close(), 2800)

  } catch {
    // Silently skip if autoplay is blocked or Web Audio unavailable
  }
}
