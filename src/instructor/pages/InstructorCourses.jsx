
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import InstructorHeader from '../components/InstructorHeader'
import InstructorSidebar from '../components/InstructorSidebar'
import {
  getInstructorCoursesAPI,
  getCourseLessonsAPI
} from '../../services/allAPI'

function InstructorCourses() {
  const [courses, setCourses] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadCourses()
  }, [])

  // Fetch instructor courses and lesson counts
  const loadCourses = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await getInstructorCoursesAPI()

      if (response?.response) {
        setError(
          response.response.data?.message ||
          'Unable to load courses.'
        )
        return
      }

      const courseData = response?.data || []

      const coursesWithLessons = await Promise.all(
        courseData.map(async course => {
          const lessonResponse = await getCourseLessonsAPI(course._id)

          const lessons = lessonResponse?.response
            ? []
            : lessonResponse?.data || []

          return {
            ...course,
            lessons: lessons.length
          }
        })
      )

      setCourses(coursesWithLessons)
    } catch (error) {
      console.error('Load instructor courses error:', error)
      setError('Something went wrong while loading courses.')
    } finally {
      setLoading(false)
    }
  }

  // Course statistics
  const totalCourses = courses.length

  const publishedCourses = courses.filter(
    course => course.status === 'published'
  ).length

  const pendingCourses = courses.filter(
    course => course.status === 'pending'
  ).length

  const rejectedCourses = courses.filter(
    course => course.status === 'rejected'
  ).length

  const draftCourses = courses.filter(
    course => course.status === 'draft'
  ).length

  // Course tabs
  const tabs = [
    { label: 'All Courses', value: 'all', count: totalCourses },
    { label: 'Pending', value: 'pending', count: pendingCourses },
    { label: 'Published', value: 'published', count: publishedCourses },
    { label: 'Rejected', value: 'rejected', count: rejectedCourses },
    { label: 'Draft', value: 'draft', count: draftCourses }
  ]

  // Filter courses based on selected tab
  const filteredCourses = activeTab === 'all'
    ? courses
    : courses.filter(course => course.status === activeTab)

  // Status badge styling
  const getStatusStyle = status => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-700'

      case 'pending':
        return 'bg-yellow-100 text-yellow-700'

      case 'rejected':
        return 'bg-red-100 text-red-700'

      case 'draft':
        return 'bg-gray-100 text-gray-600'

      default:
        return 'bg-blue-100 text-blue-700'
    }
  }

  const getStatusLabel = status => {
    switch (status) {
      case 'published':
        return 'Published'

      case 'pending':
        return 'Pending Approval'

      case 'rejected':
        return 'Rejected'

      case 'draft':
        return 'Draft'

      default:
        return status
    }
  }

  return (
    <div>
      <InstructorHeader />

      <div className="flex">
        <InstructorSidebar />

        <main className="min-w-0 flex-1 bg-[#F5F8FC] p-5 md:p-8">

          {/* Page Heading */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-navy">
                My Courses
              </h1>

              <p className="mt-2 text-gray-500">
                View and manage your courses.
              </p>
            </div>

            <Link
              to="/instructor/create-course"
              className="rounded-lg bg-primary px-5 py-3 font-semibold text-white transition hover:bg-deep-blue"
            >
              + Create Course
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 text-center">
              <p className="font-semibold text-primary">
                Loading courses...
              </p>
            </div>
          ) : error ? (
            <div className="mt-8 rounded-xl bg-white p-6 text-center shadow-sm">
              <p className="text-red-500">{error}</p>

              <button
                type="button"
                onClick={loadCourses}
                className="mt-4 rounded-lg bg-primary px-5 py-2 font-semibold text-white hover:bg-deep-blue"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Course Statistics */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

                <div className="rounded-xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Total Courses
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-primary">
                    {totalCourses}
                  </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Published
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-green-600">
                    {publishedCourses}
                  </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Pending
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-yellow-600">
                    {pendingCourses}
                  </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Rejected
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-red-600">
                    {rejectedCourses}
                  </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Drafts
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-600">
                    {draftCourses}
                  </h2>
                </div>

              </div>

              {/* Course Status Tabs */}
              <div className="mt-8 overflow-x-auto">
                <div className="flex min-w-max gap-2 border-b border-gray-200">

                  {tabs.map(tab => (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setActiveTab(tab.value)}
                      className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                        activeTab === tab.value
                          ? 'border-primary text-primary'
                          : 'border-transparent text-gray-500 hover:text-primary'
                      }`}
                    >
                      {tab.label}

                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          activeTab === tab.value
                            ? 'bg-blue-100 text-primary'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}

                </div>
              </div>

              {/* Courses Table */}
              <div className="mt-5 overflow-x-auto rounded-xl bg-white shadow-sm">

                <table className="w-full min-w-[750px] text-left">

                  <thead className="bg-blue-50 text-deep-blue">
                    <tr>
                      <th className="p-4">Course</th>
                      <th className="p-4">Students</th>
                      <th className="p-4">Lessons</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCourses.map(course => (
                      <tr
                        key={course._id}
                        className="border-b transition hover:bg-gray-50 last:border-b-0"
                      >
                        <td className="p-4">
                          <p className="font-semibold text-navy">
                            {course.title}
                          </p>
                        </td>

                        <td className="p-4 text-gray-600">
                          {course.studentCount || 0}
                        </td>

                        <td className="p-4 text-gray-600">
                          {course.lessons || 0}
                        </td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(course.status)}`}
                          >
                            {getStatusLabel(course.status)}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-4">

                            {course.status === 'published' && (
                              <Link
                                to={`/instructor/lessons?courseId=${course._id}`}
                                className="font-semibold text-primary hover:underline"
                              >
                                Manage
                              </Link>
                            )}

                            <Link
                              to={`/instructor/create-course?courseId=${course._id}`}
                              className="font-semibold text-green-600 hover:underline"
                            >
                              {course.status === 'rejected'
                                ? 'Edit'
                                : 'Edit'}
                            </Link>

                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredCourses.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="p-10 text-center"
                        >
                          <p className="font-semibold text-gray-600">
                            {activeTab === 'all'
                              ? 'No courses found.'
                              : `No ${activeTab} courses found.`}
                          </p>

                          <p className="mt-2 text-sm text-gray-400">
                            {activeTab === 'all'
                              ? 'Create your first course to get started.'
                              : 'Courses with this status will appear here.'}
                          </p>

                          {activeTab === 'all' && (
                            <Link
                              to="/instructor/create-course"
                              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 font-semibold text-white hover:bg-deep-blue"
                            >
                              Create Course
                            </Link>
                          )}
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>
              </div>
            </>
          )}

        </main>
      </div>
    </div>
  )
}

export default InstructorCourses
