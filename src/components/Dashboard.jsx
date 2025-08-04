import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './Dashboard.css'

const Dashboard = () => {
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [studentsError, setStudentsError] = useState(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [currentStudentSlide, setCurrentStudentSlide] = useState(0)
  const [currentCompanySlide, setCurrentCompanySlide] = useState(0)
  const [stats, setStats] = useState({
    coursesAvailable: 0,
    studentsEnrolled: 0,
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
      setError(null)

      // Calculate course stats
      const totalHours = data.reduce((sum, course) => sum + course.totalContentHours, 0)
      const uniqueMentors = new Set(data.map(course => course.mentorDetails.name)).size

      setStats(prevStats => ({
        ...prevStats,
        coursesAvailable: data.length,
        expertMentors: uniqueMentors,
        hoursOfContent: totalHours
      }))
    } catch (err) {
      console.error('Error fetching courses:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudents = async () => {
    try {
      setStudentsLoading(true)
      const response = await fetch('http://localhost:8081/api/user/students')
      if (!response.ok) {
        throw new Error('Failed to fetch students')
      }
      const data = await response.json()
      setStudents(data)
      setStudentsError(null)

      // Update student stats
      setStats(prevStats => ({
        ...prevStats,
        studentsEnrolled: data.length
      }))
    } catch (err) {
      console.error('Error fetching students:', err)
      setStudentsError(err.message)
    } finally {
      setStudentsLoading(false)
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

  // Students carousel navigation functions
  const studentSlidesPerView = 3
  const totalStudentSlides = Math.ceil(students.length / studentSlidesPerView)

  const nextStudentSlide = () => {
    setCurrentStudentSlide((prev) => (prev + 1) % totalStudentSlides)
  }

  const prevStudentSlide = () => {
    setCurrentStudentSlide((prev) => (prev - 1 + totalStudentSlides) % totalStudentSlides)
  }

  const goToStudentSlide = (index) => {
    setCurrentStudentSlide(index)
  }

  // Companies carousel navigation functions
  const companiesPerSlide = 4
  const companies = [
    { name: 'SIEMENS', logo: 'https://logo.clearbit.com/siemens.com' },
    { name: 'Accenture', logo: 'https://logo.clearbit.com/accenture.com' },
    { name: 'CaratLane', logo: 'https://logo.clearbit.com/caratlane.com' },
    { name: 'L&T', logo: 'https://logo.clearbit.com/larsentoubro.com' },
    { name: 'Lenovo', logo: 'https://logo.clearbit.com/lenovo.com' },
    { name: 'Justdial', logo: 'https://logo.clearbit.com/justdial.com' },
    { name: 'ThoughtWorks', logo: 'https://logo.clearbit.com/thoughtworks.com' },
    { name: 'TCS', logo: 'https://logo.clearbit.com/tcs.com' },
    { name: 'Wipro', logo: 'https://logo.clearbit.com/wipro.com' },
    { name: 'Comcast', logo: 'https://logo.clearbit.com/comcast.com' },
    { name: 'Klenty', logo: 'https://logo.clearbit.com/klenty.com' },
    { name: 'Zoho', logo: 'https://logo.clearbit.com/zoho.com' },
    { name: 'Virtusa', logo: 'https://logo.clearbit.com/virtusa.com' },
    { name: 'IBM', logo: 'https://logo.clearbit.com/ibm.com' },
    { name: 'JLL', logo: 'https://logo.clearbit.com/jll.com' },
    { name: 'Fiserv', logo: 'https://logo.clearbit.com/fiserv.com' },
    { name: 'Tech Mahindra', logo: 'https://logo.clearbit.com/techmahindra.com' },
    { name: 'Grappus', logo: 'https://logo.clearbit.com/grappus.com' },
    { name: 'Cognizant', logo: 'https://logo.clearbit.com/cognizant.com' },
    { name: 'PayPal', logo: 'https://logo.clearbit.com/paypal.com' },
    { name: 'Capgemini', logo: 'https://logo.clearbit.com/capgemini.com' }
  ]
  const totalCompanySlides = Math.ceil(companies.length / companiesPerSlide)

  const nextCompanySlide = () => {
    setCurrentCompanySlide((prev) => (prev + 1) % totalCompanySlides)
  }

  const prevCompanySlide = () => {
    setCurrentCompanySlide((prev) => (prev - 1 + totalCompanySlides) % totalCompanySlides)
  }

  const goToCompanySlide = (index) => {
    setCurrentCompanySlide(index)
  }

  return (
    <div className="dashboard">
      {/* Hero Section */}
      <section className="dashboard-hero">
        <div className="dashboard-hero-container">
          <div className="dashboard-hero-content">
            <h1 className="dashboard-hero-title">
              Welcome to <span className="hero-highlight">SkillSpring</span>
            </h1>
            <p className="dashboard-hero-description">
              Your gateway to professional learning and skill development.
              Join thousands of learners who are advancing their careers with our expert-led courses.
            </p>
          </div>
        </div>
      </section>

    

      {/* Available Courses Section */}
      <section className="dashboard-courses">
        <div className="dashboard-courses-container">
          <h2 className="dashboard-courses-title">Available Courses</h2>
          <p className="dashboard-courses-subtitle">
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

          {!loading && !error && courses.length > 6 && (
            <div className="view-all-courses">
              <Link
                to="/courses"
                className="view-all-btn"
              >
                View All Courses
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Our Students Section */}
      <section className="dashboard-students">
        <div className="dashboard-students-container">
          <h2 className="dashboard-students-title">Our Students</h2>
          <p className="dashboard-students-subtitle">
            Meet our talented learners on their journey to success
          </p>

          {studentsLoading && (
            <div className="students-loading">
              <p>Loading students...</p>
            </div>
          )}

          {studentsError && (
            <div className="students-error">
              <p>Error loading students: {studentsError}</p>
              <button onClick={fetchStudents} className="retry-btn">Try Again</button>
            </div>
          )}

          {!studentsLoading && !studentsError && (
            <div className="students-carousel-container">
              {/* Navigation Arrows */}
              <button
                className="carousel-arrow carousel-arrow-left"
                onClick={prevStudentSlide}
                disabled={totalStudentSlides <= 1}
              >
                ←
              </button>

              <button
                className="carousel-arrow carousel-arrow-right"
                onClick={nextStudentSlide}
                disabled={totalStudentSlides <= 1}
              >
                →
              </button>

              {/* Carousel Track */}
              <div className="students-carousel-track">
                <div
                  className="students-carousel-slides"
                  style={{
                    transform: `translateX(-${currentStudentSlide * 100}%)`,
                    width: `${totalStudentSlides * 100}%`
                  }}
                >
                  {Array.from({ length: totalStudentSlides }).map((_, slideIndex) => (
                    <div key={slideIndex} className="carousel-slide">
                      <div className="students-grid">
                        {students
                          .slice(slideIndex * studentSlidesPerView, (slideIndex + 1) * studentSlidesPerView)
                          .map((student) => (
                            <div key={student.id} className="student-card">
                              <div className="student-avatar">
                                <div className="avatar-circle">
                                  {student.name.charAt(0).toUpperCase()}
                                </div>
                              </div>

                              <div className="student-info">
                                <h3 className="student-name">{student.name}</h3>
                                <p className="student-email">{student.email}</p>

                                <div className="student-badges">
                                  <span className="language-badge">{student.language}</span>
                                  <span className="role-badge">{student.role}</span>
                                </div>

                                <div className="student-joined">
                                  <span className="joined-text">
                                    Joined: {new Date(student.createdAt).toLocaleDateString()}
                                  </span>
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
              {totalStudentSlides > 1 && (
                <div className="carousel-indicators">
                  {Array.from({ length: totalStudentSlides }).map((_, index) => (
                    <button
                      key={index}
                      className={`carousel-dot ${currentStudentSlide === index ? 'active' : ''}`}
                      onClick={() => goToStudentSlide(index)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {!studentsLoading && !studentsError && students.length > 6 && (
            <div className="view-all-students">
              <Link
                to="/students"
                className="view-all-btn"
              >
                View All Students
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Where Do Our Students Work Section */}
      <section className="student-companies">
        <div className="student-companies-container">
          <h2 className="student-companies-title">Where Do Our Students Work?</h2>

          <div className="companies-carousel-container">
            {/* Navigation Arrows */}
            <button
              className="carousel-arrow carousel-arrow-left"
              onClick={prevCompanySlide}
              disabled={totalCompanySlides <= 1}
            >
              ←
            </button>

            <button
              className="carousel-arrow carousel-arrow-right"
              onClick={nextCompanySlide}
              disabled={totalCompanySlides <= 1}
            >
              →
            </button>

            {/* Carousel Track */}
            <div className="companies-carousel-track">
              <div
                className="companies-carousel-slides"
                style={{
                  transform: `translateX(-${currentCompanySlide * 100}%)`,
                  width: `${totalCompanySlides * 20}%`
                }}
              >
                {Array.from({ length: totalCompanySlides }).map((_, slideIndex) => (
                  <div key={slideIndex} className="carousel-slide">
                    <div className="companies-grid">
                      {companies
                        .slice(slideIndex * companiesPerSlide, (slideIndex + 1) * companiesPerSlide)
                        .map((company, index) => (
                          <div key={`${slideIndex}-${index}`} className="company-logo">
                            <div className="company-logo-container">
                              <img
                                src={company.logo}
                                alt={`${company.name} logo`}
                                className="company-logo-img"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'block';
                                }}
                              />
                              <div className="company-fallback" style={{display: 'none'}}>
                                {company.name.charAt(0)}
                              </div>
                            </div>
                            <span className="company-name">{company.name}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Slide Indicators */}
            {totalCompanySlides > 1 && (
              <div className="carousel-indicators">
                {Array.from({ length: totalCompanySlides }).map((_, index) => (
                  <button
                    key={index}
                    className={`carousel-dot ${currentCompanySlide === index ? 'active' : ''}`}
                    onClick={() => goToCompanySlide(index)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

       {/* Features Section */}
       <section className="dashboard-features">
        <div className="dashboard-features-container">
          <h2 className="dashboard-features-title">Why Choose SkillSpring?</h2>
          <div className="dashboard-features-grid">
            <div className="dashboard-feature-card">
              <div className="feature-icon">🎓</div>
              <h3 className="feature-title">Expert Instructors</h3>
              <p className="feature-description">
                Learn from industry professionals with years of real-world experience.
              </p>
            </div>
            <div className="dashboard-feature-card">
              <div className="feature-icon">📚</div>
              <h3 className="feature-title">Comprehensive Courses</h3>
              <p className="feature-description">
                From beginner to advanced, find courses that match your skill level.
              </p>
            </div>
            <div className="dashboard-feature-card">
              <div className="feature-icon">🏆</div>
              <h3 className="feature-title">Career Growth</h3>
              <p className="feature-description">
                Build skills that employers value and advance your career.
              </p>
            </div>
            <div className="dashboard-feature-card">
              <div className="feature-icon">💼</div>
              <h3 className="feature-title">Job Placement</h3>
              <p className="feature-description">
                Our graduates work at top companies worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="dashboard-cta">
        <div className="dashboard-cta-container">
          <h2 className="dashboard-cta-title">Ready to Start Your Learning Journey?</h2>
          <p className="dashboard-cta-description">
            Join SkillSpring today and unlock your potential with our comprehensive courses.
          </p>
          <div className="dashboard-cta-buttons">
            <Link
              to="/signup"
              className="dashboard-primary-btn"
            >
              Sign Up Now
            </Link>
            <Link
              to="/login"
              className="dashboard-secondary-btn"
            >
              Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
