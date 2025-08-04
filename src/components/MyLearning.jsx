import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './MyLearning.css'

const MyLearning = () => {
  const [userCourses, setUserCourses] = useState([])
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchUserCourses()
  }, [])

  const fetchUserCourses = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      if (!token) {
        setLoading(false)
        return
      }

      // Fetch user courses using the specific API endpoints
      const [userCoursesResponse, allUserCoursesResponse] = await Promise.all([
        fetch('http://localhost:8081/api/user-courses/user/1', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch('http://localhost:8081/api/user-courses', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ])

      if (!userCoursesResponse.ok) {
        throw new Error('Failed to fetch user courses')
      }

      const userCoursesData = await userCoursesResponse.json()
      setUserCourses(userCoursesData)

      // Also get all user courses data if needed
      if (allUserCoursesResponse.ok) {
        const allUserCoursesData = await allUserCoursesResponse.json()
        console.log('All user courses:', allUserCoursesData)
      }
      
      // Fetch full course details for enrolled courses
      const coursesResponse = await fetch('http://localhost:8081/api/courses')
      if (coursesResponse.ok) {
        const allCourses = await coursesResponse.json()
        const enrolledCoursesWithDetails = userCoursesData.map(userCourse => {
          const courseDetails = allCourses.find(course => course.id === userCourse.courseId)
          return {
            ...userCourse,
            courseDetails
          }
        })
        setEnrolledCourses(enrolledCoursesWithDetails)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadgeClass = (status) => {
    switch (status.toUpperCase()) {
      case 'ENROLLED':
        return 'status-enrolled'
      case 'IN_PROGRESS':
        return 'status-in-progress'
      case 'COMPLETED':
        return 'status-completed'
      case 'DROPPED':
        return 'status-dropped'
      default:
        return 'status-enrolled'
    }
  }

  const getLevelBadgeClass = (level) => {
    switch (level.toLowerCase()) {
      case '-':
        return 'level-'
      case 'intermediate':
        return 'level-intermediate'
      case 'advanced':
        return 'level-advanced'
      default:
        return 'level-'
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="my-learning">
      {/* Hero Section */}
      {/* <section className="learning-hero">
        <div className="learning-hero-container">
          <h1 className="learning-hero-title">My  Journey</h1>
          <p className="learning-hero-subtitle">
            Track your progress and continue learning with your enrolled courses
          </p>
        </div>
      </section> */}
      {/* My Enrolled Courses Section */}
      <section className="enrolled-courses-section">
        <div className="enrolled-courses-container">
          <div className="section-header">
            <h2 className="section-title">My Enrolled Courses</h2>
            <p className="section-subtitle">
              Continue your learning journey with your enrolled courses.
            </p>
          </div>
          
          {loading && (
            <div className="courses-loading">
              <div className="loading-spinner"></div>
              <p>Loading your courses...</p>
            </div>
          )}
          
          {error && (
            <div className="courses-error">
              <p>Error loading your courses: {error}</p>
              <button onClick={fetchUserCourses} className="retry-btn">Try Again</button>
            </div>
          )}
          
          {!loading && !error && enrolledCourses.length === 0 && (
            <div className="no-courses">
              <div className="no-courses-icon">📚</div>
              <h3>No Enrolled Courses Yet</h3>
              <p>Start your learning journey by enrolling in courses from our catalog.</p>
              <Link
                to="/courses"
                className="browse-courses-btn"
              >
                Browse Courses
              </Link>
            </div>
          )}
          
          {!loading && !error && enrolledCourses.length > 0 && (
            <div className="enrolled-courses-grid">
              {enrolledCourses.map((enrollment) => (
                <div key={enrollment.id} className="enrolled-course-card">
                  <div className="course-card-header">
                    <div className={`course-status ${getStatusBadgeClass(enrollment.status)}`}>
                      {enrollment.status}
                    </div>
                    <div className="course-progress">
                      <div className="progress-bar">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">{enrollment.progress}%</span>
                    </div>
                  </div>
                  
                  {enrollment.courseDetails && (
                    <div className="course-card-content">
                      <h3 className="course-card-title">{enrollment.courseDetails.title}</h3>
                      <p className="course-card-description">{enrollment.courseDetails.description}</p>
                      <p className="course-card-mentor">By {enrollment.courseDetails.mentorDetails.name}</p>
                      
                      <div className="course-card-stats">
                        <div className="enrollment-date">
                          Enrolled: {formatDate(enrollment.enrolledAt)}
                        </div>
                        {enrollment.completedAt && (
                          <div className="completion-date">
                            Completed: {formatDate(enrollment.completedAt)}
                          </div>
                        )}
                      </div>
                      
                      <div className="course-card-footer">
                        <div className={`course-level ${getLevelBadgeClass(enrollment.courseDetails.level)}`}>
                          {enrollment.courseDetails.level}
                        </div>
                        <button 
                          className="continue-learning-btn"
                          onClick={() => console.log('Continue course:', enrollment.courseId)}
                        >
                          {enrollment.progress === 0 ? 'Start Learning' : 'Continue Learning'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default MyLearning
