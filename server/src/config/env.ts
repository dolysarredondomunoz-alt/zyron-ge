import dotenv from 'dotenv'

dotenv.config()

const jwtSecret = process.env.JWT_SECRET

if (!jwtSecret) {
  // eslint-disable-next-line no-console
  console.error(
    'FATAL: la variable de entorno JWT_SECRET no está definida. ' +
      'Crea un archivo server/.env (puedes copiar server/.env.example) y define JWT_SECRET antes de iniciar el servidor.'
  )
  process.exit(1)
}

export const env = {
  jwtSecret,
  port: Number(process.env.PORT) || 4000,
}
