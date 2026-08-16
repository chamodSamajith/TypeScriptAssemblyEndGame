import { Component, type ReactNode } from 'react'

// The one place React still needs a class component: there is no hook
// equivalent for catching render errors in a subtree (getDerivedStateFromError
// / componentDidCatch have no useEffect analog).
interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    console.error('ErrorBoundary caught an error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="alert alert-danger m-4">
            Something went wrong. Try reloading the page.
          </div>
        )
      )
    }
    return this.props.children
  }
}
