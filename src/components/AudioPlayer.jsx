import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore'
import styles from './AudioPlayer.module.css'

export default function AudioPlayer() {
  const currentTrack = useStore(s => s.currentTrack)
  const isPlaying = useStore(s => s.isPlaying)
  const volume = useStore(s => s.volume)
  const setIsPlaying = useStore(s => s.setIsPlaying)
  const setVolume = useStore(s => s.setVolume)
  const setCurrentTrack = useStore(s => s.setCurrentTrack)

  const audioRef = useRef(null)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (!audioRef.current) return
    if (isPlaying) audioRef.current.play().catch(() => {})
    else audioRef.current.pause()
  }, [isPlaying])

  useEffect(() => {
    if (!audioRef.current || !currentTrack?.preview_url) return
    audioRef.current.src = currentTrack.preview_url
    audioRef.current.play().catch(() => {})
    setIsPlaying(true)
  }, [currentTrack?.id])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  function onTimeUpdate() {
    if (!audioRef.current) return
    setProgress(audioRef.current.currentTime)
    setDuration(audioRef.current.duration || 30)
  }

  function seek(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    if (audioRef.current) audioRef.current.currentTime = pct * duration
  }

  if (!currentTrack) return null

  const hasPrev = !!currentTrack.preview_url

  return (
    <div className={styles.player}>
      <audio
        ref={audioRef}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 30)}
      />

      <div className={styles.info}>
        <span className={styles.trackName}>{currentTrack.name}</span>
        <span className={styles.artistName}>{currentTrack.artists?.[0]?.name}</span>
      </div>

      <div className={styles.controls}>
        <button
          className={styles.playBtn}
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={!hasPrev}
          title={!hasPrev ? 'No preview available' : ''}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
      </div>

      {/* Progress bar */}
      <div className={styles.progressBar} onClick={seek}>
        <div
          className={styles.progressFill}
          style={{ width: duration ? (progress / duration * 100) + '%' : '0%' }}
        />
      </div>

      {/* Volume */}
      <input
        type="range" min={0} max={1} step={0.01}
        value={volume}
        onChange={e => setVolume(parseFloat(e.target.value))}
        className={styles.volume}
        title="Volume"
      />

      {!hasPrev && (
        <span className={styles.noPreview}>No 30s preview available</span>
      )}

      <button className={styles.closeBtn} onClick={() => setCurrentTrack(null)}>✕</button>
    </div>
  )
}
