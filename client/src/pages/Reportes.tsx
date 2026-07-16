import { useEffect, useState } from 'react'
import { Card, EmptyState, Loading, StatCard } from '../ui'
import { api } from '../services/api'

type ReportsSummary = {
  totals: {
    leads: number
    customers: number
    followUpsActive: number
    followUpsOverdue: number
    conversationsOpen: number
    conversationsTotal: number
  }
  conversionRate: number
  funnel: Array<{ stage: string; count: number }>
  leadsByAdvisor: Array<{ advisorId: string | null; advisorName: string; count: number }>
  growth: Array<{ date: string; count: number }>
}

export default function Reportes() {
  const [data, setData] = useState<ReportsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<ReportsSummary>('/reports/summary')
        setData(response.data)
      } catch (err) {
        console.error(err)
        setError('No fue posible cargar los reportes')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  if (loading) {
    return (
      <div className="page-shell">
        <Card className="dashboard-panel"><Loading /></Card>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="page-shell">
        <EmptyState title="Reportes no disponibles" description={error ?? 'No hay datos para mostrar.'} />
      </div>
    )
  }

  const stats = [
    { label: 'Leads totales', value: String(data.totals.leads), accent: '#7dd3fc' },
    { label: 'Clientes', value: String(data.totals.customers), accent: '#34d399' },
    { label: 'Tasa de conversión', value: `${data.conversionRate}%`, accent: '#f59e0b' },
    { label: 'Seguimientos activos', value: String(data.totals.followUpsActive), accent: '#c084fc' },
    { label: 'Seguimientos vencidos', value: String(data.totals.followUpsOverdue), accent: '#fb7185' },
    { label: 'Conversaciones abiertas', value: `${data.totals.conversationsOpen} / ${data.totals.conversationsTotal}`, accent: '#f472b6' },
  ]

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Insights</p>
          <h1>Reportes</h1>
          <p className="page-copy">Métricas comerciales calculadas en tiempo real desde la base de datos.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {stats.map((item) => (
          <StatCard key={item.label} label={item.label} value={item.value} accent={item.accent} />
        ))}
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Embudo de ventas</h3>
          <div className="dashboard-funnel-list">
            {data.funnel.map((item) => (
              <div key={item.stage} className="dashboard-funnel-item">
                <span>{item.stage}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </Card>

        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Leads por asesor</h3>
          {data.leadsByAdvisor.length > 0 ? (
            <ul className="dashboard-list">
              {data.leadsByAdvisor.map((item) => (
                <li key={item.advisorId ?? 'none'}>
                  {item.advisorName} · {item.count} lead{item.count === 1 ? '' : 's'}
                </li>
              ))}
            </ul>
          ) : (
            <p className="dashboard-muted">Aún no hay leads registrados.</p>
          )}
        </Card>
      </div>

      <Card className="dashboard-panel">
        <h3 className="dashboard-panel__title">Nuevos leads (últimos 30 días)</h3>
        <div className="dashboard-chart-list">
          {data.growth.length > 0 ? (
            data.growth.map((item) => (
              <div key={item.date} className="dashboard-chart-item">
                <span>{item.date}</span>
                <div className="dashboard-chart-bar" style={{ width: `${Math.max(12, item.count * 16)}px` }} />
                <strong>{item.count}</strong>
              </div>
            ))
          ) : (
            <p className="dashboard-muted">Sin registros en los últimos 30 días.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
