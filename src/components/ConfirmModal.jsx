export default function ConfirmModal({
  isOpen,
  message,
  confirmLabel = 'Confirm',
  cancelLabel  = 'Cancel',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div
        style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)' }}
        onClick={onCancel}
      />
      <div style={{
        position: 'relative', zIndex: 1,
        width: 340,
        backgroundColor: '#faf6ed',
        border: '2.5px solid #111',
        borderRadius: 14,
        boxShadow: '5px 5px 0 #111',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#f4b8a8',
          borderBottom: '2px solid #111',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'flex-end',
        }}>
          <button
            onClick={onCancel}
            style={{
              width: 22, height: 22, borderRadius: '50%',
              border: '2px solid #111', backgroundColor: 'transparent',
              cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 13, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 0, lineHeight: 1,
            }}
          ><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></button>
        </div>

        {/* Body */}
        <div style={{ padding: '28px 24px 24px' }}>
          <p style={{ margin: '0 0 28px', fontWeight: 400, fontSize: 19, lineHeight: 1.4 }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onCancel}
              style={{
                flex: 1, padding: '11px 0',
                border: '2px solid #111', borderRadius: 10,
                backgroundColor: '#fff', fontFamily: 'inherit',
                fontSize: 16, fontWeight: 600, cursor: 'pointer',
              }}
            >{cancelLabel}</button>
            <button
              onClick={onConfirm}
              style={{
                flex: 1, padding: '11px 0',
                border: '2px solid #111', borderRadius: 10,
                backgroundColor: '#111', color: '#fff',
                fontFamily: 'inherit', fontSize: 16, fontWeight: 600, cursor: 'pointer',
              }}
            >{confirmLabel}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
