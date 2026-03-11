import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { useStore } from '../store/useStore'
import {
  getStoredToken, fetchMe, fetchTopArtists,
  fetchTopTracks, assignPositions,
  MOCK_ARTISTS, MOCK_TRACKS,
} from '../utils/spotify'
import Scene from '../components/Scene'
import HUD from '../components/HUD'
import ArtistPanel from '../components/ArtistPanel'
import AudioPlayer from '../components/AudioPlayer'
import LandedView from '../components/LandedView'
import styles from './Universe.module.css'

export default function Universe({ demo = false }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [loadMsg, setLoadMsg] = useState('Initialising warp drive…')
  const {
    setToken,
    setUser,
    setArtists,
    setTracks,
    landedAlbum,
    setSelectedArtist,
    setHoveredArtist,
    setShowPanel,
  } = useStore()

  useEffect(() => {
    async function load() {
      if (demo) {
        await new Promise(r => setTimeout(r, 900))
        setLoadMsg('Generating demo universe…')
        await new Promise(r => setTimeout(r, 600))
        setArtists(MOCK_ARTISTS)
        setTracks(MOCK_TRACKS)
        setLoading(false)
        return
      }

      const token = getStoredToken()
      if (!token) { navigate('/'); return }
      setToken(token)

      try {
        setLoadMsg('Contacting Spotify…')
        const [me, rawArtists, rawTracks] = await Promise.all([
          fetchMe(token),
          fetchTopArtists(token, 'medium_term', 20),
          fetchTopTracks(token, 'medium_term', 30),
        ])
        setUser(me)
        setLoadMsg('Mapping your universe…')
        await new Promise(r => setTimeout(r, 400))
        setArtists(assignPositions(rawArtists))
        setTracks(rawTracks)
        setLoading(false)
      } catch (e) {
        console.error(e)
        navigate('/')
      }
    }
    load()
  }, [demo, navigate, setToken, setUser, setArtists, setTracks])

  if (loading) return <Loader message={loadMsg} />

  return (
    <div className={styles.root}>
      <Canvas
        camera={{ position: [0, 18, 60], fov: 60, near: 0.1, far: 1000 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#020207' }}
        onPointerMissed={() => {
          setSelectedArtist(null)
          setHoveredArtist(null)
          setShowPanel(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <Scene />
        <EffectComposer>
          <Bloom intensity={1.2} luminanceThreshold={0.18} luminanceSmoothing={0.9} mipmapBlur />
          <Vignette eskil={false} offset={0.15} darkness={0.7} />
        </EffectComposer>
      </Canvas>

      <HUD demo={demo} />
      <ArtistPanel />
      <AudioPlayer />
      {landedAlbum && <LandedView />}
    </div>
  )
}

function Loader({ message }) {
  return (
    <div className={styles.loader}>
      <div className={styles.loaderRing} />
      <p className={styles.loaderMsg}>{message}</p>
    </div>
  )
}
