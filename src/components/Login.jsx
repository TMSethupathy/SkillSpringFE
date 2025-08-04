import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './Auth.css'

const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const emailInputRef = useRef(null)

  // Function to decode JWT token and extract user info
  const decodeJWT = (token) => {
    try {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      }).join(''))

      return JSON.parse(jsonPayload)
    } catch (error) {
      console.error('Error decoding JWT:', error)
      return null
    }
  }

  // Check if user is already logged in and focus on email field
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Validate token (check if expired)
      const isValid = validateToken(token)
      if (isValid) {
        // User already has a valid token, redirect to home
        navigate('/home')
        return
      }
    }

    // Focus on email field when component mounts
    if (emailInputRef.current) {
      emailInputRef.current.focus()
    }
  }, [navigate])

  // Validate existing token (check if expired)
  const validateToken = (token) => {
    try {
      const decodedToken = decodeJWT(token)
      if (!decodedToken) {
        return false
      }

      // Check if token is expired
      const currentTime = Date.now() / 1000
      if (decodedToken.exp < currentTime) {
        console.log('Token expired')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        return false
      }

      return true
    } catch (err) {
      console.error('Token validation error:', err)
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      return false
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
    // Clear error when user starts typing
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://localhost:8081/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      const data = await response.json()

      if (response.ok) {
        // Store JWT token in localStorage
        localStorage.setItem('token', data.token)

        // Decode JWT token to extract user information
        const decodedToken = decodeJWT(data.token)

        // Try to get user ID from different possible fields in the token
        const userId = decodedToken?.userId || decodedToken?.id || decodedToken?.sub || null

        const userInfo = {
          email: decodedToken?.sub || decodedToken?.email || formData.email,
          role: decodedToken?.role || decodedToken?.authorities?.[0]?.authority || 'ROLE_USER',
          name: decodedToken?.name || decodedToken?.username || formData.email.split('@')[0],
          id: userId
        }

        // If we still don't have a user ID, try to fetch it from the user profile API
        if (!userId) {
          try {
            const profileResponse = await fetch('http://localhost:8081/api/user', {
              headers: {
                'Authorization': `Bearer ${data.token}`,
                'Content-Type': 'application/json',
              },
            });

            if (profileResponse.ok) {
              const profileData = await profileResponse.json();
              userInfo.id = profileData.id;
              userInfo.name = profileData.name || userInfo.name;
              userInfo.email = profileData.email || userInfo.email;
              userInfo.phone = profileData.phone;
              userInfo.language = profileData.language;
              userInfo.role = profileData.role || userInfo.role;
            }
          } catch (profileError) {
            console.error('Error fetching user profile:', profileError);
          }
        }

        localStorage.setItem('user', JSON.stringify(userInfo))

        console.log('Login successful:', data)
        console.log('Decoded token:', decodedToken)
        console.log('User info:', userInfo)

        // Dispatch custom event to notify header component
        window.dispatchEvent(new Event('authChange'))

        // Redirect to home page
        navigate('/home')
      } else {
        // Handle error response
        setError(data.message || 'Login failed. Please check your credentials.')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Sign in to your SkillSpring account</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-input"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              required
              autoComplete="email"
              ref={emailInputRef}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-input"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
              autoComplete="current-password"
            />
          </div>

          {/* <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                className="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="checkbox-text">Remember me</span>
            </label>
            <a
              href="#"
              className="forgot-link"
              onClick={(e) => {
                e.preventDefault();
                console.log('Forgot password clicked');
              }}
            >
              Forgot password?
            </a>
          </div> */}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="auth-link"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
