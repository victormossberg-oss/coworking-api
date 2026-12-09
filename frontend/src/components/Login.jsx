
import { useState } from 'react'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isRegister, setIsRegister] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    const endpoint = isRegister ? '/register' : '/login'

    try {
      const response = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Något gick fel')
      }

      if (isRegister) {
        setMessage('Kontot skapades! Du kan nu logga in.')
        setIsRegister(false)
        setPassword('')
      } else {
        onLogin(data.token)
      }

    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="login-container">
      <h2>{isRegister ? 'Skapa konto' : 'Logga in'}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Användarnamn"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Lösenord"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          {isRegister ? 'Registrera' : 'Logga in'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <button
        type="button"
        onClick={() => {
          setIsRegister(!isRegister)
          setError('')
          setMessage('')
        }}
      >
        {isRegister
          ? 'Har du redan ett konto? Logga in'
          : 'Saknar du konto? Registrera dig'}
      </button>
    </div>
  )
}

export default Login
