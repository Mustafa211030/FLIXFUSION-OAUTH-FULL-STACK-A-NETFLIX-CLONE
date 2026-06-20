import { Component } from 'react';
import EmptyState from './EmptyState.jsx';

// FlixFusion: error boundaries MUST be class components — React 18 still
// has no hook equivalent for componentDidCatch. This is the one place in
// the whole app where a class is the only option, not a stylistic choice.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // FlixFusion: in a real deployed app this is where you'd forward the
    // error to a monitoring service (Sentry, etc.) — logged here for now.
    console.error('FlixFusion ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <EmptyState
          title="Something went wrong"
          message="This part of the page hit an unexpected error. Try refreshing."
          actionLabel="Refresh"
          onAction={() => window.location.reload()}
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
