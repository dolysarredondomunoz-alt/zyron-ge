import React from 'react'
import './ui.css'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
}

export default function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const variantClass = variant === 'danger' ? 'zyron-button--danger' : `zyron-button--${variant}`

  return (
    <button className={`zyron-button ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  )
}
