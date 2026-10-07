"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

import logger from "~/utils/logger";

import { ErrorState } from "./error";

type QueryErrorBoundaryProps = {
  children: ReactNode;
  className?: string;
  onDismiss?: () => void;
  onReset?: () => void;
  title?: string;
};

type QueryErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export class QueryErrorBoundary extends Component<
  QueryErrorBoundaryProps,
  QueryErrorBoundaryState
> {
  state: QueryErrorBoundaryState = { error: null, hasError: false };

  static getDerivedStateFromError(error: Error): QueryErrorBoundaryState {
    return { error, hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error("QueryErrorBoundary caught error:", { error, errorInfo });
  }

  handleReset = () => {
    this.setState({ error: null, hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <ErrorState
          className={this.props.className ?? "h-64"}
          error={this.state.error}
          onDismiss={this.props.onDismiss ?? this.handleReset}
          onRetry={this.handleReset}
          title={this.props.title}
        />
      );
    }
    return this.props.children;
  }
}
