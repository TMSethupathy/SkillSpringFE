// API utility functions
const API_BASE_URL = 'http://localhost:8081/api'

// Get authentication headers
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

// Generic API call function
export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: getAuthHeaders(),
    ...options
  }

  try {
    const response = await fetch(url, config)
    
    // Handle authentication errors
    if (response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.dispatchEvent(new Event('authChange'))
      throw new Error('Authentication failed. Please login again.')
    }

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('API call error:', error)
    throw error
  }
}

// Specific API functions
export const getUserProfile = () => apiCall('/user')

export const updateUserProfile = (userData) => apiCall('/user', {
  method: 'PUT',
  body: JSON.stringify(userData)
})

export const getStudents = () => apiCall('/user/students')

export const getCourses = () => apiCall('/courses')
