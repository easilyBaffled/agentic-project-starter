import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>

/**
 * Login page with email/password authentication.
 * Redirects authenticated users to the dashboard.
 */
export function LoginPage() {
  const { isAuthenticated, isLoading, signIn } = useAuth()
  const navigate = useNavigate()
  const getOrCreateAppUser = useMutation(api.users.getOrCreateAppUser)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isLoading, isAuthenticated, navigate])

  async function onSubmit(data: LoginFormValues) {
    setIsSubmitting(true)

    try {
      await signIn(
        {
          email: data.email,
          password: data.password,
        },
        {
          onError: (ctx) => {
            // Check for invalid credentials error
            const message = ctx.error.message?.toLowerCase() || ''
            if (
              message.includes('invalid') ||
              message.includes('credentials') ||
              message.includes('password') ||
              message.includes('user not found')
            ) {
              toast.error('Invalid email or password')
            } else {
              toast.error('Connection failed. Please try again.')
            }
            setIsSubmitting(false)
          },
          onSuccess: async () => {
            try {
              await getOrCreateAppUser()
              toast.success('Welcome back!')
              navigate('/dashboard', { replace: true })
            } catch {
              toast.error('Failed to load account')
            } finally {
              setIsSubmitting(false)
            }
          },
        }
      )
    } catch (error) {
      // Network or unexpected error
      const message = error instanceof Error ? error.message.toLowerCase() : ''
      if (
        message.includes('invalid') ||
        message.includes('credentials') ||
        message.includes('password') ||
        message.includes('user not found')
      ) {
        toast.error('Invalid email or password')
      } else {
        toast.error('Connection failed. Please try again.')
      }
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 dark:border-neutral-100" />
      </div>
    )
  }

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-4 py-3 sm:px-6 lg:px-8">
        <Button variant="ghost" asChild>
          <Link to="/">← Back</Link>
        </Button>
      </header>

      {/* Form */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm space-y-6">
          <h1 className="text-2xl font-bold text-center">Sign In</h1>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </Form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/signup" className="underline hover:text-foreground">
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
