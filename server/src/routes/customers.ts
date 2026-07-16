import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncHandler } from '../middleware/error'

const router = Router()

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        lead: { select: { id: true, name: true, status: true, assignedTo: { select: { id: true, name: true } } } },
        _count: { select: { orders: true } },
      },
    })
    res.json(customers)
  })
)

export default router
