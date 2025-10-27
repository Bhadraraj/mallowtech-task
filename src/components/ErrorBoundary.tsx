import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, Button, Alert } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { 
      hasError: true, 
      error, 
      errorInfo: null 
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/';
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container">
          <Card className="error-boundary-card">
            <div className="error-boundary-icon">
              <ExclamationCircleOutlined style={{ fontSize: 32, color: '#ef4444' }} />
            </div>
            
            <h1 className="error-boundary-title">
              Oops! Something went wrong
            </h1>
            
            <p className="error-boundary-description">
              We're sorry for the inconvenience. An unexpected error has occurred.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <Alert
                message="Error Details"
                description={
                  <div>
                    <p style={{ fontFamily: 'monospace', fontSize: 12, marginBottom: 8 }}>
                      {this.state.error.toString()}
                    </p>
                    <details style={{ fontSize: 11 }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 600, marginBottom: 8 }}>
                        Stack trace
                      </summary>
                      <pre style={{ overflow: 'auto', whiteSpace: 'pre-wrap' }}>
                        {this.state.errorInfo?.componentStack}
                      </pre>
                    </details>
                  </div>
                }
                type="error"
                style={{ marginBottom: 24, textAlign: 'left' }}
              />
            )}

            <Button
              type="primary"
              size="large"
              onClick={this.handleReset}
              block
            >
              Go to Home
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;