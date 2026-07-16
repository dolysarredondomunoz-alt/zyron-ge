import React from 'react'

interface AuthLayoutProps {
  children: React.ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="auth-shell">
      <div className="auth-shell__overlay" aria-hidden="true" />
      <div className="auth-shell__grid" aria-hidden="true" />
      <div className="auth-shell__glow" aria-hidden="true" />
      {children}
    </div>
  )
}
