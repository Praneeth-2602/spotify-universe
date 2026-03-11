import { useMemo } from 'react'
import { Stars, Sparkles } from '@react-three/drei'
import { useStore } from '../store/useStore'
import ArtistStar from './ArtistStar'
import Wormhole from './Wormhole'
import PlayerShip from './PlayerShip'
import ConstellationLines from './ConstellationLines'
import CameraController from './CameraController'

export default function Scene() {
  const artists = useStore(s => s.artists)

  // Build wormholes between genre clusters
  const wormholes = useMemo(() => {
    if (!artists.length) return []
    const byGenre = {}
    artists.forEach(a => {
      const g = a._genre
      if (!byGenre[g]) byGenre[g] = []
      byGenre[g].push(a)
    })
    const holes = []
    const genres = Object.keys(byGenre)
    for (let i = 0; i < genres.length - 1; i++) {
      const g1 = genres[i], g2 = genres[i + 1]
      const a1 = byGenre[g1][0], a2 = byGenre[g2][0]
      if (a1 && a2) {
        const mid = [
          (a1._position[0] + a2._position[0]) / 2,
          (a1._position[1] + a2._position[1]) / 2,
          (a1._position[2] + a2._position[2]) / 2,
        ]
        holes.push({ position: mid, genre1: g1, genre2: g2, id: `${g1}-${g2}` })
      }
    }
    return holes
  }, [artists])

  return (
    <>
      {/* Environment */}
      <Stars radius={180} depth={60} count={5000} factor={5} saturation={0.2} fade speed={0.4} />
      <Sparkles count={80} scale={80} size={1.5} speed={0.3} color="#1DB954" opacity={0.25} />
      <ambientLight intensity={0.05} />
      <pointLight position={[0, 0, 0]} intensity={0.3} color="#ffffff" distance={200} />

      {/* Artist stars */}
      {artists.map((artist, i) => (
        <ArtistStar key={artist.id} artist={artist} index={i} />
      ))}

      {/* Constellation lines between same-genre stars */}
      <ConstellationLines artists={artists} />

      {/* Wormholes */}
      {wormholes.map(w => (
        <Wormhole key={w.id} position={w.position} genre1={w.genre1} genre2={w.genre2} />
      ))}

      {/* Player ship */}
      <PlayerShip />

      {/* Camera */}
      <CameraController />
    </>
  )
}
