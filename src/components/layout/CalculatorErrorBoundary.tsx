'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export class CalculatorErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('CalculatorErrorBoundary caught error:', error, info);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/60 bg-amber-50/80 dark:bg-amber-950/30 p-6 text-center space-y-3"
        >
          <AlertTriangle className="h-8 w-8 text-amber-600 mx-auto" />
          <p className="text-sm sm:text-base font-bold text-foreground">
            {this.props.fallbackTitle || 'Interactive calculator encountered a display issue'}
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Click reset below to reload the default inputs. All worked examples, formulas, and statutory tables below remain available.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={this.handleReset}>
            <RotateCcw className="mr-2 h-3.5 w-3.5" />
            Reset Calculator
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
