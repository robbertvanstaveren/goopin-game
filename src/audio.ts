let ctx: AudioContext | undefined
let enabled = true
export function enableSound() {
  if (!enabled || !window.AudioContext) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
}
export function toggleSound() {
  enabled = !enabled
  if (enabled) enableSound()
  return enabled
}
export function cue(type: 'found' | 'home' | 'full' | 'roof' | 'goose' | 'bag' | 'radio') {
  if (!ctx || !enabled) return
  const notes = {
    found: [550, 825],
    home: [392, 494, 587],
    radio: [392, 494, 587, 740, 659, 0, 494, 440, 392],
    full: [240, 190],
    roof: [330, 392, 494, 659],
    goose: [523, 784, 1046],
    bag: [320],
  }[type]
  const ac = ctx
  notes.forEach((f, i) => {
    if (!f) return
    const t = ac.currentTime + i * (type === 'radio' ? 0.17 : 0.088)
    const o = ac.createOscillator(),
      gain = ac.createGain()
    o.type = 'triangle'
    o.frequency.value = f
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.067, t + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
    o.connect(gain)
    gain.connect(ac.destination)
    o.start(t)
    o.stop(t + 0.3)
  })
}
