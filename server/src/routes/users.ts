import { Router } from 'express'
import bcrypt from 'bcrypt'
import prisma from '../lib/prisma'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { userCreateSchema } from '../validation/schemas'

const router = Router()

// Selección sanitizada: nunca exponer el hash de contraseña
const userSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  sponsor: { select: { id: true, name: true } },
  _count: { select: { leads: true, convertedLeads: true } },
} as const

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: userSelect,
    })
    res.json(users)
  })
)

router.post(
  '/',
  validate(userCreateSchema),
  asyncHandler(async (req, res) => {
    const passwordHash = await bcrypt.hash(req.body.password, 10)

    const user = await prisma.user.create({
      data: {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone ?? null,
        password: passwordHash,
        role: req.body.role ?? 'ADVISOR',
        sponsorId: req.body.sponsorId || null,
      },
      select: userSelect,
    })

    res.status(201).json(user)
  })
)

export default router
