type View = { yaw: number; pitch: number }

export function rotate(view: View, dx: number, dy: number, sensitivity: number) {
  view.yaw += dx * 0.0032 * sensitivity
  view.pitch = Math.min(0.99, Math.max(-0.36, view.pitch + dy * 0.0027 * sensitivity))
}

// Webviews can decline pointer lock. Keep full turns possible there even when
// the OS pointer reaches the edge, without asking the player to hold a button.
export function edgeTurn(x: number, width: number) {
  const band = Math.min(56, width * 0.065)
  const amount = Math.max(0, 1 - Math.min(x, width - x) / band)
  return amount ? Math.sign(x - width / 2) * amount * amount : 0
}

export function mouseLook(canvas: HTMLCanvasElement, view: View, pause: () => void) {
  const slider = document.querySelector<HTMLInputElement>('#sensitivity')!
  const output = document.querySelector<HTMLOutputElement>('#gain')!
  const key = 'goopin.mouseSensitivity'
  try {
    const saved = localStorage.getItem(key)
    if (saved && Number.isFinite(Number(saved))) slider.value = saved
  } catch {
    /* Settings still work in memory. */
  }
  function display() {
    output.value = slider.value + '%'
  }
  slider.oninput = display
  slider.onchange = () => {
    try {
      localStorage.setItem(key, slider.value)
    } catch {
      /* Local storage disabled. */
    }
  }
  display()
  let active = false,
    captured = false,
    edge = 0
  let last: { x: number; y: number } | null = null
  const clear = () => {
    edge = 0
    last = null
  }
  const sensitivity = () => slider.valueAsNumber / 100
  function enter(requestCapture: boolean, at?: MouseEvent) {
    active = true
    if (at) last = { x: at.clientX, y: at.clientY }
    canvas.classList.add('looking')
    if (!requestCapture || document.pointerLockElement === canvas) return
    try {
      canvas.requestPointerLock?.()?.catch(() => {
        /* Continue using absolute cursor deltas. */
      })
    } catch {
      /* Older WebKit or a restricted iframe. */
    }
  }
  function leave() {
    active = false
    captured = false
    clear()
    canvas.classList.remove('looking')
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  document.addEventListener('pointerlockchange', () => {
    clear()
    if (document.pointerLockElement === canvas) {
      if (!active) document.exitPointerLock()
      else captured = true
    } else if (captured) {
      captured = false
      if (active) pause()
    }
  })
  document.addEventListener('mousemove', (e) => {
    if (!active) return
    if (document.pointerLockElement === canvas) {
      rotate(view, e.movementX, e.movementY, sensitivity())
      return
    }
    if (e.target !== canvas) {
      clear()
      return
    }
    const dx = last ? e.clientX - last.x : e.movementX
    const dy = last ? e.clientY - last.y : e.movementY
    rotate(view, dx, dy, sensitivity())
    last = { x: e.clientX, y: e.clientY }
    edge = edgeTurn(e.clientX, canvas.clientWidth)
  })
  canvas.addEventListener('mouseleave', clear)
  window.addEventListener('resize', clear)
  return {
    enter,
    leave,
    tick(dt: number) {
      if (active && edge && !document.pointerLockElement) view.yaw += edge * dt * 2.35 * sensitivity()
    },
  }
}
