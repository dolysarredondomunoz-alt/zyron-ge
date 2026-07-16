import { useEffect, useState } from 'react'
import { Badge, Button, Card, EmptyState, Loading, Modal, Select, Textarea } from '../ui'
import { api, getFieldErrors } from '../services/api'
import { CHANNEL_LABELS, formatDateTime, leadStatusLabel } from '../utils/labels'

type ConversationSummary = {
  id: string
  channel: string
  status: string
  lead?: { id: string; name: string | null; status: string } | null
  lastMessage?: { content: string; sender: string; createdAt: string } | null
  messageCount: number
  lastMessageAt: string | null
  createdAt: string
}

type Message = {
  id: string
  sender: 'AI' | 'USER' | 'AGENT'
  content: string
  createdAt: string
}

type ConversationDetail = {
  id: string
  channel: string
  status: string
  lead?: { id: string; name: string | null; status: string; notes: string | null } | null
  messages: Message[]
}

type LeadOption = {
  id: string
  name: string | null
}

const SENDER_LABELS: Record<string, string> = {
  AI: 'Zyron AI',
  USER: 'Lead',
  AGENT: 'Asesor',
}

const initialNewConversation = {
  leadId: '',
  channel: 'web',
  content: '',
}

export default function Chat() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<ConversationDetail | null>(null)
  const [leads, setLeads] = useState<LeadOption[]>([])
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [aiThinking, setAiThinking] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [newConversation, setNewConversation] = useState(initialNewConversation)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const loadConversations = async () => {
    try {
      const response = await api.get<ConversationSummary[]>('/conversations')
      setConversations(response.data)
      return response.data
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar las conversaciones')
      return []
    }
  }

  const loadDetail = async (id: string) => {
    setDetailLoading(true)
    try {
      const response = await api.get<ConversationDetail>(`/conversations/${id}`)
      setDetail(response.data)
    } catch (err) {
      console.error(err)
      setError('No fue posible cargar la conversación')
    } finally {
      setDetailLoading(false)
    }
  }

  useEffect(() => {
    const init = async () => {
      const [list] = await Promise.all([
        loadConversations(),
        api
          .get<LeadOption[]>('/leads')
          .then((response) => setLeads(response.data))
          .catch((err) => console.error(err)),
      ])
      if (list.length > 0) {
        setSelectedId(list[0].id)
      }
      setLoading(false)
    }
    void init()
  }, [])

  useEffect(() => {
    if (selectedId) {
      void loadDetail(selectedId)
    } else {
      setDetail(null)
    }
  }, [selectedId])

  const handleSend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedId || !draft.trim() || sending) return

    setSending(true)
    try {
      await api.post(`/conversations/${selectedId}/messages`, { content: draft.trim() })
      setDraft('')
      await Promise.all([loadDetail(selectedId), loadConversations()])
    } catch (err) {
      console.error(err)
      setError('No fue posible enviar el mensaje')
    } finally {
      setSending(false)
    }
  }

  const handleAiReply = async () => {
    if (!selectedId || aiThinking) return
    setAiThinking(true)
    try {
      await api.post(`/conversations/${selectedId}/ai-reply`, {})
      await Promise.all([loadDetail(selectedId), loadConversations()])
    } catch (err) {
      console.error(err)
      setError('No fue posible generar la respuesta de Zyron AI')
    } finally {
      setAiThinking(false)
    }
  }

  const closeModal = () => {
    setModalOpen(false)
    setNewConversation(initialNewConversation)
    setFieldErrors({})
  }

  const handleNewChange = (event: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setNewConversation((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const copy = { ...prev }
      delete copy[name]
      return copy
    })
  }

  const handleCreateConversation = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      const response = await api.post('/conversations', {
        leadId: newConversation.leadId,
        channel: newConversation.channel,
        content: newConversation.content || null,
      })
      closeModal()
      const list = await loadConversations()
      const createdId = response.data?.id ?? list[0]?.id ?? null
      setSelectedId(createdId)
    } catch (err) {
      console.error(err)
      const mapped = getFieldErrors(err)
      if (mapped) {
        setFieldErrors(mapped)
        return
      }
      setError('No fue posible crear la conversación')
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
          <p className="page-eyebrow">Conversaciones</p>
          <h1>Chat</h1>
          <p className="page-copy">Historial de conversaciones por lead, con respuestas asistidas por Zyron AI.</p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>Nueva conversación</Button>
      </div>

      {error ? <div className="field-error">{error}</div> : null}

      {conversations.length === 0 ? (
        <EmptyState
          title="Sin conversaciones"
          description="Crea la primera conversación con un lead para empezar a chatear."
        />
      ) : (
        <div className="chat-layout">
          <Card className="dashboard-panel chat-list">
            <h3 className="dashboard-panel__title">Bandeja</h3>
            <div className="chat-list__items">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  className={`chat-list-item${conversation.id === selectedId ? ' chat-list-item--active' : ''}`}
                  onClick={() => setSelectedId(conversation.id)}
                >
                  <div className="chat-list-item__top">
                    <strong>{conversation.lead?.name ?? 'Lead sin nombre'}</strong>
                    <Badge>{CHANNEL_LABELS[conversation.channel] ?? conversation.channel}</Badge>
                  </div>
                  <span className="chat-list-item__preview">
                    {conversation.lastMessage
                      ? `${SENDER_LABELS[conversation.lastMessage.sender] ?? conversation.lastMessage.sender}: ${conversation.lastMessage.content}`
                      : 'Sin mensajes'}
                  </span>
                  <span className="chat-list-item__meta">
                    {conversation.messageCount} mensaje{conversation.messageCount === 1 ? '' : 's'} · {formatDateTime(conversation.lastMessageAt ?? conversation.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="dashboard-panel chat-thread">
            {detailLoading || !detail ? (
              <Loading />
            ) : (
              <>
                <div className="chat-thread__header">
                  <div>
                    <h3 className="dashboard-panel__title">{detail.lead?.name ?? 'Lead sin nombre'}</h3>
                    <p className="dashboard-muted">
                      {leadStatusLabel(detail.lead?.status)} · {CHANNEL_LABELS[detail.channel] ?? detail.channel} · {detail.status}
                    </p>
                  </div>
                  <Button variant="secondary" onClick={handleAiReply} disabled={aiThinking}>
                    {aiThinking ? 'Generando…' : 'Responder con Zyron AI'}
                  </Button>
                </div>

                <div className="chat-messages">
                  {detail.messages.map((message) => (
                    <div key={message.id} className={`chat-message chat-message--${message.sender.toLowerCase()}`}>
                      <div className="chat-message__sender">{SENDER_LABELS[message.sender] ?? message.sender}</div>
                      <div className="chat-message__content">{message.content}</div>
                      <div className="chat-message__time">{formatDateTime(message.createdAt)}</div>
                    </div>
                  ))}
                </div>

                <form className="chat-composer" onSubmit={handleSend}>
                  <textarea
                    className="zyron-input__control chat-composer__input"
                    placeholder="Escribe tu respuesta como asesor…"
                    rows={2}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <Button variant="primary" type="submit" disabled={sending || !draft.trim()}>
                    {sending ? 'Enviando…' : 'Enviar'}
                  </Button>
                </form>
              </>
            )}
          </Card>
        </div>
      )}

      {modalOpen ? (
        <Modal title="Nueva conversación" onClose={closeModal}>
          <form className="lead-form" onSubmit={handleCreateConversation}>
            <div className="lead-form-grid">
              <Select
                id="conversation-lead"
                name="leadId"
                label="Lead"
                value={newConversation.leadId}
                onChange={handleNewChange}
                options={[
                  { value: '', label: 'Selecciona un lead' },
                  ...leads.map((lead) => ({ value: lead.id, label: lead.name ?? 'Lead sin nombre' })),
                ]}
              />
              {fieldErrors.leadId ? <div className="field-error">{fieldErrors.leadId}</div> : null}
              <Select
                id="conversation-channel"
                name="channel"
                label="Canal"
                value={newConversation.channel}
                onChange={handleNewChange}
                options={Object.entries(CHANNEL_LABELS).map(([value, label]) => ({ value, label }))}
              />
            </div>
            <Textarea
              id="conversation-content"
              name="content"
              label="Primer mensaje del lead"
              placeholder="Ej. Hola, quiero información sobre sus productos de energía"
              rows={3}
              value={newConversation.content}
              onChange={handleNewChange}
            />
            <div className="lead-form-footer">
              <Button variant="secondary" type="button" onClick={closeModal}>Cancelar</Button>
              <Button variant="primary" type="submit">Crear conversación</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  )
}
