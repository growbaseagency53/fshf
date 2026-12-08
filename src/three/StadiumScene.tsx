import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import {
  buildBowlShell,
  buildFacadePylons,
  buildPitch,
  buildPlaza,
  buildRoof,
  buildSeatBlocks,
  buildStarfield,
  buildVipBoxes,
} from './stadiumGeometry'
import { computeSectorPlacements, stadiumBoundary } from '../data/stadiumLayout'
import type { AppStep } from '../types'

export interface HoverInfo {
  id: string
  x: number
  y: number
}

interface StadiumSceneProps {
  step: AppStep
  focusedSectorId: string | null
  interactive: boolean
  onHoverSector: (info: HoverInfo | null) => void
  onSelectSector: (id: string) => void
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function computeCameraGoal(step: AppStep, focusedSectorId: string | null) {
  if (focusedSectorId) {
    const placements = computeSectorPlacements()
    const sector = placements.find((p) => p.id === focusedSectorId)
    if (sector) {
      const mid = (sector.t0 + sector.t1) / 2
      const b = stadiumBoundary(mid)
      const dist = sector.vip ? 30 : 34
      const height = sector.tier === 1 ? 26 : 20
      return {
        pos: new THREE.Vector3(b.x * (1 + dist / 60), height, b.z * (1 + dist / 60)),
        target: new THREE.Vector3(b.x * 0.3, 5, b.z * 0.3),
      }
    }
  }
  if (step === 'home') {
    return { pos: new THREE.Vector3(98, 68, 98), target: new THREE.Vector3(0, 5, 0) }
  }
  return { pos: new THREE.Vector3(86, 58, 86), target: new THREE.Vector3(0, 5, 0) }
}

export function StadiumScene({ step, focusedSectorId, interactive, onHoverSector, onSelectSector }: StadiumSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const onHoverRef = useRef(onHoverSector)
  const onSelectRef = useRef(onSelectSector)
  onHoverRef.current = onHoverSector
  onSelectRef.current = onSelectSector

  const stateRef = useRef<{
    step: AppStep
    focusedSectorId: string | null
    interactive: boolean
  }>({ step, focusedSectorId, interactive })
  stateRef.current = { step, focusedSectorId, interactive }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050810)
    scene.fog = new THREE.FogExp2(0x050810, 0.0032)

