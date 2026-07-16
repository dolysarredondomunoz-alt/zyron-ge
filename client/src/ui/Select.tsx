import React from 'react'
import './ui.css'

interface Option {
  value: string
  label: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  options: Option[]
}

export default function Select({ label, id, className = '', options, ...props }: SelectProps) {
  return (
    <label className={`zyron-input ${className}`.trim()} htmlFor={id}>
      <span className="zyron-input__label">{label}</span>
      <select id={id} className="zyron-input__control" {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
