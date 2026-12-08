
import { useState, useEffect } from 'react'
import './App.css'
import Login from './components/Login'
import BookingForm from './components/BookingForm'
import { io } from 'socket.io-client'
import MyBookings from './components/MyBookings'

function App() {
const [selectedRoom, setSelectedRoom] = useState(null)
const [token, setToken] = useState(localStorage.getItem('token'))
const [rooms, setRooms] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
const [notification, setNotification] = useState('')
const [currentPage, setCurrentPage] = useState('home')

const handleLogin = (newToken) => {
  localStorage.setItem('token', newToken)
  setToken(newToken)
}

const handleLogout = () => {
  localStorage.removeItem('token')
  setToken(null)
}




useEffect(() => {
  const socket = io('http://localhost:3000')
  let notificationTimer

  const showNotification = (data) => {
    setNotification(data.message)

    clearTimeout(notificationTimer)

    notificationTimer = setTimeout(() => {
      setNotification('')
    }, 4000)
  }

  socket.on('bookingCreated', showNotification)
  socket.on('bookingDeleted', showNotification)

  return () => {
    clearTimeout(notificationTimer)
    socket.disconnect()
  }
}, [])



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
      {notification && (
  <div className="notification">
    <span>✓</span>
    {notification}
  </div>
)}
      <header className="navbar">
        <h1>Coworking Space</h1>

<nav>
  <button onClick={() => setCurrentPage('home')}>
    Hem
  </button>

  <button onClick={() => setCurrentPage('bookings')}>
    Mina bokningar
  </button>

  <button onClick={handleLogout}>
    Logga ut
  </button>
</nav>
      </header>

      
<main className="main-content">
  {currentPage === 'home' && (
    <>
      <h2>Välkommen till Coworking Space</h2>
      <p>Boka ett arbetsrum!</p>

      <div className="room-container">
        {loading && <p>Laddar rum...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && rooms.map((room) => (
          <div className="room-card" key={room._id}>
            <h3>{room.name}</h3>
            <p>
              Typ: {room.type === 'conference'
                ? 'Konferensrum'
                : 'Arbetsplats'}
            </p>
            <p>Kapacitet: {room.capacity} personer</p>
            <button onClick={() => setSelectedRoom(room)}>
              Boka rum
            </button>
          </div>
        ))}
      </div>

      {selectedRoom && (
        <BookingForm
          room={selectedRoom}
          token={token}
          onBookingCreated={() => setSelectedRoom(null)}
        />
      )}
    </>
  )}

  {currentPage === 'bookings' && (
    <MyBookings token={token} />
  )}
</main>

    </div>
  )
}

export default App
