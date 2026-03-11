// ─── CONFIG ──────────────────────────────────────────────────────────────────
// Set your Spotify Client ID in .env as VITE_SPOTIFY_CLIENT_ID
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || 'YOUR_CLIENT_ID_HERE'
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI || 'http://localhost:3000/callback'

const SCOPES = [
  'user-top-read',
  'user-read-recently-played',
  'user-read-private',
  'user-read-email',
  'streaming',
  'user-read-playback-state',
  'user-modify-playback-state',
].join(' ')

// ─── PKCE AUTH ────────────────────────────────────────────────────────────────
function generateCodeVerifier(length = 128) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'
  let result = ''
  const arr = new Uint8Array(length)
  crypto.getRandomValues(arr)
  arr.forEach(v => result += chars[v % chars.length])
  return result
}

async function generateCodeChallenge(verifier) {
  const data = new TextEncoder().encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

export async function redirectToSpotify() {
  const verifier = generateCodeVerifier()
  const challenge = await generateCodeChallenge(verifier)
  sessionStorage.setItem('pkce_verifier', verifier)

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: SCOPES,
  })
  window.location.href = `https://accounts.spotify.com/authorize?${params}`
}

export async function exchangeCode(code) {
  const verifier = sessionStorage.getItem('pkce_verifier')
  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'authorization_code',
    code,
    redirect_uri: REDIRECT_URI,
    code_verifier: verifier,
  })
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const data = await res.json()
  if (data.access_token) {
    localStorage.setItem('spotify_token', data.access_token)
    localStorage.setItem('spotify_token_expiry', Date.now() + data.expires_in * 1000)
  }
  return data
}

export function getStoredToken() {
  const token = localStorage.getItem('spotify_token')
  const expiry = localStorage.getItem('spotify_token_expiry')
  if (token && expiry && Date.now() < parseInt(expiry)) return token
  return null
}

export function clearToken() {
  localStorage.removeItem('spotify_token')
  localStorage.removeItem('spotify_token_expiry')
}

