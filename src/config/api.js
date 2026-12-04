// Set VITE_API_BASE_URL in production to the deployed Laravel API origin.
// An empty value keeps local development using Vite's /api proxy.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
