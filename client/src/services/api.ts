import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
  timeout: 10000,
})

// Attach Authorization header from localStorage for every request
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('zyron_token')
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
  } catch (e) {
    // ignore
  }
  return config
})

// Extrae errores de validación Zod (400 con `issues` en formato error.format())
// como un mapa campo → mensaje. Devuelve null si el error no es de validación.
export function getFieldErrors(error: unknown): Record<string, string> | null {
  const resp = (error as { response?: { status?: number; data?: { issues?: Record<string, unknown> } } })?.response
  if (resp?.status !== 400 || !resp.data?.issues) return null

  const mapped: Record<string, string> = {}
  Object.entries(resp.data.issues).forEach(([key, value]) => {
    if (key === '_errors' || !value || typeof value !== 'object') return
    const errors = (value as { _errors?: string[] })._errors
    if (Array.isArray(errors) && errors.length > 0) {
      mapped[key] = errors.join('. ')
    }
  })
  return mapped
}

// Handle 401 globally: remove token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    if (status === 401) {
      try {
        localStorage.removeItem('zyron_token')
      } catch (e) {}
      // redirect to login to clear app state
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)