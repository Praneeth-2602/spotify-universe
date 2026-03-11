import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Auth
  token: null,
  user: null,
  setToken: (token) => set({ token }),
  setUser: (user) => set({ user }),
  logout: () => set({ token: null, user: null, artists: [], tracks: [], selectedArtist: null }),

  // Music data
  artists: [],       // top artists with enriched data
  tracks: [],        // top tracks
  recentlyPlayed: [],
  setArtists: (artists) => set({ artists }),
  setTracks: (tracks) => set({ tracks }),
  setRecentlyPlayed: (rp) => set({ recentlyPlayed: rp }),

  // Friend comparison
  friendArtists: [],
  friendUser: null,
  setFriendData: (user, artists) => set({ friendUser: user, friendArtists: artists }),
  clearFriend: () => set({ friendUser: null, friendArtists: [] }),

  // Scene state
  selectedArtist: null,
  hoveredArtist: null,
  isLanding: false,        // currently flying into a planet
  landedAlbum: null,       // which album we landed on
  cameraMode: 'orbit',     // 'orbit' | 'fly' | 'landed'
  shipPosition: [0, 0, 60],
  setSelectedArtist: (a) => set({ selectedArtist: a }),
  setHoveredArtist: (a) => set({ hoveredArtist: a }),
  setLanding: (v) => set({ isLanding: v }),
  setLandedAlbum: (a) => set({ landedAlbum: a }),
  setCameraMode: (m) => set({ cameraMode: m }),

  // Audio
  currentTrack: null,
  isPlaying: false,
  volume: 0.6,
  setCurrentTrack: (t) => set({ currentTrack: t }),
  setIsPlaying: (v) => set({ isPlaying: v }),
  setVolume: (v) => set({ volume: v }),

  // UI
  showPanel: false,
  showFriendPanel: false,
  showHUD: true,
  setShowPanel: (v) => set({ showPanel: v }),
  setShowFriendPanel: (v) => set({ showFriendPanel: v }),
}))
