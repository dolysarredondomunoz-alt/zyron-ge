import { Badge, Button, Card, Input, Modal, Select, Textarea } from '../ui'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, getFieldErrors } from '../services/api'
import { LEAD_STATUS_LABELS, leadStatusLabel } from '../utils/labels'

// LeadStatus grouping for Kanban
type LeadActivity = {
  id: string
  type: string
  content?: string | null
  createdAt: string
}

type LeadConversation = {
  id: string
  status: string
  lastMessageAt?: string | null
  channel: string
}

type LeadType = {
  id: string
  name?: string | null
  phone?: string | null
  email?: string | null
  status?: string
  priority?: number
  notes?: string | null
  createdAt?: string
  updatedAt?: string
  lastActivity?: LeadActivity | null
  lastConversation?: LeadConversation | null
  followUpCount?: number
}

const KANBAN_COLUMNS = [
  { key: 'NEW', title: 'Nuevos' },
  { key: 'IN_PROGRESS', title: 'En seguimiento' },
  { key: 'CLIENT', title: 'Calificados' },
]

const STATUS_OPTIONS = Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => ({ value, label }))

const LEAD_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'high', label: 'Alta prioridad' },
  { key: 'followup', label: 'Con seguimiento' },
  { key: 'inactive', label: 'Sin actividad' },
]

const initialForm = {
  name: '',
  phone: '',
  email: '',
  status: 'NEW',
  notes: '',
}

function formatTimeSince(dateString?: string | null) {
  if (!dateString) return 'Sin registro'
  const diff = Date.now() - new Date(dateString).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days >= 1) return `hace ${days}d`
  if (hours >= 1) return `hace ${hours}h`
  if (minutes >= 1) return `hace ${minutes}m`
  return 'hace instantes'
}

function getLastInteraction(lead: LeadType) {
  if (lead.lastActivity) {
    return {
      label: 'Actividad',
      value: lead.lastActivity.content || lead.lastActivity.type,
      time: lead.lastActivity.createdAt,
    }
  }

  if (lead.lastConversation) {
    return {
      label: 'Conversación',
      value: `${lead.lastConversation.channel} • ${lead.lastConversation.status}`,
      time: lead.lastConversation.lastMessageAt,
    }
  }

  return {
    label: 'Sin interacción',
    value: 'Aún no se ha registrado actividad',
    time: lead.createdAt,
  }
}

