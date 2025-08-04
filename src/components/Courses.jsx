import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Courses.css'

const Courses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [sortBy, setSortBy] = useState('title')

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8081/api/courses')
      if (!response.ok) {
        throw new Error('Failed to fetch courses')
      }
      const data = await response.json()
      setCourses(data)
      setError(null)
    } catch (err) {
      console.error('Error fetching courses:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star filled">★</span>)
    }

    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>)
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star">★</span>)
    }

    return stars
  }

  // Filter and sort courses
  const filteredAndSortedCourses = courses
    .filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.mentorDetails.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesLevel = levelFilter === 'all' || course.level.toLowerCase() === levelFilter.toLowerCase()
      return matchesSearch && matchesLevel
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'price':
          return a.price - b.price
        case 'rating':
          return b.averageRating - a.averageRating
        case 'learners':
          return b.totalLearners - a.totalLearners
        default:
          return 0
      }
    })

  return (
    <div className="courses-page">
      {/* Header Section */}
      <section className="courses-header">
        <div className="courses-header-container">
          <h1 className="courses-page-title">All Courses</h1>
          <p className="courses-page-subtitle">
            Explore our complete catalog of courses and find the perfect learning path for you.
          </p>
        </div>
      </section>

      {/* Filters Section */}
      <section className="courses-filters">
        <div className="filters-container">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-controls">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="title">Sort by Title</option>
              <option value="price">Sort by Price</option>
              <option value="rating">Sort by Rating</option>
              <option value="learners">Sort by Popularity</option>
            </select>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className="courses-content">
        <div className="courses-content-container">
          {loading && (
            <div className="courses-loading">
              <p>Loading courses...</p>
            </div>
          )}

          {error && (
            <div className="courses-error">
              <p>Error loading courses: {error}</p>
              <button onClick={fetchCourses} className="retry-btn">Try Again</button>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="courses-count">
                <p>Showing {filteredAndSortedCourses.length} of {courses.length} courses</p>
              </div>
              
              <div className="courses-grid">
                {filteredAndSortedCourses.map((course) => (
                  <div key={course.id} className="course-card">
                    <div className="course-header">
                      <div className="course-thumbnail">
                        <div className="course-level-badge">{course.level}</div>
                        <div className="course-icon">📚</div>
                      </div>
                    </div>
                    
                    <div className="course-content">
                      <h3 className="course-title">{course.title}</h3>
                      <p className="course-description">{course.description}</p>
                      <p className="course-instructor">By {course.mentorDetails.name}</p>
                      
                      <div className="course-rating">
                        <div className="stars">
                          {renderStars(course.averageRating)}
                        </div>
                        <span className="rating-text">
                          {course.averageRating} ({course.totalLearners} learners)
                        </span>
                      </div>
                      
                      <div className="course-meta">
                        <span className="course-hours">{course.totalContentHours} total hours</span>
                      </div>
                      
                      <div className="course-footer">
                        <div className="course-price">
                          {course.free ? (
                            <span className="price-free">Free</span>
                          ) : (
                            <span className="price-paid">₹{course.price}</span>
                          )}
                        </div>
                        <Link
                          to={`/course/${course.id}`}
                          className="enroll-btn"
                        >
                          Enroll Now
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredAndSortedCourses.length === 0 && (
                <div className="no-courses">
                  <p>No courses found matching your criteria.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default Courses
