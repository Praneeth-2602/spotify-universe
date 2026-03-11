import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { GENRE_COLORS, classifyGenre } from '../utils/spotify'
import styles from './Compare.module.css'

// In a real app this would use a backend to fetch another user's data
// For now we generate a mock "friend" universe
function generateFriendArtists(seed) {
  const pool = [
    { id: 'f1', name: 'LCD Soundsystem', genres: ['electronic','indie'], popularity: 78 },
    { id: 'f2', name: 'The National',    genres: ['indie rock'],         popularity: 74 },
    { id: 'f3', name: 'James Blake',     genres: ['electronic','r&b'],   popularity: 71 },
    { id: 'f4', name: 'Bon Iver',        genres: ['indie','folk'],       popularity: 80 },
    { id: 'f5', name: 'Kendrick Lamar',  genres: ['hip hop'],            popularity: 94 },
    { id: 'f6', name: 'Tame Impala',     genres: ['indie','psychedelic'],popularity: 88 },
    { id: 'f7', name: 'Four Tet',        genres: ['electronic'],         popularity: 66 },
    { id: 'f8', name: 'Solange',         genres: ['r&b','neo soul'],     popularity: 66 },
    { id: 'f9', name: 'Caribou',         genres: ['electronic','indie'], popularity: 63 },
    { id: 'f10',name: 'Moses Sumney',    genres: ['r&b','indie'],        popularity: 58 },
  ]
  return pool.map(a => ({ ...a, _genre: classifyGenre(a.genres) }))
}

export default function Compare() {
  const navigate = useNavigate()
  const myArtists = useStore(s => s.artists)
  const [friendCode, setFriendCode] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCompare() {
    if (!friendCode.trim()) { setError('Enter a username'); return }
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))

    const friendArtists = generateFriendArtists(friendCode)
    const myNames = new Set(myArtists.map(a => a.name))
    const shared = friendArtists.filter(a => myNames.has(a.name))
    const onlyFriend = friendArtists.filter(a => !myNames.has(a.name))
    const onlyMe = myArtists.filter(a => !new Set(friendArtists.map(x => x.name)).has(a.name)).slice(0, 5)

    // Genre overlap
    const myGenres = new Set(myArtists.map(a => a._genre))
    const friendGenres = new Set(friendArtists.map(a => a._genre))
    const sharedGenres = [...myGenres].filter(g => friendGenres.has(g))

    setResult({ shared, onlyFriend: onlyFriend.slice(0, 5), onlyMe, sharedGenres, friendCode })
    setLoading(false)
  }

  const compatScore = result
    ? Math.round((result.shared.length / Math.max(myArtists.length, 10)) * 100 + result.sharedGenres.length * 8)
    : 0

  return (
    <div className={styles.root}>
      <div className={styles.bg} />

      <div className={styles.content}>
        <button className={styles.back} onClick={() => navigate('/universe')}>← Universe</button>

        <div className={styles.header}>
          <span className="tag">Social</span>
          <h1 className={styles.title}>Universe<br /><em>Collision</em></h1>
          <p className={styles.sub}>
            Enter a friend's Spotify username to collide your universes.<br />
            Shared stars become binary systems.
          </p>
        </div>

        <div className={styles.inputRow}>
          <input
            className={styles.input}
            placeholder="friend's spotify username"
            value={friendCode}
            onChange={e => { setFriendCode(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handleCompare()}
          />
          <button className="btn-primary" onClick={handleCompare} disabled={loading}>
            {loading ? 'Calculating…' : 'Collide ⟡'}
          </button>
        </div>
        {error && <p className={styles.error}>{error}</p>}

        {result && (
          <div className={styles.results}>
            {/* Compatibility score */}
            <div className={styles.scoreCard}>
              <div className={styles.scoreCircle}>
                <span className={styles.scoreNum}>{Math.min(compatScore, 99)}</span>
                <span className={styles.scorePct}>%</span>
              </div>
              <div>
                <p className={styles.scoreLabel}>Musical compatibility</p>
                <p className={styles.scoreSub}>with <em>{result.friendCode}</em></p>
              </div>
            </div>

            {/* Shared genres */}
            {result.sharedGenres.length > 0 && (
              <div className={styles.section}>
                <p className={styles.sectionTitle}>Shared gravitational forces</p>
                <div className={styles.genrePills}>
                  {result.sharedGenres.map(g => (
                    <span key={g} className={styles.pill} style={{ background: GENRE_COLORS[g]?.hex + '22', color: GENRE_COLORS[g]?.hex, borderColor: GENRE_COLORS[g]?.hex + '44' }}>
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Shared artists */}
            {result.shared.length > 0 && (
              <div className={styles.section}>
                <p className={styles.sectionTitle}>Binary stars — loved by both ✦</p>
                <div className={styles.artistList}>
                  {result.shared.map(a => (
                    <div key={a.id} className={styles.artistChip} style={{ borderColor: GENRE_COLORS[a._genre]?.hex + '44' }}>
                      <div className={styles.chipDot} style={{ background: GENRE_COLORS[a._genre]?.hex }} />
                      {a.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unique to each */}
            <div className={styles.twoCol}>
              <div className={styles.section}>
                <p className={styles.sectionTitle}>Only in your universe</p>
                {result.onlyMe.map(a => (
                  <div key={a.id} className={styles.uniqueRow}>
                    <div className={styles.chipDot} style={{ background: GENRE_COLORS[a._genre]?.hex }} />
                    <span>{a.name}</span>
                  </div>
                ))}
              </div>
              <div className={styles.section}>
                <p className={styles.sectionTitle}>Discover from {result.friendCode}</p>
                {result.onlyFriend.map(a => (
                  <div key={a.id} className={styles.uniqueRow}>
                    <div className={styles.chipDot} style={{ background: GENRE_COLORS[a._genre]?.hex }} />
                    <span>{a.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
