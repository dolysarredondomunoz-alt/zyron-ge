import React from 'react'
import './ui.css'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
}

export default function Textarea({ label, id, className = '', ...props }: TextareaProps) {
  return (
    <label className={`zyron-input ${className}`.trim()} htmlFor={id}>
      <span className="zyron-input__label">{label}</span>
      <textarea id={id} className="zyron-input__control zyron-textarea" {...props} />
    </label>
  )
}
