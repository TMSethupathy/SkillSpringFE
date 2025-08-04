import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import './CourseDetails.css'

const CourseDetails = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [allCourses, setAllCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [currentCourseIndex, setCurrentCourseIndex] = useState(0)

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails()
    }
  }, [courseId])

  const fetchCourseDetails = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8081/api/courses')

      if (!response.ok) {
        throw new Error('Failed to fetch courses')
      }

      const courses = await response.json()
      const selectedCourse = courses.find(c => c.id === parseInt(courseId))

      if (!selectedCourse) {
        throw new Error('Course not found')
      }

      setAllCourses(courses)
      setCourse(selectedCourse)

      // Find current course index for navigation
      const courseIndex = courses.findIndex(c => c.id === parseInt(courseId))
      setCurrentCourseIndex(courseIndex)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEnrollment = async () => {
    try {
      setIsEnrolling(true)
      const token = localStorage.getItem('token')
      
      if (!token) {
        navigate('/login')
        return
      }

      // Here you would typically make an API call to enroll the user
      // For now, we'll simulate the enrollment process
      await new Promise(resolve => setTimeout(resolve, 2000))

      alert('Successfully enrolled in the course!')
      navigate('/my-learning')
    } catch (err) {
      alert('Enrollment failed. Please try again.')
    } finally {
      setIsEnrolling(false)
    }
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const navigateToCourse = (direction) => {
    const newIndex = direction === 'prev'
      ? Math.max(0, currentCourseIndex - 1)
      : Math.min(allCourses.length - 1, currentCourseIndex + 1)

    if (newIndex !== currentCourseIndex && allCourses[newIndex]) {
      const newCourseId = allCourses[newIndex].id
      navigate(`/course/${newCourseId}`)
    }
  }

  const goToCoursePage = (index) => {
    if (allCourses[index]) {
      const courseId = allCourses[index].id
      navigate(`/course/${courseId}`)
    }
  }

  if (loading) {
    return (
      <div className="course-details">
        <div className="course-details-container">
          <div className="loading-section">
            <div className="loading-spinner"></div>
            <p>Loading course details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="course-details">
        <div className="course-details-container">
          <div className="error-section">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button className="retry-btn" onClick={fetchCourseDetails}>
              Try Again
            </button>
            <Link to="/home" className="back-btn">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="course-details">
        <div className="course-details-container">
          <div className="error-section">
            <h3>Course not found</h3>
            <Link to="/home" className="back-btn">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="course-details">
      <div className="course-details-container">
        {/* Header */}
        <div className="course-header">
          <Link to="/courses" className="back-button">
            ← Back to Courses
          </Link>
          <div className="course-rating">
            <div className="stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className="star">⭐</span>
              ))}
            </div>
          </div>
        </div>

        {/* Course Content */}
        <div className="course-content">
          {/* Left Column - Course Info */}
          <div className="course-info">
            <h1 className="course-title">{course.title}</h1>
            
            <div className="course-meta">
              <div className="instructor-info">
                <div className="instructor-avatar">
                  <span>{course.instructor?.charAt(0) || 'I'}</span>
                </div>
                <div className="instructor-details">
                  <p className="instructor-name">By {course.instructor || 'Instructor'}</p>
                  <p className="course-categories">
                    Categories: <span className="category">{course.category}</span>, 
                    <span className="category">Video Course</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Course Video/Image */}
            <div className="course-media">
              <div className="video-placeholder">
                <div className="play-button">▶</div>
                <img 
                  src={course.image || '/api/placeholder/600/400'} 
                  alt={course.title}
                  className="course-image"
                />
              </div>
            </div>

            {/* Course Description */}
            <div className="course-description">
              <h3>Course Description</h3>
              <p>{course.description || 'This comprehensive course will teach you everything you need to know about the subject. Perfect for beginners and intermediate learners.'}</p>
            </div>

            {/* Course Stats */}
            <div className="course-stats">
              <div className="stat-item">
                <span className="stat-icon">📊</span>
                <span className="stat-label">All Levels</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">👥</span>
                <span className="stat-label">{course.enrolledStudents || 25} Total Enrolled</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">⏱️</span>
                <span className="stat-label">{formatDuration(course.duration || 263)} Duration</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">📅</span>
                <span className="stat-label">{formatDate(course.updatedAt || new Date())} Last Updated</span>
              </div>
            </div>
          </div>

          {/* Right Column - Payment Details */}
          <div className="payment-section">
            <div className="payment-card">
              <div className="price-section">
                <div className="price">₹{course.price || '5,299'}.00</div>
              </div>

              <button 
                className="enroll-button"
                onClick={handleEnrollment}
                disabled={isEnrolling}
              >
                {isEnrolling ? 'Enrolling...' : 'Add to cart'}
              </button>

              <div className="course-includes">
                <h4>A course by</h4>
                <div className="instructor-card">
                  <div className="instructor-avatar-small">
                    <span>{course.instructor?.charAt(0) || 'I'}</span>
                  </div>
                  <div className="instructor-info-small">
                    <p className="instructor-name-small">{course.instructor || 'Instructor'}</p>
                    <p className="instructor-platform">Online Educational Platform</p>
                  </div>
                </div>
              </div>

              <div className="course-features">
                <h4>This course includes:</h4>
                <ul>
                  <li>📹 {formatDuration(course.duration || 263)} on-demand video</li>
                  <li>📄 Downloadable resources</li>
                  <li>📱 Access on mobile and TV</li>
                  <li>🏆 Certificate of completion</li>
                  <li>♾️ Full lifetime access</li>
                  <li>💰 30-day money-back guarantee</li>
                </ul>
              </div>

              <div className="wishlist-share">
                <button className="wishlist-btn">
                  🤍 Wishlist
                </button>
                <button className="share-btn">
                  📤 Share
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Course Navigation */}
        {allCourses.length > 1 && (
          <div className="course-navigation">
            <div className="navigation-controls">
              <button
                className="nav-arrow nav-prev"
                onClick={() => navigateToCourse('prev')}
                disabled={currentCourseIndex === 0}
              >
                ←
              </button>

              <div className="navigation-dots">
                {allCourses.slice(0, 5).map((_, index) => (
                  <button
                    key={index}
                    className={`nav-dot ${index === currentCourseIndex ? 'active' : ''}`}
                    onClick={() => goToCoursePage(index)}
                  />
                ))}
              </div>

              <button
                className="nav-arrow nav-next"
                onClick={() => navigateToCourse('next')}
                disabled={currentCourseIndex === allCourses.length - 1}
              >
                →
              </button>
            </div>

            <div className="explore-programs">
              <Link
                to="/courses"
                className="explore-btn"
              >
                Explore All Programs
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CourseDetails
