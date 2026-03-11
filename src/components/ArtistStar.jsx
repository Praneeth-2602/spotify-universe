import { Suspense, useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'
import { useStore } from '../store/useStore'
import { GENRE_COLORS } from '../utils/spotify'

const MOCK_ALBUMS = ['First Light', 'Deep Orbit', 'Signal']

function Planet({ orbitRadius, orbitSpeed, orbitTilt, size, color, albumName, phase }) {
  const ref = useRef()
  const angle = useRef(phase)

  useFrame((_, dt) => {
    angle.current += orbitSpeed * dt
    ref.current.position.x = Math.cos(angle.current) * orbitRadius
    ref.current.position.z = Math.sin(angle.current) * orbitRadius
  })

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[size, 14, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.15}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>
      {/* Moon */}
      <mesh position={[size * 2.2, 0, 0]}>
        <sphereGeometry args={[size * 0.28, 8, 8]} />
        <meshStandardMaterial color="#888" roughness={1} />
      </mesh>
    </group>
  )
}

function OrbitRing({ radius, color, tilt }) {
  const points = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
    }
    return pts
  }, [radius])

  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])

  return (
    <group rotation={[tilt, 0, 0]}>
      <line geometry={geo}>
        <lineBasicMaterial color={color} transparent opacity={0.12} />
      </line>
    </group>
  )
}

export default function ArtistStar({ artist, index }) {
  const meshRef = useRef()
  const glowRef = useRef()
  const groupRef = useRef()

  const setSelectedArtist = useStore(s => s.setSelectedArtist)
  const setShowPanel = useStore(s => s.setShowPanel)
  const selectedArtist = useStore(s => s.selectedArtist)
  const setHoveredArtist = useStore(s => s.setHoveredArtist)

  const isSelected = selectedArtist?.id === artist.id
  const [hovered, setHovered] = useState(false)

  const gInfo = GENRE_COLORS[artist._genre] || GENRE_COLORS['indie']
  const [h, s, l] = gInfo.hsl
  const color = useMemo(() => new THREE.Color().setHSL(h / 360, s / 100, l / 100), [h, s, l])
  const dimColor = useMemo(() => color.clone().multiplyScalar(0.45), [color])

  const phase = useMemo(() => Math.random() * Math.PI * 2, [])
  const albums = artist.albums?.slice(0, 3) || MOCK_ALBUMS

  const planets = useMemo(() => albums.map((alb, j) => ({
    orbitRadius: artist._size * 2.2 + j * (artist._size * 1.5 + 0.8),
    orbitSpeed: 0.25 / (j + 1),
    orbitTilt: (j * 0.4 + index * 0.1) % (Math.PI * 0.6) - Math.PI * 0.3,
    size: artist._size * 0.14 + j * 0.04,
    color: dimColor,
    albumName: typeof alb === 'string' ? alb : alb.name,
    phase: Math.random() * Math.PI * 2,
  })), [albums, artist._size, dimColor, index])

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const pulse = isSelected ? 1.2 + 0.08 * Math.sin(t * 3) : hovered ? 1.08 : 0.9 + 0.1 * Math.sin(t * 1.5 + phase)
    meshRef.current.scale.setScalar(pulse)
    if (glowRef.current) {
      glowRef.current.material.opacity = isSelected ? 0.7 : hovered ? 0.5 : 0.35 + 0.1 * Math.sin(t * 1.2 + phase)
    }
  })

  function handleClick(e) {
    e.stopPropagation()
    setSelectedArtist(artist)
    setShowPanel(true)
  }

  function handlePointerEnter(e) {
    e.stopPropagation()
    setHovered(true)
    setHoveredArtist(artist)
    document.body.style.cursor = 'pointer'
  }

  function handlePointerLeave(e) {
    e.stopPropagation()
    setHovered(false)
    setHoveredArtist(null)
    document.body.style.cursor = 'auto'
  }

  return (
    <group ref={groupRef} position={artist._position}>
      {/* Orbit rings */}
      {planets.map((p, j) => (
        <OrbitRing key={j} radius={p.orbitRadius} color={color} tilt={p.orbitTilt} />
      ))}

      {/* Planets */}
      {planets.map((p, j) => (
        <group key={j} rotation={[p.orbitTilt, 0, 0]}>
          <Planet {...p} />
        </group>
      ))}

      {/* Star core */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <sphereGeometry args={[artist._size * 0.42, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isSelected ? 1.8 : hovered ? 1.2 : 0.7}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      {/* Glow ring (point light substitute) */}
      <pointLight color={color} intensity={isSelected ? 3 : 1.2} distance={artist._size * 12} />

      {/* Name label */}
      {(hovered || isSelected) && (
        <Suspense fallback={null}>
          <Billboard position={[0, artist._size * 1.4 + 0.5, 0]}>
            <Text
              fontSize={0.55}
              color="#ffffff"
              anchorX="center"
              anchorY="bottom"
              outlineWidth={0.04}
              outlineColor="#000000"
            >
              {artist.name}
            </Text>
            <Text
              position={[0, -0.7, 0]}
              fontSize={0.32}
              color={gInfo.hex}
              anchorX="center"
              anchorY="bottom"
              outlineWidth={0.03}
              outlineColor="#000000"
            >
              {artist._genre.toUpperCase()}
            </Text>
          </Billboard>
        </Suspense>
      )}
    </group>
  )
}
