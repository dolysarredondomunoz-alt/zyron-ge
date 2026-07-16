import { useContext, useEffect, useState } from 'react'
import { Button, Card, EmptyState, Input, Loading } from '../ui'
import { api, getFieldErrors } from '../services/api'
import { AuthContext } from '../context/AuthContext'
import { roleLabel } from '../utils/labels'

type Profile = {
  id: string
  email: string
  name: string | null
  phone: string | null
  role: string
}

export default function Configuracion() {
  const auth = useContext(AuthContext)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<Profile>('/auth/me')
        setProfile(response.data)
        setFormData({ name: response.data.name ?? '', phone: response.data.phone ?? '' })
      } catch (err) {
        console.error(err)
        setError('No fue posible cargar tu perfil')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setSaved(false)
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const copy = { ...prev }
      delete copy[name]
      return copy
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      const response = await api.put<Profile>('/auth/me', {
        name: formData.name,
        phone: formData.phone || null,
      })
      setProfile(response.data)
      auth.updateUser({
        id: response.data.id,
        email: response.data.email,
        name: response.data.name,
        role: response.data.role,
      })
      setSaved(true)
    } catch (err) {
      console.error(err)
      const mapped = getFieldErrors(err)
      if (mapped) {
        setFieldErrors(mapped)
      } else {
        setError('No fue posible guardar los cambios')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <Card className="dashboard-panel"><Loading /></Card>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="page-shell">
        <EmptyState title="Perfil no disponible" description={error} />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Ajustes</p>
          <h1>Configuración</h1>
          <p className="page-copy">Administra los datos de tu cuenta en Zyron GE.</p>
        </div>
      </div>

      <div className="page-grid">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Cuenta</h3>
          <p className="dashboard-muted">Correo: {profile?.email}</p>
          <p className="dashboard-muted">Rol: {roleLabel(profile?.role)}</p>
        </Card>

        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Perfil</h3>
          <form className="lead-form" onSubmit={handleSubmit}>
            <Input id="profile-name" name="name" label="Nombre" placeholder="Tu nombre" value={formData.name} onChange={handleChange} />
            {fieldErrors.name ? <div className="field-error">{fieldErrors.name}</div> : null}
            <Input id="profile-phone" name="phone" label="Teléfono" placeholder="+57 300 123 4567" value={formData.phone} onChange={handleChange} />
            {fieldErrors.phone ? <div className="field-error">{fieldErrors.phone}</div> : null}
            {error && profile ? <div className="field-error">{error}</div> : null}
            {saved ? <p className="dashboard-muted">Cambios guardados correctamente.</p> : null}
            <div className="lead-form-footer">
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar cambios'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
