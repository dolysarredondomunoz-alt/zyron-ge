import React from 'react'
import './ui.css'

interface BadgeProps {
  children: React.ReactNode
}

export default function Badge({ children }: BadgeProps) {
  return <span className="zyron-badge">{children}</span>
}
