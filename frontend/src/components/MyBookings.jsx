
import { useEffect, useState } from 'react'

function MyBookings({ token }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

      setBookings((prevBookings) =>
        prevBookings.filter((booking) => booking._id !== bookingId)
      )
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) return <p>Laddar bokningar...</p>
  if (error) return <p>{error}</p>

  return (
    <div className="bookings-page">
      <h2>Mina bokningar</h2>

      {bookings.length === 0 ? (
        <p className="no-bookings">Du har inga bokningar ännu.</p>
      ) : (
        <div className="bookings-container">
          {bookings.map((booking) => (
            <div className="booking-card" key={booking._id}>
              <h3>{booking.roomId?.name}</h3>

              <p>
                Typ: {booking.roomId?.type === 'conference'
                  ? 'Konferensrum'
                  : 'Arbetsplats'}
              </p>

              <p>
                Start: {new Date(booking.startTime).toLocaleString('sv-SE')}
              </p>

              <p>
                Slut: {new Date(booking.endTime).toLocaleString('sv-SE')}
              </p>

              <button
                className="cancel-button"
                onClick={() => handleDelete(booking._id)}
              >
                Avboka
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyBookings
