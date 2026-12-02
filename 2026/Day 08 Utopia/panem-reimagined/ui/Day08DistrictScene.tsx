import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import styles from './Day08DistrictScene.module.css'
import {
  createDay08DistrictModel,
  DAY08_EXTRUSION_DEPTH,
  type DistrictNode,
} from './day08DistrictModel'
import { DISTRICT_TEXTURES } from './day08DistrictTextures'

type Day08DistrictSceneProps = {
  onPreviewChange?: (open: boolean) => void
}

export function Day08DistrictScene({ onPreviewChange }: Day08DistrictSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const closeSelectionRef = useRef<() => void>(() => undefined)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: true,
        canvas,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#080807')
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 300)
    camera.up.set(0, 0, 1)
    const render = () => renderer.render(scene, camera)
    const model = createDay08DistrictModel(renderer, render)
    const { clickTargets, districtGroup, districtNodes, height, width } = model
    scene.add(districtGroup)

    scene.add(new THREE.HemisphereLight('#b9b4a8', '#090a09', 1.25))
    const keyLight = new THREE.DirectionalLight('#ded7c8', 2.15)
    keyLight.position.set(-4, -5, 9)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight('#4f5554', 0.7)
    rimLight.position.set(7, 5, 4)
    scene.add(rimLight)

    const cameraTarget = new THREE.Vector3(0, -height * 0.07, DAY08_EXTRUSION_DEPTH * 0.5)
    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = false
    controls.enablePan = false
    controls.minPolarAngle = THREE.MathUtils.degToRad(20)
    controls.maxPolarAngle = THREE.MathUtils.degToRad(72)
    controls.minDistance = Math.max(width, height) * 0.78
    controls.maxDistance = Math.max(width, height) * 8
    controls.target.copy(cameraTarget)

    const backdropMaterial = new THREE.MeshBasicMaterial({
      color: '#000000',
      depthTest: false,
      depthWrite: false,
      opacity: 0,
      transparent: true,
    })
    const backdropGeometry = new THREE.PlaneGeometry(1, 1)
    const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial)
    backdrop.renderOrder = 5
    backdrop.visible = false
    scene.add(backdrop)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let activeNode: DistrictNode | null = null
    let hoveredNode: DistrictNode | null = null
    let animationFrame = 0

    const setHoveredNode = (node: DistrictNode | null) => {
      if (hoveredNode === node) return
      if (hoveredNode) hoveredNode.hoverOutline.visible = false
      hoveredNode = node
      if (hoveredNode) hoveredNode.hoverOutline.visible = true
      canvas.style.cursor = hoveredNode ? 'pointer' : 'default'
      render()
    }

    const setCoveredControlsInactive = (inactive: boolean) => {
      const controlsToCover = document.querySelectorAll<HTMLElement>([
        '[aria-label="Back to challenge days"]',
        '[aria-label="About the Utopia map"]',
        '[aria-label="Open profile"]',
      ].join(','))
      controlsToCover.forEach((control) => {
        if (inactive) {
          control.setAttribute('inert', '')
          control.setAttribute('aria-hidden', 'true')
        } else {
          control.removeAttribute('inert')
          control.removeAttribute('aria-hidden')
        }
      })
    }

    const setFocusedRenderOrder = (group: THREE.Group, focused: boolean) => {
      group.traverse((object) => {
        if (object.userData.baseRenderOrder === undefined) {
          object.userData.baseRenderOrder = object.renderOrder
        }
        object.renderOrder = focused ? 10 : object.userData.baseRenderOrder as number
      })
    }

    const setFocusedAppearance = (node: DistrictNode, focused: boolean) => {
      if (focused) {
        node.material.color.set('#ffffff')
        node.material.emissive.set('#ffffff')
        node.material.emissiveIntensity = 0.32
        node.material.emissiveMap = node.material.map
        node.material.opacity = 1
        node.material.transparent = true
      } else {
        node.material.color.copy(node.originalColor)
        node.material.emissive.copy(node.originalEmissive)
        node.material.emissiveIntensity = node.originalEmissiveIntensity
        node.material.emissiveMap = node.originalEmissiveMap
        node.material.opacity = node.originalOpacity
        node.material.transparent = node.originalTransparent
      }
      node.material.needsUpdate = true
    }

    const animateNode = (
      node: NonNullable<typeof activeNode>,
      targetPosition: THREE.Vector3,
      targetQuaternion: THREE.Quaternion,
      targetScale: THREE.Vector3,
      targetBackdropOpacity: number,
      onComplete?: () => void,
    ) => {
      cancelAnimationFrame(animationFrame)
      const startPosition = node.group.position.clone()
      const startQuaternion = node.group.quaternion.clone()
      const startScale = node.group.scale.clone()
      const startBackdropOpacity = backdropMaterial.opacity
      const duration = reducedMotion ? 0 : 620
      const startedAt = performance.now()

      const update = (now: number) => {
        const progress = duration ? Math.min((now - startedAt) / duration, 1) : 1
        const eased = 1 - (1 - progress) ** 3
        node.group.position.lerpVectors(startPosition, targetPosition, eased)
        node.group.position.z += Math.sin(Math.PI * progress) * 0.28
        node.group.quaternion.slerpQuaternions(startQuaternion, targetQuaternion, eased)
        node.group.scale.lerpVectors(startScale, targetScale, eased)
        backdropMaterial.opacity = THREE.MathUtils.lerp(
          startBackdropOpacity,
          targetBackdropOpacity,
          eased,
        )
        render()
        if (progress < 1) animationFrame = requestAnimationFrame(update)
        else onComplete?.()
      }

      animationFrame = requestAnimationFrame(update)
    }

    const closeSelection = () => {
      if (!activeNode) return
      const node = activeNode
      animateNode(
        node,
        node.originalPosition,
        new THREE.Quaternion(),
        new THREE.Vector3(1, 1, 1),
        0,
        () => {
          setFocusedRenderOrder(node.group, false)
          setFocusedAppearance(node, false)
          backdrop.visible = false
          activeNode = null
          controls.enabled = true
          setCoveredControlsInactive(false)
          setSelectedId(null)
          onPreviewChange?.(false)
          render()
        },
      )
    }
    closeSelectionRef.current = closeSelection

    const openSelection = (id: string) => {
      if (activeNode) return
      const node = districtNodes.get(id)
      if (!node) return
      setHoveredNode(null)
      activeNode = node
      controls.enabled = false
      setCoveredControlsInactive(true)
      setSelectedId(id)
      onPreviewChange?.(true)
      setFocusedRenderOrder(node.group, true)
      setFocusedAppearance(node, true)

      const forward = camera.getWorldDirection(new THREE.Vector3())
      const focusDistance = Math.max(width, height) * 0.42
      const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5) * focusDistance
      const viewWidth = viewHeight * camera.aspect
      const isNarrow = canvas.clientWidth < 700
      const targetSize = isNarrow
        ? Math.min(viewWidth * 0.76, viewHeight * 0.5)
        : Math.min(viewWidth * 0.5, viewHeight * 0.68)
      const scale = targetSize / node.size
      const targetPosition = camera.position.clone().addScaledVector(forward, focusDistance)
      const targetQuaternion = camera.quaternion.clone()

      backdrop.position.copy(camera.position).addScaledVector(forward, focusDistance + 0.55)
      backdrop.quaternion.copy(camera.quaternion)
      backdrop.scale.set(viewWidth * 1.8, viewHeight * 1.8, 1)
      backdrop.visible = true
      animateNode(
        node,
        targetPosition,
        targetQuaternion,
        new THREE.Vector3(scale, scale, THREE.MathUtils.clamp(scale, 0.8, 1.8)),
        0.68,
        () => {
          if (activeNode === node) {
            setFocusedAppearance(node, true)
            render()
          }
        },
      )
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let pointerStart: { x: number, y: number } | null = null
    let pointerMoved = false
    const hitDistrict = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
      return raycaster.intersectObjects(clickTargets, false)[0]
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      setHoveredNode(null)
      pointerStart = { x: event.clientX, y: event.clientY }
      pointerMoved = false
    }
    const onPointerMove = (event: PointerEvent) => {
      if (pointerStart) {
        if (Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6) {
          pointerMoved = true
          setHoveredNode(null)
        }
        return
      }
      if (activeNode || event.pointerType !== 'mouse') return setHoveredNode(null)
      const id = hitDistrict(event)?.object.userData.districtId as string | undefined
      setHoveredNode(id ? districtNodes.get(id) ?? null : null)
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!pointerStart) return
      const moved = pointerMoved
      pointerStart = null
      if (moved && !activeNode) return
      const hit = hitDistrict(event)
      if (activeNode) {
        let hitObject: THREE.Object3D | null = hit?.object ?? null
        let hitFocusedFragment = false
        while (hitObject) {
          if (hitObject === activeNode.group) hitFocusedFragment = true
          hitObject = hitObject.parent
        }
        if (!hitFocusedFragment) closeSelection()
        return
      }
      const id = hit?.object.userData.districtId as string | undefined
      if (id) openSelection(id)
    }
    const onPointerCancel = () => {
      pointerStart = null
      setHoveredNode(null)
    }
    const onPointerLeave = () => setHoveredNode(null)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSelection()
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerCancel)
    canvas.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('keydown', onKeyDown)

    const frameCamera = () => {
      const bounds = canvas.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const aspect = bounds.width / bounds.height
      const verticalFov = THREE.MathUtils.degToRad(camera.fov)
      const fitHeight = height / (2 * Math.tan(verticalFov * 0.5))
      const fitWidth = width / (2 * Math.tan(verticalFov * 0.5) * aspect)
      const distance = Math.max(fitHeight, fitWidth) * 0.9

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(bounds.width, bounds.height, false)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      camera.position.set(0, -distance * 0.72, distance * 0.9)
      camera.lookAt(cameraTarget)
      controls.update()
      render()
    }

    controls.addEventListener('change', render)
    const resizeObserver = new ResizeObserver(frameCamera)
    resizeObserver.observe(canvas)
    frameCamera()

    return () => {
      resizeObserver.disconnect()
      cancelAnimationFrame(animationFrame)
      setCoveredControlsInactive(false)
      onPreviewChange?.(false)
      closeSelectionRef.current = () => undefined
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('keydown', onKeyDown)
      controls.removeEventListener('change', render)
      controls.dispose()
      model.dispose()
      backdropGeometry.dispose()
      backdropMaterial.dispose()
      renderer.dispose()
    }
  }, [onPreviewChange])

  const selection = selectedId ? DISTRICT_TEXTURES[selectedId] : null

  return (
    <div className={styles.scene} data-preview-open={selection ? 'true' : 'false'}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-label="Three-dimensional district map of Uzbekistan"
      />
      {selection && (
        <>
          <button
            type="button"
            className={styles.close}
            onClick={() => closeSelectionRef.current()}
            aria-label="Return district to the map"
          >
            ×
          </button>
          <aside className={styles.detail} aria-live="polite">
            {selection.number && (
              <p className={styles.eyebrow}>District {selection.number}</p>
            )}
            <h2 className={styles.title}>{selection.specialization}</h2>
          </aside>
        </>
      )}
    </div>
  )
}
