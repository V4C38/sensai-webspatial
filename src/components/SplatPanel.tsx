import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { SplatMesh } from '@sparkjsdev/spark'
import { GaussianSplatAnimator } from '../lib/gaussianSplatAnimator'

/** Change this to use a different splat file. Use a path under /splats/ for files in public/splats (e.g. sensai.spz). */
const SPLAT_URL = `${import.meta.env.BASE_URL}splats/sensai.spz`

export function SplatPanel() {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const animatorRef = useRef<GaussianSplatAnimator | null>(null)
  const splatMeshRef = useRef<SplatMesh | null>(null)
  const fallbackMeshRef = useRef<THREE.Mesh | null>(null)

  const [isLoaded, setIsLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const host = mountRef.current
    if (!host) return

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000)
    camera.position.set(0, 0, 3)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    host.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.1
    controls.enableZoom = true
    controls.enablePan = false
    controls.target.set(0, 0, -2)
    controls.update()

    function render() {
      controls.update()
      if (animatorRef.current?.isAnimating) {
        animatorRef.current.tick()
      }
      requestAnimationFrame(render)
      renderer.render(scene, camera)
    }
    const rafId = requestAnimationFrame(render)

    const resizeObserver = new ResizeObserver(() => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (w <= 0 || h <= 0) return
      renderer.setSize(w, h)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    })
    resizeObserver.observe(host)

    return () => {
      controls.dispose()
      resizeObserver.disconnect()
      cancelAnimationFrame(rafId)
      animatorRef.current?.dispose()
      animatorRef.current = null
      if (splatMeshRef.current) {
        splatMeshRef.current.dispose()
        scene.remove(splatMeshRef.current as THREE.Object3D)
        splatMeshRef.current = null
      }
      if (fallbackMeshRef.current) {
        fallbackMeshRef.current.geometry.dispose()
        ;(fallbackMeshRef.current.material as THREE.Material).dispose()
        scene.remove(fallbackMeshRef.current)
        fallbackMeshRef.current = null
      }
      sceneRef.current = null
      renderer.dispose()
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement)
      }
    }
  }, [])

  const handleLoadUnload = useCallback(async () => {
    const scene = sceneRef.current
    if (!scene) return

    if (isLoaded) {
      setIsLoading(true)
      const animator = animatorRef.current
      const splat = splatMeshRef.current
      const fallback = fallbackMeshRef.current
      if (animator && splat) {
        try {
          await animator.animateOut()
        } finally {
          animator.dispose()
          animatorRef.current = null
          scene.remove(splat as THREE.Object3D)
          splat.dispose()
          splatMeshRef.current = null
        }
      }
      if (fallback) {
        fallback.geometry.dispose()
        ;(fallback.material as THREE.Material).dispose()
        scene.remove(fallback)
        fallbackMeshRef.current = null
      }
      setIsLoaded(false)
      setLoadError(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setLoadError(null)

    try {
      await SplatMesh.staticInitialized
      const mesh = new SplatMesh({ url: SPLAT_URL })
      await mesh.initialized

      const obj = mesh as THREE.Object3D
      obj.position.set(0, 0, -2)
      obj.scale.setScalar(0.8)

      const animator = new GaussianSplatAnimator(mesh)
      animator.apply()
      animator.setProgress(0)

      scene.add(mesh)
      splatMeshRef.current = mesh
      animatorRef.current = animator

      await animator.animateIn()
      setIsLoaded(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      setLoadError(message)
      const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5)
      const material = new THREE.MeshBasicMaterial({ color: 0x4488ff })
      const cube = new THREE.Mesh(geometry, material)
      cube.position.set(0, 0, -1.5)
      scene.add(cube)
      fallbackMeshRef.current = cube
      setIsLoaded(true)
    } finally {
      setIsLoading(false)
    }
  }, [isLoaded])

  return (
    <div className="panel">
      <h2 className="panel-title">SensAI</h2>
      <p className="panel-subtitle">WebSpatial + SparkJS</p>
      {loadError !== null && (
        <div className="panel-error" role="alert">
          Splat load failed: {loadError}
        </div>
      )}
      <div className="panel-divider" aria-hidden="true" />
      <button
        type="button"
        className="panel-load-btn"
        onClick={handleLoadUnload}
        disabled={isLoading}
      >
        {isLoading ? '…' : isLoaded ? 'Unload' : 'Load'}
      </button>
      <div ref={mountRef} className="canvasHost" />
    </div>
  )
}
