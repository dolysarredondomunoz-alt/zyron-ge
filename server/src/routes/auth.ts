import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma'
import { env } from '../config/env'
import authMiddleware, { AuthRequest } from '../middleware/auth'
import { asyncHandler } from '../middleware/error'
import validate from '../middleware/validate'
import { loginSchema, profileSchema } from '../validation/schemas'

const router = Router()

const profileSelect = { id: true, email: true, name: true, phone: true, role: true } as const

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      })
    }

    const validPassword = await bcrypt.compare(password, user.password)

    if (!validPassword) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
      })
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      env.jwtSecret,
      { expiresIn: '8h' }
    )

    // Nunca devolver el hash de contraseña ni otros datos sensibles
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  })
)

router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: profileSelect,
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    res.json(user)
  })
)

router.put(
  '/me',
  authMiddleware,
  validate(profileSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: req.body.name ?? undefined,
        phone: req.body.phone ?? undefined,
      },
      select: profileSelect,
    })

    res.json(user)
  })
)

export default router
