import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { BrandMark } from './BrandMark.jsx';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-canvas flex items-center justify-center p-6">
          <div className="vs-card p-8 max-w-md w-full text-center space-y-4 shadow-soft">
            <BrandMark size={48} className="mx-auto rounded-2xl" />
            <div className="inline-flex items-center gap-2 text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 px-3 py-1 rounded-full text-xs font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" /> Vet Space
            </div>
            <h1 className="text-lg font-bold text-ink">Une erreur inattendue est survenue</h1>
            <p className="text-xs text-soft break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="vs-btn-primary w-full"
            >
              <RotateCcw className="w-4 h-4" /> Recharger l’application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