// ─── API HELPERS ─────────────────────────────────────────────────────────────
async function spotifyFetch(endpoint, token) {
  const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Spotify API ${res.status}: ${endpoint}`)
  return res.json()
}

export async function fetchMe(token) {
  return spotifyFetch('/me', token)
}

export async function fetchTopArtists(token, timeRange = 'medium_term', limit = 20) {
  const data = await spotifyFetch(`/me/top/artists?time_range=${timeRange}&limit=${limit}`, token)
  return data.items
}

export async function fetchTopTracks(token, timeRange = 'medium_term', limit = 30) {
  const data = await spotifyFetch(`/me/top/tracks?time_range=${timeRange}&limit=${limit}`, token)
  return data.items
}

export async function fetchRecentlyPlayed(token, limit = 20) {
  const data = await spotifyFetch(`/me/player/recently-played?limit=${limit}`, token)
  return data.items
}

export async function fetchArtistAlbums(token, artistId, limit = 6) {
  const data = await spotifyFetch(`/artists/${artistId}/albums?limit=${limit}&include_groups=album,single`, token)
  return data.items
}

// ─── DATA TRANSFORM ───────────────────────────────────────────────────────────
// Maps Spotify genre tags → our visual genre buckets
const GENRE_MAP = {
  'electronic': ['electronic', 'edm', 'techno', 'house', 'ambient', 'idm', 'synth'],
  'hip-hop':    ['hip hop', 'rap', 'trap', 'drill'],
  'rock':       ['rock', 'metal', 'punk', 'grunge', 'indie rock', 'alternative'],
  'indie':      ['indie', 'indie pop', 'shoegaze', 'lo-fi', 'dream pop'],
  'pop':        ['pop', 'dance pop', 'electropop'],
  'jazz':       ['jazz', 'bossa', 'soul jazz', 'bebop'],
  'classical':  ['classical', 'contemporary classical', 'orchestra', 'chamber'],
  'r&b':        ['r&b', 'soul', 'neo soul', 'funk'],
}

export const GENRE_COLORS = {
  'indie':      { hsl: [200, 80, 65], hex: '#4FC3F7' },
  'electronic': { hsl: [270, 90, 65], hex: '#CE93D8' },
  'hip-hop':    { hsl: [30,  90, 60], hex: '#FFAB40' },
  'jazz':       { hsl: [45,  70, 58], hex: '#FFD54F' },
  'pop':        { hsl: [340, 85, 68], hex: '#F48FB1' },
  'rock':       { hsl: [5,   85, 58], hex: '#EF9A9A' },
  'classical':  { hsl: [210, 30, 72], hex: '#B0C4D4' },
  'r&b':        { hsl: [260, 70, 65], hex: '#B39DDB' },
}

export function classifyGenre(genres = []) {
  for (const [bucket, keywords] of Object.entries(GENRE_MAP)) {
    if (genres.some(g => keywords.some(k => g.toLowerCase().includes(k)))) return bucket
  }
  return 'indie' // fallback
}

// Assign stable 3D positions to artists using golden angle spiral
export function assignPositions(artists) {
  const phi = Math.PI * (3 - Math.sqrt(5)) // golden angle
  return artists.map((artist, i) => {
    const y = 1 - (i / (artists.length - 1)) * 2
    const radius = Math.sqrt(1 - y * y)
    const theta = phi * i
    const spread = 28 + (i % 3) * 8
    return {
      ...artist,
      _genre: classifyGenre(artist.genres),
      _position: [
        Math.cos(theta) * radius * spread,
        y * 22 + (Math.random() - 0.5) * 6,
        Math.sin(theta) * radius * spread,
      ],
      _size: 0.8 + (artist.popularity / 100) * 1.8,
      _affinity: Math.round(50 + (i === 0 ? 50 : Math.max(0, 50 - i * 2.5))),
    }
  })
}

// Fake data for development (when no Spotify token)
export const MOCK_ARTISTS = assignPositions([
  { id: '1', name: 'Tame Impala',       popularity: 88, genres: ['psychedelic pop','indie'], images: [], followers: { total: 9800000 } },
  { id: '2', name: 'Kendrick Lamar',    popularity: 94, genres: ['hip hop','rap'], images: [], followers: { total: 22100000 } },
  { id: '3', name: 'FKA twigs',         popularity: 72, genres: ['electronic','art pop'], images: [], followers: { total: 3400000 } },
  { id: '4', name: 'Frank Ocean',       popularity: 90, genres: ['r&b','neo soul'], images: [], followers: { total: 14500000 } },
  { id: '5', name: 'Floating Points',   popularity: 61, genres: ['electronic','ambient'], images: [], followers: { total: 1200000 } },
  { id: '6', name: 'John Coltrane',     popularity: 55, genres: ['jazz','bebop'], images: [], followers: { total: 5800000 } },
  { id: '7', name: 'Bicep',             popularity: 74, genres: ['house','electronic'], images: [], followers: { total: 2700000 } },
  { id: '8', name: 'Radiohead',         popularity: 85, genres: ['alternative rock','art rock'], images: [], followers: { total: 19300000 } },
  { id: '9', name: 'Arca',              popularity: 58, genres: ['electronic','experimental'], images: [], followers: { total: 900000 } },
  { id: '10', name: 'Solange',          popularity: 66, genres: ['r&b','neo soul'], images: [], followers: { total: 6700000 } },
  { id: '11', name: 'Aphex Twin',       popularity: 70, genres: ['electronic','idm'], images: [], followers: { total: 4100000 } },
  { id: '12', name: 'SZA',             popularity: 91, genres: ['r&b','pop'], images: [], followers: { total: 17800000 } },
  { id: '13', name: 'Animal Collective',popularity: 63, genres: ['indie','psychedelic'], images: [], followers: { total: 1900000 } },
  { id: '14', name: 'Arvo Pärt',        popularity: 48, genres: ['classical','contemporary classical'], images: [], followers: { total: 1100000 } },
  { id: '15', name: "Tyler, the Creator",popularity: 90, genres: ['hip hop','rap'], images: [], followers: { total: 20100000 } },
])

export const MOCK_TRACKS = [
  { id: 't1', name: 'Let It Happen',        artists: [{ name: 'Tame Impala' }],       duration_ms: 467693, preview_url: null },
  { id: 't2', name: 'HUMBLE.',              artists: [{ name: 'Kendrick Lamar' }],    duration_ms: 177000, preview_url: null },
  { id: 't3', name: 'cellophane',           artists: [{ name: 'FKA twigs' }],         duration_ms: 309000, preview_url: null },
  { id: 't4', name: 'Nights',               artists: [{ name: 'Frank Ocean' }],       duration_ms: 307093, preview_url: null },
  { id: 't5', name: 'Promises',             artists: [{ name: 'Floating Points' }],   duration_ms: 299000, preview_url: null },
]
