import { useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import styles from './LandedView.module.css'

export default function LandedView() {
  const landedAlbum = useStore(s => s.landedAlbum)
  const setLandedAlbum = useStore(s => s.setLandedAlbum)
  const tracks = useStore(s => s.tracks)
  const setCurrentTrack = useStore(s => s.setCurrentTrack)
  const canvasRef = useRef()

  // Animate surface particles
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    let raf

    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.4 + 0.1),
      alpha: Math.random() * 0.5 + 0.1,
      life: Math.random(),
    }))

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life += 0.003
        if (p.y < 0 || p.life > 1) {
          p.x = Math.random() * canvas.width
          p.y = canvas.height + 5
          p.life = 0
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(29, 185, 84, ${p.alpha * (1 - p.life)})`
        ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [landedAlbum])

  if (!landedAlbum) return null

  const albumName = landedAlbum.name || 'Unknown Album'
  const artistName = landedAlbum.artist || landedAlbum.artists?.[0]?.name || ''
  const albumTracks = tracks.filter(t =>
    t.artists?.some(a => a.name === artistName) || t.album?.name === albumName
  ).slice(0, 6)

  return (
    <div className={styles.root}>
      <canvas ref={canvasRef} className={styles.canvas} />

      <div className={styles.content}>
        <button className={styles.exitBtn} onClick={() => setLandedAlbum(null)}>
          ← Ascend to orbit
        </button>

        <div className={styles.header}>
          <span className={styles.label}>Now exploring planet</span>
          <h1 className={styles.albumName}>{albumName}</h1>
          <p className={styles.artistName}>{artistName}</p>
        </div>

        {landedAlbum.images?.[0]?.url && (
          <img src={landedAlbum.images[0].url} alt={albumName} className={styles.cover} />
        )}

        {albumTracks.length > 0 ? (
          <div className={styles.tracklist}>
            <p className={styles.tracklistTitle}>Tracks discovered on this planet</p>
            {albumTracks.map((t, i) => (
              <button key={t.id} className={styles.trackBtn} onClick={() => setCurrentTrack(t)}>
                <span className={styles.tNum}>{i + 1}</span>
                <span className={styles.tName}>{t.name}</span>
                <span className={styles.tPlay}>▶ Preview</span>
              </button>
            ))}
          </div>
        ) : (
          <p className={styles.emptyMsg}>
            No tracks discovered yet.<br />
            This planet holds its secrets.
          </p>
        )}
      </div>
    </div>
  )
}
