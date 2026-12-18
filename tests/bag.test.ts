import { describe, expect, it } from 'vitest'
import { fits, footprint, pack, type Slot, type Item } from '../src/inventory/grid'

function fill(order: Item[], size = 3) {
  const slots: Slot[] = []
  for (const id of order) {
    const slot = pack(slots, id, size)
    if (slot) slots.push(slot)
  }
  return slots
}

describe('shopping bag', () => {
  it('fits a roof and dinner in the intended arrangement', () => {
    const slots = fill(['beans', 'tarp', 'cord'])
    expect(slots).toEqual([
      { id: 'beans', x: 2, y: 2, rotated: false },
      { id: 'tarp', x: 0, y: 0, rotated: false },
      { id: 'cord', x: 2, y: 0, rotated: false },
    ])
    expect(pack(slots, 'goose', 3)).toBeNull()
  })
  it('can exchange the tarp for the goose without moving the other items', () => {
    const slots = fill(['cord', 'beans'])
    expect(pack(slots, 'goose', 3)).toEqual({ id: 'goose', x: 0, y: 0, rotated: false })
    expect(slots).toHaveLength(2)
  })
  it('never fits the goose beside the tarp', () => {
    expect(pack(fill(['tarp']), 'goose', 3)).toBeNull()
    expect(pack(fill(['goose']), 'tarp', 3)).toBeNull()
  })
  it('rotates into a horizontal space', () => {
    const beans: Slot = { id: 'beans', x: 1, y: 0, rotated: false }
    expect(pack([beans], 'tarp', 3)).toEqual({ id: 'tarp', x: 0, y: 1, rotated: true })
  })
  it('refuses a second copy, out of bounds, and blocked footprints', () => {
    const beans: Slot = { id: 'beans', x: 1, y: 1, rotated: false }
    expect(pack([beans], 'beans', 3)).toBeNull()
    expect(pack([beans], 'goose', 3)).toBeNull()
    expect(fits([], { ...beans, y: -1 }, 3)).toBe(false)
    expect(fits([], { ...beans, id: 'tarp', rotated: true }, 3)).toBe(false)
  })
  it('fits all 13 cells in the school bag regardless of pickup order', () => {
    function visit(order: Item[], remaining: Item[]) {
      if (remaining.length) {
        for (const id of remaining)
          visit(
            [...order, id],
            remaining.filter((i) => i !== id),
          )
        return
      }
      const slots = fill(order, 4)
      expect(slots).toHaveLength(4)
      expect(
        slots.reduce((total, item) => {
          const [w, h] = footprint(item)
          return total + w * h
        }, 0),
      ).toBe(13)
    }
    visit([], ['tarp', 'goose', 'cord', 'beans'])
  })
})
