import React, { useEffect, useMemo, useState } from 'react'
import { Card, EmptyState, Loading, StatCard } from '../ui'
import { api } from '../services/api'

interface DashboardPayload {
  kpis: {
    leadsTotal: number
    leadsNewToday: number
    customers: number
    activeTeam: number
    conversations: number
    pendingFollowUps: number
  }
  charts: {
    conversionRate: number
    growth: Array<{ date: string; count: number }>
    funnel: Array<{ stage: string; count: number }>
  }
  recentActivity: {
    recentLeads: Array<{ id: string; name: string | null; status: string; createdAt: string; assignedTo?: { name: string | null } | null }>
    recentCustomers: Array<{ id: string; name: string | null; email: string | null; createdAt: string }>
    recentConversations: Array<{ id: string; status: string; createdAt: string; lead?: { name: string | null } | null }>
    recentFollowUps: Array<{ id: string; nextAt: string; active: boolean; lead?: { name: string | null } | null }>
  }
  alerts: {
    leadsWithoutFollowUp: Array<{ id: string; name: string | null; status: string; createdAt: string }>
    overdueFollowUps: Array<{ id: string; nextAt: string; lead?: { name: string | null } | null }>
    pendingConversations: Array<{ id: string; status: string; lead?: { name: string | null } | null }>
  }
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboard = async () => {
    try {
      setError(null)
      const response = await api.get<DashboardPayload>('/dashboard/overview')
      setData(response.data)
    } catch (err) {
      setError('No fue posible cargar el panel en este momento.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
    const timer = window.setInterval(() => {
      void loadDashboard()
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])

  const kpiCards = useMemo(() => {
    if (!data) return []
    return [
      { label: 'Leads totales', value: data.kpis.leadsTotal.toString(), accent: '#7dd3fc' },
      { label: 'Leads nuevos hoy', value: data.kpis.leadsNewToday.toString(), accent: '#34d399' },
      { label: 'Clientes', value: data.kpis.customers.toString(), accent: '#f59e0b' },
      { label: 'Equipo activo', value: data.kpis.activeTeam.toString(), accent: '#c084fc' },
      { label: 'Conversaciones', value: data.kpis.conversations.toString(), accent: '#fb7185' },
      { label: 'Seguimientos pendientes', value: data.kpis.pendingFollowUps.toString(), accent: '#f472b6' },
    ]
  }, [data])

  if (loading) {
    return (
      <div className="dashboard-shell">
        <div className="dashboard-header">
          <div className="dashboard-header__content">
            <p className="dashboard-eyebrow">Dashboard inteligente</p>
            <h1>Sincronizando datos reales…</h1>
            <p className="dashboard-intro">Estamos cargando KPIs, actividad reciente y alertas desde PostgreSQL.</p>
          </div>
        </div>
        <div className="dashboard-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="dashboard-skeleton-card">
              <Loading />
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="dashboard-shell">
        <EmptyState title="No hay datos disponibles" description={error ?? 'El panel aún no pudo cargar información.'} />
      </div>
    )
  }

  return (
    <div className="dashboard-shell">
      <div className="dashboard-header">
        <div className="dashboard-header__content">
          <p className="dashboard-eyebrow">Dashboard inteligente</p>
          <h1>Centro de control Zyron GE</h1>
          <p className="dashboard-intro">Seguimiento en tiempo real de leads, clientes, conversaciones y activación del equipo.</p>
        </div>
        <div className="dashboard-header__status">
          <div className="dashboard-header-card">
            <strong>Tasa de conversión</strong>
            <span>{data.charts.conversionRate}%</span>
          </div>
          <div className="dashboard-header-card">
            <strong>Última actualización</strong>
            <span>Auto-refresh cada 30s</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {kpiCards.map((item) => (
          <StatCard key={item.label} label={item.label} value={item.value} accent={item.accent} />
        ))}
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Embudo de ventas</h3>
          <div className="dashboard-funnel-list">
            {data.charts.funnel.map((item) => (
              <div key={item.stage} className="dashboard-funnel-item">
                <span>{item.stage}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </Card>

        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Crecimiento semanal</h3>
          <div className="dashboard-chart-list">
            {data.charts.growth.length > 0 ? data.charts.growth.map((item) => (
              <div key={item.date} className="dashboard-chart-item">
                <span>{item.date}</span>
                <div className="dashboard-chart-bar" style={{ width: `${Math.max(12, item.count * 16)}px` }} />
                <strong>{item.count}</strong>
              </div>
            )) : <p className="dashboard-muted">Sin actividad reciente en las últimas jornadas.</p>}
          </div>
        </Card>
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Actividad reciente</h3>
          <div className="dashboard-stack">
            <div>
              <h4 className="dashboard-section-title">Últimos leads</h4>
              <ul className="dashboard-list">
                {data.recentActivity.recentLeads.map((lead) => (
                  <li key={lead.id}>{lead.name ?? 'Sin nombre'} · {lead.status}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="dashboard-section-title">Últimos clientes</h4>
              <ul className="dashboard-list">
                {data.recentActivity.recentCustomers.map((customer) => (
                  <li key={customer.id}>{customer.name ?? customer.email ?? 'Cliente sin nombre'}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="dashboard-section-title">Últimas conversaciones</h4>
              <ul className="dashboard-list">
                {data.recentActivity.recentConversations.map((conversation) => (
                  <li key={conversation.id}>{conversation.lead?.name ?? 'Lead sin nombre'} · {conversation.status}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="dashboard-section-title">Últimos seguimientos</h4>
              <ul className="dashboard-list">
                {data.recentActivity.recentFollowUps.map((followUp) => (
                  <li key={followUp.id}>{followUp.lead?.name ?? 'Sin lead'} · {new Date(followUp.nextAt).toLocaleDateString()}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Alertas</h3>
          <div className="dashboard-stack">
            <div>
              <h4 className="dashboard-section-title">Leads sin seguimiento</h4>
              <ul className="dashboard-list">
                {data.alerts.leadsWithoutFollowUp.length > 0 ? data.alerts.leadsWithoutFollowUp.map((lead) => (
                  <li key={lead.id}>{lead.name ?? 'Sin nombre'} · {lead.status}</li>
                )) : <li className="dashboard-muted">Sin alertas en este momento.</li>}
              </ul>
            </div>
            <div>
              <h4 className="dashboard-section-title">Seguimientos vencidos</h4>
              <ul className="dashboard-list">
                {data.alerts.overdueFollowUps.length > 0 ? data.alerts.overdueFollowUps.map((item) => (
                  <li key={item.id}>{item.lead?.name ?? 'Sin lead'} · {new Date(item.nextAt).toLocaleDateString()}</li>
                )) : <li className="dashboard-muted">No hay seguimientos vencidos.</li>}
              </ul>
            </div>
            <div>
              <h4 className="dashboard-section-title">Conversaciones pendientes</h4>
              <ul className="dashboard-list">
                {data.alerts.pendingConversations.length > 0 ? data.alerts.pendingConversations.map((item) => (
                  <li key={item.id}>{item.lead?.name ?? 'Sin lead'} · {item.status}</li>
                )) : <li className="dashboard-muted">No hay conversaciones abiertas.</li>}
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
