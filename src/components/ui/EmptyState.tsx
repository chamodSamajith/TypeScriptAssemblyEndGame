interface EmptyStateProps {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return <div className="alert alert-secondary my-4">{message}</div>
}
