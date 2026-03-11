import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles, Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'
import { GENRE_COLORS } from '../utils/spotify'

export default function Wormhole({ position, genre1, genre2 }) {
  const groupRef = useRef()
  const innerRef = useRef()
  const outerRef = useRef()

  const c1hex = GENRE_COLORS[genre1]?.hex || '#4FC3F7'
  const c2hex = GENRE_COLORS[genre2]?.hex || '#CE93D8'
  const c1 = useMemo(() => new THREE.Color(c1hex), [c1hex])
  const c2 = useMemo(() => new THREE.Color(c2hex), [c2hex])

  // Torus ring geometry
  const torusArgs = [1.2, 0.12, 16, 60]

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) groupRef.current.rotation.y = t * 0.3
    if (innerRef.current) innerRef.current.rotation.z = t * 1.2
    if (outerRef.current) outerRef.current.rotation.z = -t * 0.7
  })

  return (
    <group position={position} ref={groupRef}>
      {/* Outer ring */}
      <mesh ref={outerRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={torusArgs} />
        <meshStandardMaterial
          color={c1}
          emissive={c1}
          emissiveIntensity={0.9}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Inner ring - different axis */}
      <mesh ref={innerRef} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.8, 0.08, 12, 48]} />
        <meshStandardMaterial
          color={c2}
          emissive={c2}
          emissiveIntensity={0.9}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Core disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 48]} />
        <meshBasicMaterial
          color="#000010"
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Particle swirl */}
      <Sparkles count={30} scale={3} size={2} speed={0.8} color={c1hex} opacity={0.6} />
      <Sparkles count={20} scale={2} size={1.5} speed={1.2} color={c2hex} opacity={0.5} />

      {/* Glow lights */}
      <pointLight color={c1} intensity={1.5} distance={10} />
      <pointLight color={c2} intensity={1.0} distance={8} />

      {/* Label */}
      <Billboard position={[0, 2.2, 0]}>
        <Text fontSize={0.28} color="rgba(255,255,255,0.5)" anchorX="center">
          {genre1} ↔ {genre2}
        </Text>
      </Billboard>
    </group>
  )
}
