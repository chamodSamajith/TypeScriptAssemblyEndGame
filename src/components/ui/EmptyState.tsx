interface EmptyStateProps {
  message: string
}

export const EmptyState = ({ message }: EmptyStateProps) => {
  return <div className="alert alert-secondary my-4">{message}</div>
}
