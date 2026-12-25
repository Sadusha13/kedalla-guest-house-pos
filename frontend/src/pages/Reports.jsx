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
  CircleDollarSign,
} from 'lucide-react'

import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { getTodayLocalDate } from '../utils/date'

function StatusBadge({ status }) {
  const { getStatusLabel } = useLanguage()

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
      {getStatusLabel(status)}
    </span>
  )
}

function SummaryCard({ title, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
      <p className="text-base font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      {description && (
        <p className="mt-1.5 text-sm text-slate-500">{description}</p>
      )}
    </div>
  )
}

function Reports() {
  const { t, locale, currencyPrefix, getStatusLabel } = useLanguage()

  const tabs = [
    { id: 'summary', label: t('සාරාංශය', 'Summary'), icon: BarChart3 },
    { id: 'earnings', label: t('ආදායම්', 'Earnings'), icon: CircleDollarSign },
    { id: 'bookings', label: t('වෙන්කිරීම්', 'Bookings'), icon: ClipboardList },
    { id: 'guests', label: t('අමුත්තන්', 'Guests'), icon: Users },
    { id: 'occupancy', label: t('කාමර භාවිතය', 'Occupancy'), icon: BedDouble },
    {
      id: 'checkins',
      label: t('පැමිණීම් / පිටවීම්', 'Check-In / Out'),
      icon: CalendarDays,
    },
  ]

  const periodLabels = {
    day: t('දෛනික', 'Daily'),
    week: t('සතිපතා', 'Weekly'),
    month: t('මාසික', 'Monthly'),
  }

  const formatDateTime = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleString(locale)
  }

  const formatDate = (value) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleDateString(locale)
  }

  const [activeTab, setActiveTab] = useState('summary')

  const [summary, setSummary] = useState(null)
  const [bookings, setBookings] = useState([])
  const [guests, setGuests] = useState([])
  const [occupancy, setOccupancy] = useState(null)
  const [checkins, setCheckins] = useState([])
  const [averageStay, setAverageStay] = useState(null)

  const [earningsPeriod, setEarningsPeriod] = useState('day')
  const [earnings, setEarnings] = useState(null)

  const [selectedDate, setSelectedDate] = useState(getTodayLocalDate)

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
        earningsResponse,
      ] = await Promise.all([
        api.get('/api/reports/summary'),
        api.get('/api/reports/bookings'),
        api.get('/api/reports/guests'),
        api.get(`/api/reports/occupancy?date=${selectedDate}`),
        api.get('/api/reports/checkins'),
        api.get('/api/reports/average-stay'),
        api.get(
          `/api/reports/earnings?period=${earningsPeriod}&date=${selectedDate}`
        ),
      ])

      setSummary(summaryResponse.data)
      setBookings(bookingsResponse.data || [])
      setGuests(guestsResponse.data || [])
      setOccupancy(occupancyResponse.data)
      setCheckins(checkinsResponse.data || [])
      setAverageStay(averageStayResponse.data)
      setEarnings(earningsResponse.data)
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.message ||
          t('වාර්තා පූරණය කිරීමට නොහැකි විය.', 'Failed to load reports.')
      )
    } finally {
      setLoading(false)
    }
  }, [selectedDate, earningsPeriod, t])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  const filteredBookings = bookings.filter((booking) => {
    const value = search.toLowerCase().trim()
    if (!value) return true

    return (
      booking.bookingNo?.toLowerCase().includes(value) ||
      booking.room?.toString().toLowerCase().includes(value) ||
      booking.status?.toLowerCase().includes(value)
    )
  })

  const filteredGuests = guests.filter((guest) => {
    const value = search.toLowerCase().trim()
    if (!value) return true

    return (
      guest.name?.toLowerCase().includes(value) ||
      guest.nic?.toLowerCase().includes(value) ||
      guest.telephone?.toLowerCase().includes(value) ||
      guest.vehicleNo?.toLowerCase().includes(value)
    )
  })

  const filteredCheckins = checkins.filter((item) => {
    const value = search.toLowerCase().trim()
    if (!value) return true

    return (
      item.bookingNo?.toLowerCase().includes(value) ||
      item.room?.toString().toLowerCase().includes(value) ||
      item.guest?.toLowerCase().includes(value) ||
      item.status?.toLowerCase().includes(value)
    )
  })

  const exportCurrentReport = () => {
    let data = []
    let reportName = ''

    if (activeTab === 'bookings') {
      data = filteredBookings.map((booking) => ({
        [t('වෙන්කිරීම් අංකය', 'Booking No')]: booking.bookingNo || '',
        [t('කාමරය', 'Room')]: booking.room || '',
        [t('පැමිණීම', 'Check-In')]: booking.checkIn
          ? formatDateTime(booking.checkIn)
          : '',
        [t('පිටවීම', 'Check-Out')]: booking.checkOut
          ? formatDateTime(booking.checkOut)
          : '',
        [t('අමුත්තන් ගණන', 'Number of Guests')]:
          booking.numberOfGuests ?? '',
        [t('තත්ත්වය', 'Status')]: getStatusLabel(booking.status),
      }))
      reportName = 'Booking-Report'
    } else if (activeTab === 'guests') {
      data = filteredGuests.map((guest) => ({
        [t('අමුත්තාගේ අංකය', 'Guest ID')]: guest.guestId || '',
        [t('අමුත්තාගේ නම', 'Guest Name')]: guest.name || '',
        NIC: guest.nic || '',
        [t('දුරකථන', 'Telephone')]: guest.telephone || '',
        [t('වාහන අංකය', 'Vehicle No')]: guest.vehicleNo || '',
        [t('නවාතැන් ගණන', 'Number of Stays')]: guest.numberOfStays ?? '',
      }))
      reportName = 'Guest-Report'
    } else if (activeTab === 'earnings') {
      data = (earnings?.bookings || []).map((item) => ({
        [t('වෙන්කිරීම් අංකය', 'Booking No')]: item.bookingNo || '',
        [t('කාමරය', 'Room')]: item.room || '',
        [t('කාමර වර්ගය', 'Room Type')]: item.roomType || '',
        [t('පැමිණීම', 'Check-In')]: item.checkIn
          ? formatDateTime(item.checkIn)
          : '',
        [t('පිටවීම', 'Check-Out')]: item.checkOut
          ? formatDateTime(item.checkOut)
          : '',
        [t('රාත්‍රී', 'Nights in Period')]: item.nightsInPeriod ?? 0,
        [t('මිල', 'Nightly Rate')]: item.nightlyRate ?? 0,
        [t('ආදායම', 'Earning')]: item.earning ?? 0,
        [t('තත්ත්වය', 'Status')]: getStatusLabel(item.status),
      }))
      reportName = `Earnings-${earningsPeriod}-${selectedDate}`
    } else if (activeTab === 'checkins') {
      data = filteredCheckins.map((item) => ({
        [t('දිනය', 'Date')]: item.date ? formatDate(item.date) : '',
        [t('වෙන්කිරීම් අංකය', 'Booking No')]: item.bookingNo || '',
        [t('කාමරය', 'Room')]: item.room || '',
        [t('අමුත්තා', 'Guest')]: item.guest || '',
        [t('පැමිණීම', 'Check-In')]: item.checkIn
          ? formatDateTime(item.checkIn)
          : '',
        [t('පිටවීම', 'Check-Out')]: item.checkOut
          ? formatDateTime(item.checkOut)
          : '',
        [t('තත්ත්වය', 'Status')]: getStatusLabel(item.status),
      }))
      reportName = 'Check-In-Check-Out-Report'
    }

    if (!data.length) {
      alert(t('බාගත කිරීමට දත්ත නොමැත.', 'No data available to export.'))
      return
    }

    const worksheet = XLSX.utils.json_to_sheet(data)
    worksheet['!cols'] = Object.keys(data[0]).map((key) => {
      const maxLength = Math.max(
        key.length,
        ...data.map((row) => String(row[key] ?? '').length)
      )
      return { wch: Math.min(Math.max(maxLength + 2, 12), 35) }
    })

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, t('වාර්තාව', 'Report'))
    XLSX.writeFile(workbook, `Kedalla-${reportName}.xlsx`)
  }

  const exportSummaryReport = () => {
    if (!summary) {
      alert(t('සාරාංශ දත්ත නොමැත.', 'Summary data is not available.'))
      return
    }

    const metricKey = t('මිනුම', 'Metric')
    const valueKey = t('අගය', 'Value')

    const summaryData = [
      { [metricKey]: t('මුළු කාමර', 'Total Rooms'), [valueKey]: summary.totalRooms ?? 0 },
      { [metricKey]: t('පවතින කාමර', 'Available Rooms'), [valueKey]: summary.available ?? 0 },
      { [metricKey]: t('නවාතැන් ගෙන ඇති කාමර', 'Occupied Rooms'), [valueKey]: summary.occupied ?? 0 },
      { [metricKey]: t('වෙන්කර ඇති කාමර', 'Reserved Rooms'), [valueKey]: summary.reserved ?? 0 },
      { [metricKey]: t('පිරිසිදු කරමින් පවතින කාමර', 'Cleaning Rooms'), [valueKey]: summary.cleaning ?? 0 },
      { [metricKey]: t('නඩත්තු කටයුතු කාමර', 'Maintenance Rooms'), [valueKey]: summary.maintenance ?? 0 },
      { [metricKey]: t('තෝරාගත් දිනය', 'Selected Date'), [valueKey]: selectedDate },
      {
        [metricKey]: t('කාමර භාවිත ප්‍රතිශතය', 'Occupancy Rate'),
        [valueKey]: `${occupancy?.occupancyPercentage ?? 0}%`,
      },
      {
        [metricKey]: t('සාමාන්‍ය නවාතැන් කාලය', 'Average Stay'),
        [valueKey]: t(
          `දින ${averageStay?.averageStayDays ?? 0}`,
          `${averageStay?.averageStayDays ?? 0} days`
        ),
      },
      {
        [metricKey]: t('සම්පූර්ණ කළ නවාතැන්', 'Completed Stays'),
        [valueKey]: averageStay?.completedStays ?? 0,
      },
    ]

    const worksheet = XLSX.utils.json_to_sheet(summaryData)
    worksheet['!cols'] = [{ wch: 28 }, { wch: 25 }]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, t('සාරාංශය', 'Summary'))
    XLSX.writeFile(workbook, 'Kedalla-Summary-Report.xlsx')
  }

  return (
    <div className="min-h-full bg-gray-50 p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            {t('වාර්තා සහ විශ්ලේෂණ', 'Reports & Analytics')}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t(
              'කැදැල්ල ගෙස්ට් හවුස් හිමිකරුගේ මෙහෙයුම් සහ ආදායම් වාර්තා',
              'Owner-only operational and earnings reports for Kedalla Family Resort'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            {t('නැවුම් කරන්න', 'Refresh')}
          </button>

          {activeTab === 'summary' && (
            <button
              onClick={exportSummaryReport}
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700"
            >
              <Download size={17} />
              {t('Excel බාගන්න', 'Export Excel')}
            </button>
          )}

          {['earnings', 'bookings', 'guests', 'checkins'].includes(
            activeTab
          ) && (
            <button
              onClick={exportCurrentReport}
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700"
            >
              <Download size={17} />
              {t('Excel බාගන්න', 'Export Excel')}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id)
                  setSearch('')
                }}
                className={`flex items-center gap-2.5 border-b-2 px-5 py-4 text-base font-semibold transition ${
                  active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              title={t('මුළු කාමර', 'Total Rooms')}
              value={summary?.totalRooms ?? 0}
              description={t('ලියාපදිංචි සියලුම කාමර', 'All registered rooms')}
            />
            <SummaryCard
              title={t('පවතින කාමර', 'Available')}
              value={summary?.available ?? 0}
              description={t('දැනට පවතින කාමර', 'Currently available')}
            />
            <SummaryCard
              title={t('නවාතැන් ගෙන ඇති', 'Occupied')}
              value={summary?.occupied ?? 0}
              description={t('දැනට භාවිතයේ පවතින කාමර', 'Currently occupied')}
            />
            <SummaryCard
              title={t('වෙන්කර ඇති', 'Reserved')}
              value={summary?.reserved ?? 0}
              description={t('වෙන්කළ කාමර', 'Reserved rooms')}
            />
            <SummaryCard
              title={t('පිරිසිදු කරමින්', 'Cleaning')}
              value={summary?.cleaning ?? 0}
              description={t('පිරිසිදු කිරීමට නියමිත', 'Waiting for cleaning')}
            />
            <SummaryCard
              title={t('නඩත්තු කටයුතු', 'Maintenance')}
              value={summary?.maintenance ?? 0}
              description={t('නඩත්තු කරමින් පවතින', 'Under maintenance')}
            />
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t('කාමර භාවිත දළ විශ්ලේෂණය', 'Occupancy Overview')}
                </h2>
                <p className="text-sm text-gray-500">
                  {t(
                    `${selectedDate} දිනය සඳහා කාමර භාවිතය`,
                    `Occupancy for ${selectedDate}`
                  )}
                </p>
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  {t('මුළු කාමර', 'Total Rooms')}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.totalRooms ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  {t('නවාතැන් ගෙන ඇති', 'Occupied')}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.occupiedRooms ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  {t('භාවිත ප්‍රතිශතය', 'Occupancy Rate')}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {occupancy?.occupancyPercentage ?? 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              {t('නවාතැන් සංඛ්‍යාලේඛන', 'Stay Statistics')}
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  {t('සාමාන්‍ය නවාතැන් කාලය', 'Average Stay')}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {t(
                    `දින ${averageStay?.averageStayDays ?? 0}`,
                    `${averageStay?.averageStayDays ?? 0} days`
                  )}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-sm text-gray-500">
                  {t('සම්පූර්ණ කළ නවාතැන්', 'Completed Stays')}
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {averageStay?.completedStays ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'earnings' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t('ආදායම් දළ විශ්ලේෂණය', 'Earnings Overview')}
                </h2>
                <p className="text-sm text-gray-500">
                  {earnings?.startDate && earnings?.endDate
                    ? t(
                        `${earnings.startDate} සිට ${earnings.endDate} දක්වා ${periodLabels[earningsPeriod]} ආදායම`,
                        `Showing ${earningsPeriod} earnings from ${earnings.startDate} to ${earnings.endDate}`
                      )
                    : t(
                        'දින, සති හෝ මාස අනුව කාමර ආදායම බලන්න',
                        'View room earnings by day, week, or month'
                      )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-xl border border-gray-200 bg-gray-100 p-1">
                  {[
                    { id: 'day', label: t('දිනය', 'Day') },
                    { id: 'week', label: t('සතිය', 'Week') },
                    { id: 'month', label: t('මාසය', 'Month') },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setEarningsPeriod(option.id)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                        earningsPeriod === option.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(e.target.value)
                    }
                  }}
                  className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              title={t(
                `${periodLabels[earningsPeriod]} මුළු ආදායම`,
                `${periodLabels[earningsPeriod]} Total Earning`
              )}
              value={`${currencyPrefix} ${Number(earnings?.totalEarnings || 0).toLocaleString()}`}
              description={t(
                `වෙන්කිරීම් ${earnings?.bookingCount ?? 0} ක් තුළ රාත්‍රී ${earnings?.totalNights ?? 0}`,
                `${earnings?.totalNights ?? 0} room nights across ${earnings?.bookingCount ?? 0} bookings`
              )}
            />

            <SummaryCard
              title={t('දෛනික ආදායම', 'Day Earning')}
              value={`${currencyPrefix} ${Number(earnings?.dayEarnings || 0).toLocaleString()}`}
              description={t(`${selectedDate} දිනය සඳහා`, `For ${selectedDate}`)}
            />

            <SummaryCard
              title={t('සතිපතා ආදායම', 'Week Earning')}
              value={`${currencyPrefix} ${Number(earnings?.weekEarnings || 0).toLocaleString()}`}
              description={t('සඳුදා සිට ඉරිදා දක්වා', 'Monday to Sunday')}
            />

            <SummaryCard
              title={t('මාසික ආදායම', 'Month Earning')}
              value={`${currencyPrefix} ${Number(earnings?.monthEarnings || 0).toLocaleString()}`}
              description={t('සම්පූර්ණ මාසය සඳහා', 'Full calendar month')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SummaryCard
              title={t('ඇතුළත් වූ / පිටවූ ආදායම', 'Checked-In / Checked-Out')}
              value={`${currencyPrefix} ${Number(earnings?.realizedEarnings || 0).toLocaleString()}`}
              description={t(
                'ක්‍රියාත්මක සහ අවසන් කළ නවාතැන්',
                'Active and completed stays in period'
              )}
            />

            <SummaryCard
              title={t('වෙන්කර ඇති ආදායම', 'Reserved / Confirmed')}
              value={`${currencyPrefix} ${Number(earnings?.reservedEarnings || 0).toLocaleString()}`}
              description={t('ඉදිරි වෙන්කිරීම්', 'Upcoming reservations in period')}
            />
          </div>

          {(earnings?.dailyBreakdown?.length || 0) > 1 && (
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-200 p-5">
                <h3 className="text-base font-bold text-gray-900">
                  {t('දෛනික ආදායම් විස්තරය', 'Daily Breakdown')}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-sm text-gray-600">
                    <tr>
                      <th className="px-5 py-3">{t('දිනය', 'Date')}</th>
                      <th className="px-5 py-3 text-right">
                        {t('ආදායම', 'Earning')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {earnings.dailyBreakdown.map((item) => (
                      <tr key={item.date} className="hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-900">
                          {formatDate(item.date)}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-gray-900">
                          {currencyPrefix}{' '}
                          {Number(item.earning || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 p-5">
              <h3 className="text-base font-bold text-gray-900">
                {t('වෙන්කිරීම් අනුව ආදායම් විස්තරය', 'Booking Earnings Breakdown')}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="px-5 py-4">
                      {t('වෙන්කිරීම් අංකය', 'Booking No')}
                    </th>
                    <th className="px-5 py-4">{t('කාමරය', 'Room')}</th>
                    <th className="px-5 py-4">{t('පැමිණීම', 'Check-In')}</th>
                    <th className="px-5 py-4">{t('පිටවීම', 'Check-Out')}</th>
                    <th className="px-5 py-4">{t('රාත්‍රී', 'Nights')}</th>
                    <th className="px-5 py-4">{t('මිල', 'Rate')}</th>
                    <th className="px-5 py-4">{t('ආදායම', 'Earning')}</th>
                    <th className="px-5 py-4">{t('තත්ත්වය', 'Status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(earnings?.bookings || []).map((item) => (
                    <tr key={item.bookingNo} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {item.bookingNo}
                      </td>
                      <td className="px-5 py-4">
                        {t('කාමර', 'Room')} {item.room} ({item.roomType})
                      </td>
                      <td className="px-5 py-4">
                        {formatDateTime(item.checkIn)}
                      </td>
                      <td className="px-5 py-4">
                        {formatDateTime(item.checkOut)}
                      </td>
                      <td className="px-5 py-4">{item.nightsInPeriod}</td>
                      <td className="px-5 py-4">
                        {currencyPrefix}{' '}
                        {Number(item.nightlyRate || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {currencyPrefix}{' '}
                        {Number(item.earning || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!(earnings?.bookings || []).length && (
              <div className="p-10 text-center text-sm text-gray-500">
                {t(
                  'මෙම කාලසීමාව සඳහා ආදායම් වාර්තා හමු නොවීය.',
                  `No earning records found for this ${earningsPeriod}.`
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t('වෙන්කිරීම් වාර්තාව', 'Booking Report')}
              </h2>
              <p className="text-sm text-gray-500">
                {t('සියලුම වෙන්කිරීම් වාර්තා', 'All booking records')}
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={t(
                  'වෙන්කිරීම, කාමරය, තත්ත්වය සොයන්න...',
                  'Search booking, room, status...'
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-5 py-4">
                    {t('වෙන්කිරීම් අංකය', 'Booking No')}
                  </th>
                  <th className="px-5 py-4">{t('කාමරය', 'Room')}</th>
                  <th className="px-5 py-4">{t('පැමිණීම', 'Check-In')}</th>
                  <th className="px-5 py-4">{t('පිටවීම', 'Check-Out')}</th>
                  <th className="px-5 py-4">{t('අමුත්තන්', 'Guests')}</th>
                  <th className="px-5 py-4">{t('තත්ත්වය', 'Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.bookingNo} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {booking.bookingNo}
                    </td>
                    <td className="px-5 py-4">
                      {t('කාමර', 'Room')} {booking.room}
                    </td>
                    <td className="px-5 py-4">
                      {formatDateTime(booking.checkIn)}
                    </td>
                    <td className="px-5 py-4">
                      {formatDateTime(booking.checkOut)}
                    </td>
                    <td className="px-5 py-4">{booking.numberOfGuests}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filteredBookings.length && (
            <div className="p-10 text-center text-sm text-gray-500">
              {t('වෙන්කිරීම් වාර්තා හමු නොවීය.', 'No booking records found.')}
            </div>
          )}
        </div>
      )}

      {activeTab === 'guests' && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t('අමුත්තන්ගේ වාර්තාව', 'Guest Report')}
              </h2>
              <p className="text-sm text-gray-500">
                {t(
                  'අමුත්තන්ගේ පැතිකඩ සහ නවාතැන් ඉතිහාසය',
                  'Guest profiles and stay history'
                )}
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={t(
                  'නම, NIC, දුරකථන අංකය සොයන්න...',
                  'Search guest, NIC, phone...'
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-5 py-4">{t('අමුත්තා', 'Guest')}</th>
                  <th className="px-5 py-4">NIC</th>
                  <th className="px-5 py-4">{t('දුරකථන', 'Telephone')}</th>
                  <th className="px-5 py-4">{t('වාහනය', 'Vehicle')}</th>
                  <th className="px-5 py-4">
                    {t('නවාතැන් ගණන', 'Number of Stays')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredGuests.map((guest) => (
                  <tr key={guest.guestId} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {guest.name}
                    </td>
                    <td className="px-5 py-4">{guest.nic || '-'}</td>
                    <td className="px-5 py-4">{guest.telephone || '-'}</td>
                    <td className="px-5 py-4">{guest.vehicleNo || '-'}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {guest.numberOfStays}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filteredGuests.length && (
            <div className="p-10 text-center text-sm text-gray-500">
              {t('අමුත්තන්ගේ වාර්තා හමු නොවීය.', 'No guest records found.')}
            </div>
          )}
        </div>
      )}

      {activeTab === 'occupancy' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {t('කාමර භාවිත වාර්තාව', 'Occupancy Report')}
                </h2>
                <p className="text-sm text-gray-500">
                  {t(
                    'තෝරාගත් දිනය සඳහා කාමර භාවිතය',
                    'Room occupancy for the selected date'
                  )}
                </p>
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              title={t('දිනය', 'Date')}
              value={formatDate(selectedDate)}
            />
            <SummaryCard
              title={t('මුළු කාමර', 'Total Rooms')}
              value={occupancy?.totalRooms ?? 0}
            />
            <SummaryCard
              title={t('නවාතැන් ගෙන ඇති කාමර', 'Occupied Rooms')}
              value={occupancy?.occupiedRooms ?? 0}
            />
            <SummaryCard
              title={t('කාමර භාවිතය', 'Occupancy')}
              value={`${occupancy?.occupancyPercentage ?? 0}%`}
            />
          </div>
        </div>
      )}

      {activeTab === 'checkins' && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {t('පැමිණීම් / පිටවීම් වාර්තාව', 'Check-In / Check-Out Report')}
              </h2>
              <p className="text-sm text-gray-500">
                {t(
                  'අමුත්තන්ගේ පැමිණීම් සහ නවාතැන් තත්ත්වය',
                  'Guest movement and stay status'
                )}
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={t(
                  'වෙන්කිරීම, අමුත්තා, කාමරය සොයන්න...',
                  'Search booking, guest, room...'
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="px-5 py-4">{t('දිනය', 'Date')}</th>
                  <th className="px-5 py-4">{t('වෙන්කිරීම', 'Booking')}</th>
                  <th className="px-5 py-4">{t('කාමරය', 'Room')}</th>
                  <th className="px-5 py-4">{t('අමුත්තා', 'Guest')}</th>
                  <th className="px-5 py-4">{t('පැමිණීම', 'Check-In')}</th>
                  <th className="px-5 py-4">{t('පිටවීම', 'Check-Out')}</th>
                  <th className="px-5 py-4">{t('තත්ත්වය', 'Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCheckins.map((item, index) => (
                  <tr
                    key={`${item.bookingNo}-${item.guest}-${index}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">{formatDate(item.date)}</td>
                    <td className="px-5 py-4 font-semibold">
                      {item.bookingNo}
                    </td>
                    <td className="px-5 py-4">
                      {t('කාමර', 'Room')} {item.room}
                    </td>
                    <td className="px-5 py-4">{item.guest}</td>
                    <td className="px-5 py-4">
                      {formatDateTime(item.checkIn)}
                    </td>
                    <td className="px-5 py-4">
                      {formatDateTime(item.checkOut)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filteredCheckins.length && (
            <div className="p-10 text-center text-sm text-gray-500">
              {t(
                'පැමිණීම් / පිටවීම් වාර්තා හමු නොවීය.',
                'No check-in/check-out records found.'
              )}
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
          <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-xl">
            <RefreshCw size={20} className="animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">
              {t('වාර්තා පූරණය වෙමින් පවතී...', 'Loading reports...')}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports
