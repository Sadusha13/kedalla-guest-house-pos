import { useEffect, useState, useCallback } from 'react'
import * as XLSX from 'xlsx'

import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Users,
  BedDouble,
  RefreshCw,
  Search,
  Download,
} from 'lucide-react'

import api from '../services/api'

// =========================================================
// REPORT TABS
// =========================================================

const tabs = [
  {
    id: 'summary',
    label: 'Summary',
    icon: BarChart3,
  },
  {
    id: 'bookings',
    label: 'Bookings',
    icon: ClipboardList,
  },
  {
    id: 'guests',
    label: 'Guests',
    icon: Users,
  },
  {
    id: 'occupancy',
    label: 'Occupancy',
    icon: BedDouble,
  },
  {
    id: 'checkins',
    label: 'Check-In / Out',
    icon: CalendarDays,
  },
]

// =========================================================
// DATE FORMATTERS
// =========================================================

function formatDateTime(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleString()
}

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString()
}

// =========================================================
// STATUS BADGE
// =========================================================

function StatusBadge({ status }) {
  const styles = {
    AVAILABLE: 'bg-green-100 text-green-700',
    OCCUPIED: 'bg-red-100 text-red-700',
    RESERVED: 'bg-yellow-100 text-yellow-700',
    CLEANING: 'bg-blue-100 text-blue-700',
    MAINTENANCE: 'bg-gray-100 text-gray-700',

    CHECKED_IN: 'bg-red-100 text-red-700',
    CHECKED_OUT: 'bg-gray-100 text-gray-700',

    CANCELLED: 'bg-gray-100 text-gray-600',
    CONFIRMED: 'bg-blue-100 text-blue-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] || 'bg-gray-100 text-gray-700'
      }`}
    >
      {status || '-'}
    </span>
  )
}

// =========================================================
// SUMMARY CARD
// =========================================================

function SummaryCard({
  title,
  value,
  description,
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

      <p className="text-sm font-medium text-gray-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-bold text-gray-900">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-gray-500">
          {description}
        </p>
      )}

    </div>
  )
}

// =========================================================
// REPORTS
// =========================================================

function Reports() {

  const [activeTab, setActiveTab] =
    useState('summary')

  const [summary, setSummary] =
    useState(null)

  const [bookings, setBookings] =
    useState([])

  const [guests, setGuests] =
    useState([])

  const [occupancy, setOccupancy] =
    useState(null)

  const [checkins, setCheckins] =
    useState([])

  const [averageStay, setAverageStay] =
    useState(null)

  const [selectedDate, setSelectedDate] =
    useState(
      new Date()
        .toISOString()
        .split('T')[0]
    )

  const [search, setSearch] =
    useState('')

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  // =======================================================
  // LOAD REPORTS
  // =======================================================

  const loadReports = useCallback(async () => {

    try {

      setLoading(true)
      setError('')

      const [
        summaryResponse,
        bookingsResponse,
        guestsResponse,
        occupancyResponse,
        checkinsResponse,
        averageStayResponse,
      ] = await Promise.all([

        api.get(
          '/api/reports/summary'
        ),

        api.get(
          '/api/reports/bookings'
        ),

        api.get(
          '/api/reports/guests'
        ),

        api.get(
          `/api/reports/occupancy?date=${selectedDate}`
        ),

        api.get(
          '/api/reports/checkins'
        ),

        api.get(
          '/api/reports/average-stay'
        ),

      ])

      setSummary(
        summaryResponse.data
      )

      setBookings(
        bookingsResponse.data || []
      )

      setGuests(
        guestsResponse.data || []
      )

      setOccupancy(
        occupancyResponse.data
      )

      setCheckins(
        checkinsResponse.data || []
      )

      setAverageStay(
        averageStayResponse.data
      )

    } catch (err) {

      console.error(err)

      if (
        err.response?.status === 403
      ) {

        setError(
          'You do not have permission to access reports.'
        )

      } else if (
        err.response?.status === 401
      ) {

        setError(
          'Your session has expired. Please login again.'
        )

      } else {

        setError(
          err.response?.data?.message ||
          'Failed to load reports.'
        )
      }

    } finally {

      setLoading(false)

    }
  }, [selectedDate])

  // =======================================================
  // LOAD REPORTS ON PAGE LOAD / DATE CHANGE
  // =======================================================

  useEffect(() => {
    loadReports()
  }, [loadReports])

  // =======================================================
  // FILTER BOOKINGS
  // =======================================================

  const filteredBookings =
    bookings.filter((booking) => {

      const value =
        search.toLowerCase().trim()

      if (!value) return true

      return (
        booking.bookingNo
          ?.toLowerCase()
          .includes(value) ||

        booking.room
          ?.toString()
          .toLowerCase()
          .includes(value) ||

        booking.status
          ?.toLowerCase()
          .includes(value)
      )
    })

  // =======================================================
  // FILTER GUESTS
  // =======================================================

  const filteredGuests =
    guests.filter((guest) => {

      const value =
        search.toLowerCase().trim()

      if (!value) return true

      return (
        guest.name
          ?.toLowerCase()
          .includes(value) ||

        guest.nic
          ?.toLowerCase()
          .includes(value) ||

        guest.telephone
          ?.toLowerCase()
          .includes(value) ||

        guest.vehicleNo
          ?.toLowerCase()
          .includes(value)
      )
    })

  // =======================================================
  // FILTER CHECK-IN / CHECK-OUT
  // =======================================================

  const filteredCheckins =
    checkins.filter((item) => {

      const value =
        search.toLowerCase().trim()

      if (!value) return true

      return (
        item.bookingNo
          ?.toLowerCase()
          .includes(value) ||

        item.room
          ?.toString()
          .toLowerCase()
          .includes(value) ||

        item.guest
          ?.toLowerCase()
          .includes(value) ||

        item.status
          ?.toLowerCase()
          .includes(value)
      )
    })

  // =======================================================
  // EXPORT EXCEL
  // =======================================================

  const exportCurrentReport = () => {

    let data = []
    let reportName = ''

    // -----------------------------------------------------
    // BOOKING REPORT
    // -----------------------------------------------------

    if (activeTab === 'bookings') {

      data = filteredBookings.map(
        (booking) => ({
          'Booking No':
            booking.bookingNo || '',

          'Room':
            booking.room || '',

          'Check-In':
            booking.checkIn
              ? formatDateTime(
                  booking.checkIn
                )
              : '',

          'Check-Out':
            booking.checkOut
              ? formatDateTime(
                  booking.checkOut
                )
              : '',

          'Number of Guests':
            booking.numberOfGuests ?? '',

          'Status':
            booking.status || '',
        })
      )

      reportName = 'Booking-Report'
    }

    // -----------------------------------------------------
    // GUEST REPORT
    // -----------------------------------------------------

    else if (activeTab === 'guests') {

      data = filteredGuests.map(
        (guest) => ({
          'Guest ID':
            guest.guestId || '',

          'Guest Name':
            guest.name || '',

          'NIC':
            guest.nic || '',

          'Telephone':
            guest.telephone || '',

          'Vehicle No':
            guest.vehicleNo || '',

          'Number of Stays':
            guest.numberOfStays ?? '',
        })
      )

      reportName = 'Guest-Report'
    }

    // -----------------------------------------------------
    // CHECK-IN / CHECK-OUT REPORT
    // -----------------------------------------------------

    else if (
      activeTab === 'checkins'
    ) {

      data = filteredCheckins.map(
        (item) => ({
          'Date':
            item.date
              ? formatDate(item.date)
              : '',

          'Booking No':
            item.bookingNo || '',

          'Room':
            item.room || '',

          'Guest':
            item.guest || '',

          'Check-In':
            item.checkIn
              ? formatDateTime(
                  item.checkIn
                )
              : '',

          'Check-Out':
            item.checkOut
              ? formatDateTime(
                  item.checkOut
                )
              : '',

          'Status':
            item.status || '',
        })
      )

      reportName =
        'Check-In-Check-Out-Report'
    }

    // -----------------------------------------------------
    // VALIDATE DATA
    // -----------------------------------------------------

    if (!data.length) {

      alert(
        'No data available to export.'
      )

      return
    }

    // -----------------------------------------------------
    // CREATE WORKSHEET
    // -----------------------------------------------------

    const worksheet =
      XLSX.utils.json_to_sheet(data)

    // -----------------------------------------------------
    // SET COLUMN WIDTHS
    // -----------------------------------------------------

    worksheet['!cols'] = Object.keys(
      data[0]
    ).map((key) => {

      const maxLength =
        Math.max(
          key.length,

          ...data.map(
            (row) =>
              String(
                row[key] ?? ''
              ).length
          )
        )

      return {
        wch: Math.min(
          Math.max(maxLength + 2, 12),
          35
        ),
      }
    })

    // -----------------------------------------------------
    // CREATE WORKBOOK
    // -----------------------------------------------------

    const workbook =
      XLSX.utils.book_new()

    // -----------------------------------------------------
    // ADD SHEET
    // -----------------------------------------------------

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Report'
    )

    // -----------------------------------------------------
    // DOWNLOAD EXCEL FILE
    // -----------------------------------------------------

    XLSX.writeFile(
      workbook,
      `Kedalla-${reportName}.xlsx`
    )
  }

  // =======================================================
  // EXPORT SUMMARY EXCEL
  // =======================================================

  const exportSummaryReport = () => {

    if (!summary) {

      alert(
        'Summary data is not available.'
      )

      return
    }

    const summaryData = [
      {
        'Metric':
          'Total Rooms',

        'Value':
          summary.totalRooms ?? 0,
      },

      {
        'Metric':
          'Available Rooms',

        'Value':
          summary.available ?? 0,
      },

      {
        'Metric':
          'Occupied Rooms',

        'Value':
          summary.occupied ?? 0,
      },

      {
        'Metric':
          'Reserved Rooms',

        'Value':
          summary.reserved ?? 0,
      },

      {
        'Metric':
          'Cleaning Rooms',

        'Value':
          summary.cleaning ?? 0,
      },

      {
        'Metric':
          'Maintenance Rooms',

        'Value':
          summary.maintenance ?? 0,
      },

      {
        'Metric':
          'Selected Date',

        'Value':
          selectedDate,
      },

      {
        'Metric':
          'Occupancy Rate',

        'Value':
          `${occupancy?.occupancyPercentage ?? 0}%`,
      },

      {
        'Metric':
          'Average Stay',

        'Value':
          `${averageStay?.averageStayDays ?? 0} days`,
      },

      {
        'Metric':
          'Completed Stays',

        'Value':
          averageStay?.completedStays ?? 0,
      },
    ]

    const worksheet =
      XLSX.utils.json_to_sheet(
        summaryData
      )

    worksheet['!cols'] = [
      { wch: 25 },
      { wch: 25 },
    ]

    const workbook =
      XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Summary'
    )

    XLSX.writeFile(
      workbook,
      'Kedalla-Summary-Report.xlsx'
    )
  }

  // =======================================================
  // PAGE
  // =======================================================

  return (
    <div className="min-h-full bg-gray-50 p-4 md:p-6">

      {/* =================================================
          PAGE HEADER
      ================================================== */}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

        <div>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Owner-only operational reports for Kedalla Family Resort
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          {/* REFRESH */}

          <button
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? 'animate-spin'
                  : ''
              }
            />

            Refresh

          </button>

          {/* SUMMARY EXCEL */}

          {activeTab === 'summary' && (
            <button
              onClick={
                exportSummaryReport
              }
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700"
            >

              <Download size={17} />

              Export Excel

            </button>
          )}

          {/* TABLE EXCEL */}

          {[
            'bookings',
            'guests',
            'checkins',
          ].includes(activeTab) && (

            <button
              onClick={
                exportCurrentReport
              }
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700"
            >

              <Download size={17} />

              Export Excel

            </button>

          )}

        </div>

      </div>

      {/* =================================================
          ERROR
      ================================================== */}

      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          {error}

        </div>

      )}

      {/* =================================================
          TABS
      ================================================== */}

      <div className="mb-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="flex min-w-max">

          {tabs.map((tab) => {

            const Icon = tab.icon

            const active =
              activeTab === tab.id

            return (

              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setSearch('')
                }}
                className={`
                  flex items-center gap-2
                  border-b-2
                  px-5 py-4
                  text-sm font-medium
                  transition

                  ${
                    active
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }
                `}
              >

                <Icon size={18} />

                {tab.label}

              </button>

            )
          })}

        </div>

      </div>

      {/* =================================================
          SUMMARY
      ================================================== */}

      {activeTab === 'summary' && (

        <div className="space-y-6">

          {/* ROOM CARDS */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <SummaryCard
              title="Total Rooms"
              value={
                summary?.totalRooms ?? 0
              }
              description="All registered rooms"
            />

            <SummaryCard
              title="Available"
              value={
                summary?.available ?? 0
              }
              description="Currently available"
            />

            <SummaryCard
              title="Occupied"
              value={
                summary?.occupied ?? 0
              }
              description="Currently occupied"
            />

            <SummaryCard
              title="Reserved"
              value={
                summary?.reserved ?? 0
              }
              description="Reserved rooms"
            />

            <SummaryCard
              title="Cleaning"
              value={
                summary?.cleaning ?? 0
              }
              description="Waiting for cleaning"
            />

            <SummaryCard
              title="Maintenance"
              value={
                summary?.maintenance ?? 0
              }
              description="Under maintenance"
            />

          </div>

          {/* OCCUPANCY OVERVIEW */}

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h2 className="text-lg font-bold text-gray-900">
                  Occupancy Overview
                </h2>

                <p className="text-sm text-gray-500">
                  Occupancy for {selectedDate}
                </p>

              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) =>
                  setSelectedDate(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />

            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Total Rooms
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.totalRooms ?? 0}
                </p>

              </div>

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Occupied
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.occupiedRooms ?? 0}
                </p>

              </div>

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Occupancy Rate
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.occupancyPercentage ?? 0}%
                </p>

              </div>

            </div>

          </div>

          {/* STAY STATISTICS */}

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <h2 className="text-lg font-bold text-gray-900">
              Stay Statistics
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Average Stay
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {averageStay?.averageStayDays ?? 0}{' '}
                  days
                </p>

              </div>

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Completed Stays
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {averageStay?.completedStays ?? 0}
                </p>

              </div>

            </div>

          </div>

        </div>

      )}

      {/* =================================================
          BOOKINGS
      ================================================== */}

      {activeTab === 'bookings' && (

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="text-lg font-bold text-gray-900">
                Booking Report
              </h2>

              <p className="text-sm text-gray-500">
                All booking records
              </p>

            </div>

            <div className="relative w-full md:w-80">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search booking, room, status..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                <tr>

                  <th className="px-5 py-4">
                    Booking No
                  </th>

                  <th className="px-5 py-4">
                    Room
                  </th>

                  <th className="px-5 py-4">
                    Check-In
                  </th>

                  <th className="px-5 py-4">
                    Check-Out
                  </th>

                  <th className="px-5 py-4">
                    Guests
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredBookings.map(
                  (booking) => (

                    <tr
                      key={
                        booking.bookingNo
                      }
                      className="hover:bg-gray-50"
                    >

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {booking.bookingNo}
                      </td>

                      <td className="px-5 py-4">
                        Room {booking.room}
                      </td>

                      <td className="px-5 py-4">
                        {formatDateTime(
                          booking.checkIn
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {formatDateTime(
                          booking.checkOut
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {booking.numberOfGuests}
                      </td>

                      <td className="px-5 py-4">

                        <StatusBadge
                          status={
                            booking.status
                          }
                        />

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

          {!filteredBookings.length && (

            <div className="p-10 text-center text-sm text-gray-500">
              No booking records found.
            </div>

          )}

        </div>

      )}

      {/* =================================================
          GUESTS
      ================================================== */}

      {activeTab === 'guests' && (

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="text-lg font-bold text-gray-900">
                Guest Report
              </h2>

              <p className="text-sm text-gray-500">
                Guest profiles and stay history
              </p>

            </div>

            <div className="relative w-full md:w-80">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search guest, NIC, phone..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                <tr>

                  <th className="px-5 py-4">
                    Guest
                  </th>

                  <th className="px-5 py-4">
                    NIC
                  </th>

                  <th className="px-5 py-4">
                    Telephone
                  </th>

                  <th className="px-5 py-4">
                    Vehicle
                  </th>

                  <th className="px-5 py-4">
                    Number of Stays
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredGuests.map(
                  (guest) => (

                    <tr
                      key={guest.guestId}
                      className="hover:bg-gray-50"
                    >

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {guest.name}
                      </td>

                      <td className="px-5 py-4">
                        {guest.nic || '-'}
                      </td>

                      <td className="px-5 py-4">
                        {guest.telephone || '-'}
                      </td>

                      <td className="px-5 py-4">
                        {guest.vehicleNo || '-'}
                      </td>

                      <td className="px-5 py-4">

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {guest.numberOfStays}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

          {!filteredGuests.length && (

            <div className="p-10 text-center text-sm text-gray-500">
              No guest records found.
            </div>

          )}

        </div>

      )}

      {/* =================================================
          OCCUPANCY
      ================================================== */}

      {activeTab === 'occupancy' && (

        <div className="space-y-5">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h2 className="text-lg font-bold text-gray-900">
                  Occupancy Report
                </h2>

                <p className="text-sm text-gray-500">
                  Room occupancy for the selected date
                </p>

              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) =>
                  setSelectedDate(
                    e.target.value
                  )
                }
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <SummaryCard
              title="Date"
              value={formatDate(
                selectedDate
              )}
            />

            <SummaryCard
              title="Total Rooms"
              value={
                occupancy?.totalRooms ?? 0
              }
            />

            <SummaryCard
              title="Occupied Rooms"
              value={
                occupancy?.occupiedRooms ?? 0
              }
            />

            <SummaryCard
              title="Occupancy"
              value={`${
                occupancy?.occupancyPercentage ??
                0
              }%`}
            />

          </div>

        </div>

      )}

      {/* =================================================
          CHECK-IN / CHECK-OUT
      ================================================== */}

      {activeTab === 'checkins' && (

        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">

            <div>

              <h2 className="text-lg font-bold text-gray-900">
                Check-In / Check-Out Report
              </h2>

              <p className="text-sm text-gray-500">
                Guest movement and stay status
              </p>

            </div>

            <div className="relative w-full md:w-80">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search booking, guest, room..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px] text-left text-sm">

              <thead className="bg-gray-50 text-xs uppercase text-gray-500">

                <tr>

                  <th className="px-5 py-4">
                    Date
                  </th>

                  <th className="px-5 py-4">
                    Booking
                  </th>

                  <th className="px-5 py-4">
                    Room
                  </th>

                  <th className="px-5 py-4">
                    Guest
                  </th>

                  <th className="px-5 py-4">
                    Check-In
                  </th>

                  <th className="px-5 py-4">
                    Check-Out
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredCheckins.map(
                  (item, index) => (

                    <tr
                      key={`${item.bookingNo}-${item.guest}-${index}`}
                      className="hover:bg-gray-50"
                    >

                      <td className="px-5 py-4">
                        {formatDate(
                          item.date
                        )}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {item.bookingNo}
                      </td>

                      <td className="px-5 py-4">
                        Room {item.room}
                      </td>

                      <td className="px-5 py-4">
                        {item.guest}
                      </td>

                      <td className="px-5 py-4">
                        {formatDateTime(
                          item.checkIn
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {formatDateTime(
                          item.checkOut
                        )}
                      </td>

                      <td className="px-5 py-4">

                        <StatusBadge
                          status={
                            item.status
                          }
                        />

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

          {!filteredCheckins.length && (

            <div className="p-10 text-center text-sm text-gray-500">
              No check-in/check-out records found.
            </div>

          )}

        </div>

      )}

      {/* =================================================
          LOADING OVERLAY
      ================================================== */}

      {loading && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">

          <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-xl">

            <RefreshCw
              size={20}
              className="animate-spin text-blue-600"
            />

            <span className="text-sm font-medium text-gray-700">
              Loading reports...
            </span>

          </div>

        </div>

      )}

    </div>
  )
}

export default Reports