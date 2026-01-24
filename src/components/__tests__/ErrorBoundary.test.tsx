import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ErrorBoundary } from '../ErrorBoundary'

// Component that throws an error for testing
function ThrowError({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test error message')
  }
  return <div data-testid="child-content">No error</div>
}

// Suppress console.error during tests since we're testing error boundaries
const originalError = console.error
beforeEach(() => {
  console.error = vi.fn()
})
afterEach(() => {
  console.error = originalError
})

describe('ErrorBoundary', () => {
  describe('when no error occurs', () => {
    it('renders children normally', () => {
      render(
        <ErrorBoundary>
          <div data-testid="child">Child content</div>
        </ErrorBoundary>
      )

      expect(screen.getByTestId('child')).toBeInTheDocument()
      expect(screen.getByText('Child content')).toBeInTheDocument()
    })

    it('does not show error fallback', () => {
      render(
        <ErrorBoundary>
          <div>Child content</div>
        </ErrorBoundary>
      )

      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument()
    })
  })

  describe('when error occurs', () => {
    it('catches error and displays fallback UI', () => {
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(screen.getByTestId('error-fallback')).toBeInTheDocument()
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument()
    })

    it('displays error message in fallback', () => {
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(screen.getByText('Something went wrong')).toBeInTheDocument()
      expect(screen.getByText('Test error message')).toBeInTheDocument()
    })

    it("displays 'Try Again' button", () => {
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(screen.getByTestId('error-retry-button')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
    })

    it('logs error to console', () => {
      render(
        <ErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(console.error).toHaveBeenCalledWith(
        'Error caught by boundary:',
        expect.any(Error),
        expect.objectContaining({ componentStack: expect.any(String) })
      )
    })
  })

  describe('retry functionality', () => {
    it('resets error state when retry button is clicked', () => {
      let shouldThrow = true

      function ConditionalError() {
        if (shouldThrow) {
          throw new Error('Test error')
        }
        return <div data-testid="recovered-content">Recovered</div>
      }

      render(
        <ErrorBoundary>
          <ConditionalError />
        </ErrorBoundary>
      )

      // Verify error state
      expect(screen.getByTestId('error-fallback')).toBeInTheDocument()

      // Fix the error condition before retrying
      shouldThrow = false

      // Click retry
      fireEvent.click(screen.getByTestId('error-retry-button'))

      // Should show children again
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument()
      expect(screen.getByTestId('recovered-content')).toBeInTheDocument()
    })
  })

  describe('custom fallback', () => {
    it('renders custom fallback when provided', () => {
      render(
        <ErrorBoundary fallback={<div data-testid="custom-fallback">Custom error UI</div>}>
          <ThrowError shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument()
      expect(screen.getByText('Custom error UI')).toBeInTheDocument()
      expect(screen.queryByTestId('error-fallback')).not.toBeInTheDocument()
    })

    it('does not render custom fallback when no error', () => {
      render(
        <ErrorBoundary fallback={<div data-testid="custom-fallback">Custom error UI</div>}>
          <div data-testid="child">Child content</div>
        </ErrorBoundary>
      )

      expect(screen.queryByTestId('custom-fallback')).not.toBeInTheDocument()
      expect(screen.getByTestId('child')).toBeInTheDocument()
    })
  })

  describe('error message handling', () => {
    it('displays generic message when error has no message', () => {
      function ThrowEmptyError() {
        throw new Error()
      }

      render(
        <ErrorBoundary>
          <ThrowEmptyError />
        </ErrorBoundary>
      )

      expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument()
    })
  })
})
