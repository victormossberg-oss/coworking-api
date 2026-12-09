
import { useEffect, useState } from 'react'

function AdminUsers({ token }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false

    const fetchUsers = async () => {
      try {
        const response = await fetch('http://localhost:3000/users', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Kunde inte hämta användare')
        }

        if (!ignore) {
          setUsers(data.users)
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message)
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchUsers()

    return () => {
      ignore = true
    }
  }, [token])

  const handleDelete = async (userId) => {
    const confirmed = window.confirm(
      'Vill du verkligen ta bort den här användaren?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `http://localhost:3000/users/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Kunde inte ta bort användaren')
      }

      setUsers(prev => prev.filter(user => user._id !== userId))
      setMessage(`${data.deletedUser} har tagits bort.`)
      setError('')
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) return <p>Laddar användare...</p>

  return (
    <section className="admin-users">
      <h2>Hantera användare</h2>

      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <p>Antal användare: {users.length}</p>

      {users.map(user => (
        <div className="user-card" key={user._id}>
          <div>
            <h3>{user.username}</h3>
            <p>Roll: {user.role}</p>
          </div>

          <button
            className="cancel-button"
            onClick={() => handleDelete(user._id)}
          >
            Ta bort
          </button>
        </div>
      ))}
    </section>
  )
}

export default AdminUsers
