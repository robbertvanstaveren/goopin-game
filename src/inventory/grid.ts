export type Item = 'tarp' | 'cord' | 'beans' | 'goose'
export type Slot = { id: Item; x: number; y: number; rotated: boolean }

export const items = {
  tarp: { title: 'Orange tarp', w: 2, h: 3 },
  cord: { title: 'Coil of cord', w: 1, h: 2 },
  beans: { title: 'Tin of beans', w: 1, h: 1 },
  goose: { title: 'Porcelain goose', w: 2, h: 2 },
}

export function footprint({ id, rotated }: Slot): [number, number] {
  const { w, h } = items[id]
  return rotated ? [h, w] : [w, h]
}

export function covers(slot: Slot, x: number, y: number) {
  const [w, h] = footprint(slot)
  return x >= slot.x && x < slot.x + w && y >= slot.y && y < slot.y + h
}

export function fits(slots: Slot[], candidate: Slot, size: number): boolean {
  const { id, x, y } = candidate
  const [w, h] = footprint(candidate)
  if (x < 0 || y < 0 || x + w > size || y + h > size) return false
  return slots.every((other) => {
    const [ow, oh] = footprint(other)
    return other.id !== id && (x + w <= other.x || other.x + ow <= x || y + h <= other.y || other.y + oh <= y)
  })
}

// Favor the layout from the potting bench study. The larger pack also
// reserves room for the goose. Existing items never move on pickup.
export function pack(slots: Slot[], id: Item, size: number): Slot | null {
  const preferred = {
    tarp: [0, 0],
    cord: size === 3 ? [2, 0] : [2, 2],
    beans: [size - 1, size - 1],
    goose: size === 3 ? [0, 0] : [2, 0],
  }
  const [x, y] = preferred[id]
  const first = { id, x, y, rotated: false }
  if (fits(slots, first, size)) return first
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      for (const rotated of [false, true]) {
        const candidate = { id, x: col, y: row, rotated }
        if (fits(slots, candidate, size)) return candidate
      }
    }
  }
  return null
}
