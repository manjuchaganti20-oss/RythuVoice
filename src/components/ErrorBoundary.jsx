import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAF0] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#14532D]/15 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#1F2937]">Something went wrong</h2>
            <p className="text-sm text-[#1F2937]/75 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#14532D]/90 transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              Reload RythuVoice
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
