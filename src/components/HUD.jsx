import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { GENRE_COLORS } from '../utils/spotify'
import styles from './HUD.module.css'

export default function HUD({ demo }) {
  const navigate = useNavigate()
  const user = useStore(s => s.user)
  const artists = useStore(s => s.artists)
  const hoveredArtist = useStore(s => s.hoveredArtist)
  const selectedArtist = useStore(s => s.selectedArtist)
  const setSelectedArtist = useStore(s => s.setSelectedArtist)
  const setShowPanel = useStore(s => s.setShowPanel)
  const logout = useStore(s => s.logout)

  // Genre breakdown for mini-legend
  const genreCounts = artists.reduce((acc, a) => {
    acc[a._genre] = (acc[a._genre] || 0) + 1
    return acc
  }, {})

  function handleBack() {
    setSelectedArtist(null)
    setShowPanel(false)
  }

  return (
    <>
      {/* Top-left: logo + user */}
      <div className={styles.topLeft}>
        <span className={styles.logo}>✦ Universe</span>
        {user && <span className={styles.userName}>{user.display_name}</span>}
        {demo && <span className="tag">demo</span>}
      </div>

      {/* Top-right: actions */}
      <div className={styles.topRight}>
        {!demo && (
          <button className={styles.iconBtn} title="Compare with friend" onClick={() => navigate('/compare')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="8" r="4"/><circle cx="17" cy="8" r="4"/>
              <path d="M1 20c0-3.3 2.7-6 6-6h4M13 20c0-3.3 2.7-6 6-6h0"/>
            </svg>
          </button>
        )}
        {!demo && (
          <button className={styles.iconBtn} title="Logout" onClick={() => { logout(); navigate('/') }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        )}
        {demo && (
          <button className="btn-primary" style={{ fontSize: 11, padding: '8px 16px' }} onClick={() => navigate('/')}>
            Connect Spotify →
          </button>
        )}
      </div>

      {/* Bottom-left: controls hint */}
      <div className={styles.bottomLeft}>
        {selectedArtist ? (
          <button className={styles.backBtn} onClick={handleBack}>← back to universe</button>
        ) : (
          <div className={styles.controls}>
            <span><em>drag</em> orbit</span>
            <span><em>scroll</em> zoom</span>
            <span><em>click</em> explore</span>
          </div>
        )}
      </div>

      {/* Bottom-right: genre legend */}
      <div className={styles.bottomRight}>
        {Object.entries(genreCounts).map(([genre, count]) => (
          <div key={genre} className={styles.legendItem}>
            <div className={styles.dot} style={{ background: GENRE_COLORS[genre]?.hex }} />
            <span>{genre}</span>
            <span className={styles.count}>{count}</span>
          </div>
        ))}
      </div>

      {/* Center bottom: hover tooltip */}
      {hoveredArtist && !selectedArtist && (
        <div className={styles.tooltip}>
          <span className={styles.tooltipName}>{hoveredArtist.name}</span>
          <span className={styles.tooltipSub} style={{ color: GENRE_COLORS[hoveredArtist._genre]?.hex }}>
            {hoveredArtist._genre}
          </span>
        </div>
      )}
    </>
  )
}
