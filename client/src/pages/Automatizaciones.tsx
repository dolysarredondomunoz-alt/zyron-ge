import { useEffect, useState } from 'react'
import { Badge, Button, Card, EmptyState, Loading } from '../ui'
import { api } from '../services/api'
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

export default function Automatizaciones() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setError(null)
    try {
      const response = await api.get<FollowUp[]>('/follow-ups')
      setFollowUps(response.data)
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar las automatizaciones')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const toggle = async (followUp: FollowUp) => {
    try {
      await api.put(`/follow-ups/${followUp.id}`, { active: !followUp.active })
      await load()
    } catch (err) {
      console.error(err)
      setError('No fue posible actualizar la regla')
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
          <p className="page-eyebrow">Automatización</p>
          <h1>Automatizaciones</h1>
          <p className="page-copy">Reglas de seguimiento automático que el motor de Zyron ejecuta por ti.</p>
        </div>
      </div>

      <Card className="dashboard-panel">
        <h3 className="dashboard-panel__title">Motor de seguimiento automático</h3>
        <p className="dashboard-muted">
          Cada minuto el servidor revisa los seguimientos activos vencidos: registra la actividad en el lead,
          envía el mensaje a su conversación abierta (si existe) y reprograma la regla según su cadencia,
          o la marca como completada si era de una sola vez. Programa nuevas reglas desde la Agenda.
        </p>
      </Card>

      {error ? <div className="field-error">{error}</div> : null}

      {followUps.length === 0 ? (
        <EmptyState
          title="Sin reglas configuradas"
          description="Crea un seguimiento desde la Agenda y aparecerá aquí como regla del motor automático."
        />
      ) : (
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Reglas ({followUps.length})</h3>
          <ul className="dashboard-list">
            {followUps.map((item) => (
              <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span>
                  <Badge>{item.active ? 'Activa' : 'Pausada'}</Badge>{' '}
                  {item.lead?.name ?? 'Sin lead'} ({leadStatusLabel(item.lead?.status)}) · "{item.template}" ·{' '}
                  {item.cadence?.intervalDays
                    ? `cada ${item.cadence.intervalDays} día${item.cadence.intervalDays === 1 ? '' : 's'}`
                    : 'una vez'}{' '}
                  · próxima: {formatDateTime(item.nextAt)} · {item.attempts} envío{item.attempts === 1 ? '' : 's'}
                </span>
                <Button variant="secondary" onClick={() => toggle(item)}>
                  {item.active ? 'Pausar' : 'Reactivar'}
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
