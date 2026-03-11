import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Callback from './pages/Callback'
import Universe from './pages/Universe'
import Compare from './pages/Compare'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/callback" element={<Callback />} />
      <Route path="/universe" element={<Universe />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/demo" element={<Universe demo />} />
    </Routes>
  )
}
