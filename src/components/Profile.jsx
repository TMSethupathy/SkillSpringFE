import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Profile.css'

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userCourses, setUserCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setEditForm(parsedUser);
    }

    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Please login to view your profile');
        setLoading(false);
        return;
      }

      const userData = localStorage.getItem('user');
      if (!userData) {
        setError('User data not found. Please login again.');
        setLoading(false);
        return;
      }

      const parsedUser = JSON.parse(userData);

      // Fetch user courses and all courses in parallel
      const [userCoursesResponse, allCoursesResponse] = await Promise.all([
        fetch(`http://localhost:8081/api/user-courses/user/${parsedUser.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch('http://localhost:8081/api/courses', {
          headers: {
            'Content-Type': 'application/json',
          },
        })
      ]);

      if (userCoursesResponse.ok) {
        const userCoursesData = await userCoursesResponse.json();
        setUserCourses(userCoursesData);
      }

      if (allCoursesResponse.ok) {
        const allCoursesData = await allCoursesResponse.json();
        setAllCourses(allCoursesData);
      }

      setError(null);
    } catch (err) {
      console.error('Error fetching profile data:', err);
      setError('Failed to load profile data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setEditForm(user);
    }
  };

  const handleInputChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = () => {
    // Update localStorage with new user data
    localStorage.setItem('user', JSON.stringify(editForm));
    setUser(editForm);
    setIsEditing(false);
    
    // Dispatch event to update header
    window.dispatchEvent(new Event('authChange'));
    
    // Here you would typically make an API call to update the user profile
    console.log('Profile updated:', editForm);
  };

  const getProfileStats = () => {
    const enrolledCourses = userCourses.length;
    const completedCourses = Math.floor(enrolledCourses * 0.6); // Mock completion rate
    const totalHours = userCourses.reduce((total, course) => total + (course.totalContentHours || 0), 0);
    
    return {
      enrolled: enrolledCourses,
      completed: completedCourses,
      hours: Math.round(totalHours)
    };
  };

  const stats = getProfileStats();

  if (loading) {
    return (
      <div className="profile">
        <div className="profile-container">
          <div className="loading-section">
            <div className="loading-spinner"></div>
            <p>Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile">
        <div className="profile-container">
          <div className="error-section">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button className="retry-btn" onClick={fetchProfileData}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile">
        <div className="profile-container">
          <div className="error-section">
            <h3>Please login to view your profile</h3>
            <Link
              to="/login"
              className="login-btn"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
          <div className="profile-info">
            <h1 className="profile-name">{user.name}</h1>
            <p className="profile-role">{user.role}</p>
            <p className="profile-email">{user.email}</p>
          </div>

        </div>

        {/* Profile Details */}
        <div className="profile-details">
          <div className="profile-section">
            <h2 className="section-title">Personal Information</h2>
            {isEditing ? (
              <div className="edit-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editForm.name || ''}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={editForm.email || ''}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={editForm.phone || ''}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Language</label>
                  <select
                    name="language"
                    value={editForm.language || 'English'}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
      
                  </select>
                </div>
                <div className="form-actions">
                  <button className="save-btn" onClick={handleSaveProfile}>
                    Save Changes
                  </button>
                  <button className="cancel-btn" onClick={handleEditToggle}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Full Name:</span>
                  <span className="info-value">{user.name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Phone:</span>
                  <span className="info-value">{user.phone || 'Not provided'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Language:</span>
                  <span className="info-value">{user.language || 'English'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Role:</span>
                  <span className="info-value">{user.role}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Member Since:</span>
                  <span className="info-value">
                    {new Date().toLocaleDateString()} {/* Mock date */}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="profile-actions-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="action-buttons">
            <Link
              to="/my-learning"
              className="action-btn primary"
            >
              View My Learning
            </Link>
            <Link
              to="/courses"
              className="action-btn secondary"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
