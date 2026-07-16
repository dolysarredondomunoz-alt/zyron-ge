import { useEffect, useState } from 'react'
import { Badge, Card, EmptyState, Loading } from '../ui'
import { api } from '../services/api'
import { leadStatusLabel } from '../utils/labels'

type Recommendation = {
  lead: { id: string; name: string | null; status: string; priority: number }
  products: Array<{ productId: string; sku: string; name: string; price: number; reason: string }>
}

export default function IA() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<{ recommendations: Recommendation[] }>('/ai/recommendations')
        setRecommendations(response.data.recommendations)
      } catch (err) {
        console.error(err)
        setError('No fue posible cargar las recomendaciones')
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
          <p className="page-eyebrow">Inteligencia</p>
          <h1>Zyron AI</h1>
          <p className="page-copy">Recomendación automática de productos para los leads activos del pipeline.</p>
        </div>
      </div>

      <Card className="dashboard-panel">
        <h3 className="dashboard-panel__title">Cómo funciona</h3>
        <p className="dashboard-muted">
          Zyron AI cruza las notas y los mensajes recientes de cada lead con el catálogo de productos activos,
          y prioriza a los leads en estado Interesado o Negociación. Usa estas sugerencias en el Chat con el
          botón "Responder con Zyron AI".
        </p>
      </Card>

      {error ? (
        <EmptyState title="Error" description={error} />
      ) : recommendations.length === 0 ? (
        <EmptyState
          title="Sin leads activos"
          description="Cuando existan leads en el pipeline, aquí verás qué productos recomendarles."
        />
      ) : (
        <div className="page-grid">
          {recommendations.map((item) => (
            <Card key={item.lead.id} className="dashboard-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <h3 className="dashboard-panel__title">{item.lead.name ?? 'Lead sin nombre'}</h3>
                <Badge>{leadStatusLabel(item.lead.status)}</Badge>
              </div>
              <p className="dashboard-muted">Prioridad: {item.lead.priority}</p>
              {item.products.length > 0 ? (
                <ul className="dashboard-list">
                  {item.products.map((product) => (
                    <li key={product.productId}>
                      <strong>{product.name}</strong> (${product.price.toFixed(2)}) — {product.reason}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dashboard-muted">No hay productos activos en el catálogo para recomendar.</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
