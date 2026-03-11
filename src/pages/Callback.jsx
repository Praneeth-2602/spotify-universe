import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { exchangeCode } from '../utils/spotify'

export default function Callback() {
  const navigate = useNavigate()
  const done = useRef(false)

  useEffect(() => {
    if (done.current) return
    done.current = true
    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const error = params.get('error')

    if (error || !code) { navigate('/'); return }

    exchangeCode(code)
      .then(() => navigate('/universe'))
      .catch(() => navigate('/'))
  }, [navigate])

  return (
    <div style={{
      display: 'flex', height: '100vh', alignItems: 'center',
      justifyContent: 'center', flexDirection: 'column', gap: 16,
      fontFamily: 'var(--font-mono)', color: 'var(--text-dim)',
      fontSize: 12, letterSpacing: '0.15em', textTransform: 'uppercase'
    }}>
      <div style={{
        width: 32, height: 32, border: '1px solid var(--green)',
        borderTopColor: 'transparent', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      Connecting to Spotify…
    </div>
  )
}
