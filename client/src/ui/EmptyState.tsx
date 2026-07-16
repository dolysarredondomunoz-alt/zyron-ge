import React from 'react'
import './ui.css'

interface EmptyStateProps {
  title: string
  description: string
}

export default function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="zyron-empty-state">
      <div className="zyron-empty-state__icon">∅</div>
      <div>
        <h3 className="zyron-empty-state__title">{title}</h3>
        <p className="zyron-empty-state__description">{description}</p>
      </div>
    </div>
  )
}
