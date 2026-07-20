export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="brand" aria-label="Pause Map home">
    <span className="brand-mark" aria-hidden="true"><i /><i /><b /></span>
    {!compact && <span className="brand-name">Pause Map</span>}
  </div>
}
