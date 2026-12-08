
import { useState } from 'react'

function BookingForm({ room, token, onBookingCreated }) {
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch('http://localhost:3000/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          roomId: room._id,
          startTime,
          endTime
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Bokningen misslyckades')
      }

      setMessage('Bokningen skapades!')
      setStartTime('')
      setEndTime('')

      if (onBookingCreated) {
        onBookingCreated()
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Boka {room.name}</h3>

      <label>Starttid</label>
      <input
        type="datetime-local"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
        required
      />

      <label>Sluttid</label>
      <input
        type="datetime-local"
        value={endTime}
        onChange={(e) => setEndTime(e.target.value)}
        required
      />

      <button type="submit">Boka</button>

      {message && <p>{message}</p>}
    </form>
  )
}

export default BookingForm
