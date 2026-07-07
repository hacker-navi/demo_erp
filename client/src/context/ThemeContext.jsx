/**
 * CampusConnect ERP - Theme Context (Dark Mode)
 * ================================================
 * Manages light/dark theme toggle.
 * Saves preference to localStorage so it persists across sessions.
 * 
 * USAGE:
 *   const { isDark, toggleTheme } = useTheme()
 */

import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  // Check localStorage for saved theme, default to 'light'
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    // Auto-detect system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  // Apply 'dark' class to <html> element whenever isDark changes
  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => setIsDark(prev => !prev)

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
