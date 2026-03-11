import { useStore } from '../store/useStore'
import { GENRE_COLORS } from '../utils/spotify'
import styles from './ArtistPanel.module.css'

function fmt(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K'
  return n
}

export default function ArtistPanel() {
  const artist = useStore(s => s.selectedArtist)
  const show = useStore(s => s.showPanel)
  const setCurrentTrack = useStore(s => s.setCurrentTrack)
  const setIsPlaying = useStore(s => s.setIsPlaying)
  const tracks = useStore(s => s.tracks)
  const setLandedAlbum = useStore(s => s.setLandedAlbum)

  if (!artist) return null

  const gInfo = GENRE_COLORS[artist._genre] || GENRE_COLORS['indie']
  const accentHex = gInfo.hex
  const artistTracks = tracks.filter(t => t.artists?.some(a => a.name === artist.name)).slice(0, 4)
  const albums = artist.albums?.slice(0, 3) || ['First Light', 'Deep Orbit', 'Signal']

  function playTrack(track) {
    setCurrentTrack(track)
    setIsPlaying(true)
  }

  function landOnAlbum(alb) {
    setLandedAlbum(typeof alb === 'string' ? { name: alb, artist: artist.name } : alb)
  }

  return (
    <div className={`${styles.panel} ${show ? styles.visible : ''}`}>
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.genre} style={{ color: accentHex, borderColor: accentHex + '44' }}>
            {artist._genre}
          </div>
          <h2 className={styles.name}>{artist.name}</h2>
          {artist.images?.[0]?.url && (
            <img src={artist.images[0].url} alt={artist.name} className={styles.avatar} />
          )}
        </div>

        {/* Stats */}
        <div className={styles.stats}>
          <Stat label="Followers" value={fmt(artist.followers?.total || 0)} accent={accentHex} pct={artist.popularity} />
          <Stat label="Popularity" value={artist.popularity + '%'} accent={accentHex} pct={artist.popularity} />
          <Stat label="Your affinity" value={artist._affinity + '%'} accent={accentHex} pct={artist._affinity} />
        </div>

        {/* Albums as planets */}
        {albums.length > 0 && (
          <div className={styles.section}>
            <p className={styles.sectionTitle}>Albums · click to land</p>
            <div className={styles.albumGrid}>
              {albums.map((alb, i) => {
                const name = typeof alb === 'string' ? alb : alb.name
                const img = alb?.images?.[0]?.url
                return (
                  <button key={i} className={styles.albumCard} onClick={() => landOnAlbum(alb)} style={{ '--accent': accentHex }}>
                    {img
                      ? <img src={img} alt={name} className={styles.albumImg} />
                      : <div className={styles.albumPlaceholder} style={{ background: accentHex + '22' }}>◎</div>
                    }
                    <span className={styles.albumName}>{name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Top tracks */}
        {artistTracks.length > 0 && (
          <div className={styles.section}>
            <p className={styles.sectionTitle}>Your top tracks</p>
            {artistTracks.map((track, i) => (
              <button key={track.id} className={styles.trackRow} onClick={() => playTrack(track)}>
                <span className={styles.trackNum}>{i + 1}</span>
                <span className={styles.trackName}>{track.name}</span>
                <span className={styles.trackDur}>{msToMin(track.duration_ms)}</span>
                <span className={styles.playIcon}>▶</span>
              </button>
            ))}
          </div>
        )}

        {/* Open in Spotify */}
        {artist.external_urls?.spotify && (
          <a
            href={artist.external_urls.spotify}
            target="_blank"
            rel="noreferrer"
            className={styles.spotifyLink}
            style={{ '--accent': accentHex }}
          >
            Open in Spotify ↗
          </a>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, accent, pct }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{label}</span>
        <span style={{ fontSize: 11, color: 'var(--text)' }}>{value}</span>
      </div>
      <div style={{ height: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 1, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: pct + '%', background: accent, borderRadius: 1, transition: 'width 0.6s ease' }} />
      </div>
    </div>
  )
}

function msToMin(ms) {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`
}
