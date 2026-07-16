import { NextFunction, Request, Response } from 'express'
import { Prisma } from '@prisma/client'

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>

// Envuelve handlers async para que cualquier error llegue al middleware de errores
export function asyncHandler(fn: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next)
  }
}

// Middleware centralizado de manejo de errores (debe registrarse al final en app.ts)
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Ya existe un registro con ese valor único' })
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Registro no encontrado' })
    }
    if (err.code === 'P2003') {
      return res.status(409).json({ error: 'La operación no es posible: hay registros relacionados' })
    }
  }

  // eslint-disable-next-line no-console
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
}
