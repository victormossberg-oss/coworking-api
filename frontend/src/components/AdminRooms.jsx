import { useState } from 'react'

function AdminRooms({ token, rooms, onRoomCreated }) {
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')
  const [type, setType] = useState('workspace')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingRoom, setEditingRoom] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const response = await fetch('http://localhost:3000/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          capacity: Number(capacity),
          type
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte skapa rum')
      }

      setMessage('Rummet skapades!')
      setName('')
      setCapacity('')
      setType('workspace')

      onRoomCreated()
    } catch (error) {
      setError(error.message)
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `http://localhost:3000/rooms/${editingRoom._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: editingRoom.name,
            capacity: Number(editingRoom.capacity),
            type: editingRoom.type
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte uppdatera rummet')
      }

      setMessage('Rummet har uppdaterats!')
      setEditingRoom(null)
      onRoomCreated()
    } catch (error) {
      setError(error.message)
    }
  }

  const handleDelete = async (roomId) => {
    const confirmed = window.confirm('Vill du verkligen ta bort rummet?')

    if (!confirmed) return

    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `http://localhost:3000/rooms/${roomId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte ta bort rummet')
      }

      setMessage('Rummet har tagits bort!')
      setEditingRoom(null)
      onRoomCreated()
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="admin-rooms">

      {/* Skapa rum */}
      <section className="room-create-section">
        <h3>Skapa nytt rum</h3>
        <p>Lägg till ett nytt arbetsrum eller konferensrum.</p>

        <form onSubmit={handleSubmit} className="room-form">
          <div className="form-group">
            <label>Rumsnamn</label>
            <input
              type="text"
              placeholder="Exempel: Mötesrum C"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Kapacitet</label>
            <input
              type="number"
              placeholder="Antal personer"
              min="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Rumstyp</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="workspace">Arbetsplats</option>
              <option value="conference">Konferensrum</option>
            </select>
          </div>

          <button type="submit" className="create-room-button">
            + Skapa rum
          </button>
        </form>
      </section>

      {/* Meddelanden */}
      {message && <p className="success-message">{message}</p>}
      {error && <p className="error">{error}</p>}

      {/* Tillgängliga rum */}
      <section className="available-rooms-section">
        <div className="rooms-heading">
          <div>
            <h3>Alla rum</h3>
            <p>Hantera dina befintliga rum.</p>
          </div>

          <span className="room-count">{rooms.length} rum</span>
        </div>

        {rooms.length === 0 ? (
          <p className="no-rooms">Det finns inga rum ännu.</p>
        ) : (
          <div className="admin-room-grid">
            {rooms.map((room) => (
              <div className="admin-room-card" key={room._id}>

                {editingRoom?._id === room._id ? (
                  <form onSubmit={handleUpdate} className="edit-room-form">
                    <h4>Ändra rum</h4>

                    <label>Rumsnamn</label>
                    <input
                      type="text"
                      value={editingRoom.name}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          name: e.target.value
                        })
                      }
                      required
                    />

                    <label>Kapacitet</label>
                    <input
                      type="number"
                      min="1"
                      value={editingRoom.capacity}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          capacity: e.target.value
                        })
                      }
                      required
                    />

                    <label>Rumstyp</label>
                    <select
                      value={editingRoom.type}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          type: e.target.value
                        })
                      }
                    >
                      <option value="workspace">Arbetsplats</option>
                      <option value="conference">Konferensrum</option>
                    </select>

                    <div className="room-actions">
                      <button type="submit" className="save-room-button">
                        Spara
                      </button>

                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => setEditingRoom(null)}
                      >
                        Avbryt
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="room-card-top">
                      <span className="room-type-icon">▣</span>
                      <span className="room-type-badge">
                        {room.type === 'conference'
                          ? 'Konferensrum'
                          : 'Arbetsplats'}
                      </span>
                    </div>

                    <h4>{room.name}</h4>

                    <p className="room-capacity">
                      Kapacitet: {room.capacity} personer
                    </p>

                    <div className="room-actions">
                      <button
                        type="button"
                        className="edit-room-button"
                        onClick={() => {
                          setEditingRoom({ ...room })
                          setMessage('')
                          setError('')
                        }}
                      >
                        Ändra
                      </button>

                      <button
                        type="button"
                        className="delete-room-button"
                        onClick={() => handleDelete(room._id)}
                      >
                        Ta bort
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminRooms
