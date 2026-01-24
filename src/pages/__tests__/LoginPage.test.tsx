import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LoginPage } from '../LoginPage'

// Use vi.hoisted to define mocks before they're used in the factory
const { mockUseAuth, mockNavigate, mockGetOrCreateAppUser, mockToast } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockNavigate: vi.fn(),
  mockGetOrCreateAppUser: vi.fn(),
  mockToast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('convex/react', () => ({
  useMutation: () => mockGetOrCreateAppUser,
}))

vi.mock('@/lib/toast', () => ({
  toast: mockToast,
}))

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      isLoading: false,
      isAuthenticated: false,
      signIn: vi.fn(),
    })
  })

  describe('loading state', () => {
    it('shows loading spinner when auth is loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
        signIn: vi.fn(),
      })

      renderWithRouter(<LoginPage />)

      expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    })

    it('does not navigate while loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
        signIn: vi.fn(),
      })

      renderWithRouter(<LoginPage />)

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('authenticated state', () => {
    it('redirects to /dashboard when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
        signIn: vi.fn(),
      })

      renderWithRouter(<LoginPage />)

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
        replace: true,
      })
    })

    it('does not render form content when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
        signIn: vi.fn(),
      })

      renderWithRouter(<LoginPage />)

      expect(screen.queryByRole('heading', { name: /sign in/i })).not.toBeInTheDocument()
    })
  })

  describe('form rendering', () => {
    it('renders the heading', () => {
      renderWithRouter(<LoginPage />)

      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
    })

    it('renders email field', () => {
      renderWithRouter(<LoginPage />)

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    })

    it('renders password field', () => {
      renderWithRouter(<LoginPage />)

      expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    })

    it('renders submit button', () => {
      renderWithRouter(<LoginPage />)

      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('renders sign up link', () => {
      renderWithRouter(<LoginPage />)

      const signUpLink = screen.getByRole('link', { name: /sign up/i })
      expect(signUpLink).toBeInTheDocument()
      expect(signUpLink).toHaveAttribute('href', '/signup')
    })

    it('renders back link to landing page', () => {
      renderWithRouter(<LoginPage />)

      const backLink = screen.getByRole('link', { name: /back/i })
      expect(backLink).toBeInTheDocument()
      expect(backLink).toHaveAttribute('href', '/')
    })
  })

  describe('form validation', () => {
    it('shows validation error for empty email', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/invalid email address/i)).toBeInTheDocument()
      })
    })

    it('shows validation error for empty password', async () => {
      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      })
    })
  })

  describe('form submission', () => {
    it('calls signIn with form data on valid submit', async () => {
      const mockSignIn = vi.fn()
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith(
          {
            email: 'test@example.com',
            password: 'password123',
          },
          expect.objectContaining({
            onError: expect.any(Function),
            onSuccess: expect.any(Function),
          })
        )
      })
    })

    it('shows loading state during submission', async () => {
      const mockSignIn = vi.fn(() => new Promise(() => {})) // Never resolves
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /signing in/i })).toBeInTheDocument()
      })
    })

    it('disables form inputs during submission', async () => {
      const mockSignIn = vi.fn(() => new Promise(() => {})) // Never resolves
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(emailInput).toBeDisabled()
        expect(passwordInput).toBeDisabled()
        expect(submitButton).toBeDisabled()
      })
    })
  })

  describe('error handling', () => {
    it('shows error message for invalid credentials', async () => {
      const mockSignIn = vi.fn((_creds, options) => {
        options?.onError?.({ error: new Error('Invalid credentials') })
        return Promise.resolve()
      })
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'wrongpassword')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalledWith('Invalid email or password')
      })
    })

    it('shows connection error for network failures', async () => {
      const mockSignIn = vi.fn((_creds, options) => {
        options?.onError?.({ error: new Error('Network error') })
        return Promise.resolve()
      })
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockToast.error).toHaveBeenCalledWith('Connection failed. Please try again.')
      })
    })
  })

  describe('successful login', () => {
    it('calls getOrCreateAppUser after successful signIn', async () => {
      const mockSignIn = vi.fn(async (_creds, options) => {
        await options?.onSuccess?.()
      })
      mockGetOrCreateAppUser.mockResolvedValue({})
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockGetOrCreateAppUser).toHaveBeenCalled()
      })
    })

    it('shows success toast and navigates to dashboard on successful login', async () => {
      const mockSignIn = vi.fn(async (_creds, options) => {
        await options?.onSuccess?.()
      })
      mockGetOrCreateAppUser.mockResolvedValue({})
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signIn: mockSignIn,
      })

      const user = userEvent.setup()
      renderWithRouter(<LoginPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', { name: /sign in/i })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockToast.success).toHaveBeenCalledWith('Welcome back!')
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
          replace: true,
        })
      })
    })
  })
})
