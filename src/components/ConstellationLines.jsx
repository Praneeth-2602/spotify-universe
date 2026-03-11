import { useMemo } from 'react'
import * as THREE from 'three'
import { GENRE_COLORS } from '../utils/spotify'

export default function ConstellationLines({ artists }) {
  const lines = useMemo(() => {
    const byGenre = {}
    artists.forEach(a => {
      if (!byGenre[a._genre]) byGenre[a._genre] = []
      byGenre[a._genre].push(a)
    })
    return Object.entries(byGenre).flatMap(([genre, group]) => {
      const color = new THREE.Color(GENRE_COLORS[genre]?.hex || '#ffffff')
      return group.slice(0, -1).map((a, i) => {
        const b = group[i + 1]
        const points = [new THREE.Vector3(...a._position), new THREE.Vector3(...b._position)]
        const geo = new THREE.BufferGeometry().setFromPoints(points)
        return { geo, color, key: `${a.id}-${b.id}` }
      })
    })
  }, [artists])

  return (
    <>
      {lines.map(({ geo, color, key }) => (
        <line key={key} geometry={geo}>
          <lineBasicMaterial color={color} transparent opacity={0.07} />
        </line>
      ))}
    </>
  )
}
