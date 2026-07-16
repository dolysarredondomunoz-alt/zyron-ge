import React from 'react'
import { Navigate, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import CRM from './pages/CRM'
import Leads from './pages/Leads'
import Clientes from './pages/Clientes'
import Equipo from './pages/Equipo'
import Agenda from './pages/Agenda'
import Chat from './pages/Chat'
import Reportes from './pages/Reportes'
import Automatizaciones from './pages/Automatizaciones'
import IA from './pages/IA'
import Configuracion from './pages/Configuracion'
import Catalog from './pages/Catalog'
import ProductLayout from './layouts/ProductLayout'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<ProductLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/crm" element={<CRM />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/equipo" element={<Equipo />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/automatizaciones" element={<Automatizaciones />} />
          <Route path="/ia" element={<IA />} />
          <Route path="/configuracion" element={<Configuracion />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
