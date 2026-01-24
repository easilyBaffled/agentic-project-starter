import { httpRouter } from 'convex/server'
import { authComponent, createAuth } from './auth'

const http = httpRouter()

// Register Better Auth routes at /api/auth/*
// { cors: true } enables CORS handling for client-side frameworks (React/Vite)
authComponent.registerRoutes(http, createAuth, { cors: true })

export default http
