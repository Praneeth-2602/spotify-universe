import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store/useStore'

export default function CameraController() {
  const { camera, gl } = useThree()
  const selectedArtist = useStore(s => s.selectedArtist)

  const spherical = useRef({ theta: 0.3, phi: 1.15, radius: 58 })
  const target = useRef({ theta: 0.3, phi: 1.15, radius: 58 })
  const isDragging = useRef(false)
  const prev = useRef({ x: 0, y: 0 })
  const autoRotate = useRef(true)
  const lookAt = useRef(new THREE.Vector3(0, 0, 0))
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0))

  // Fly to selected artist
  useEffect(() => {
    if (!selectedArtist) {
      target.current.radius = 58
      targetLookAt.current.set(0, 0, 0)
      autoRotate.current = true
      return
    }
    const [x, y, z] = selectedArtist._position
    const dist = Math.max(10, selectedArtist._size * 11)
    const dir = new THREE.Vector3(x, y, z).normalize()
    target.current.theta = Math.atan2(dir.x, dir.z)
    target.current.phi = Math.max(0.2, Math.min(Math.PI - 0.2, Math.acos(dir.y)))
    target.current.radius = dist
    targetLookAt.current.set(x, y, z)
    autoRotate.current = false
  }, [selectedArtist])

  // Pointer events
  useEffect(() => {
    const el = gl.domElement

    const onDown = e => {
      isDragging.current = true
      prev.current = { x: e.clientX, y: e.clientY }
      autoRotate.current = false
    }
    const onUp = () => { isDragging.current = false }
    const onMove = e => {
      if (!isDragging.current) return
      const dx = e.clientX - prev.current.x
      const dy = e.clientY - prev.current.y
      target.current.theta -= dx * 0.004
      target.current.phi = Math.max(0.15, Math.min(Math.PI - 0.15, target.current.phi + dy * 0.004))
      prev.current = { x: e.clientX, y: e.clientY }
    }
    const onWheel = e => {
      target.current.radius = Math.max(6, Math.min(110, target.current.radius + e.deltaY * 0.06))
      autoRotate.current = false
    }

    // Touch
    const onTouchStart = e => { onDown(e.touches[0]) }
    const onTouchEnd = () => onUp()
    const onTouchMove = e => onMove(e.touches[0])

    el.addEventListener('mousedown', onDown)
    el.addEventListener('mouseup', onUp)
    el.addEventListener('mousemove', onMove)
    el.addEventListener('wheel', onWheel, { passive: true })
    el.addEventListener('touchstart', onTouchStart)
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('touchmove', onTouchMove)
    return () => {
      el.removeEventListener('mousedown', onDown)
      el.removeEventListener('mouseup', onUp)
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchmove', onTouchMove)
    }
  }, [gl])

  useFrame(() => {
    const s = spherical.current
    const t = target.current
    const lp = 0.055

    if (autoRotate.current) t.theta += 0.0005

    s.theta += (t.theta - s.theta) * lp
    s.phi   += (t.phi   - s.phi)   * lp
    s.radius+= (t.radius - s.radius) * lp

    camera.position.set(
      s.radius * Math.sin(s.phi) * Math.sin(s.theta),
      s.radius * Math.cos(s.phi),
      s.radius * Math.sin(s.phi) * Math.cos(s.theta)
    )
    lookAt.current.lerp(targetLookAt.current, lp)
    camera.lookAt(lookAt.current)
  })

  return null
}
