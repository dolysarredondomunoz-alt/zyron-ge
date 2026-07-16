import React from 'react'
import './ui.css'

interface LogoProps {
  size?: number
  className?: string
  children?: React.ReactNode
}

export default function Logo({ size = 72, className = '', children }: LogoProps) {
  return (
    <div className={`zyron-logo ${className}`.trim()} style={{ fontSize: size / 4 }}>
      <div className="zyron-logo__wrapper">
        <div className="zyron-logo__placeholder" />
      </div>
      <div className="zyron-logo__title">
        <span className="zyron-logo__brand">Zyron</span>
        <span className="zyron-logo__caption">GE</span>
      </div>
      {children}
    </div>
  )
}
