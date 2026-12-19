import type { Point } from './state'
type Wall = { left: number; right: number; near: number; far: number; top: number; enabled: boolean }
export class Terrain {
  walls: Wall[] = []
  solid = (x: number, z: number, w: number, d: number, h: number) => {
    const wall = { left: x - w / 2, right: x + w / 2, near: z - d / 2, far: z + d / 2, top: h, enabled: true }
    this.walls.push(wall)
    return wall
  }
  clear(x: number, z: number, r = 0.3, y = 0) {
    return !this.walls.some(
      (b) => b.enabled && y < b.top && x > b.left - r && x < b.right + r && z > b.near - r && z < b.far + r,
    )
  }
  canStand(x: number, z: number) {
    return x >= -61 && x <= 8.65 && z >= -6 && z <= 54 && this.clear(x, z)
  }
  // A saved position can end up in new scenery after a map revision.
  nearestOpen(p: Point) {
    if (this.canStand(p.x, p.z)) return p
    for (let step = 1; step <= 12; step++) {
      for (let j = 0; j < 16; j++) {
        const angle = (j * Math.PI) / 8
        const x = p.x + 0.125 * step * Math.sin(angle)
        const z = p.z + 0.125 * step * Math.cos(angle)
        if (this.canStand(x, z)) return { x, z }
      }
    }
    return null
  }
  move(p: Point, dx: number, dz: number) {
    if (this.canStand(p.x + dx, p.z)) p.x += dx
    if (this.canStand(p.x, p.z + dz)) p.z += dz
  }
  // Sweep in short steps so even thin glazing stops the camera and blocks reach.
  fraction(start: Point, from: number, end: Point, to: number, r: number) {
    const steps = Math.ceil(Math.hypot(end.x - start.x, end.z - start.z, to - from) / 0.045)
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      if (
        !this.clear(
          start.x + (end.x - start.x) * t,
          start.z + (end.z - start.z) * t,
          r,
          from + (to - from) * t,
        )
      )
        return (i - 1) / steps
    }
    return 1
  }
}
