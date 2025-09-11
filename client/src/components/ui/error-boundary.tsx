import { Component, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  title?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Card className="border-red-200 bg-red-50" data-testid="error-boundary">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {this.props.title || 'Component Error'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-red-700">
                Something went wrong while loading this component.
              </p>
              {this.state.error && (
                <details className="text-xs text-red-600">
                  <summary className="cursor-pointer font-medium">Error Details</summary>
                  <pre className="mt-2 p-2 bg-red-100 rounded overflow-x-auto">
                    {this.state.error.message}
                  </pre>
                </details>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={this.handleReset}
                className="text-red-600 border-red-300 hover:bg-red-100"
                data-testid="button-retry"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

// Functional error boundary hook for simpler usage
export function withErrorBoundary<T extends object>(
  Component: React.ComponentType<T>,
  title?: string
) {
  return (props: T) => (
    <ErrorBoundary title={title}>
      <Component {...props} />
    </ErrorBoundary>
  );
}