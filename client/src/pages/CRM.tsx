import React, { useEffect, useMemo, useState } from 'react'
import { Card, EmptyState, Loading, StatCard } from '../ui'
import { api } from '../services/api'

interface CRMData {
  overview: { leads: number; customers: number; followUps: number; conversations: number; activeTeam: number }
  leads: Array<{ id: string; name: string | null; status: string; priority: number; notes: string | null; createdAt: string; assignedTo?: { name: string | null } | null }>
  customers: Array<{ id: string; name: string | null; email: string | null; createdAt: string; lead?: { name: string | null; status: string } | null }>
  team: Array<{ id: string; name: string; memberships: Array<{ user: { id: string; name: string | null; role: string } }> }>
  followUps: Array<{ id: string; nextAt: string; active: boolean; lead?: { name: string | null; status: string } | null }>
  conversations: Array<{ id: string; channel: string; status: string; createdAt: string; lead?: { name: string | null } | null; messages: Array<{ content: string }> }>
  users: Array<{ id: string; name: string | null; role: string; email: string | null }>
  reports: { conversionRate: number; leadFunnel: Array<{ stage: string; count: number }> }
  automations: Array<{ id: string; name: string; trigger: string; status: string }>
  ai: { summary: string; recommendations: string[] }
  config: { profile: { name: string; role: string; email: string } }
}

export default function CRM() {
  const [data, setData] = useState<CRMData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      setError(null)
      const response = await api.get<CRMData>('/crm/overview')
      setData(response.data)
    } catch (err) {
      setError('No fue posible cargar el CRM.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    const interval = window.setInterval(() => {
      void load()
    }, 30000)
    return () => window.clearInterval(interval)
  }, [])

  const kpis = useMemo(() => {
    if (!data) return []
    return [
      { label: 'Leads', value: data.overview.leads.toString(), accent: '#7dd3fc' },
      { label: 'Clientes', value: data.overview.customers.toString(), accent: '#34d399' },
      { label: 'Seguimientos', value: data.overview.followUps.toString(), accent: '#f59e0b' },
      { label: 'Conversaciones', value: data.overview.conversations.toString(), accent: '#fb7185' },
    ]
  }, [data])

  if (loading) {
    return (
      <div className="dashboard-shell">
        <div className="dashboard-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="dashboard-skeleton-card"><Loading /></Card>
          ))}
        </div>
      </div>
    )
  }

  if (error || !data) {
    return <EmptyState title="CRM sin datos" description={error ?? 'El CRM aún no puede cargar información.'} />
  }

  return (
    <div className="dashboard-shell">
      <div className="dashboard-header">
        <div className="dashboard-header__content">
          <p className="dashboard-eyebrow">CRM Inteligente</p>
          <h1>Gestión comercial y duplicación</h1>
          <p className="dashboard-intro">Leads, clientes, equipo, conversaciones, seguimientos y automatizaciones operando con datos reales.</p>
        </div>
        <div className="dashboard-header__status">
          <div className="dashboard-header-card">
            <strong>Conversión</strong>
            <span>{data.reports.conversionRate}%</span>
          </div>
          <div className="dashboard-header-card">
            <strong>Equipo activo</strong>
            <span>{data.overview.activeTeam}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {kpis.map((item) => (
          <StatCard key={item.label} label={item.label} value={item.value} accent={item.accent} />
        ))}
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Leads premium</h3>
          <ul className="dashboard-list">
            {data.leads.slice(0, 8).map((lead) => (
              <li key={lead.id}>{lead.name ?? 'Sin nombre'} · {lead.status} · {lead.assignedTo?.name ?? 'Sin asignar'}</li>
            ))}
          </ul>
        </Card>
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Embudo de CRM</h3>
          <div className="dashboard-funnel-list">
            {data.reports.leadFunnel.map((item) => (
              <div key={item.stage} className="dashboard-funnel-item">
                <span>{item.stage}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Clientes</h3>
          <ul className="dashboard-list">
            {data.customers.slice(0, 8).map((customer) => (
              <li key={customer.id}>{customer.name ?? customer.email ?? 'Cliente'} · {customer.lead?.status ?? 'Sin estado'}</li>
            ))}
          </ul>
        </Card>
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Equipo y patrocinio</h3>
          <ul className="dashboard-list">
            {data.team.slice(0, 6).map((team) => (
              <li key={team.id}>{team.name} · {team.memberships.length} miembros</li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Seguimientos</h3>
          <ul className="dashboard-list">
            {data.followUps.slice(0, 6).map((item) => (
              <li key={item.id}>{item.lead?.name ?? 'Sin lead'} · {new Date(item.nextAt).toLocaleDateString()}</li>
            ))}
          </ul>
        </Card>
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Conversaciones</h3>
          <ul className="dashboard-list">
            {data.conversations.slice(0, 6).map((item) => (
              <li key={item.id}>{item.lead?.name ?? 'Sin lead'} · {item.status} · {item.messages[0]?.content ?? 'Sin mensajes'}</li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="dashboard-grid dashboard-grid--two">
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Automatizaciones</h3>
          <ul className="dashboard-list">
            {data.automations.map((item) => (
              <li key={item.id}>{item.name} · {item.trigger} · {item.status}</li>
            ))}
          </ul>
        </Card>
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">Zyron AI</h3>
          <p className="dashboard-muted">{data.ai.summary}</p>
          <ul className="dashboard-list">
            {data.ai.recommendations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
