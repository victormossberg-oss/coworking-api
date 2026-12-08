
import { useState, useEffect } from 'react'
import './App.css'
import Login from './components/Login'

function App() {
const [token, setToken] = useState(localStorage.getItem('token'))
const [rooms, setRooms] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')

const handleLogin = (newToken) => {
  localStorage.setItem('token', newToken)
  setToken(newToken)
}

const handleLogout = () => {
  localStorage.removeItem('token')
  setToken(null)
}

useEffect(() => {
  const fetchRooms = async () => {
    try {
      const response = await fetch('http://localhost:3000/rooms', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (!response.ok) {
        throw new Error('Kunde inte hämta rum')
      }

      const data = await response.json()
      setRooms(data.rooms)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  fetchRooms()
}, [])

if (!token) {
  return <Login onLogin={handleLogin} />
}
  return (
    <div className="app">
      <header className="navbar">
        <h1>Coworking Space</h1>

<nav>
  <a href="#">Hem</a>
  <a href="#">Rum</a>
  <a href="#">Mina bokningar</a>
  <button onClick={handleLogout}>Logga ut</button>
</nav>
      </header>

      <main className="main-content">
        <h2>Välkommen till Coworking Space</h2>
        <p>
          Boka ett arbetsrum!
        </p>


<div className="room-container">
  {loading && <p>Laddar rum...</p>}

  {error && <p>{error}</p>}

  {!loading && !error && rooms.map((room) => (
    <div className="room-card" key={room._id}>
      <h3>{room.name}</h3>
      <p>
        Typ: {room.type === 'conference' ? 'Konferensrum' : 'Arbetsplats'}
      </p>
      <p>Kapacitet: {room.capacity} personer</p>
      <button>Boka rum</button>
    </div>
  ))}
</div>

      </main>
    </div>
  )
}

export default App
