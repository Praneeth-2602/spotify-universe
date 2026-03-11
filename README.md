# 🌌 Spotify Universe

Your music mapped to the cosmos. Every artist you love becomes a star, albums orbit as planets, and you can fly through your musical universe.

## Features

- **3D Star Map** — Artists as glowing stars sized by listening frequency
- **Orbiting Planets** — Albums orbit each artist star with moons
- **Player Ship** — An animated spacecraft that drifts through the scene
- **Wormholes** — Spinning portals connecting genre clusters
- **30s Previews** — Click a track to hear a preview right in the universe
- **Land on Planets** — Fly into an album planet and explore its tracks
- **Universe Collision** — Compare your universe with a friend's

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Spotify credentials

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create an app
3. Add `http://localhost:3000/callback` to Redirect URIs
4. Copy `.env.example` to `.env` and fill in your Client ID:

```bash
cp .env.example .env
```

```
VITE_SPOTIFY_CLIENT_ID=your_client_id_here
VITE_REDIRECT_URI=http://localhost:3000/callback
```

### 3. Run

```bash
npm run dev
```

Visit `http://localhost:3000` — or try `/demo` without a Spotify login.

## Project Structure

```
src/
├── components/
│   ├── Scene.jsx           # Main R3F scene
│   ├── ArtistStar.jsx      # Star + orbiting planets
│   ├── Wormhole.jsx        # Spinning genre portals
│   ├── PlayerShip.jsx      # Animated ship with trail
│   ├── CameraController.jsx # Orbit + fly-to camera
│   ├── ConstellationLines.jsx
│   ├── HUD.jsx             # Heads-up display
│   ├── ArtistPanel.jsx     # Artist detail panel
│   ├── AudioPlayer.jsx     # 30s preview player
│   └── LandedView.jsx      # Album landing screen
├── pages/
│   ├── Landing.jsx         # Auth / intro page
│   ├── Callback.jsx        # OAuth callback
│   ├── Universe.jsx        # Main 3D experience
│   └── Compare.jsx         # Friend universe collision
├── store/
│   └── useStore.js         # Zustand global state
└── utils/
    └── spotify.js          # API helpers + data transforms
```

## Next Steps

- [ ] Real backend for friend comparison (needs server to fetch other users)
- [ ] Shareable URLs — encode username in URL path
- [ ] Spotify Web Playback SDK — full track playback (Premium accounts)
- [ ] Time range selector — last 4 weeks / 6 months / all time
- [ ] Galaxy mode — render the full social graph of your friends

## Tech Stack

- React 18 + Vite
- React Three Fiber + Drei
- Three.js r165
- @react-three/postprocessing (Bloom, Vignette)
- Zustand (state)
- React Router v6
- Spotify Web API (PKCE OAuth)
