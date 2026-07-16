// Etiquetas y formatos compartidos entre páginas

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: 'Nuevo',
  CONTACTED: 'Contactado',
  INTERESTED: 'Interesado',
  NEGOTIATION: 'Negociación',
  CLIENT: 'Cliente',
  LOST: 'Perdido',
}

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrador',
  LEADER: 'Líder',
  ADVISOR: 'Asesor',
}

export const CHANNEL_LABELS: Record<string, string> = {
  web: 'Web',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  telefono: 'Teléfono',
}

export function leadStatusLabel(status?: string | null): string {
  if (!status) return 'Sin estado'
  return LEAD_STATUS_LABELS[status] ?? status
}

export function roleLabel(role?: string | null): string {
  if (!role) return 'Sin rol'
  return ROLE_LABELS[role] ?? role
}

export function formatDate(value?: string | null): string {
  if (!value) return '-'
  return new Date(value).toLocaleDateString()
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '-'
  return new Date(value).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
}
