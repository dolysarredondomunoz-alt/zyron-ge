import { $Enums } from '@prisma/client'
import prisma from './prisma'

export const LEAD_STATUSES: $Enums.LeadStatus[] = ['NEW', 'CONTACTED', 'INTERESTED', 'NEGOTIATION', 'CLIENT', 'LOST']

export const LEAD_STATUS_LABELS: Record<$Enums.LeadStatus, string> = {
  NEW: 'Nuevo',
  CONTACTED: 'Contactado',
  INTERESTED: 'Interesado',
  NEGOTIATION: 'Negociación',
  CLIENT: 'Cliente',
  LOST: 'Perdido',
}

export type LeadStatusCounts = Record<$Enums.LeadStatus, number>

// Conteo de leads por estado con una sola consulta agregada (evita cargar la tabla completa)
export async function leadStatusCounts(): Promise<LeadStatusCounts> {
  const grouped = await prisma.lead.groupBy({ by: ['status'], _count: { _all: true } })
  const counts = Object.fromEntries(LEAD_STATUSES.map((status) => [status, 0])) as LeadStatusCounts
  grouped.forEach((group) => {
    counts[group.status] = group._count._all
  })
  return counts
}

export function totalFromCounts(counts: LeadStatusCounts): number {
  return LEAD_STATUSES.reduce((sum, status) => sum + counts[status], 0)
}

export function conversionRateFromCounts(counts: LeadStatusCounts): number {
  const total = totalFromCounts(counts)
  return total > 0 ? Math.round((counts.CLIENT / total) * 100) : 0
}

export function funnelFromCounts(counts: LeadStatusCounts, useLabels = true) {
  return LEAD_STATUSES.map((status) => ({
    stage: useLabels ? LEAD_STATUS_LABELS[status] : status,
    count: counts[status],
  }))
}

export function buildTrend(series: Array<{ createdAt: Date }>) {
  const counts = new Map<string, number>()
  series.forEach((item) => {
    const key = item.createdAt.toISOString().slice(0, 10)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  })
  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }))
}