export default function Leads() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<LeadType | null>(null)
  const [formData, setFormData] = useState(initialForm)
  const [leads, setLeads] = useState<LeadType[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [updatingMap, setUpdatingMap] = useState<Record<string, boolean>>({})
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const openCreateModal = () => {
    setEditingLead(null)
    setFormData(initialForm)
    setFieldErrors({})
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingLead(null)
    setFormData(initialForm)
    setFieldErrors({})
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear field-specific error when user edits the field
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const copy = { ...prev }
      delete copy[name]
      return copy
    })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload = {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      notes: formData.notes,
      status: formData.status,
    }

    try {
      if (editingLead) {
        await api.put(`/leads/${editingLead.id}`, payload)
      } else {
        await api.post('/leads', payload)
      }

      closeModal()
      await loadLeads()
    } catch (error) {
      console.error(error)
      const mapped = getFieldErrors(error)
      if (mapped) {
        setFieldErrors(mapped)
        setError('Corrige los errores del formulario')
        return
      }

      setError('No fue posible guardar el lead')
    }
  }

  const loadLeads = async () => {
    setLoading(true)
    setError(null)
    try {
      const resp = await api.get('/leads')
      setLeads(resp.data || [])
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar los leads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLeads()
  }, [])

  // Permite abrir el formulario desde otros puntos de la app (/leads?nuevo=1)
  useEffect(() => {
    if (searchParams.get('nuevo') === '1') {
      openCreateModal()
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleEdit = (lead: LeadType) => {
    setEditingLead(lead)
    setFormData({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      status: lead.status || 'NEW',
      notes: lead.notes || '',
    })
    setFieldErrors({})
    setModalOpen(true)
  }

  const handleDelete = async (lead: LeadType) => {
    if (!lead.id) return
    if (!confirm(`Eliminar lead ${lead.name}?`)) return
    try {
      await api.delete(`/leads/${lead.id}`)
      await loadLeads()
    } catch (err) {
      console.error(err)
      setError('No fue posible eliminar el lead')
    }
  }

  const handleConvert = async (lead: LeadType) => {
    if (!confirm(`Convertir a ${lead.name ?? 'este lead'} en cliente?`)) return
    setUpdatingMap((s) => ({ ...s, [lead.id]: true }))
    try {
      await api.post(`/crm/leads/${lead.id}/convert`, {})
      await loadLeads()
    } catch (err) {
      console.error(err)
      setError('No fue posible convertir el lead')
    } finally {
      setUpdatingMap((s) => ({ ...s, [lead.id]: false }))
    }
  }

  // Drag & Drop handlers
  const onDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const moveLeadTo = async (leadId: string, targetColumnKey: string) => {
    const targetStatus = targetColumnKey === 'IN_PROGRESS' ? 'CONTACTED' : targetColumnKey
    setUpdatingMap((s) => ({ ...s, [leadId]: true }))
    // optimistic UI
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: targetStatus } : l)))

    try {
      await api.put(`/leads/${leadId}`, { status: targetStatus })
      // success feedback briefly
      setTimeout(() => setUpdatingMap((s) => ({ ...s, [leadId]: false })), 600)
    } catch (err) {
      console.error(err)
      setError('No fue posible mover el lead')
      // rollback
      await loadLeads()
      setUpdatingMap((s) => ({ ...s, [leadId]: false }))
    }
  }

  const onDrop = (e: React.DragEvent, columnKey: string) => {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    if (id) moveLeadTo(id, columnKey)
  }

  const changePriority = async (leadId: string, delta: number) => {
    setUpdatingMap((s) => ({ ...s, [leadId]: true }))
    const lead = leads.find((l) => l.id === leadId)
    if (!lead) return
    const newPriority = (lead.priority ?? 0) + delta
    // optimistic
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, priority: newPriority } : l)))
    try {
      await api.put(`/leads/${leadId}`, { priority: newPriority })
      setTimeout(() => setUpdatingMap((s) => ({ ...s, [leadId]: false })), 400)
    } catch (err) {
      console.error(err)
      setError('No fue posible cambiar la prioridad')
      await loadLeads()
      setUpdatingMap((s) => ({ ...s, [leadId]: false }))
    }
  }

  // Búsqueda + filtros aplicados antes de agrupar por columna
  const visibleLeads = useMemo(() => {
    const query = search.trim().toLowerCase()

    return leads.filter((lead) => {
      if (query) {
        const haystack = `${lead.name ?? ''} ${lead.email ?? ''} ${lead.phone ?? ''} ${lead.notes ?? ''}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }

      if (activeFilter === 'high') return (lead.priority ?? 0) >= 2
      if (activeFilter === 'followup') return (lead.followUpCount ?? 0) > 0
      if (activeFilter === 'inactive') return !lead.lastActivity && !lead.lastConversation
      return true
    })
  }, [leads, search, activeFilter])

  return (
    <div className="page-shell leads-shell">
      <div className="page-header leads-header">
        <div>
          <p className="page-eyebrow">Pipeline inteligente</p>
          <h1>Leads</h1>
          <p className="page-copy">
            Una vista Kanban diseñada para seguir el movimiento de tus prospectos con precisión visual.
          </p>
        </div>
      </div>

      <section className="leads-toolbar">
        <div className="leads-search">
          <Input
            id="lead-search"
            name="search"
            label="Buscar leads"
            placeholder="Buscar por nombre, correo, teléfono o notas"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="leads-actions">
          <div className="leads-filters">
            {LEAD_FILTERS.map((filter) => (
              <Button
                key={filter.key}
                variant={activeFilter === filter.key ? 'primary' : 'secondary'}
                className="leads-filter-button"
                onClick={() => setActiveFilter(filter.key)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
          <Button variant="primary" onClick={openCreateModal}>
            Nuevo Lead
          </Button>
        </div>
      </section>

      <section className="kanban-board">
        {loading ? (
          <div>Loading leads...</div>
        ) : error ? (
          <div className="error">{error}</div>
        ) : (
          KANBAN_COLUMNS.map((col) => {
            const columnLeads = visibleLeads.filter((l) => {
              if (col.key === 'NEW') return l.status === 'NEW'
              if (col.key === 'CLIENT') return l.status === 'CLIENT'
              // in progress
              return l.status && ['CONTACTED', 'INTERESTED', 'NEGOTIATION'].includes(l.status)
            })

            return (
              <div key={col.key} className="kanban-column" onDragOver={onDragOver} onDrop={(e) => onDrop(e, col.key)}>
                <div className="kanban-column__header">
                  <div>
                    <p className="kanban-column__title">{col.title}</p>
                    <span className="kanban-column__count">{columnLeads.length} leads</span>
                  </div>
                  <Badge>{columnLeads.length}</Badge>
                </div>

                <div className="kanban-column__list">
                  {columnLeads.map((lead) => {
                    const interaction = getLastInteraction(lead)

                    return (
                      <Card
                        key={lead.id}
                        className={`kanban-card ${updatingMap[lead.id] ? 'kanban-card--updating' : ''}`}
                        draggable
                        onDragStart={(e) => onDragStart(e, lead.id)}
                      >
                        <div className="kanban-card__top">
                          <div>
                            <h3>{lead.name}</h3>
                            <p>{lead.email || lead.phone || 'Sin contacto registrado'}</p>
                          </div>
                          <div style={{ display: 'grid', gap: 8, alignItems: 'center' }}>
                            <span className="kanban-card__priority" style={{ background: 'var(--color-primary)' }}>
                              {lead.priority}
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="zyron-button zyron-button--secondary" onClick={() => changePriority(lead.id, 1)} type="button">+P</button>
                              <button className="zyron-button zyron-button--secondary" onClick={() => changePriority(lead.id, -1)} type="button">-P</button>
                            </div>
                          </div>
                        </div>
                        <div className="kanban-card__status-row">
                          <span className="kanban-card__stage">{leadStatusLabel(lead.status)}</span>
                          {lead.followUpCount ? (
                            <span className="kanban-card__pill">{lead.followUpCount} seguimiento{lead.followUpCount === 1 ? '' : 's'}</span>
                          ) : null}
                        </div>
                        <div className="kanban-card__interaction">
                          <div className="kanban-card__interaction-label">Última interacción</div>
                          <div className="kanban-card__interaction-value">{interaction.value}</div>
                          <div className="kanban-card__interaction-time">{formatTimeSince(interaction.time)}</div>
                        </div>
                        <div className="kanban-card__meta">
                          <div>Creado: {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : '-'}</div>
                          <div>Actualizado: {lead.updatedAt ? formatTimeSince(lead.updatedAt) : '-'}</div>
                        </div>
                        <div className="kanban-card__footer">
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <Button variant="secondary" onClick={() => handleEdit(lead)}>Editar</Button>
                            {lead.status !== 'CLIENT' && lead.status !== 'LOST' ? (
                              <Button variant="secondary" onClick={() => handleConvert(lead)}>Convertir</Button>
                            ) : null}
                            <Button variant="danger" onClick={() => handleDelete(lead)}>Eliminar</Button>
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </section>

      {modalOpen ? (
        <Modal title={editingLead ? 'Editar Lead' : 'Crear nuevo Lead'} onClose={closeModal}>
          <form className="lead-form" onSubmit={handleSubmit}>
            <div className="lead-form-grid">
              <Input
                id="name"
                name="name"
                label="Nombre"
                placeholder="Ej. Infinergy S.A."
                value={formData.name}
                onChange={handleChange}
              />
              {fieldErrors.name ? <div className="field-error">{fieldErrors.name}</div> : null}
              <Input
                id="phone"
                name="phone"
                label="Teléfono"
                placeholder="+57 300 123 4567"
                value={formData.phone}
                onChange={handleChange}
              />
              {fieldErrors.phone ? <div className="field-error">{fieldErrors.phone}</div> : null}
              <Input
                id="email"
                name="email"
                label="Correo"
                type="email"
                placeholder="contacto@empresa.com"
                value={formData.email}
                onChange={handleChange}
              />
              {fieldErrors.email ? <div className="field-error">{fieldErrors.email}</div> : null}
              <Select
                id="status"
                name="status"
                label="Estado"
                value={formData.status}
                onChange={handleChange}
                options={STATUS_OPTIONS}
              />
            </div>

            <Textarea
              id="notes"
              name="notes"
              label="Observaciones"
              placeholder="Anota detalles clave o comentarios de Zyron AI..."
              rows={5}
              value={formData.notes}
              onChange={handleChange}
            />
            {fieldErrors.notes ? <div className="field-error">{fieldErrors.notes}</div> : null}

            <div className="lead-form-footer">
              <Button variant="secondary" type="button" onClick={closeModal}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Guardar Lead
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
