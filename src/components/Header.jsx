import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import './Header.css'

const Header = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)

  // Check authentication status on component mount and when localStorage changes
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (token && userData) {
        setIsLoggedIn(true)
        setUser(JSON.parse(userData))
      } else {
        setIsLoggedIn(false)
        setUser(null)
      }
    }

    checkAuthStatus()

    // Listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', checkAuthStatus)

    // Custom event for same-tab login/logout
    window.addEventListener('authChange', checkAuthStatus)

    return () => {
      window.removeEventListener('storage', checkAuthStatus)
      window.removeEventListener('authChange', checkAuthStatus)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setIsLoggedIn(false)
    setUser(null)

    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('authChange'))

    // Redirect to dashboard page
    navigate('/dashboard')
  }

  return (
    <header className="header">
      <div className="header-container">
        <Link to={isLoggedIn ? "/home" : "/dashboard"} className="logo">
          <div className="logo-icon">S</div>
          <span className="logo-text">SkillSpring</span>
        </Link>

        <nav className="nav">
          {isLoggedIn ? (
            // Logged in navigation
            <>
              <Link
                to="/home"
                className={`nav-link ${location.pathname === '/home' ? 'active' : ''}`}
              >
                Home
              </Link>
              <Link
                to="/courses"
                className={`nav-link ${location.pathname === '/courses' ? 'active' : ''}`}
              >
                Courses
              </Link>
              <Link
                to="/my-learning"
                className={`nav-link ${location.pathname === '/my-learning' ? 'active' : ''}`}
              >
                My Learning
              </Link>
              <Link
                to="/profile"
                className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                Profile
              </Link>
            </>
          ) : (
            // Not logged in navigation
            <Link
              to="/dashboard"
              className={`nav-link ${location.pathname === '/dashboard' || location.pathname === '/' ? 'active' : ''}`}
            >
              Home
            </Link>
          )}
        </nav>

        <div className="auth-buttons">
          {isLoggedIn ? (
            // Logged in user actions
            <div className="user-menu">
              <span className="user-greeting">Hello, {user?.name}</span>
              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            // Not logged in auth buttons
            <>
              <Link to="/login" className="login-btn">
                Login
              </Link>
              <Link to="/signup" className="signup-btn">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
