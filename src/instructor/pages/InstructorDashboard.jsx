
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import InstructorHeader from '../components/InstructorHeader'
import InstructorSidebar from '../components/InstructorSidebar'

import {
  getInstructorCoursesAPI,
  getInstructorReviewsAPI
} from '../../services/allAPI'

function InstructorDashboard() {

  const [courses, setCourses] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const storedUser = JSON.parse(
    sessionStorage.getItem('user') || '{}'
  )

  const instructorName = storedUser.username || 'Instructor'

  useEffect(() => {
    loadDashboard()
  }, [])

  // Load dashboard data
  const loadDashboard = async () => {

    try {

      setLoading(true)
      setError('')

      const [courseResponse, reviewResponse] = await Promise.all([
        getInstructorCoursesAPI(),
        getInstructorReviewsAPI()
      ])

      if (courseResponse?.response) {
        throw new Error(
          courseResponse.response.data?.message ||
          'Unable to load instructor courses.'
        )
      }

      if (reviewResponse?.response) {
        throw new Error(
          reviewResponse.response.data?.message ||
          'Unable to load instructor reviews.'
        )
      }

      setCourses(
        Array.isArray(courseResponse?.data)
          ? courseResponse.data
          : []
      )

      setReviews(
        Array.isArray(reviewResponse?.data)
          ? reviewResponse.data
          : []
      )

    } catch (err) {

      setError(
        err.message || 'Unable to load dashboard data.'
      )

    } finally {

      setLoading(false)

    }
  }

  // Dashboard statistics
  const totalCourses = courses.length

  const totalStudents = courses.reduce(
    (total, course) => total + (course.studentCount || 0),
    0
  )

  const publishedCourses = courses.filter(
    course => course.status === 'published'
  ).length

  const pendingCourses = courses.filter(
    course => course.status === 'pending'
  ).length

  const draftCourses = courses.filter(
    course => course.status === 'draft'
  ).length

  const rejectedCourses = courses.filter(
    course => course.status === 'rejected'
  ).length

  const averageRating = reviews.length > 0
    ? (
        reviews.reduce(
          (total, review) => total + (review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : 'N/A'

  // Statistics cards
  const statistics = [
    {
      title: 'Total Courses',
      value: totalCourses,
      color: 'text-primary'
    },
    {
      title: 'Total Students',
      value: totalStudents,
      color: 'text-primary'
    },
    {
      title: 'Published Courses',
      value: publishedCourses,
      color: 'text-green-600'
    },
    {
      title: 'Pending Courses',
      value: pendingCourses,
      color: 'text-yellow-600'
    },
    {
      title: 'Draft Courses',
      value: draftCourses,
      color: 'text-gray-600'
    },
    {
      title: 'Rejected Courses',
      value: rejectedCourses,
      color: 'text-red-600'
    },
    {
      title: 'Average Rating',
      value: averageRating,
      color: 'text-yellow-500'
    }
  ]

  // Display the latest three published courses
  const recentCourses = courses
    .filter(course => course.status === 'published')
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 3)

  // Quick action links
  const quickActions = [
    {
      title: '+ Create a New Course',
      path: '/instructor/create-course',
      style: 'bg-primary text-white hover:bg-deep-blue'
    },
    {
      title: 'Manage Lessons',
      path: '/instructor/lessons',
      style: 'border border-light-blue text-deep-blue hover:bg-blue-50'
    },
    {
      title: 'Manage Quizzes',
      path: '/instructor/quizzes',
      style: 'border border-light-blue text-deep-blue hover:bg-blue-50'
    },
    {
      title: 'View Students',
      path: '/instructor/students',
      style: 'border border-light-blue text-deep-blue hover:bg-blue-50'
    }
  ]

  return (
    <div>

      {/* Header */}
      <InstructorHeader />

      <div className="flex">

        {/* Sidebar */}
        <InstructorSidebar />

        {/* Main Content */}
        <main className="min-w-0 flex-1 bg-[#F5F8FC] p-5 md:p-8">

          <h1 className="text-3xl font-bold text-navy">
            Instructor Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome back, {instructorName}! Here is an overview of your teaching activity.
          </p>

          {loading ? (

            <div className="mt-10 text-center">
              <p className="font-semibold text-primary">
                Loading dashboard...
              </p>
            </div>

          ) : error ? (

            <div className="mt-8 rounded-xl bg-white p-6 text-center">

              <p className="text-red-500">
                {error}
              </p>

              <button
                onClick={loadDashboard}
                className="mt-4 rounded-lg bg-primary px-5 py-2 text-white"
              >
                Try Again
              </button>

            </div>

          ) : (

            <>

              {/* Dashboard Statistics */}
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {statistics.map((item, index) => (

                  <div
                    key={index}
                    className="rounded-xl bg-white p-6 shadow-sm"
                  >

                    <p className="text-sm text-gray-500">
                      {item.title}
                    </p>

                    <h2 className={`mt-3 text-3xl font-bold ${item.color}`}>
                      {item.value}
                    </h2>

                  </div>

                ))}

              </div>

              {/* Recent Courses and Quick Actions */}
              <div className="mt-8 grid gap-6 lg:grid-cols-2">

                {/* Recent Published Courses */}
                <section className="rounded-xl bg-white p-6 shadow-sm">

                  <h2 className="text-xl font-bold text-navy">
                    Recent Published Courses
                  </h2>

                  <div className="mt-5 space-y-4">

                    {recentCourses.length > 0 ? (

                      recentCourses.map(course => (

                        <div
                          key={course._id}
                          className="flex items-center justify-between gap-3 border-b pb-4 last:border-b-0 last:pb-0"
                        >

                          <div className="min-w-0">

                            <h3 className="font-semibold">
                              {course.title}
                            </h3>

                            <p className="text-sm text-gray-500">
                              {course.studentCount || 0} students
                            </p>

                          </div>

                          <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs capitalize text-green-700">
                            Published
                          </span>

                        </div>

                      ))

                    ) : (

                      <p className="py-4 text-sm text-gray-500">
                        No published courses available yet.
                      </p>

                    )}

                  </div>

                  <Link
                    to="/instructor/courses"
                    className="mt-5 inline-block font-semibold text-primary hover:underline"
                  >
                    View all courses →
                  </Link>

                </section>

                {/* Quick Actions */}
                <section className="rounded-xl bg-white p-6 shadow-sm">

                  <h2 className="text-xl font-bold text-navy">
                    Quick Actions
                  </h2>

                  <div className="mt-5 space-y-3">

                    {quickActions.map((action, index) => (

                      <Link
                        key={index}
                        to={action.path}
                        className={`block rounded-lg px-5 py-4 font-semibold ${action.style}`}
                      >
                        {action.title}
                      </Link>

                    ))}

                  </div>

                </section>

              </div>

            </>

          )}

        </main>

      </div>

    </div>
  )
}

export default InstructorDashboard
