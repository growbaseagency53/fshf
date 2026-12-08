import * as THREE from 'three'
import { PITCH, PITCH_HALF_LENGTH, STAND_RADIUS, stadiumBoundary, type BoundaryPoint } from '../data/stadiumLayout'
import type { SectorPlacement } from '../types'

function sample(t0: number, t1: number, steps: number): BoundaryPoint[] {
  const pts: BoundaryPoint[] = []
  for (let i = 0; i <= steps; i++) {
    pts.push(stadiumBoundary(t0 + (t1 - t0) * (i / steps)))
  }
  return pts
}

/** Builds a quad-strip ribbon mesh between an inner and outer offset of the boundary curve. */
function buildRibbon(
  points: BoundaryPoint[],
  innerOffset: (p: BoundaryPoint, i: number) => { x: number; y: number; z: number },
  outerOffset: (p: BoundaryPoint, i: number) => { x: number; y: number; z: number },
): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const n = points.length

  for (let i = 0; i < n; i++) {
    const p = points[i]
    const a = innerOffset(p, i)
    const b = outerOffset(p, i)
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    normals.push(p.nx, 0, p.nz, p.nx, 0, p.nz)
    const v = i / (n - 1)
    uvs.push(v, 0, v, 1)
  }

  const indices: number[] = []
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2
    const b = i * 2 + 1
    const c = (i + 1) * 2
    const d = (i + 1) * 2 + 1
    indices.push(a, c, b, b, c, d)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  return geo
}

