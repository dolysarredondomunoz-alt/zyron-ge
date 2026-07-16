import { useEffect, useState } from 'react'
import { Card, EmptyState, Loading, Table } from '../ui'
import { api } from '../services/api'
import { formatDate, leadStatusLabel } from '../utils/labels'

type Customer = {
  id: string
  name: string | null
  phone: string | null
  email: string | null
  createdAt: string
  lead?: {
    id: string
    name: string | null
    status: string
    assignedTo?: { id: string; name: string | null } | null
  } | null
  _count?: { orders: number }
}

export default function Clientes() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<Customer[]>('/customers')
        setCustomers(response.data)
      } catch (err) {
        console.error(err)
        setError('No fue posible cargar los clientes')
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

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Relaciones</p>
          <h1>Clientes</h1>
          <p className="page-copy">Cuentas convertidas desde el pipeline de leads, con su asesor y sus pedidos.</p>
        </div>
      </div>

      {error ? (
        <EmptyState title="Error" description={error} />
      ) : customers.length === 0 ? (
        <EmptyState
          title="Aún no hay clientes"
          description="Convierte un lead desde el Kanban de Leads para crear tu primer cliente."
        />
      ) : (
        <Card className="dashboard-panel">
          <h3 className="dashboard-panel__title">{customers.length} cliente{customers.length === 1 ? '' : 's'}</h3>
          <Table
            headers={['Cliente', 'Contacto', 'Lead de origen', 'Asesor', 'Pedidos', 'Creado']}
            rows={customers.map((customer) => [
              customer.name ?? 'Sin nombre',
              customer.email || customer.phone || 'Sin contacto',
              customer.lead ? `${customer.lead.name ?? 'Lead'} · ${leadStatusLabel(customer.lead.status)}` : 'Directo',
              customer.lead?.assignedTo?.name ?? 'Sin asignar',
              String(customer._count?.orders ?? 0),
              formatDate(customer.createdAt),
            ])}
          />
        </Card>
      )}
    </div>
  )
}
