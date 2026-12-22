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
    <div className="dash-modal-backdrop">
      <div className="dash-modal">
        <h3>{title}</h3>
        <p>{message}</p>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={onConfirm}
            disabled={confirming}
            className="dash-btn dash-btn-danger"
            style={{ background: '#c0392b', color: '#fff', borderColor: '#c0392b' }}
          >
            {confirming ? 'Deleting…' : confirmLabel}
          </button>
          <button onClick={onCancel} className="dash-btn dash-btn-outline">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
