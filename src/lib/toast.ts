import { toast as sonnerToast, type ExternalToast } from 'sonner'

type ToastOptions = ExternalToast

/**
 * Toast utility wrapper for consistent notification patterns.
 * Re-exports sonner's toast with typed helpers.
 */
export const toast = {
  /**
   * Show a success toast
   */
  success: (message: string, options?: ToastOptions) => {
    return sonnerToast.success(message, options)
  },

  /**
   * Show an error toast
   */
  error: (message: string, options?: ToastOptions) => {
    return sonnerToast.error(message, options)
  },

  /**
   * Show an info toast
   */
  info: (message: string, options?: ToastOptions) => {
    return sonnerToast.info(message, options)
  },

  /**
   * Show a warning toast
   */
  warning: (message: string, options?: ToastOptions) => {
    return sonnerToast.warning(message, options)
  },

  /**
   * Show a loading toast. Returns ID for dismissal.
   */
  loading: (message: string, options?: ToastOptions) => {
    return sonnerToast.loading(message, options)
  },

  /**
   * Dismiss a toast by ID, or all toasts if no ID provided
   */
  dismiss: (toastId?: string | number) => {
    return sonnerToast.dismiss(toastId)
  },

  /**
   * Show a promise toast with loading, success, and error states
   */
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading?: string
      success?: string | ((data: T) => string)
      error?: string | ((error: unknown) => string)
    }
  ) => {
    return sonnerToast.promise(promise, messages)
  },
}

// Re-export the raw toast function for advanced use cases
export { sonnerToast }
