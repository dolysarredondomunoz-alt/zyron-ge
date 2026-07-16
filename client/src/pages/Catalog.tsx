import { useEffect, useState } from 'react'
import { Badge, Button, Card, EmptyState, Input, Loading, Modal, Textarea } from '../ui'
import { api, getFieldErrors } from '../services/api'
import { formatDate } from '../utils/labels'

type Product = {
  id: string
  sku: string
  name: string
  description: string | null
  price: number
  active: boolean
  createdAt: string
  _count?: { items: number }
}

const initialForm = {
  sku: '',
  name: '',
  description: '',
  price: '',
}

export default function Catalog() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [formData, setFormData] = useState(initialForm)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const load = async () => {
    setError(null)
    try {
      const response = await api.get<Product[]>('/products')
      setProducts(response.data)
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar el catálogo')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setFormData(initialForm)
    setFieldErrors({})
    setModalOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setFormData({
      sku: product.sku,
      name: product.name,
      description: product.description ?? '',
      price: String(product.price),
    })
    setFieldErrors({})
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
    setFormData(initialForm)
    setFieldErrors({})
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    const payload = {
      sku: formData.sku,
      name: formData.name,
      description: formData.description || null,
      price: Number(formData.price),
    }

    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, payload)
      } else {
        await api.post('/products', payload)
      }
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
      setError(status === 409 ? 'Ya existe un producto con ese SKU' : 'No fue posible guardar el producto')
    }
  }

  const toggleActive = async (product: Product) => {
    try {
      await api.put(`/products/${product.id}`, { active: !product.active })
      await load()
    } catch (err) {
      console.error(err)
      setError('No fue posible actualizar el producto')
    }
  }

  const handleDelete = async (product: Product) => {
    if (!confirm(`Eliminar el producto ${product.name}?`)) return
    try {
      await api.delete(`/products/${product.id}`)
      await load()
    } catch (err) {
      console.error(err)
      const status = (err as { response?: { status?: number } })?.response?.status
      setError(
        status === 409
          ? 'El producto tiene ventas asociadas: desactívalo en lugar de eliminarlo'
          : 'No fue posible eliminar el producto'
      )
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
          <p className="page-eyebrow">Productos</p>
          <h1>Catálogo</h1>
          <p className="page-copy">Administra los productos disponibles para recomendar y vender a tus leads.</p>
        </div>
        <Button variant="primary" onClick={openCreate}>Nuevo producto</Button>
      </div>

      {error ? <div className="field-error">{error}</div> : null}

      {products.length === 0 ? (
        <EmptyState title="Catálogo vacío" description="Crea tu primer producto para empezar a recomendarlo a tus leads." />
      ) : (
        <div className="page-grid">
          {products.map((product) => (
            <Card key={product.id} className="dashboard-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h3 className="dashboard-panel__title">{product.name}</h3>
                  <p className="dashboard-muted">SKU: {product.sku}</p>
                </div>
                <Badge>{product.active ? 'Activo' : 'Inactivo'}</Badge>
              </div>
              <p className="dashboard-muted">{product.description || 'Sin descripción'}</p>
              <p style={{ fontSize: '1.4rem', fontWeight: 700 }}>${product.price.toFixed(2)}</p>
              <p className="dashboard-muted">
                {product._count?.items ?? 0} venta{(product._count?.items ?? 0) === 1 ? '' : 's'} · Creado {formatDate(product.createdAt)}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <Button variant="secondary" onClick={() => openEdit(product)}>Editar</Button>
                <Button variant="secondary" onClick={() => toggleActive(product)}>
                  {product.active ? 'Desactivar' : 'Activar'}
                </Button>
                <Button variant="danger" onClick={() => handleDelete(product)}>Eliminar</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {modalOpen ? (
        <Modal title={editing ? 'Editar producto' : 'Nuevo producto'} onClose={closeModal}>
          <form className="lead-form" onSubmit={handleSubmit}>
            <div className="lead-form-grid">
              <Input id="sku" name="sku" label="SKU" placeholder="GANO-004" value={formData.sku} onChange={handleChange} />
              {fieldErrors.sku ? <div className="field-error">{fieldErrors.sku}</div> : null}
              <Input id="name" name="name" label="Nombre" placeholder="Nombre del producto" value={formData.name} onChange={handleChange} />
              {fieldErrors.name ? <div className="field-error">{fieldErrors.name}</div> : null}
              <Input
                id="price"
                name="price"
                label="Precio (USD)"
                type="number"
                step="0.01"
                min="0"
                placeholder="29.90"
                value={formData.price}
                onChange={handleChange}
              />
              {fieldErrors.price ? <div className="field-error">{fieldErrors.price}</div> : null}
            </div>
            <Textarea
              id="description"
              name="description"
              label="Descripción"
              placeholder="Describe el producto (la IA usa este texto para recomendarlo)"
              rows={4}
              value={formData.description}
              onChange={handleChange}
            />
            {fieldErrors.description ? <div className="field-error">{fieldErrors.description}</div> : null}
            <div className="lead-form-footer">
              <Button variant="secondary" type="button" onClick={closeModal}>Cancelar</Button>
              <Button variant="primary" type="submit">Guardar producto</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