    const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 600)
    const startGoal = computeCameraGoal(step, focusedSectorId)
    camera.position.copy(startGoal.pos)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(startGoal.target)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 20
    controls.maxDistance = 190
    controls.maxPolarAngle = Math.PI * 0.49
    controls.minPolarAngle = Math.PI * 0.12
    controls.enablePan = false
    controls.enabled = interactive
    controls.update()

    // ---- lighting -----------------------------------------------------
    scene.add(new THREE.AmbientLight(0x2a3a5c, 1.3))
    const hemi = new THREE.HemisphereLight(0x3a5c96, 0x0a0d16, 0.95)
    scene.add(hemi)

    const moon = new THREE.DirectionalLight(0x8aa0d8, 0.5)
    moon.position.set(-60, 90, -40)
    scene.add(moon)

    const floodColor = 0xfff2d9
    const floodPositions: [number, number, number][] = [
      [46, 30, 46],
      [-46, 30, 46],
      [46, 30, -46],
      [-46, 30, -46],
    ]
    floodPositions.forEach(([x, y, z], i) => {
      const spot = new THREE.SpotLight(floodColor, 560, 220, 0.62, 0.45, 1.3)
      spot.position.set(x, y, z)
      spot.target.position.set(x * -0.15, 0, z * -0.15)
      scene.add(spot.target)
      if (i < 2) {
        spot.castShadow = true
        spot.shadow.mapSize.set(1024, 1024)
        spot.shadow.bias = -0.0015
      }
      scene.add(spot)
    })

    // ---- stadium geometry ----------------------------------------------
    scene.add(buildPlaza())
    scene.add(buildBowlShell())
    scene.add(buildPitch())
    scene.add(buildFacadePylons())

    const { roof, lightStrip } = buildRoof()
    scene.add(roof)
    scene.add(lightStrip)

    scene.add(buildStarfield())

    const placements = computeSectorPlacements()
    const { mesh: seatMesh, sectorByInstance, baseColors } = buildSeatBlocks(placements)
    scene.add(seatMesh)

    const sectorIndexMap = new Map<string, number[]>()
    sectorByInstance.forEach((id, idx) => {
      if (!id) return
      const list = sectorIndexMap.get(id)
      if (list) list.push(idx)
      else sectorIndexMap.set(id, [idx])
    })

    const vipGroup = buildVipBoxes(placements)
    scene.add(vipGroup)

    // ---- postprocessing --------------------------------------------------
    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.65, 0.5, 0.82)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())

    function resize() {
      const w = mount!.clientWidth
      const h = mount!.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      composer.setSize(w, h)
      bloom.setSize(w, h)
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)

    // ---- raycasting / hover / click --------------------------------------
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()
    let hoveredId: string | null = null
    let downPos: { x: number; y: number } | null = null

    function restoreHover() {
      if (!hoveredId) return
      const indices = sectorIndexMap.get(hoveredId)
      if (indices) {
        for (const idx of indices) seatMesh.setColorAt(idx, baseColors[idx])
        if (seatMesh.instanceColor) seatMesh.instanceColor.needsUpdate = true
      }
      const vipMesh = vipGroup.children.find((c) => c.userData.sectorId === hoveredId) as THREE.Mesh | undefined
      if (vipMesh) {
        const mat = vipMesh.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = 0.12
        vipMesh.scale.setScalar(1)
      }
      hoveredId = null
    }

    function applyHover(id: string) {
      if (id === hoveredId) return
      restoreHover()
      hoveredId = id
      const indices = sectorIndexMap.get(id)
      if (indices) {
        const white = new THREE.Color(0xffffff)
        for (const idx of indices) seatMesh.setColorAt(idx, baseColors[idx].clone().lerp(white, 0.4))
        if (seatMesh.instanceColor) seatMesh.instanceColor.needsUpdate = true
      }
      const vipMesh = vipGroup.children.find((c) => c.userData.sectorId === id) as THREE.Mesh | undefined
      if (vipMesh) {
        const mat = vipMesh.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = 0.55
        vipMesh.scale.setScalar(1.035)
      }
    }

    function pickSectorAt(clientX: number, clientY: number): string | null {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects([seatMesh, vipGroup], true)
      for (const hit of hits) {
        if (hit.object === seatMesh && hit.instanceId !== undefined) {
          const id = sectorByInstance[hit.instanceId]
          if (id) return id
        } else if (hit.object.userData.sectorId) {
          return hit.object.userData.sectorId as string
        }
      }
      return null
    }

    function handlePointerMove(e: PointerEvent) {
      if (!stateRef.current.interactive) return
      const id = pickSectorAt(e.clientX, e.clientY)
      if (id) {
        applyHover(id)
        onHoverRef.current({ id, x: e.clientX, y: e.clientY })
        renderer.domElement.style.cursor = 'pointer'
      } else {
        restoreHover()
        onHoverRef.current(null)
        renderer.domElement.style.cursor = 'grab'
      }
    }

    function handlePointerDown(e: PointerEvent) {
      downPos = { x: e.clientX, y: e.clientY }
    }

    function handlePointerUp(e: PointerEvent) {
      if (!stateRef.current.interactive || !downPos) return
      const dx = e.clientX - downPos.x
      const dy = e.clientY - downPos.y
      downPos = null
      if (Math.hypot(dx, dy) > 6) return // was a drag, not a click
      const id = pickSectorAt(e.clientX, e.clientY)
      if (id) onSelectRef.current(id)
    }

    function handlePointerLeave() {
      restoreHover()
      onHoverRef.current(null)
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave)

    // ---- camera transition tween -----------------------------------------
    let transition: { from: THREE.Vector3; fromTarget: THREE.Vector3; to: THREE.Vector3; toTarget: THREE.Vector3; start: number; duration: number } | null = null
    let homeAngle = 0

    function startTransition(goal: { pos: THREE.Vector3; target: THREE.Vector3 }, duration: number) {
      transition = {
        from: camera.position.clone(),
        fromTarget: controls.target.clone(),
        to: goal.pos,
        toTarget: goal.target,
        start: performance.now(),
        duration,
      }
      controls.enabled = false
    }

    let lastStep = step
    let lastSector = focusedSectorId
    let raf = 0
    function animate() {
      raf = requestAnimationFrame(animate)

      if (lastStep !== stateRef.current.step || lastSector !== stateRef.current.focusedSectorId) {
        lastStep = stateRef.current.step
        lastSector = stateRef.current.focusedSectorId
        const goal = computeCameraGoal(lastStep, lastSector)
        startTransition(goal, lastSector ? 1500 : 1900)
      }

      if (transition) {
        const t = Math.min(1, (performance.now() - transition.start) / transition.duration)
        const e = easeInOutCubic(t)
        camera.position.lerpVectors(transition.from, transition.to, e)
        controls.target.lerpVectors(transition.fromTarget, transition.toTarget, e)
        if (t >= 1) transition = null
      } else {
        controls.enabled = stateRef.current.interactive
        if (stateRef.current.step === 'home' && !stateRef.current.focusedSectorId) {
          homeAngle += 0.0009
          const radius = Math.hypot(camera.position.x, camera.position.z)
          camera.position.x = Math.sin(homeAngle) * radius
          camera.position.z = Math.cos(homeAngle) * radius
        }
      }

      lightStrip.material.opacity = 0.85 + Math.sin(performance.now() * 0.001) * 0.1
      controls.update()
      composer.render()
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
      controls.dispose()
      composer.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose()
          const mat = obj.material
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
          else mat?.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0" />
}
