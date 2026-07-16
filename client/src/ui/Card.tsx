import React from 'react'
import './ui.css'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export default function Card({ className = '', ...props }: CardProps) {
  return <div className={`zyron-card ${className}`.trim()} {...props} />
}
