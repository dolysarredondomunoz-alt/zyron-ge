import { $Enums } from '@prisma/client'
import { LeadInput } from '../validation/schemas'

export function normalizeLeadStatus(status: string | null | undefined): $Enums.LeadStatus {
  const normalized = (status ?? 'NEW').toUpperCase()
  const values: $Enums.LeadStatus[] = ['NEW', 'CONTACTED', 'INTERESTED', 'NEGOTIATION', 'CLIENT', 'LOST']
  return values.includes(normalized as $Enums.LeadStatus) ? (normalized as $Enums.LeadStatus) : 'NEW'
}

export const leadInclude = {
  assignedTo: { select: { id: true, name: true, role: true } },
} as const

export function leadCreateData(body: LeadInput) {
  return {
    name: body.name ?? 'Lead sin nombre',
    phone: body.phone ?? null,
    email: body.email || null,
    notes: body.notes ?? null,
    priority: body.priority ?? 0,
    status: normalizeLeadStatus(body.status),
    assignedToId: body.assignedToId ?? null,
  }
}

// Solo toca los campos presentes en el body; en particular, el status solo se
// normaliza si viene en la petición (antes un PUT sin status reseteaba a NEW).
export function leadUpdateData(body: LeadInput) {
  return {
    name: body.name ?? undefined,
    phone: body.phone ?? undefined,
    email: body.email === '' ? null : body.email ?? undefined,
    notes: body.notes ?? undefined,
    priority: body.priority ?? undefined,
    status: body.status != null ? normalizeLeadStatus(body.status) : undefined,
    assignedToId: body.assignedToId ?? undefined,
  }
}
