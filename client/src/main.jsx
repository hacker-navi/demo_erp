/**
 * CampusConnect ERP - main.jsx
 * ==============================
 * The entry point for the React application.
 * This is the first file Vite loads.
 * 
 * It mounts the React app into the <div id="root"> in index.html.
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'

import './index.css'              // Global styles + Tailwind
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import AppRouter from './routes/router'

// React Query client — manages all API data caching
// staleTime: Data is considered fresh for 5 minutes (won't re-fetch unnecessarily)
// retry: Retry failed requests 1 time before showing error
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Mount the app
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* ThemeProvider — manages dark/light mode */}
    <ThemeProvider>
      {/* QueryClientProvider — enables React Query throughout the app */}
      <QueryClientProvider client={queryClient}>
        {/* AuthProvider — manages user login state */}
        <AuthProvider>
          {/* AppRouter — handles all page routing */}
          <AppRouter />

          {/* Toast notifications — shows success/error popups */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '10px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
              },
              success: {
                style: {
                  background: '#f0fdf4',
                  color: '#166534',
                  border: '1px solid #bbf7d0',
                },
                iconTheme: { primary: '#16a34a', secondary: '#f0fdf4' },
              },
              error: {
                style: {
                  background: '#fef2f2',
                  color: '#991b1b',
                  border: '1px solid #fecaca',
                },
                iconTheme: { primary: '#dc2626', secondary: '#fef2f2' },
              },
            }}
          />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>
)
