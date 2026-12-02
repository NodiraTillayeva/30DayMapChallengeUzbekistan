import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import styles from './Day08LoadingScreen.module.css'
import { day08FireFragmentShader, day08FireVertexShader } from './day08FireShaders'
import { DAY08_FIRE_LAYOUT } from './day08LoaderConfig'

type Day08LoaderFireProps = {
  targetRef: RefObject<HTMLHeadingElement | null>
}

export function Day08LoaderFire({ targetRef }: Day08LoaderFireProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const word = targetRef.current
    if (!canvas || !word) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        canvas,
        powerPreference: 'low-power',
        premultipliedAlpha: true,
      })
    } catch {
      return
    }

    const material = new THREE.ShaderMaterial({
      blending: THREE.NormalBlending,
      depthTest: false,
      depthWrite: false,
      fragmentShader: day08FireFragmentShader,
      transparent: true,
      uniforms: { uTime: { value: 0 } },
      vertexShader: day08FireVertexShader,
    })
    const geometry = new THREE.PlaneGeometry(1, 1)
    const mesh = new THREE.Mesh(geometry, material)
    const scene = new THREE.Scene()
    scene.add(mesh)
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1)
    let animationFrame = 0
    let stopped = false
    const startedAt = performance.now()

    const resize = () => {
      const canvasBounds = canvas.getBoundingClientRect()
      const wordBounds = word.getBoundingClientRect()
      if (!canvasBounds.width || !canvasBounds.height || !wordBounds.width) return

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DAY08_FIRE_LAYOUT.maxPixelRatio))
      renderer.setSize(canvasBounds.width, canvasBounds.height, false)
      camera.left = 0
      camera.right = canvasBounds.width
      camera.top = canvasBounds.height
      camera.bottom = 0
      camera.updateProjectionMatrix()

      const sidePadding = wordBounds.height * DAY08_FIRE_LAYOUT.sidePaddingRatio
      const topPadding = wordBounds.height * DAY08_FIRE_LAYOUT.topPaddingRatio
      const bottomPadding = wordBounds.height * DAY08_FIRE_LAYOUT.bottomPaddingRatio
      const planeWidth = wordBounds.width + sidePadding * 2
      const planeHeight = wordBounds.height + topPadding + bottomPadding
      const planeLeft = wordBounds.left - canvasBounds.left - sidePadding
      const planeTop = wordBounds.top - canvasBounds.top - topPadding

      mesh.scale.set(planeWidth, planeHeight, 1)
      mesh.position.set(
        planeLeft + planeWidth * 0.5,
        canvasBounds.height - planeTop - planeHeight * 0.5,
        0,
      )
    }

    const render = (time: number) => {
      if (stopped) return
      material.uniforms.uTime.value = (time - startedAt) / 1_000
      renderer.render(scene, camera)
      animationFrame = window.requestAnimationFrame(render)
    }

    const handleContextLoss = () => {
      stopped = true
      window.cancelAnimationFrame(animationFrame)
    }

    resize()
    window.addEventListener('resize', resize)
    canvas.addEventListener('webglcontextlost', handleContextLoss)
    animationFrame = window.requestAnimationFrame(render)

    return () => {
      stopped = true
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('webglcontextlost', handleContextLoss)
      scene.remove(mesh)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [targetRef])

  return <canvas ref={canvasRef} className={styles.flames} aria-hidden="true" />
}