function pitchMarkingsTexture(): THREE.Texture {
  // Canvas is portrait (taller than wide), matching the pitch mesh's own
  // local proportions: width = PITCH.halfWidth*2 (touchlines), height =
  // PITCH.halfLength*2 (goal line to goal line). Goal-line markings sit at
  // the top/bottom (height) edges so they land on the stadium's curved
  // north/south ends, not its long east/west straights.
  const h = 1024
  const w = Math.round((h * (PITCH.halfWidth * 2)) / (PITCH.halfLength * 2))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // Mow stripes
  const stripes = 14
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1c7a3d' : '#1a7238'
    ctx.fillRect(0, (i * h) / stripes, w, h / stripes)
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.92)'
  ctx.lineWidth = 3
  const m = 14
  ctx.strokeRect(m, m, w - m * 2, h - m * 2)
  ctx.beginPath()
  ctx.moveTo(m, h / 2)
  ctx.lineTo(w - m, h / 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, w * 0.16, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  ctx.fill()

  const boxH = h * 0.09
  const boxW = w * 0.56
  const goalH = h * 0.035
  const goalW = w * 0.28
  for (const side of [0, 1]) {
    const y = side === 0 ? m : h - m - boxH
    ctx.strokeRect(w / 2 - boxW / 2, y, boxW, boxH)
    const gy = side === 0 ? m : h - m - goalH
    ctx.strokeRect(w / 2 - goalW / 2, gy, goalW, goalH)
    ctx.beginPath()
    const centerAngle = side === 0 ? Math.PI / 2 : Math.PI * 1.5
    ctx.arc(w / 2, side === 0 ? m + boxH : h - m - boxH, w * 0.1, centerAngle - 0.6, centerAngle + 0.6)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function buildPitch(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(PITCH.halfWidth * 2, PITCH.halfLength * 2)
  const mat = new THREE.MeshStandardMaterial({ map: pitchMarkingsTexture(), roughness: 0.85, metalness: 0 })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  mesh.position.set(0, 0.01, 0)
  return mesh
}

/** Dark podium wall the seating bowl sits on top of. */
export function buildBowlShell(): THREE.Mesh {
  const points = sample(0, 1, 160)
  const geo = buildRibbon(
    points,
    (p) => ({ x: p.x * 0.985, y: -3.2, z: p.z * 0.985 }),
    (p) => ({ x: p.x * 0.985, y: 1.4, z: p.z * 0.985 }),
  )
  geo.computeVertexNormals()
  const mat = new THREE.MeshStandardMaterial({ color: 0x070a12, roughness: 0.8, metalness: 0.2, side: THREE.DoubleSide })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.receiveShadow = true
  return mesh
}

export function buildPlaza(): THREE.Mesh {
  const geo = new THREE.CircleGeometry(130, 72)
  const mat = new THREE.MeshStandardMaterial({ color: 0x0a0d16, roughness: 1 })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = -3.21
  mesh.receiveShadow = true
  return mesh
}

export interface SeatBlockResult {
  mesh: THREE.InstancedMesh
  sectorByInstance: (string | undefined)[]
  baseColors: THREE.Color[]
}

const TIER_CONFIG = {
  0: { baseY: 0.2, baseDepth: 1.5, rowHeight: 1.05, rowDepth: 1.9, visualRows: 7 },
  1: { baseY: 8.2, baseDepth: 14, rowHeight: 1.25, rowDepth: 2.1, visualRows: 6 },
} as const

const STEPS_PER_SECTOR = 6
const BLOCK_SIZE: [number, number, number] = [1.7, 0.92, 1.6]

export function buildSeatBlocks(placements: SectorPlacement[]): SeatBlockResult {
  const general = placements.filter((p) => !p.vip)
  const maxVisualRows = Math.max(TIER_CONFIG[0].visualRows, TIER_CONFIG[1].visualRows)
  const perSector = maxVisualRows * (STEPS_PER_SECTOR + 1) // upper bound; real counts vary by tier.visualRows
  const maxCount = general.length * perSector
  const geo = new THREE.BoxGeometry(...BLOCK_SIZE)
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.05 })
  const mesh = new THREE.InstancedMesh(geo, mat, maxCount)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

  const sectorByInstance: (string | undefined)[] = new Array(maxCount)
  const baseColors: THREE.Color[] = new Array(maxCount)
  const dummy = new THREE.Object3D()
  let idx = 0

  for (const sector of general) {
    const tier = TIER_CONFIG[sector.tier]
    const color = new THREE.Color(sector.color)
    const steps = STEPS_PER_SECTOR
    for (let row = 0; row < tier.visualRows; row++) {
      for (let s = 0; s <= steps; s++) {
        const t = sector.t0 + (sector.t1 - sector.t0) * (s / steps)
        const b = stadiumBoundary(t)
        const depth = tier.baseDepth + row * tier.rowDepth
        const x = b.x + b.nx * depth
        const z = b.z + b.nz * depth
        const y = tier.baseY + row * tier.rowHeight

        dummy.position.set(x, y, z)
        dummy.rotation.y = Math.atan2(b.nx, b.nz)
        dummy.scale.set(1, 1 + row * 0.015, 1)
        dummy.updateMatrix()
        mesh.setMatrixAt(idx, dummy.matrix)

        const shade = color.clone().multiplyScalar(0.82 + row * 0.03)
        mesh.setColorAt(idx, shade)
        baseColors[idx] = shade
        sectorByInstance[idx] = sector.id
        idx++
      }
    }
  }

  mesh.count = idx
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.castShadow = true
  mesh.receiveShadow = true
  return { mesh, sectorByInstance, baseColors }
}

