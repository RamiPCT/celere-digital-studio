import { useEffect, useRef } from 'react'

type Props = {
  title: string
  message: string
  onClose: () => void
}

/** Hoja inferior que enseña el mensaje que recibiría el negocio. Nada se envía de verdad. */
export function DemoSheet({ title, message, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
  }, [])
  return (
    <div className="demo-sheet" role="dialog" aria-modal="false" aria-label={title}>
      <p className="demo-sheet__title">{title}</p>
      <p className="demo-sheet__bubble">{message}</p>
      <p className="demo-sheet__note">
        En una web real, este botón abre WhatsApp con el mensaje ya escrito. Esto es una demostración: no se envía
        nada.
      </p>
      <button ref={closeRef} type="button" className="demo-sheet__close" onClick={onClose}>
        Cerrar
      </button>
    </div>
  )
}

export const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
