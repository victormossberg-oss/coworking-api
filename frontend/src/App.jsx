
import { useState, useEffect } from 'react'
import './App.css'
import Login from './components/Login'
import BookingForm from './components/BookingForm'
import { io } from 'socket.io-client'
import MyBookings from './components/MyBookings'
import AdminRooms from './components/AdminRooms'
import AdminUsers from './components/AdminUsers'

function getRoleFromToken(token) {
  if (!token) return null

  try {
    const payload = token.split('.')[1]
    const decoded = atob(
      payload.replace(/-/g, '+').replace(/_/g, '/')
    )

    return JSON.parse(decoded).role
  } catch {
    return null
  }
}

function App() {
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState('')
  const [role, setRole] = useState(() =>
    getRoleFromToken(localStorage.getItem('token'))
  )
  const [roomsVersion, setRoomsVersion] = useState(0)
  const [activePage, setActivePage] = useState('overview')

  const handleLogin = (newToken) => {
    localStorage.setItem('token', newToken)
    setToken(newToken)
    setRole(getRoleFromToken(newToken))
    setActivePage('overview')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setRole(null)
    setSelectedRoom(null)
  }

  // Realtidsnotiser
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
    socket.on('bookingUpdated', showNotification)

    return () => {
      clearTimeout(notificationTimer)
      socket.disconnect()
    }
  }, [])

  // Hämta rum
  useEffect(() => {
    if (!token) return

    const fetchRooms = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch('http://localhost:3000/rooms', {
          headers: {
            Authorization: `Bearer ${token}`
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
  }, [token, roomsVersion])

  if (!token) {
    return <Login onLogin={handleLogin} />
  }

  // Adminvy
  if (role === 'Admin') {
    const adminPages = [
      { id: 'overview', label: 'Översikt', icon: '▦' },
      { id: 'rooms', label: 'Rumshantering', icon: '▣' },
      { id: 'bookings', label: 'Bokningar', icon: '▤' },
      { id: 'users', label: 'Användare', icon: '♙' }
    ]

    return (
      <div className="admin-layout">
        {notification && (
          <div className="notification">
            <span>✓</span>
            {notification}
          </div>
        )}

        <aside className="admin-sidebar">
          <div className="sidebar-brand">
            <h1>Coworking</h1>
            <span>ADMINPANEL</span>
          </div>

          <nav className="sidebar-nav">
            <p className="sidebar-label">MENY</p>

            {adminPages.map((page) => (
              <button
                key={page.id}
                className={`sidebar-link ${
                  activePage === page.id ? 'active' : ''
                }`}
                onClick={() => {
                  setActivePage(page.id)
                  setSelectedRoom(null)
                }}
              >
                <span className="sidebar-icon">{page.icon}</span>
                {page.label}
              </button>
            ))}
          </nav>

          <button className="sidebar-logout" onClick={handleLogout}>
            ↪ Logga ut
          </button>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div>
              <span className="admin-topbar-label">ADMINISTRATION</span>
              <h2>
                {adminPages.find(page => page.id === activePage)?.label}
              </h2>
            </div>

            <span className="admin-role">Administratör</span>
          </header>

          <div className="admin-content">
            {activePage === 'overview' && (
              <section className="admin-overview">
              

                <div className="admin-shortcuts">
                  <button
                    className="admin-shortcut"
                    onClick={() => setActivePage('rooms')}
                  >
                    <span className="shortcut-icon">▣</span>
                    <span>
                      <strong>Rumshantering</strong>
                      <small>Skapa, ändra och ta bort rum</small>
                    </span>
                    <span className="shortcut-arrow">→</span>
                  </button>

                  <button
                    className="admin-shortcut"
                    onClick={() => setActivePage('bookings')}
                  >
                    <span className="shortcut-icon">▤</span>
                    <span>
                      <strong>Bokningar</strong>
                      <small>Se och hantera alla bokningar</small>
                    </span>
                    <span className="shortcut-arrow">→</span>
                  </button>

                  <button
                    className="admin-shortcut"
                    onClick={() => setActivePage('users')}
                  >
                    <span className="shortcut-icon">♙</span>
                    <span>
                      <strong>Användare</strong>
                      <small>Visa och hantera användarkonton</small>
                    </span>
                    <span className="shortcut-arrow">→</span>
                  </button>
                </div>
              </section>
            )}

            {activePage === 'rooms' && (
              <section className="admin-section">
                <div className="section-intro">
                  <h2>Rumshantering</h2>
                  <p>Skapa nya rum eller ändra och ta bort befintliga rum.</p>
                </div>

                <AdminRooms
                  token={token}
                  rooms={rooms}
                  onRoomCreated={() => setRoomsVersion(v => v + 1)}
                />
              </section>
            )}

            {activePage === 'bookings' && (
              <section className="admin-section">
                <div className="section-intro">
                  <h2>Alla bokningar</h2>
                  <p>Överblick över bokningar och vilka användare som gjort dem.</p>
                </div>

                <MyBookings token={token} role={role} />
              </section>
            )}

            {activePage === 'users' && (
              <section className="admin-section">
                <div className="section-intro">
                  <h2>Användarhantering</h2>
                  <p>Visa registrerade användare och hantera deras konton.</p>
                </div>

                <AdminUsers token={token} />
              </section>
            )}
          </div>
        </main>
      </div>
    )
  }

  // Vanlig användarvy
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
        <button onClick={handleLogout}>Logga ut</button>
      </header>

      <main className="main-content">

        <h2>Lediga rum</h2>

        {loading && <p>Laddar rum...</p>}
        {error && <p>{error}</p>}

<div className="room-container">
  {!loading && !error && rooms.map((room) => (
    <div
      className="room-card"
      key={room._id}
    >
      {selectedRoom?._id === room._id ? (
        <BookingForm
          room={room}
          token={token}
          onBookingCreated={() => setSelectedRoom(null)}
        />
      ) : (
        <>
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
        </>
      )}
    </div>
  ))}
</div>



        <div className="my-bookings-section">
          <MyBookings token={token} role={role} />
        </div>
      </main>
    </div>
  )
}

export default App
