import { $Enums, Product } from '@prisma/client'

// Motor de reglas de "Zyron AI": recomendación de productos y generación de
// respuestas en español a partir del contexto del lead (estado, notas y mensajes).

export type LeadContext = {
  name?: string | null
  status: $Enums.LeadStatus
  notes?: string | null
}

export type ProductRecommendation = {
  productId: string
  sku: string
  name: string
  price: number
  reason: string
}

// Palabras vac\u00edas en espa\u00f1ol que no aportan se\u00f1al de inter\u00e9s
const STOPWORDS = new Set([
  'para', 'con', 'los', 'las', 'del', 'por', 'que', 'una', 'uno', 'unos', 'unas',
  'este', 'esta', 'estos', 'estas', 'mas', 'sus', 'como', 'sin', 'sobre', 'entre',
  'durante', 'tener', 'hola', 'gracias', 'quiero', 'busco', 'algo', 'dia', 'dias',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token))
}

export function recommendProducts(
  lead: LeadContext,
  recentMessages: string[],
  products: Product[],
  limit = 3
): ProductRecommendation[] {
  const contextTokens = new Set([
    ...(lead.notes ? tokenize(lead.notes) : []),
    ...recentMessages.flatMap((message) => tokenize(message)),
  ])

  const scored = products
    .filter((product) => product.active)
    .map((product) => {
      const productTokens = Array.from(new Set(tokenize(`${product.name} ${product.description ?? ''}`)))
      const matches = productTokens.filter((token) => contextTokens.has(token))
      let score = matches.length * 2
      if (lead.status === 'INTERESTED') score += 1
      if (lead.status === 'NEGOTIATION') score += 2
      return { product, score, matches }
    })

  scored.sort((a, b) => b.score - a.score || a.product.price - b.product.price)

  return scored.slice(0, limit).map(({ product, matches }) => ({
    productId: product.id,
    sku: product.sku,
    name: product.name,
    price: product.price,
    reason:
      matches.length > 0
        ? `Coincide con el interés detectado en: ${matches.join(', ')}`
        : 'Producto destacado del catálogo para presentar al lead',
  }))
}

export function generateReply(
  lead: LeadContext,
  lastUserMessage: string | null,
  recommendations: ProductRecommendation[]
): string {
  const firstName = (lead.name ?? '').trim().split(/\s+/)[0] || 'hola'
  const lines: string[] = []

  lines.push(`Hola ${firstName}, soy el asistente de Zyron GE. Gracias por tu mensaje.`)

  if (lastUserMessage) {
    const excerpt = lastUserMessage.length > 80 ? `${lastUserMessage.slice(0, 77)}...` : lastUserMessage
    lines.push(`Sobre "${excerpt}": con gusto te ayudo con opciones concretas.`)
  }

  if (recommendations.length > 0) {
    lines.push('Según lo que nos has contado, te recomiendo:')
    recommendations.forEach((item) => {
      lines.push(`• ${item.name} ($${item.price.toFixed(2)}) — ${item.reason}`)
    })
  }

  if (lead.status === 'NEGOTIATION') {
    lines.push('Veo que estamos cerca de cerrar: puedo prepararte una propuesta formal hoy mismo.')
  } else if (lead.status === 'INTERESTED') {
    lines.push('Si quieres, coordinamos una llamada breve para resolver tus dudas.')
  } else {
    lines.push('¿Te gustaría recibir más información o agendar una llamada con un asesor?')
  }

  return lines.join('\n')
}
