import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DashboardPage } from '../DashboardPage'

// Use vi.hoisted to define mocks before they're used in the factory
const { mockUseAuth, mockNavigate, mockUseQuery, mockUseMutation, mockToast } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockNavigate: vi.fn(),
  mockUseQuery: vi.fn(),
  mockUseMutation: vi.fn(),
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
  useQuery: () => mockUseQuery(),
  useMutation: () => mockUseMutation(),
}))

vi.mock('@/lib/toast', () => ({
  toast: mockToast,
}))

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({
      signOut: vi.fn(),
    })
    // Default mock for useMutation - most tests don't need this to do anything
    mockUseMutation.mockReturnValue(vi.fn())
  })

  describe('loading state', () => {
    it('shows loading spinner while fetching user data', () => {
      mockUseQuery.mockReturnValue(undefined)

      renderWithRouter(<DashboardPage />)

      expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    })

    it('does not render main content while loading', () => {
      mockUseQuery.mockReturnValue(undefined)

      renderWithRouter(<DashboardPage />)

      expect(screen.queryByRole('heading', { name: /welcome back/i })).not.toBeInTheDocument()
    })
  })

  describe('rendering with user data', () => {
    it('renders welcome message', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
        name: 'Test User',
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })

    it('displays user email', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
        name: 'Test User',
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.getByTestId('user-email')).toHaveTextContent('test@example.com')
    })

    it('displays user name when available', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
        name: 'Test User',
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User')
    })

    it('does not display name element when name is not available', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
        name: null,
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.queryByTestId('user-name')).not.toBeInTheDocument()
    })

    it('displays coming soon message', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.getByText(/your meal planning dashboard is coming soon/i)).toBeInTheDocument()
    })

    it('displays email in header', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      renderWithRouter(<DashboardPage />)

      const header = document.querySelector('header')
      expect(header).toHaveTextContent('test@example.com')
    })

    it('displays app name in header', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      renderWithRouter(<DashboardPage />)

      const header = document.querySelector('header')
      expect(header).toHaveTextContent('Meal Planner')
    })
  })

  describe('logout functionality', () => {
    it('renders logout button', () => {
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      renderWithRouter(<DashboardPage />)

      expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument()
    })

    it('calls signOut when logout button is clicked', async () => {
      const mockSignOut = vi.fn()
      mockUseAuth.mockReturnValue({
        signOut: mockSignOut,
      })
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      const user = userEvent.setup()
      renderWithRouter(<DashboardPage />)

      const logoutButton = screen.getByRole('button', { name: /logout/i })
      await user.click(logoutButton)

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalled()
      })
    })

    it('shows success toast after logout', async () => {
      const mockSignOut = vi.fn()
      mockUseAuth.mockReturnValue({
        signOut: mockSignOut,
      })
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      const user = userEvent.setup()
      renderWithRouter(<DashboardPage />)

      const logoutButton = screen.getByRole('button', { name: /logout/i })
      await user.click(logoutButton)

      await waitFor(() => {
        expect(mockToast.success).toHaveBeenCalledWith("You've been signed out")
      })
    })

    it('navigates to landing page after logout', async () => {
      const mockSignOut = vi.fn()
      mockUseAuth.mockReturnValue({
        signOut: mockSignOut,
      })
      mockUseQuery.mockReturnValue({
        email: 'test@example.com',
      })

      const user = userEvent.setup()
      renderWithRouter(<DashboardPage />)

      const logoutButton = screen.getByRole('button', { name: /logout/i })
      await user.click(logoutButton)

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true })
      })
    })
  })

  describe('null user data', () => {
    it('shows loading spinner when user is null (creating user)', () => {
      mockUseQuery.mockReturnValue(null)
      mockUseMutation.mockReturnValue(vi.fn())

      renderWithRouter(<DashboardPage />)

      // Shows loading spinner while trying to create user
      expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    })

    it('calls getOrCreateAppUser when user is null', () => {
      const mockGetOrCreateAppUser = vi.fn()
      mockUseQuery.mockReturnValue(null)
      mockUseMutation.mockReturnValue(mockGetOrCreateAppUser)

      renderWithRouter(<DashboardPage />)

      // Should attempt to create the user
      expect(mockGetOrCreateAppUser).toHaveBeenCalled()
    })
  })
})
