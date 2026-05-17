import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import styles from './App.module.css'
import LiveGame from './pages/LiveGame/LiveGame'
import Players from './pages/Players/Players'
import Standings from './pages/Standings/Standings'
import Teams from './pages/Teams/Teams'

export default function App() {
  return (
    <BrowserRouter>
      <nav className={styles.nav}>
        <NavLink to="/" className={({ isActive }) => isActive ? styles.active : ''}>Live</NavLink>
        <NavLink to="/standings" className={({ isActive }) => isActive ? styles.active : ''}>Standings</NavLink>
        <NavLink to="/players" className={({ isActive }) => isActive ? styles.active : ''}>Players</NavLink>
        <NavLink to="/teams" className={({ isActive }) => isActive ? styles.active : ''}>Teams</NavLink>
      </nav>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<LiveGame />} />
          <Route path="/standings" element={<Standings />} />
          <Route path="/players" element={<Players />} />
          <Route path="/players/:playerId" element={<Players />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/teams/:teamId" element={<Teams />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
