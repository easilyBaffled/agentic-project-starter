import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { LandingPage } from '../LandingPage'

// Use vi.hoisted to define mocks before they're used in the factory
const { mockUseAuth, mockNavigate } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
  mockNavigate: vi.fn(),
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

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

describe('LandingPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loading state', () => {
    it('shows loading spinner when auth is loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
      })

      renderWithRouter(<LandingPage />)

      expect(document.querySelector('.animate-spin')).toBeInTheDocument()
    })

    it('does not navigate while loading', () => {
      mockUseAuth.mockReturnValue({
        isLoading: true,
        isAuthenticated: false,
      })

      renderWithRouter(<LandingPage />)

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('unauthenticated state', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: false,
      })
    })

    it('renders the heading', () => {
      renderWithRouter(<LandingPage />)

      expect(screen.getByRole('heading', { name: /meal planner/i })).toBeInTheDocument()
    })

    it('renders value proposition text', () => {
      renderWithRouter(<LandingPage />)

      expect(screen.getByText(/plan your family's meals with less stress/i)).toBeInTheDocument()
    })

    it('renders Get Started button linking to /signup', () => {
      renderWithRouter(<LandingPage />)

      const getStartedLink = screen.getByRole('link', { name: /get started/i })
      expect(getStartedLink).toBeInTheDocument()
      expect(getStartedLink).toHaveAttribute('href', '/signup')
    })

    it('renders Sign In button linking to /login', () => {
      renderWithRouter(<LandingPage />)

      const signInLink = screen.getByRole('link', { name: /sign in/i })
      expect(signInLink).toBeInTheDocument()
      expect(signInLink).toHaveAttribute('href', '/login')
    })

    it('renders Login button in header linking to /login', () => {
      renderWithRouter(<LandingPage />)

      const loginLinks = screen.getAllByRole('link', { name: /login|sign in/i })
      const headerLogin = loginLinks.find((link) => link.getAttribute('href') === '/login')
      expect(headerLogin).toBeInTheDocument()
    })

    it('renders app name in header', () => {
      renderWithRouter(<LandingPage />)

      // The header contains the app name - check that we have both header and h1 versions
      const mealPlannerElements = screen.getAllByText('Meal Planner')
      expect(mealPlannerElements).toHaveLength(2)
      // First one is in the header, second is the h1
      expect(mealPlannerElements[0]).toHaveClass('text-lg')
    })

    it('does not redirect when not authenticated', () => {
      renderWithRouter(<LandingPage />)

      expect(mockNavigate).not.toHaveBeenCalled()
    })
  })

  describe('authenticated state', () => {
    it('redirects to /dashboard when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
      })

      renderWithRouter(<LandingPage />)

      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
    })

    it('uses replace: true to prevent back navigation', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
      })

      renderWithRouter(<LandingPage />)

      expect(mockNavigate).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ replace: true })
      )
    })

    it('does not render page content when authenticated', () => {
      mockUseAuth.mockReturnValue({
        isLoading: false,
        isAuthenticated: true,
      })

      renderWithRouter(<LandingPage />)

      expect(screen.queryByRole('heading', { name: /meal planner/i })).not.toBeInTheDocument()
    })
  })
})
