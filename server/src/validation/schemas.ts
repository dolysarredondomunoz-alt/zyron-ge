import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'El correo es obligatorio' })
    .email('Correo inválido'),
  password: z
    .string({ required_error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria'),
})

// Permite cadena vacía (el formulario envía '' cuando el campo queda en blanco)
const optionalEmail = z
  .union([z.string().email('Correo inválido'), z.literal('')])
  .optional()
  .nullable()

export const leadSchema = z.object({
  name: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: optionalEmail,
  notes: z.string().optional().nullable(),
  priority: z.number({ invalid_type_error: 'La prioridad debe ser un número' }).int().optional(),
  status: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
})

export type LeadInput = z.infer<typeof leadSchema>

export const productSchema = z.object({
  sku: z.string({ required_error: 'El SKU es obligatorio' }).trim().min(1, 'El SKU es obligatorio'),
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(1, 'El nombre es obligatorio'),
  description: z.string().optional().nullable(),
  price: z
    .number({ required_error: 'El precio es obligatorio', invalid_type_error: 'El precio debe ser un número' })
    .min(0, 'El precio no puede ser negativo'),
  active: z.boolean().optional(),
})

export const productUpdateSchema = productSchema.partial()

export const userCreateSchema = z.object({
  name: z.string({ required_error: 'El nombre es obligatorio' }).trim().min(1, 'El nombre es obligatorio'),
  email: z.string({ required_error: 'El correo es obligatorio' }).email('Correo inválido'),
  password: z.string({ required_error: 'La contraseña es obligatoria' }).min(6, 'La contraseña debe tener al menos 6 caracteres'),
  phone: z.string().optional().nullable(),
  role: z.enum(['ADMIN', 'LEADER', 'ADVISOR']).optional(),
  sponsorId: z.string().optional().nullable(),
})

export const conversationCreateSchema = z.object({
  leadId: z.string({ required_error: 'El lead es obligatorio' }).min(1, 'El lead es obligatorio'),
  channel: z.string().optional().nullable(),
  content: z.string().optional().nullable(),
})

export const messageSchema = z.object({
  content: z.string({ required_error: 'El mensaje es obligatorio' }).trim().min(1, 'El mensaje no puede estar vacío'),
  sender: z.enum(['AGENT', 'USER']).optional(),
})

export const followUpCreateSchema = z.object({
  leadId: z.string({ required_error: 'El lead es obligatorio' }).min(1, 'El lead es obligatorio'),
  template: z.string().optional().nullable(),
  nextAt: z.string().optional().nullable(),
  active: z.boolean().optional(),
  intervalDays: z.number().int().positive('El intervalo debe ser mayor a cero').optional().nullable(),
})

export const followUpUpdateSchema = z.object({
  template: z.string().trim().min(1, 'La plantilla no puede estar vacía').optional(),
  nextAt: z.string().optional(),
  active: z.boolean().optional(),
})

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'El nombre no puede estar vacío').optional(),
  phone: z.string().optional().nullable(),
})
