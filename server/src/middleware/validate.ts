import { NextFunction, Request, Response } from 'express'
import { ZodTypeAny } from 'zod'

// Valida req.body contra un esquema Zod. Responde 400 con `issues` (formato de
// zod error.format()), que es lo que el cliente ya espera para errores por campo.
export default function validate(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      return res.status(400).json({ error: 'Datos inválidos', issues: result.error.format() })
    }

    req.body = result.data
    next()
  }
}
