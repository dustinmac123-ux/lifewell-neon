import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearStore } from '../storage';
import { BrandMark } from './icons';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling strictly local with no telemetry.
  }

  handleReset = () => {
    clearStore();
    this.setState({ hasError: false });
    window.location.reload();
  };

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="recovery-screen" role="alert">
        <div className="recovery-card">
          <BrandMark size={48} />
          <p className="panel-kicker">Recovery mode</p>
          <h1>Unable to load table</h1>
          <p className="recovery-lede">
            Lifewell hit an unexpected problem, likely from older or damaged saved game data.
            Clearing the saved table will restore a clean setup screen.
          </p>
          <div className="recovery-actions">
            <button type="button" className="btn btn--primary" onClick={this.handleReset}>
              Reset saved table
            </button>
            <button type="button" className="btn btn--ghost" onClick={this.handleRetry}>
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }
}
