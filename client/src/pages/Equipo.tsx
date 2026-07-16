import { useEffect, useState } from 'react'
import { Avatar, Badge, Button, Card, EmptyState, Input, Loading, Modal, Select } from '../ui'
import { api, getFieldErrors } from '../services/api'
import { formatDate, roleLabel } from '../utils/labels'

type Member = {
  id: string
  name: string | null
  email: string
  phone: string | null
  role: string
  createdAt: string
  sponsor?: { id: string; name: string | null } | null
  _count?: { leads: number; convertedLeads: number }
}

const initialForm = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'ADVISOR',
  sponsorId: '',
}

export default function Equipo() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const load = async () => {
    setError(null)
    try {
      const response = await api.get<Member[]>('/users')
      setMembers(response.data)
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar el equipo')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const closeModal = () => {
    setModalOpen(false)
    setFormData(initialForm)
    setFieldErrors({})
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const copy = { ...prev }
      delete copy[name]
      return copy
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      await api.post('/users', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        password: formData.password,
        role: formData.role,
        sponsorId: formData.sponsorId || null,
      })
      closeModal()
      await load()
    } catch (err) {
      console.error(err)
      const mapped = getFieldErrors(err)
      if (mapped) {
        setFieldErrors(mapped)
        return
      }
      const status = (err as { response?: { status?: number } })?.response?.status
      setError(status === 409 ? 'Ya existe un usuario con ese correo' : 'No fue posible crear el miembro')
    }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <Card className="dashboard-panel"><Loading /></Card>
      </div>
    )
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Colaboradores</p>
          <h1>Equipo</h1>
          <p className="page-copy">Estructura real del equipo comercial: roles, patrocinadores y carga de leads.</p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>Nuevo miembro</Button>
      </div>

      {error ? <div className="field-error">{error}</div> : null}

      {members.length === 0 ? (
        <EmptyState title="Sin miembros" description="Crea el primer miembro del equipo para empezar a asignar leads." />
      ) : (
        <div className="page-grid">
          {members.map((member) => (
            <Card key={member.id} className="dashboard-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <Avatar name={member.name ?? member.email} />
                <Badge>{roleLabel(member.role)}</Badge>
              </div>
              <h3 className="dashboard-panel__title">{member.name ?? 'Sin nombre'}</h3>
              <p className="dashboard-muted">{member.email}</p>
              {member.phone ? <p className="dashboard-muted">{member.phone}</p> : null}
              <p className="dashboard-muted">
                {member._count?.leads ?? 0} leads asignados · {member._count?.convertedLeads ?? 0} conversiones
              </p>
              <p className="dashboard-muted">
                Patrocinador: {member.sponsor?.name ?? 'Ninguno'} · Desde {formatDate(member.createdAt)}
              </p>
            </Card>
          ))}
        </div>
      )}

      {modalOpen ? (
        <Modal title="Nuevo miembro del equipo" onClose={closeModal}>
          <form className="lead-form" onSubmit={handleSubmit}>
            <div className="lead-form-grid">
              <Input id="member-name" name="name" label="Nombre" placeholder="Nombre completo" value={formData.name} onChange={handleChange} />
              {fieldErrors.name ? <div className="field-error">{fieldErrors.name}</div> : null}
              <Input id="member-email" name="email" label="Correo" type="email" placeholder="correo@zyron.test" value={formData.email} onChange={handleChange} />
              {fieldErrors.email ? <div className="field-error">{fieldErrors.email}</div> : null}
              <Input id="member-phone" name="phone" label="Teléfono" placeholder="+57 300 123 4567" value={formData.phone} onChange={handleChange} />
              <Input
                id="member-password"
                name="password"
                label="Contraseña"
                type="password"
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
              />
              {fieldErrors.password ? <div className="field-error">{fieldErrors.password}</div> : null}
              <Select
                id="member-role"
                name="role"
                label="Rol"
                value={formData.role}
                onChange={handleChange}
                options={[
                  { value: 'ADVISOR', label: 'Asesor' },
                  { value: 'LEADER', label: 'Líder' },
                  { value: 'ADMIN', label: 'Administrador' },
                ]}
              />
              <Select
                id="member-sponsor"
                name="sponsorId"
                label="Patrocinador"
                value={formData.sponsorId}
                onChange={handleChange}
                options={[
                  { value: '', label: 'Sin patrocinador' },
                  ...members.map((member) => ({ value: member.id, label: member.name ?? member.email })),
                ]}
              />
            </div>
            <div className="lead-form-footer">
              <Button variant="secondary" type="button" onClick={closeModal}>Cancelar</Button>
              <Button variant="primary" type="submit">Crear miembro</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
