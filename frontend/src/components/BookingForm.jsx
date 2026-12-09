
import { useState } from 'react'

function BookingForm({ room, token, onBookingCreated }) {
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!startTime || !endTime) {
      setError('Du måste ange både start- och sluttid')
      return
    }

    if (new Date(endTime) <= new Date(startTime)) {
      setError('Sluttiden måste vara efter starttiden')
      return
    }

    try {
      const response = await fetch('http://localhost:3000/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          roomId: room._id,
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Bokningen misslyckades')
      }

      onBookingCreated()
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="booking-edit-fields">
      <h3>Boka {room.name}</h3>

      <p className="booking-room-type">
        {room.type === 'conference' ? 'Konferensrum' : 'Arbetsplats'}
        {' · '}
        Kapacitet: {room.capacity} personer
      </p>

      <form onSubmit={handleSubmit} className="booking-edit-form">

        <div className="booking-field">
          <label>Starttid</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
        </div>

        <div className="booking-field">
          <label>Sluttid</label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>

        {error && <p className="error">{error}</p>}

        <div className="booking-form-actions">
          <button type="submit" className="save-room-button">
            Boka rum
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={onBookingCreated}
          >
            Avbryt
          </button>
        </div>

      </form>
    </div>
  )
}

export default BookingForm
