import { Router } from 'express'
import prisma from '../lib/prisma'
import { recommendProducts } from '../lib/ai'
import { asyncHandler } from '../middleware/error'

const router = Router()

// Recomendaciones automáticas de productos para los leads activos del pipeline
router.get(
  '/recommendations',
  asyncHandler(async (_req, res) => {
    const [leads, products] = await Promise.all([
      prisma.lead.findMany({
        where: { status: { notIn: ['CLIENT', 'LOST'] } },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        take: 12,
        include: {
          conversations: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: { messages: { orderBy: { createdAt: 'desc' }, take: 5 } },
          },
        },
      }),
      prisma.product.findMany({ where: { active: true } }),
    ])

    const recommendations = leads.map((lead) => {
      const recentMessages = (lead.conversations[0]?.messages ?? [])
        .filter((message) => message.sender !== 'AI')
        .map((message) => message.content)

      return {
        lead: {
          id: lead.id,
          name: lead.name,
          status: lead.status,
          priority: lead.priority,
        },
        products: recommendProducts(lead, recentMessages, products),
      }
    })

    res.json({ recommendations })
  })
)

export default router
