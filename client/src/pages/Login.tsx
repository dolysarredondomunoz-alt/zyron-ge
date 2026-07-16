import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import AuthLayout from '../layouts/AuthLayout'
import { Button, Input, Card, Logo } from '../ui'
import { api } from '../services/api'
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const auth = useContext(AuthContext)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      const response = await api.post('/auth/login', { email, password })
      const token = response.data?.token

      if (!token) {
        setError('Respuesta inesperada del servidor. Intenta de nuevo más tarde.')
        return
      }

      // use AuthContext to set token and user profile
      auth.login(token, response.data?.user ?? null)
      navigate('/dashboard')
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Credenciales incorrectas. Verifica tu correo y contraseña.')
      } else {
        setError('No fue posible iniciar sesión. Intenta de nuevo más tarde.')
      }
    }
  }

  return (
    <AuthLayout>
      <div className="login-shell">
        <section className="login-panel">
          <span className="login-panel__eyebrow">Acceso exclusivo</span>
          <div className="login-panel__visual">
            <div className="login-panel__icon">
              <Logo size={124} />
            </div>
            <div className="login-panel__branding">
              <span className="login-panel__brand">ZYRON</span>
              <span className="login-panel__brand--accent">GE</span>
            </div>
            <p className="login-panel__tagline">
              Control total de tus operaciones energéticas con métricas en tiempo real.
            </p>
          </div>
        </section>

        <section className="login-card-wrapper">
          <Card className="login-card login-card--panel">
            <div className="login-card__header">
              <h1>Iniciar sesión</h1>
              <p>Accede a tu cuenta de Zyron GE</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <Input
                id="email"
                name="email"
                label="Correo electrónico"
                type="email"
                placeholder="ejemplo@correo.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Input
                id="password"
                name="password"
                label="Contraseña"
                type="password"
                placeholder="••••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {error ? <div className="login-error">{error}</div> : null}
              <Button type="submit" variant="primary" className="login-button">
                Iniciar sesión
              </Button>
            </form>
            <div className="login-card__footer">
              <span>¿No puedes iniciar sesión? Ponte en contacto con soporte.</span>
            </div>
          </Card>
        </section>
      </div>
    </AuthLayout>
  )
}
