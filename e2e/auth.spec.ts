import { test, expect } from '@playwright/test'

/**
 * Generate a unique email address for test isolation.
 * Uses timestamp and random string to avoid conflicts between test runs.
 */
function uniqueEmail(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `test-${timestamp}-${random}@example.com`
}

/**
 * Helper to sign up a new user.
 * Fills the form and waits for navigation to dashboard.
 */
async function signUpUser(
  page: import('@playwright/test').Page,
  email: string,
  password: string = 'password123',
  name: string = 'Test User'
) {
  await page.goto('/signup')
  await page.getByLabel(/Name/i).fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Create Account' }).click()
  await expect(page).toHaveURL('/dashboard', { timeout: 30000 })
}

test.describe('Landing Page', () => {
  test('loads and shows Get Started button', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Meal Planner' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Get Started' })).toBeVisible()
  })

  test('clicking Get Started navigates to /signup', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Get Started' }).click()
    await expect(page).toHaveURL('/signup')
  })

  test('clicking Sign In navigates to /login', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Sign In' }).click()
    await expect(page).toHaveURL('/login')
  })
})

test.describe('Sign Up', () => {
  test('can create account with valid email/password', async ({ page }) => {
    const email = uniqueEmail()
    await signUpUser(page, email)

    // Verify dashboard loaded successfully
    await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible()
    // Verify user email is displayed (requires JWKS to be working)
    await expect(page.getByTestId('user-email')).toHaveText(email, { timeout: 10000 })
  })

  test('shows validation error for invalid email', async ({ page }) => {
    await page.goto('/signup')
    // Fill invalid email format
    await page.getByLabel('Email').fill('not-an-email')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: 'Create Account' }).click()

    // HTML5 email validation prevents form submission and shows browser validation
    // The browser's native tooltip shows, and form doesn't submit (stays on /signup)
    await expect(page).toHaveURL('/signup')
    // Verify we can see the form is still present (not navigated)
    await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible()
  })

  test('shows validation error for short password', async ({ page }) => {
    await page.goto('/signup')
    await page.getByLabel('Email').fill(uniqueEmail())
    // Fill short password (only 5 chars, need 8)
    await page.getByLabel('Password').fill('short')
    await page.getByRole('button', { name: 'Create Account' }).click()

    // Zod validation runs on submit and shows error via FormMessage
    await expect(page.getByText('Password must be at least 8 characters')).toBeVisible({
      timeout: 5000,
    })
  })
})

test.describe('Login', () => {
  test('can login with valid credentials', async ({ page }) => {
    // Create a fresh account for this test
    const testEmail = uniqueEmail()
    const testPassword = 'password123'

    // First sign up
    await signUpUser(page, testEmail, testPassword)

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL('/')

    // Now test login
    await page.goto('/login')
    await page.getByLabel('Email').fill(testEmail)
    await page.getByLabel('Password').fill(testPassword)
    await page.getByRole('button', { name: 'Sign In' }).click()

    await expect(page).toHaveURL('/dashboard', { timeout: 15000 })
    // Verify dashboard loaded with user email
    await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible()
    await expect(page.getByTestId('user-email')).toHaveText(testEmail, { timeout: 10000 })
  })

  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('nonexistent@example.com')
    await page.getByLabel('Password').fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign In' }).click()

    // Wait for error toast/message - could be "Invalid email or password" toast
    await expect(page.getByText(/invalid|error|failed/i)).toBeVisible({ timeout: 15000 })
  })
})

test.describe('Dashboard Protection', () => {
  test('unauthenticated user visiting /dashboard is redirected to /login', async ({ page }) => {
    // Clear any existing session by going to a new context
    await page.goto('/dashboard')

    // Should redirect to login
    await expect(page).toHaveURL('/login', { timeout: 10000 })
  })
})

test.describe('Logout', () => {
  test('logout clears session and redirects to landing', async ({ page }) => {
    const email = uniqueEmail()
    await signUpUser(page, email)

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL('/')
  })

  test('after logout, /dashboard redirects to /login', async ({ page }) => {
    const email = uniqueEmail()
    await signUpUser(page, email)

    // Logout
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL('/')

    // Try to access dashboard again
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login', { timeout: 15000 })
  })
})

test.describe('Dashboard', () => {
  test('displays welcome message and user email', async ({ page }) => {
    const email = uniqueEmail()
    await signUpUser(page, email)

    await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible()
    // Verify user email is displayed (JWKS must be working)
    await expect(page.getByTestId('user-email')).toHaveText(email, { timeout: 10000 })
  })
})
