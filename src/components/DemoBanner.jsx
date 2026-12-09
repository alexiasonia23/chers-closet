export default function DemoBanner() {
  return (
    <div style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      zIndex: 1000,
      backgroundColor: '#111',
      color: 'rgba(255,255,255,0.7)',
      fontSize: 13,
      fontWeight: 400,
      textAlign: 'center',
      padding: '7px 16px',
      letterSpacing: '0.01em',
      pointerEvents: 'none',
    }}>
      This is a demo — feel free to explore. Changes reset on refresh.
    </div>
  )
}
