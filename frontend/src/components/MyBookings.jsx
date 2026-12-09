
import { useEffect, useState } from 'react'

function MyBookings({ token, role }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [message, setMessage] = useState('')

  // Gör om datum till formatet som datetime-local behöver
  const toLocalDateTime = (date) => {
    const localDate = new Date(date)
    const offset = localDate.getTimezoneOffset()
    return new Date(localDate.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 16)
  }

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await fetch('http://localhost:3000/bookings', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Kunde inte hämta bokningar')
        }

        setBookings(data.bookings)
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [token])

  // Starta redigering
  const handleEdit = (booking) => {
    setEditingId(booking._id)
    setStartTime(toLocalDateTime(booking.startTime))
    setEndTime(toLocalDateTime(booking.endTime))
    setError('')
    setMessage('')
  }

  // Spara ändrad bokning
  const handleUpdate = async (booking) => {
    try {
      if (!startTime || !endTime) {
        throw new Error('Du måste ange både start- och sluttid')
      }

      if (new Date(endTime) <= new Date(startTime)) {
        throw new Error('Sluttiden måste vara efter starttiden')
      }

      const response = await fetch(
        `http://localhost:3000/bookings/${booking._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            roomId: booking.roomId?._id || booking.roomId,
            startTime: new Date(startTime).toISOString(),
            endTime: new Date(endTime).toISOString()
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte uppdatera bokningen')
      }

      setBookings(prev =>
        prev.map(item =>
          item._id === booking._id
            ? {
                ...item,
                startTime: new Date(startTime).toISOString(),
                endTime: new Date(endTime).toISOString()
              }
            : item
        )
      )

      setEditingId(null)
      setMessage('Bokningen har uppdaterats!')
      setError('')
    } catch (error) {
      setError(error.message)
    }
  }

  // Avboka
  const handleDelete = async (bookingId) => {
    const confirmed = window.confirm('Vill du verkligen avboka?')

    if (!confirmed) return

    try {
      const response = await fetch(
        `http://localhost:3000/bookings/${bookingId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte avboka')
      }

      setBookings(prev =>
        prev.filter(booking => booking._id !== bookingId)
      )

      setMessage('Bokningen har avbokats.')
      setError('')
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) return <p>Laddar bokningar...</p>

  return (
    <div className="bookings-page">
      <h2>{role === 'Admin' ? 'Alla bokningar' : 'Mina bokningar'}</h2>

      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      {bookings.length === 0 ? (
        <p className="no-bookings">Du har inga bokningar ännu.</p>
      ) : (
        <div className="bookings-container">
          {bookings.map(booking => (
            <div className="booking-card" key={booking._id}>
              <h3>{booking.roomId?.name}</h3>

              {role === 'Admin' && (
  <p>
    Bokad av: {booking.userId?.username || 'Okänd användare'}
  </p>
)}

              <p>
                Typ: {booking.roomId?.type === 'conference'
                  ? 'Konferensrum'
                  : 'Arbetsplats'}
              </p>

              {editingId === booking._id ? (
  <div className="booking-edit-fields">

    <div className="booking-edit-form">

      <div className="booking-field">
        <label>Starttid</label>
        <input
          type="datetime-local"
          value={startTime}
          onChange={e => setStartTime(e.target.value)}
        />
      </div>

      <div className="booking-field">
        <label>Sluttid</label>
        <input
          type="datetime-local"
          value={endTime}
          onChange={e => setEndTime(e.target.value)}
        />
      </div>

      <div className="booking-form-actions">
        <button
          className="save-room-button"
          onClick={() => handleUpdate(booking)}
        >
          Spara ändringar
        </button>

        <button
          className="secondary-button"
          onClick={() => setEditingId(null)}
        >
          Avbryt
        </button>
      </div>

    </div>
  </div>
              ) : (
                <>
                  <p>
                    Start: {new Date(booking.startTime).toLocaleString('sv-SE')}
                  </p>

                  <p>
                    Slut: {new Date(booking.endTime).toLocaleString('sv-SE')}
                  </p>

                  <button onClick={() => handleEdit(booking)}>
                    Ändra
                  </button>

                  <button
                    className="cancel-button"
                    onClick={() => handleDelete(booking._id)}
                  >
                    Avboka
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyBookings
