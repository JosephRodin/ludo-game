'use client'

interface DeleteConfirmModalProps {
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirming: boolean
  confirmLabel?: string
}

export default function DeleteConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  confirming,
  confirmLabel = 'Yes, Delete',
}: DeleteConfirmModalProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 200,
      }}
    >
      <div style={{ background: '#FDFAF6', padding: '40px', maxWidth: '400px', width: '90%' }}>
        <h3 style={{ fontFamily: '"Cormorant Garamond", serif', fontSize: '24px', color: '#1E1E1E', marginBottom: '12px' }}>
          {title}
        </h3>
        <p style={{ fontSize: '14px', color: '#53616B', marginBottom: '24px', lineHeight: 1.6 }}>{message}</p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onConfirm}
            disabled={confirming}
            style={{
              background: '#c0392b',
              color: '#fff',
              border: 'none',
              padding: '12px 24px',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '12px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            {confirming ? 'Deleting…' : confirmLabel}
          </button>
          <button onClick={onCancel} className="btn-outline-teal" style={{ padding: '12px 24px' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
