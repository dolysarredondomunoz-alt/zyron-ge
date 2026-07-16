import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Badge, Button, Logo } from '../ui'
import Breadcrumb from '../ui/Breadcrumb'
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import { roleLabel } from '../utils/labels'

const navigation = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/crm', label: 'CRM' },
  { path: '/leads', label: 'Leads' },
  { path: '/clientes', label: 'Clientes' },
  { path: '/catalog', label: 'Catálogo' },
  { path: '/equipo', label: 'Equipo' },
  { path: '/agenda', label: 'Agenda' },
  { path: '/chat', label: 'Chat' },
  { path: '/reportes', label: 'Reportes' },
  { path: '/automatizaciones', label: 'Automatizaciones' },
  { path: '/ia', label: 'IA' },
  { path: '/configuracion', label: 'Configuración' },
]

export default function ProductLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const auth = useContext(AuthContext)

  const profileName = auth.user?.name || auth.user?.email || 'Usuario Zyron'
  const profileRole = roleLabel(auth.user?.role)

  const handleLogout = () => {
    auth.logout()
  }

  const currentRoute = navigation.find(
    (item) => item.path === location.pathname
  )

  return (
    <div className="product-shell">
      <aside className="zyron-sidebar">
        <div className="zyron-sidebar__header">
          <div className="zyron-brand-card">
            <Logo />
            <div>
              <div className="zyron-brand-card__name">Zyron GE</div>
              <div className="zyron-brand-card__caption">Plataforma de control</div>
            </div>
          </div>
        </div>

        <nav className="zyron-sidebar__nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `zyron-sidebar__item${isActive ? ' zyron-sidebar__item--active' : ''}`
              }
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="zyron-sidebar__footer">
          <div className="zyron-sidebar__profile">
            <Avatar name={profileName} />
            <div>
              <div className="zyron-sidebar__profile-name">{profileName}</div>
              <div className="zyron-sidebar__profile-role">{profileRole}</div>
            </div>
          </div>
          <Button
            variant="secondary"
            className="zyron-sidebar__logout"
            onClick={handleLogout}
          >
            Cerrar sesión
          </Button>
        </div>
      </aside>

      <main className="product-main">
        <header className="zyron-navbar">
          <div className="zyron-navbar__group">
            <div>
              <div className="zyron-navbar__title">{currentRoute?.label || 'Zyron GE'}</div>
              <Breadcrumb />
            </div>
          </div>

          <div className="zyron-navbar__actions">
            <Badge>Operaciones</Badge>
            <Button variant="secondary" onClick={() => navigate('/leads?nuevo=1')}>
              Nuevo lead
            </Button>
          </div>
        </header>

        <section className="product-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}
