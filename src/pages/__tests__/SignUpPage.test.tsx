import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { SignUpPage } from '../SignUpPage'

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

describe('SignUpPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      isLoading: false,
      isAuthenticated: false,
      signUp: vi.fn(),
    })
  })

  describe('loading state', () => {
    it('shows loading spinner when auth is loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
        signUp: vi.fn(),
      })

      renderWithRouter(<SignUpPage />)

      expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    })

    it('does not navigate while loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
        signUp: vi.fn(),
      })

      renderWithRouter(<SignUpPage />)

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('authenticated state', () => {
    it('redirects to /dashboard when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
        signUp: vi.fn(),
      })

      renderWithRouter(<SignUpPage />)

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
    })

    it('does not render form content when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
        signUp: vi.fn(),
      })

      renderWithRouter(<SignUpPage />)

      expect(screen.queryByRole('heading', { name: /create account/i })).not.toBeInTheDocument()
    })
  })

  describe('form rendering', () => {
    it('renders the heading', () => {
      renderWithRouter(<SignUpPage />)

      expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument()
    })

    it('renders name field with optional label', () => {
      renderWithRouter(<SignUpPage />)

      expect(screen.getByLabelText(/name \(optional\)/i)).toBeInTheDocument()
    })

    it('renders email field', () => {
      renderWithRouter(<SignUpPage />)

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    })

    it('renders password field', () => {
      renderWithRouter(<SignUpPage />)

      expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    })

    it('renders submit button', () => {
      renderWithRouter(<SignUpPage />)

      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })

    it('renders sign in link', () => {
      renderWithRouter(<SignUpPage />)

      const signInLink = screen.getByRole('link', { name: /sign in/i })
      expect(signInLink).toBeInTheDocument()
      expect(signInLink).toHaveAttribute('href', '/login')
    })

    it('renders back link to landing page', () => {
      renderWithRouter(<SignUpPage />)

      const backLink = screen.getByRole('link', { name: /back/i })
      expect(backLink).toBeInTheDocument()
      expect(backLink).toHaveAttribute('href', '/')
    })
  })

  describe('form validation', () => {
    it('shows validation error for empty required fields', async () => {
      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      // Submit with empty fields
      await user.click(submitButton)

      await waitFor(() => {
        // Zod validation shows "Invalid email address" for empty email
        expect(screen.getByText(/invalid email address/i)).toBeInTheDocument()
      })
    })

    it('shows validation error for short password', async () => {
      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'short')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument()
      })
    })

    it('shows validation error for empty email', async () => {
      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/invalid email address/i)).toBeInTheDocument()
      })
    })
  })

  describe('form submission', () => {
    it('calls signUp with form data on valid submit', async () => {
      const mockSignUp = vi.fn()
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signUp: mockSignUp,
      })

      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const nameInput = screen.getByLabelText(/name \(optional\)/i)
      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      await user.type(nameInput, 'Test User')
      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(mockSignUp).toHaveBeenCalledWith(
          {
            email: 'test@example.com',
            password: 'password123',
            name: 'Test User',
          },
          expect.objectContaining({
            onError: expect.any(Function),
            onSuccess: expect.any(Function),
          })
        )
      })
    })

    it('shows loading state during submission', async () => {
      const mockSignUp = vi.fn(() => new Promise(() => {})) // Never resolves
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signUp: mockSignUp,
      })

      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /creating account/i })).toBeInTheDocument()
      })
    })

    it('disables form inputs during submission', async () => {
      const mockSignUp = vi.fn(() => new Promise(() => {})) // Never resolves
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
        signUp: mockSignUp,
      })

      const user = userEvent.setup()
      renderWithRouter(<SignUpPage />)

      const emailInput = screen.getByLabelText(/email/i)
      const passwordInput = screen.getByLabelText(/password/i)
      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'password123')
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByLabelText(/name \(optional\)/i)).toBeDisabled()
        expect(emailInput).toBeDisabled()
        expect(passwordInput).toBeDisabled()
        expect(submitButton).toBeDisabled()
      })
    })
  })
})