function placeVipRow(group: THREE.Group, sectors: SectorPlacement[], t0: number, t1: number, depth: number, y: number) {
  const n = sectors.length
  if (n === 0) return
  const span = t1 - t0
  const width = Math.min(6.5, (span / n) * PERIMETER_APPROX * 0.8)

  sectors.forEach((sector, idx) => {
    const tMid = t0 + span * ((idx + 0.5) / n)
    const b = stadiumBoundary(tMid)

    const bodyGeo = new THREE.BoxGeometry(width, 2.3, 3.4)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: sector.color,
      roughness: 0.4,
      metalness: 0.3,
      emissive: new THREE.Color(sector.color),
      emissiveIntensity: 0.12,
    })
    const body = new THREE.Mesh(bodyGeo, bodyMat)
    body.position.set(b.x + b.nx * depth, y, b.z + b.nz * depth)
    body.rotation.y = Math.atan2(b.nx, b.nz)
    body.userData.sectorId = sector.id
    body.castShadow = true
    body.receiveShadow = true

    const glassGeo = new THREE.BoxGeometry(width * 0.9, 1.15, 0.12)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9fd8ff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.05,
      metalness: 0,
      transmission: 0.6,
    })
    const glass = new THREE.Mesh(glassGeo, glassMat)
    glass.position.set(0, 0.4, -1.72)
    glass.userData.sectorId = sector.id
    body.add(glass)

    const baseGeo = new THREE.BoxGeometry(width * 1.04, 0.5, 3.6)
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0c1322, roughness: 0.7 })
    const base = new THREE.Mesh(baseGeo, baseMat)
    base.position.set(0, -1.4, 0)
    body.add(base)

    group.add(body)
  })
}

const PERIMETER_APPROX = 4 * PITCH_HALF_LENGTH + 2 * Math.PI * STAND_RADIUS

export function buildVipBoxes(placements: SectorPlacement[]): THREE.Group {
  const group = new THREE.Group()
  const vipSectors = placements.filter((p) => p.vip)
  const lower = vipSectors.filter((s) => s.id.startsWith('V1'))
  const upper = vipSectors.filter((s) => s.id.startsWith('V2'))
  if (vipSectors.length === 0) return group

  const t0 = Math.min(...vipSectors.map((s) => s.t0))
  const t1 = Math.max(...vipSectors.map((s) => s.t1))

  placeVipRow(group, lower, t0, t1, 2.6, 3.7)
  placeVipRow(group, upper, t0, t1, 3.1, 6.6)

  return group
}

/** Roof canopy following the bowl, with an emissive inner light-strip for night glow. */
export function buildRoof(): { roof: THREE.Mesh; lightStrip: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const points = sample(0, 1, 160)
  const roofGeo = buildRibbon(
    points,
    (p) => ({ x: p.x * 1.34, y: 19, z: p.z * 1.34 }),
    (p) => ({ x: p.x * 1.92, y: 13.5, z: p.z * 1.92 }),
  )
  roofGeo.computeVertexNormals()
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xd7dce6, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide })
  const roof = new THREE.Mesh(roofGeo, roofMat)
  roof.castShadow = true

  const stripGeo = buildRibbon(
    points,
    (p) => ({ x: p.x * 1.345, y: 18.8, z: p.z * 1.345 }),
    (p) => ({ x: p.x * 1.37, y: 18.8, z: p.z * 1.37 }),
  )
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xbfe3ff, side: THREE.DoubleSide })
  const lightStrip = new THREE.Mesh(stripGeo, stripMat)

  return { roof, lightStrip }
}

export function buildFacadePylons(): THREE.Group {
  const group = new THREE.Group()
  const points = sample(0, 1, 28)
  const geo = new THREE.CylinderGeometry(0.4, 0.5, 16, 8)
  const mat = new THREE.MeshStandardMaterial({ color: 0xaeb6c4, roughness: 0.6, metalness: 0.5 })

  points.forEach((p, i) => {
    if (i % 2 !== 0) return
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(p.x * 1.88, 6.5, p.z * 1.88)
    mesh.castShadow = true
    group.add(mesh)
  })

  return group
}

export function buildStarfield(): THREE.Points {
  const count = 900
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const radius = 220 + Math.random() * 140
    const theta = Math.random() * Math.PI * 2
    const y = 40 + Math.random() * 160
    positions[i * 3] = Math.cos(theta) * radius
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = Math.sin(theta) * radius
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, sizeAttenuation: true, transparent: true, opacity: 0.8 })
  return new THREE.Points(geo, mat)
}
