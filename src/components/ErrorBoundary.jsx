import React from 'react';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // If it's a chunk load error from a recent deployment, auto-refresh once to load the newest bundle
    const msg = error?.message || '';
    if (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Loading chunk') ||
      msg.includes('dynamically imported module')
    ) {
      const hasReloaded = sessionStorage.getItem('chunk_reload_lock');
      if (!hasReloaded) {
        sessionStorage.setItem('chunk_reload_lock', '1');
        window.location.reload();
      }
    }
  }

  handleReload = () => {
    sessionStorage.removeItem('chunk_reload_lock');
    window.location.reload();
  };

  handleGoHome = () => {
    sessionStorage.removeItem('chunk_reload_lock');
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 font-outfit">
          <div className="minimal-card max-w-md w-full p-8 text-center space-y-6">
            <div className="w-14 h-14 rounded-none bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h2 className="font-heading font-extrabold text-xl text-black dark:text-white">
                Something went wrong
              </h2>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                The portal encountered a temporary rendering issue. This usually happens when a new version is published.
              </p>
              {this.state.error?.message && (
                <div className="p-3 rounded-none bg-black/5 dark:bg-black/40 border border-black/10 dark:border-white/10 text-[11px] font-mono text-zinc-600 dark:text-zinc-400 text-left overflow-x-auto max-h-24">
                  {this.state.error.message}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="btn-secondary flex-1 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="btn-primary flex-1 text-xs"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
