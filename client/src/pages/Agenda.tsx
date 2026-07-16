import { useEffect, useMemo, useState } from 'react'
import { Badge, Button, Card, EmptyState, Input, Loading, Modal, Select, Textarea } from '../ui'
import { api, getFieldErrors } from '../services/api'
import { formatDateTime, leadStatusLabel } from '../utils/labels'

type FollowUp = {
  id: string
  template: string
  nextAt: string
  attempts: number
  active: boolean
  cadence?: { intervalDays?: number } | null
  lead?: { id: string; name: string | null; status: string } | null
}

type LeadOption = {
  id: string
  name: string | null
}

const initialForm = {
  leadId: '',
  template: '',
  nextAt: '',
  intervalDays: '',
}

export default function Agenda() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [leads, setLeads] = useState<LeadOption[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [formData, setFormData] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const load = async () => {
    setError(null)
    try {
      const [followUpsResponse, leadsResponse] = await Promise.all([
        api.get<FollowUp[]>('/follow-ups'),
        api.get<LeadOption[]>('/leads'),
      ])
      setFollowUps(followUpsResponse.data)
      setLeads(leadsResponse.data)
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar la agenda')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const groups = useMemo(() => {
    const now = new Date()
    const endOfToday = new Date(now)
    endOfToday.setHours(23, 59, 59, 999)

    const active = followUps.filter((item) => item.active)
    return {
      overdue: active.filter((item) => new Date(item.nextAt) < now),
      today: active.filter((item) => {
        const date = new Date(item.nextAt)
        return date >= now && date <= endOfToday
      }),
      upcoming: active.filter((item) => new Date(item.nextAt) > endOfToday),
      done: followUps.filter((item) => !item.active),
    }
  }, [followUps])

  const closeModal = () => {
    setModalOpen(false)
    setFormData(initialForm)
    setFieldErrors({})
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      await api.post('/follow-ups', {
        leadId: formData.leadId,
        template: formData.template || null,
        nextAt: formData.nextAt ? new Date(formData.nextAt).toISOString() : null,
        intervalDays: formData.intervalDays ? Number(formData.intervalDays) : null,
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
      setError('No fue posible crear el seguimiento')
    }
  }

  const markDone = async (followUp: FollowUp) => {
    try {
      await api.put(`/follow-ups/${followUp.id}`, { active: false })
      await load()
    } catch (err) {
      console.error(err)
      setError('No fue posible completar el seguimiento')
    }
  }

  const renderList = (items: FollowUp[], emptyText: string, showDone = true) => {
    if (items.length === 0) {
      return <p className="dashboard-muted">{emptyText}</p>
    }
    return (
      <ul className="dashboard-list">
        {items.map((item) => (
          <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
            <span>
              {formatDateTime(item.nextAt)} · {item.lead?.name ?? 'Sin lead'} ({leadStatusLabel(item.lead?.status)}) · {item.template}
              {item.cadence?.intervalDays ? ` · cada ${item.cadence.intervalDays} día${item.cadence.intervalDays === 1 ? '' : 's'}` : ''}
            </span>
            {showDone ? (
              <Button variant="secondary" onClick={() => markDone(item)}>Completar</Button>
            ) : null}
          </li>
        ))}
      </ul>
    )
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
          <p className="page-eyebrow">Calendario</p>
          <h1>Agenda</h1>
          <p className="page-copy">Seguimientos programados por lead: vencidos, de hoy y próximos.</p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>Nuevo seguimiento</Button>
      </div>

      {error ? <div className="field-error">{error}</div> : null}

      {followUps.length === 0 ? (
        <EmptyState title="Agenda vacía" description="Programa un seguimiento para un lead y aparecerá aquí." />
      ) : (
        <div className="page-grid">
          <Card className="dashboard-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="dashboard-panel__title">Vencidos</h3>
              <Badge>{groups.overdue.length}</Badge>
            </div>
            {renderList(groups.overdue, 'No hay seguimientos vencidos.')}
          </Card>
          <Card className="dashboard-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="dashboard-panel__title">Hoy</h3>
              <Badge>{groups.today.length}</Badge>
            </div>
            {renderList(groups.today, 'No hay seguimientos para hoy.')}
          </Card>
          <Card className="dashboard-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="dashboard-panel__title">Próximos</h3>
              <Badge>{groups.upcoming.length}</Badge>
            </div>
            {renderList(groups.upcoming, 'No hay seguimientos programados.')}
          </Card>
          <Card className="dashboard-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="dashboard-panel__title">Completados</h3>
              <Badge>{groups.done.length}</Badge>
            </div>
            {renderList(groups.done, 'Aún no hay seguimientos completados.', false)}
          </Card>
        </div>
      )}

      {modalOpen ? (
        <Modal title="Nuevo seguimiento" onClose={closeModal}>
          <form className="lead-form" onSubmit={handleSubmit}>
            <div className="lead-form-grid">
              <Select
                id="followup-lead"
                name="leadId"
                label="Lead"
                value={formData.leadId}
                onChange={handleChange}
                options={[
                  { value: '', label: 'Selecciona un lead' },
                  ...leads.map((lead) => ({ value: lead.id, label: lead.name ?? 'Lead sin nombre' })),
                ]}
              />
              {fieldErrors.leadId ? <div className="field-error">{fieldErrors.leadId}</div> : null}
              <Input
                id="followup-date"
                name="nextAt"
                label="Fecha y hora"
                type="datetime-local"
                value={formData.nextAt}
                onChange={handleChange}
              />
              {fieldErrors.nextAt ? <div className="field-error">{fieldErrors.nextAt}</div> : null}
              <Select
                id="followup-interval"
                name="intervalDays"
                label="Repetición"
                value={formData.intervalDays}
                onChange={handleChange}
                options={[
                  { value: '', label: 'Una sola vez' },
                  { value: '1', label: 'Cada día' },
                  { value: '3', label: 'Cada 3 días' },
                  { value: '7', label: 'Cada semana' },
                ]}
              />
            </div>
            <Textarea
              id="followup-template"
              name="template"
              label="Mensaje de seguimiento"
              placeholder="Texto que enviará el motor automático al lead"
              rows={4}
              value={formData.template}
              onChange={handleChange}
            />
            {fieldErrors.template ? <div className="field-error">{fieldErrors.template}</div> : null}
            <div className="lead-form-footer">
              <Button variant="secondary" type="button" onClick={closeModal}>Cancelar</Button>
              <Button variant="primary" type="submit">Programar</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
