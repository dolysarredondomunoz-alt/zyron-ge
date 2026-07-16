import React from 'react'
import './ui.css'

interface ModalProps {
  title: string
  children: React.ReactNode
  onClose?: () => void
}

export default function Modal({ title, children, onClose }: ModalProps) {
  return (
    <div className="zyron-modal-overlay" role="dialog" aria-modal="true">
      <div className="zyron-modal">
        <div className="zyron-modal__header">
          <h2 className="zyron-modal__title">{title}</h2>
          {onClose ? (
            <button type="button" className="zyron-modal__close" onClick={onClose} aria-label="Cerrar">
              ×
            </button>
          ) : null}
        </div>
        <div className="zyron-modal__content">{children}</div>
      </div>
    </div>
  )
}
