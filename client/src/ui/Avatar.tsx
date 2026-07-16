import React from 'react'
import './ui.css'

interface AvatarProps {
  name: string
  initials?: string
}

export default function Avatar({ name, initials }: AvatarProps) {
  const fallback = initials || name.split(' ').map((item) => item[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="zyron-avatar">
      <div className="zyron-avatar__image">{fallback}</div>
      <div className="zyron-avatar__name">
        <div className="zyron-avatar__title">{name}</div>
      </div>
    </div>
  )
}
