interface SpinnerProps {
  label?: string
}

export const Spinner = ({ label = 'Loading…' }: SpinnerProps) => {
  return (
    <div className="d-flex align-items-center gap-2 text-secondary py-4">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
