import { Link, useLocation } from 'react-router-dom'

const labels: Record<string, string> = {
  dashboard: 'Dashboard',
  leads: 'Leads',
  clientes: 'Clientes',
  equipo: 'Equipo',
  agenda: 'Agenda',
  chat: 'Chat',
  reportes: 'Reportes',
  automatizaciones: 'Automatizaciones',
  ia: 'IA',
  configuracion: 'Configuración',
}

export default function Breadcrumb() {
  const { pathname } = useLocation()
  const segments = pathname.split('/').filter(Boolean)

  return (
    <nav className="zyron-breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link to="/dashboard">Inicio</Link>
        </li>
        {segments.map((segment, index) => {
          const path = `/${segments.slice(0, index + 1).join('/')}`
          return (
            <li key={path} aria-current={index === segments.length - 1 ? 'page' : undefined}>
              {index === segments.length - 1 ? (
                <span>{labels[segment] || segment}</span>
              ) : (
                <Link to={path}>{labels[segment] || segment}</Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
