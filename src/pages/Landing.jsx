import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { redirectToSpotify, getStoredToken } from '../utils/spotify'
import styles from './Landing.module.css'

export default function Landing() {
  const navigate = useNavigate()
  const canvasRef = useRef()

  useEffect(() => {
    if (getStoredToken()) navigate('/universe')
  }, [navigate])

  // Particle background
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf
    const W = canvas.width = window.innerWidth
    const H = canvas.height = window.innerHeight

    const particles = Array.from({ length: 180 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      alpha: Math.random() * 0.6 + 0.1,
    }))

    function draw() {
      ctx.clearRect(0, 0, W, H)
      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(29, 185, 84, ${p.alpha})`
        ctx.fill()
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = W
        if (p.x > W) p.x = 0
        if (p.y < 0) p.y = H
        if (p.y > H) p.y = 0
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className={styles.root}>
      <canvas ref={canvasRef} className={styles.canvas} />

      <div className={styles.content}>
        <div className={styles.eyebrow}>
          <span className="tag">Beta</span>
        </div>

        <h1 className={styles.title}>
          Your music<br />
          <em>mapped to<br />the cosmos</em>
        </h1>

        <p className={styles.sub}>
          Every artist you love becomes a star.<br />
          Albums orbit as planets. Songs pulse through space.<br />
          Fly through your own musical universe.
        </p>

        <div className={styles.actions}>
          <button className="btn-primary" onClick={redirectToSpotify}>
            <SpotifyIcon />
            Connect Spotify
          </button>
          <button className="btn-ghost" onClick={() => navigate('/demo')}>
            Explore demo universe →
          </button>
        </div>

        <div className={styles.features}>
          {[
            { icon: '✦', label: 'Stars', desc: 'Artists you listen to most' },
            { icon: '◎', label: 'Planets', desc: 'Albums in orbit around each star' },
            { icon: '⟡', label: 'Wormholes', desc: 'Genre portals between clusters' },
            { icon: '⊕', label: 'Compare', desc: 'Collide universes with a friend' },
          ].map(f => (
            <div key={f.label} className={styles.featureItem}>
              <span className={styles.featureIcon}>{f.icon}</span>
              <span className={styles.featureLabel}>{f.label}</span>
              <span className={styles.featureDesc}>{f.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.orb} />
    </div>
  )
}

function SpotifyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
    </svg>
  )
}
