import React from 'react'
import './ui.css'

interface StatCardProps {
  label: string
  value: string
  accent?: string
}

export default function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <div className="zyron-stat-card">
      <span className="zyron-stat-card__label">{label}</span>
      <span className="zyron-stat-card__value" style={accent ? { color: accent } : undefined}>
        {value}
      </span>
    </div>
  )
}
