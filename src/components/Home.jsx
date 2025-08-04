import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'

const Home = () => {
  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showEnrollModal, setShowEnrollModal] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [stats, setStats] = useState({
    coursesAvailable: 0,
    freeCourses: 0,
    expertMentors: 0,
    hoursOfContent: 0
  })

  useEffect(() => {
    fetchCourses()
    fetchStudents()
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
      calculateStats(data, students)
      setError(null)
    } catch (err) {
      console.error('Error fetching courses:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:8081/api/user/students')
      if (!response.ok) {
        throw new Error('Failed to fetch students')
      }
      const data = await response.json()
      setStudents(data)
      calculateStats(courses, data)
    } catch (err) {
      console.error('Error fetching students:', err)
    }
  }

  const calculateStats = (coursesData, studentsData) => {
    if (coursesData.length > 0 || studentsData.length > 0) {
      // Calculate total hours of content
      const totalHours = coursesData.reduce((total, course) => {
        return total + (course.totalContentHours || 0)
      }, 0)

      // Count free courses
      const freeCoursesCount = coursesData.filter(course => course.free === true).length

      // Get unique mentors
      const uniqueMentors = new Set()
      coursesData.forEach(course => {
        if (course.mentorDetails && course.mentorDetails.name) {
          uniqueMentors.add(course.mentorDetails.name)
        }
      })

      setStats({
        coursesAvailable: coursesData.length,
        freeCourses: freeCoursesCount,
        expertMentors: uniqueMentors.size,
        hoursOfContent: totalHours
      })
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

  const handleEnrollClick = (course) => {
    setSelectedCourse(course)
    setShowEnrollModal(true)
  }

  const closeEnrollModal = () => {
    setShowEnrollModal(false)
    setSelectedCourse(null)
  }

  const handlePayment = (paymentMethod) => {
    // Here you would integrate with actual payment processing
    alert(`Processing payment via ${paymentMethod} for ${selectedCourse?.title}`)
    closeEnrollModal()
  }

  // Carousel navigation functions
  const slidesPerView = 3
  const totalSlides = Math.ceil(courses.length / slidesPerView)

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const goToSlide = (index) => {
    setCurrentSlide(index)
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Learn & Grow with<br />
              <span className="hero-highlight">SkillSpring</span>
            </h1>
            <p className="hero-description">
              Discover world-class courses from expert mentors. Build skills that
              matter and advance your career.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-number">{stats.coursesAvailable}+</div>
            <div className="stat-label">Courses Available</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.freeCourses}+</div>
            <div className="stat-label"> Free Courses</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.expertMentors}+</div>
            <div className="stat-label">Expert Mentors</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.hoursOfContent}+</div>
            <div className="stat-label">Hours of Content</div>
          </div>
        </div>
      </section>

      {/* Available Courses Section */}
      <section className="courses-section">
        <div className="courses-container">
          <h2 className="courses-title">Available Courses</h2>
          <p className="courses-subtitle">
            Discover our comprehensive course catalog and start your learning journey today.
          </p>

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
            <div className="courses-carousel-container">
              {/* Navigation Arrows */}
              <button
                className="carousel-arrow carousel-arrow-left"
                onClick={prevSlide}
                disabled={totalSlides <= 1}
              >
                ←
              </button>

              <button
                className="carousel-arrow carousel-arrow-right"
                onClick={nextSlide}
                disabled={totalSlides <= 1}
              >
                →
              </button>

              {/* Carousel Track */}
              <div className="courses-carousel-track">
                <div
                  className="courses-carousel-slides"
                  style={{
                    transform: `translateX(-${currentSlide * 100}%)`,
                    width: `${totalSlides * 100}%`
                  }}
                >
                  {Array.from({ length: totalSlides }).map((_, slideIndex) => (
                    <div key={slideIndex} className="carousel-slide">
                      <div className="courses-grid">
                        {courses
                          .slice(slideIndex * slidesPerView, (slideIndex + 1) * slidesPerView)
                          .map((course) => (
                            <div key={course.id} className="course-card">
                              <div className="course-header">
                                <div className="course-thumbnail">
                                  <div className="course-level-badge">{course.level}</div>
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
                                  <button
                                    className="enroll-btn"
                                    onClick={() => handleEnrollClick(course)}
                                  >
                                    Enroll Now
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slide Indicators */}
              {totalSlides > 1 && (
                <div className="carousel-indicators">
                  {Array.from({ length: totalSlides }).map((_, index) => (
                    <button
                      key={index}
                      className={`carousel-dot ${currentSlide === index ? 'active' : ''}`}
                      onClick={() => goToSlide(index)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Enrollment Modal */}
      {showEnrollModal && selectedCourse && (
        <div className="enroll-modal-overlay" onClick={closeEnrollModal}>
          <div className="enroll-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Enroll in Course</h2>
              <button className="close-btn" onClick={closeEnrollModal}>×</button>
            </div>

            <div className="modal-content">
              <div className="course-summary">
                <div className="course-info">
                  <h3 className="course-name">{selectedCourse.title}</h3>
                  <p className="course-instructor">By {selectedCourse.mentorDetails.name}</p>
                  <div className="course-details">
                    <span className="course-duration">{selectedCourse.totalContentHours} hours</span>
                    <span className="course-level">{selectedCourse.level}</span>
                  </div>
                </div>
                <div className="course-price-display">
                  {selectedCourse.free ? (
                    <span className="price-free-large">Free</span>
                  ) : (
                    <span className="price-paid-large">₹{selectedCourse.price}</span>
                  )}
                </div>
              </div>

              <div className="enrollment-sections">
                <div className="navigation-details">
                  <h4 className="section-title">📍 Navigation Details</h4>
                  <div className="nav-info">
                    <div className="nav-item">
                      <span className="nav-label">Course Access:</span>
                      <span className="nav-value">Lifetime Access</span>
                    </div>
                    <div className="nav-item">
                      <span className="nav-label">Platform:</span>
                      <span className="nav-value">SkillSpring Learning Portal</span>
                    </div>
                    <div className="nav-item">
                      <span className="nav-label">Device Support:</span>
                      <span className="nav-value">Mobile, Tablet, Desktop</span>
                    </div>
                    <div className="nav-item">
                      <span className="nav-label">Download:</span>
                      <span className="nav-value">Offline viewing available</span>
                    </div>
                  </div>
                </div>

                <div className="payment-details">
                  <h4 className="section-title">💳 Payment Details</h4>
                  {selectedCourse.free ? (
                    <div className="free-enrollment">
                      <p className="free-message">This course is completely free!</p>
                      <button
                        className="enroll-free-btn"
                        onClick={() => handlePayment('Free')}
                      >
                        Enroll for Free
                      </button>
                    </div>
                  ) : (
                    <div className="payment-options">
                      <div className="payment-methods">
                        <button
                          className="payment-btn credit-card"
                          onClick={() => handlePayment('Credit Card')}
                        >
                          <span className="payment-icon">💳</span>
                          Credit/Debit Card
                        </button>
                        <button
                          className="payment-btn upi"
                          onClick={() => handlePayment('UPI')}
                        >
                          <span className="payment-icon">📱</span>
                          UPI Payment
                        </button>
                        <button
                          className="payment-btn netbanking"
                          onClick={() => handlePayment('Net Banking')}
                        >
                          <span className="payment-icon">🏦</span>
                          Net Banking
                        </button>
                        <button
                          className="payment-btn wallet"
                          onClick={() => handlePayment('Digital Wallet')}
                        >
                          <span className="payment-icon">👛</span>
                          Digital Wallet
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Home
