import React from 'react'
import './ui.css'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export default function Input({ label, id, className = '', ...props }: InputProps) {
  return (
    <label className={`zyron-input ${className}`.trim()} htmlFor={id}>
      <span className="zyron-input__label">{label}</span>
      <input id={id} className="zyron-input__control" {...props} />
    </label>
  )
}
