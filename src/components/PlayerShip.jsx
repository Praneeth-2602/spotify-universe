import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Trail } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store/useStore'

// Simple procedural ship shape using merged geometries
function ShipGeometry() {
  return (
    <group scale={0.18}>
      {/* Hull */}
      <mesh>
        <coneGeometry args={[0.4, 2.2, 6]} />
        <meshStandardMaterial color="#c8d0e0" metalness={0.8} roughness={0.2} emissive="#1a2040" emissiveIntensity={0.3} />
      </mesh>
      {/* Left wing */}
      <mesh position={[-0.7, -0.6, 0]} rotation={[0, 0, 0.5]}>
        <coneGeometry args={[0.18, 1.1, 4]} />
        <meshStandardMaterial color="#a0aac0" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Right wing */}
      <mesh position={[0.7, -0.6, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.18, 1.1, 4]} />
        <meshStandardMaterial color="#a0aac0" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Engine glow */}
      <mesh position={[0, -1.2, 0]}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#1DB954" emissive="#1DB954" emissiveIntensity={3} />
      </mesh>
      <pointLight color="#1DB954" intensity={1.5} distance={3} position={[0, -1.2, 0]} />
    </group>
  )
}

export default function PlayerShip() {
  const shipRef = useRef()
  const trailRef = useRef()
  const selectedArtist = useStore(s => s.selectedArtist)

  // Ship follows a lazy figure-8 path when nothing is selected
  const pathTime = useRef(0)

  useFrame((_, dt) => {
    if (!shipRef.current) return
    pathTime.current += dt * 0.12

    const t = pathTime.current
    // Lemniscate of Bernoulli (figure-8)
    const scale = 18
    const denom = 1 + Math.sin(t) ** 2
    const tx = scale * Math.cos(t) / denom
    const tz = scale * Math.sin(t) * Math.cos(t) / denom
    const ty = Math.sin(t * 0.7) * 4

    const target = new THREE.Vector3(tx, ty, tz)

    if (selectedArtist) {
      // Drift toward selected star lazily
      const starPos = new THREE.Vector3(...selectedArtist._position)
      const offset = new THREE.Vector3(
        Math.cos(t * 2) * 4,
        Math.sin(t * 1.5) * 2,
        Math.sin(t * 2) * 4
      )
      target.copy(starPos).add(offset)
    }

    shipRef.current.position.lerp(target, 0.015)

    // Point ship in direction of travel
    const dir = target.clone().sub(shipRef.current.position).normalize()
    if (dir.length() > 0.001) {
      const up = new THREE.Vector3(0, 1, 0)
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      shipRef.current.quaternion.slerp(quat, 0.04)
    }

    // Subtle bob
    shipRef.current.position.y += Math.sin(Date.now() * 0.001) * 0.003
  })

  return (
    <group ref={shipRef} position={[0, 5, 35]}>
      <Trail
        width={0.4}
        length={8}
        color="#1DB954"
        attenuation={t => t * t}
        decay={1}
      >
        <ShipGeometry />
      </Trail>
    </group>
  )
}
