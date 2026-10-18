import { useEffect, useMemo, useState, useCallback } from 'react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  UserPlus,
  Users,
  CalendarDays,
  LogIn,
  LogOut,
  RefreshCw,
  BedDouble,
  Phone,
  Car,
  CreditCard,
} from 'lucide-react'

function Bookings() {
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  // =========================
  // DATA
  // =========================
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [guests, setGuests] = useState([])
  const [bookingGuests, setBookingGuests] = useState({})

  // =========================
  // UI
  // =========================
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [showGuestModal, setShowGuestModal] = useState(false)

  const [editingBooking, setEditingBooking] = useState(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // =========================
  // GUEST SELECTION
  // =========================
  const [mainGuest, setMainGuest] = useState(null)
  const [additionalGuests, setAdditionalGuests] = useState([])

  const [guestSearch, setGuestSearch] = useState('')
  const [guestSelectionMode, setGuestSelectionMode] = useState('main')

  // =========================
  // NEW GUEST
  // =========================
  const [newGuest, setNewGuest] = useState({
    name: '',
    nic: '',
    address: '',
    telephone: '',
    companyName: '',
    vehicleNo: '',
  })

  // =========================
  // BOOKING FORM
  // =========================
  const [form, setForm] = useState({
    bookingNo: '',
    roomId: '',
    checkIn: '',
    checkOut: '',
    numberOfGuests: 1,
    status: 'RESERVED',
  })

  // =========================================================
  // LOAD ALL DATA
  // =========================================================
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [bookingRes, roomRes, guestRes] = await Promise.all([
        api.get('/api/bookings'),
        api.get('/api/rooms'),
        api.get('/api/guests'),
      ])

      const bookingData = bookingRes.data || []
      const roomData = roomRes.data || []
      const guestData = guestRes.data || []

      setBookings(bookingData)
      setRooms(roomData)
      setGuests(guestData)

      // Load guests linked to each booking
      const guestMap = {}

      await Promise.all(
        bookingData.map(async (booking) => {
          try {
            const response = await api.get(
              `/api/booking-guests/booking/${booking.id}`
            )

            guestMap[booking.id] = response.data || []
          } catch (err) {
            console.error(
              `Failed to load guests for booking ${booking.id}`,
              err
            )

            guestMap[booking.id] = []
          }
        })
      )

      setBookingGuests(guestMap)
    } catch (err) {
      console.error(err)

      if (err.response?.status === 401) {
        setError('Session expired. Please login again.')
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view bookings.')
      } else {
        setError(
          err.response?.data?.message ||
            'Failed to load booking information.'
        )
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])


  // =========================================================
  // HELPERS
  // =========================================================

  const generateBookingNumber = () => {
    const date = new Date()

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const time = String(date.getTime()).slice(-5)

    return `BK-${year}${month}${day}-${time}`
  }

  const formatDateTime = (value) => {
    if (!value) return '-'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return value
    }

    return date.toLocaleString('en-LK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatDateTimeForInput = (value) => {
    if (!value) return ''

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return ''
    }

    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const getRoom = useCallback(
    (roomId) => rooms.find((room) => Number(room.id) === Number(roomId)),
    [rooms]
  )

  const getGuest = useCallback(
    (guestId) => guests.find((guest) => Number(guest.id) === Number(guestId)),
    [guests]
  )

  // =========================================================
  // AVAILABLE ROOMS
  //
  // IMPORTANT:
  // New bookings only show AVAILABLE rooms.
  //
  // When editing a booking, the current room is also included
  // so the user does not lose the existing room selection.
  // =========================================================

  const selectableRooms = useMemo(() => {
    if (editingBooking) {
      return rooms
        .filter(
          (room) =>
            room.status === 'AVAILABLE' ||
            Number(room.id) === Number(editingBooking.roomId)
        )
        .sort(
          (a, b) =>
            Number(a.roomNumber) - Number(b.roomNumber)
        )
    }

    return rooms
      .filter((room) => room.status === 'AVAILABLE')
      .sort(
        (a, b) =>
          Number(a.roomNumber) - Number(b.roomNumber)
      )
  }, [rooms, editingBooking])

  // =========================================================
  // RESET FORM
  // =========================================================

  const resetForm = () => {
    setForm({
      bookingNo: generateBookingNumber(),
      roomId: '',
      checkIn: '',
      checkOut: '',
      numberOfGuests: 1,
      status: 'RESERVED',
    })

    setMainGuest(null)
    setAdditionalGuests([])
    setGuestSearch('')
    setEditingBooking(null)

    setNewGuest({
      name: '',
      nic: '',
      address: '',
      telephone: '',
      companyName: '',
      vehicleNo: '',
    })
  }

  // =========================================================
  // OPEN NEW BOOKING
  // =========================================================

  const handleNewBooking = () => {
    resetForm()
    setShowModal(true)
    setError('')
    setSuccess('')
  }

  // =========================================================
  // OPEN EDIT
  // =========================================================

  const handleEditBooking = (booking) => {
    setEditingBooking(booking)

    setForm({
      bookingNo: booking.bookingNo || '',
      roomId: booking.roomId || '',
      checkIn: formatDateTimeForInput(booking.checkIn),
      checkOut: formatDateTimeForInput(booking.checkOut),
      numberOfGuests: booking.numberOfGuests || 1,
      status: booking.status || 'RESERVED',
    })

    const linkedGuests = bookingGuests[booking.id] || []

    const mainLink = linkedGuests.find(
      (item) => item.guestType === 'MAIN'
    )

    const additionalLinks = linkedGuests.filter(
      (item) => item.guestType === 'ADDITIONAL'
    )

    if (mainLink) {
      const guest = getGuest(mainLink.guestId)

      if (guest) {
        setMainGuest(guest)
      }
    } else {
      setMainGuest(null)
    }

    const additional = additionalLinks
      .map((item) => getGuest(item.guestId))
      .filter(Boolean)

    setAdditionalGuests(additional)

    setGuestSearch('')
    setShowModal(true)
    setError('')
    setSuccess('')
  }

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleFormChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'numberOfGuests'
          ? Number(value)
          : value,
    }))
  }

  // =========================================================
  // GUEST SEARCH
  // =========================================================

  const filteredGuests = useMemo(() => {
    const keyword = guestSearch.trim().toLowerCase()

    if (!keyword) {
      return guests.slice(0, 10)
    }

    return guests
      .filter((guest) => {
        return (
          guest.name?.toLowerCase().includes(keyword) ||
          guest.nic?.toLowerCase().includes(keyword) ||
          guest.telephone?.toLowerCase().includes(keyword) ||
          guest.vehicleNo?.toLowerCase().includes(keyword)
        )
      })
      .slice(0, 20)
  }, [guests, guestSearch])

  // =========================================================
  // SELECT MAIN GUEST
  // =========================================================

  const handleSelectMainGuest = (guest) => {
    setMainGuest(guest)
    setGuestSearch('')
  }

  // =========================================================
  // SELECT ADDITIONAL GUEST
  // =========================================================

  const handleSelectAdditionalGuest = (guest) => {
    if (!mainGuest) {
      setError('Please select the main guest first.')
      return
    }

    const alreadyAdded = additionalGuests.some(
      (item) => Number(item.id) === Number(guest.id)
    )

    if (
      alreadyAdded ||
      Number(mainGuest.id) === Number(guest.id)
    ) {
      setError('This guest is already selected.')
      return
    }

    setAdditionalGuests((prev) => [
      ...prev,
      guest,
    ])

    setGuestSearch('')
  }

  // =========================================================
  // REMOVE ADDITIONAL GUEST
  // =========================================================

  const removeAdditionalGuest = (guestId) => {
    setAdditionalGuests((prev) =>
      prev.filter(
        (guest) => Number(guest.id) !== Number(guestId)
      )
    )
  }

  // =========================================================
  // NEW GUEST FORM
  // =========================================================

  const handleNewGuestChange = (e) => {
    const { name, value } = e.target

    setNewGuest((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // =========================================================
  // CREATE NEW GUEST
  // =========================================================

  const handleCreateNewGuest = async (e) => {
    e.preventDefault()

    if (!newGuest.name.trim()) {
      setError('Guest name is required.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const response = await api.post('/api/guests', {
        name: newGuest.name.trim(),
        nic: newGuest.nic.trim() || null,
        address: newGuest.address.trim(),
        telephone: newGuest.telephone.trim(),
        companyName: newGuest.companyName.trim(),
        vehicleNo: newGuest.vehicleNo.trim(),
      })

      const createdGuest = response.data

      setGuests((prev) => [
        ...prev,
        createdGuest,
      ])

      if (
        guestSelectionMode === 'main' ||
        !mainGuest
      ) {
        setMainGuest(createdGuest)
      } else {
        setAdditionalGuests((prev) => [
          ...prev,
          createdGuest,
        ])
      }

      setNewGuest({
        name: '',
        nic: '',
        address: '',
        telephone: '',
        companyName: '',
        vehicleNo: '',
      })

      setShowGuestModal(false)

      setSuccess('New guest created successfully.')
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Failed to create guest.'
      )
    } finally {
      setSaving(false)
    }
  }

  // =========================================================
  // OPEN NEW GUEST MODAL
  // =========================================================

  const openNewGuestModal = (mode) => {
    setGuestSelectionMode(mode)

    setNewGuest({
      name: '',
      nic: '',
      address: '',
      telephone: '',
      companyName: '',
      vehicleNo: '',
    })

    setShowGuestModal(true)
    setError('')
  }

  // =========================================================
  // SAVE BOOKING
  // =========================================================

  const handleSaveBooking = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    // -------------------------
    // Validation
    // -------------------------

    if (!form.roomId) {
      setError('Please select a room.')
      return
    }

    if (!mainGuest) {
      setError('Please select a main guest.')
      return
    }

    if (!form.checkIn) {
      setError('Please select check-in date and time.')
      return
    }

    if (!form.checkOut) {
      setError('Please select check-out date and time.')
      return
    }

    if (
      new Date(form.checkOut) <=
      new Date(form.checkIn)
    ) {
      setError(
        'Check-out must be after check-in.'
      )
      return
    }

    const totalSelectedGuests =
      1 + additionalGuests.length

    if (
      Number(form.numberOfGuests) !==
      totalSelectedGuests
    ) {
      setError(
        `Number of guests should be ${totalSelectedGuests} based on the selected guests.`
      )
      return
    }

    try {
      setSaving(true)

      const bookingPayload = {
        bookingNo: form.bookingNo.trim(),
        roomId: Number(form.roomId),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        numberOfGuests: Number(
          form.numberOfGuests
        ),
        status: form.status,
      }

      let booking

      // =====================================================
      // CREATE
      // =====================================================

      if (!editingBooking) {
        const response = await api.post(
          '/api/bookings',
          bookingPayload
        )

        booking = response.data

        // Main guest
        await api.post('/api/booking-guests', {
          bookingId: booking.id,
          guestId: mainGuest.id,
          guestType: 'MAIN',
        })

        // Additional guests
        for (const guest of additionalGuests) {
          await api.post('/api/booking-guests', {
            bookingId: booking.id,
            guestId: guest.id,
            guestType: 'ADDITIONAL',
          })
        }

        setSuccess(
          'Booking created successfully.'
        )
      }

      // =====================================================
      // UPDATE
      // =====================================================

      else {
        const response = await api.put(
          `/api/bookings/${editingBooking.id}`,
          bookingPayload
        )

        booking = response.data

        // Remove old links
        const oldLinks =
          bookingGuests[editingBooking.id] || []

        for (const link of oldLinks) {
          await api.delete(
            `/api/booking-guests/${link.id}`
          )
        }

        // Add main guest again
        await api.post('/api/booking-guests', {
          bookingId: booking.id,
          guestId: mainGuest.id,
          guestType: 'MAIN',
        })

        // Add additional guests
        for (const guest of additionalGuests) {
          await api.post('/api/booking-guests', {
            bookingId: booking.id,
            guestId: guest.id,
            guestType: 'ADDITIONAL',
          })
        }

        setSuccess(
          'Booking updated successfully.'
        )
      }

      await fetchAllData()

      setTimeout(() => {
        setShowModal(false)
        resetForm()
      }, 500)
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Failed to save booking.'
      )
    } finally {
      setSaving(false)
    }
  }

  // =========================================================
  // DELETE BOOKING
  // =========================================================

  const handleDeleteBooking = async (booking) => {
    if (!isOwner) {
      return
    }

    const confirmed = window.confirm(
      `Delete booking ${booking.bookingNo}?`
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      await api.delete(
        `/api/bookings/${booking.id}`
      )

      setSuccess(
        'Booking deleted successfully.'
      )

      await fetchAllData()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Failed to delete booking.'
      )
    }
  }

  // =========================================================
  // CHECK-IN
  // =========================================================

  const handleCheckIn = async (booking) => {
    const confirmed = window.confirm(
      `Check-in booking ${booking.bookingNo}?`
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')
      setSuccess('')

      await api.post(
        `/api/bookings/${booking.id}/check-in`
      )

      setSuccess(
        `Booking ${booking.bookingNo} checked in successfully.`
      )

      await fetchAllData()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Failed to check in booking.'
      )
    }
  }

  // =========================================================
  // CHECK-OUT
  // =========================================================

  const handleCheckOut = async (booking) => {
    const confirmed = window.confirm(
      `Check-out booking ${booking.bookingNo}?`
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')
      setSuccess('')

      await api.post(
        `/api/bookings/${booking.id}/check-out`
      )

      setSuccess(
        `Booking ${booking.bookingNo} checked out successfully.`
      )

      await fetchAllData()
    } catch (err) {
      console.error(err)

      setError(
        err.response?.data?.message ||
          'Failed to check out booking.'
      )
    }
  }

  // =========================================================
  // FILTER BOOKINGS
  // =========================================================

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return bookings.filter((booking) => {
      const room = getRoom(booking.roomId)

      const linkedGuests =
        bookingGuests[booking.id] || []

      const guestNames = linkedGuests
        .map((item) => getGuest(item.guestId)?.name)
        .filter(Boolean)
        .join(' ')

      const matchesSearch =
        !keyword ||
        booking.bookingNo
          ?.toLowerCase()
          .includes(keyword) ||
        room?.roomNumber
          ?.toLowerCase()
          .includes(keyword) ||
        guestNames
          .toLowerCase()
          .includes(keyword)

      const matchesStatus =
        statusFilter === 'ALL' ||
        booking.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [
    bookings,
    search,
    statusFilter,
    bookingGuests,
    getRoom,
    getGuest,
  ])

  // =========================================================
  // STATS
  // =========================================================

  const stats = useMemo(() => {
    return {
      total: bookings.length,

      reserved: bookings.filter(
        (b) => b.status === 'RESERVED'
      ).length,

      checkedIn: bookings.filter(
        (b) => b.status === 'CHECKED_IN'
      ).length,

      checkedOut: bookings.filter(
        (b) => b.status === 'CHECKED_OUT'
      ).length,
    }
  }, [bookings])

  // =========================================================
  // STATUS STYLE
  // =========================================================

  const getStatusStyle = (status) => {
    switch (status) {
      case 'RESERVED':
        return 'bg-yellow-100 text-yellow-700'

      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-700'

      case 'CHECKED_IN':
        return 'bg-green-100 text-green-700'

      case 'CHECKED_OUT':
        return 'bg-gray-100 text-gray-700'

      case 'CANCELLED':
        return 'bg-red-100 text-red-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  // =========================================================
  // BOOKING GUEST DISPLAY
  // =========================================================

  const getBookingGuestNames = (bookingId) => {
    const linkedGuests =
      bookingGuests[bookingId] || []

    return linkedGuests
      .map((link) => {
        const guest = getGuest(link.guestId)

        if (!guest) return null

        return guest.name
      })
      .filter(Boolean)
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-3 h-8 w-8 animate-spin text-blue-600" />

          <p className="text-sm text-gray-600">
            Loading bookings...
          </p>
        </div>
      </div>
    )
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="space-y-6">
      {/* =====================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Reservations & Bookings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage room reservations, guests and stays.
          </p>
        </div>

        <button
          onClick={handleNewBooking}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={20} />
          New Reservation
        </button>
      </div>

      {/* =====================================================
          ALERTS
      ====================================================== */}

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={() => setError('')}
            className="font-bold"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>

          <button
            onClick={() => setSuccess('')}
            className="font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* =====================================================
          STATS
      ====================================================== */}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Total
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-900">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Reserved
          </p>

          <p className="mt-1 text-2xl font-bold text-yellow-600">
            {stats.reserved}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Checked In
          </p>

          <p className="mt-1 text-2xl font-bold text-green-600">
            {stats.checkedIn}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">
            Checked Out
          </p>

          <p className="mt-1 text-2xl font-bold text-gray-600">
            {stats.checkedOut}
          </p>
        </div>
      </div>

      {/* =====================================================
          SEARCH / FILTER
      ====================================================== */}

      <div className="rounded-2xl border bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search booking, room or guest..."
              className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="ALL">
              All Statuses
            </option>

            <option value="RESERVED">
              Reserved
            </option>

            <option value="CONFIRMED">
              Confirmed
            </option>

            <option value="CHECKED_IN">
              Checked In
            </option>

            <option value="CHECKED_OUT">
              Checked Out
            </option>

            <option value="CANCELLED">
              Cancelled
            </option>
          </select>

          <button
            onClick={fetchAllData}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* =====================================================
          BOOKINGS
      ====================================================== */}

      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center shadow-sm">
          <CalendarDays className="mx-auto mb-3 h-12 w-12 text-gray-300" />

          <h3 className="text-lg font-semibold text-gray-800">
            No bookings found
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Create a new reservation to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookings.map((booking) => {
            const room = getRoom(booking.roomId)

            const guestNames =
              getBookingGuestNames(booking.id)

            return (
              <div
                key={booking.id}
                className="rounded-2xl border bg-white p-5 shadow-sm"
              >
                {/* TOP */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-gray-900">
                        {booking.bookingNo}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <BedDouble size={16} />

                      <span>
                        Room{' '}
                        {room?.roomNumber || '-'}{' '}
                        {room?.type
                          ? `(${room.type})`
                          : ''}
                      </span>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-wrap gap-2">
                    {(booking.status ===
                      'RESERVED' ||
                      booking.status ===
                        'CONFIRMED') && (
                      <button
                        onClick={() =>
                          handleCheckIn(booking)
                        }
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        <LogIn size={16} />
                        Check In
                      </button>
                    )}

                    {booking.status ===
                      'CHECKED_IN' && (
                      <button
                        onClick={() =>
                          handleCheckOut(booking)
                        }
                        className="flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                      >
                        <LogOut size={16} />
                        Check Out
                      </button>
                    )}

                    <button
                      onClick={() =>
                        handleEditBooking(booking)
                      }
                      className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    {isOwner && (
                      <button
                        onClick={() =>
                          handleDeleteBooking(
                            booking
                          )
                        }
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* DETAILS */}
                <div className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Check In
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatDateTime(
                        booking.checkIn
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Check Out
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatDateTime(
                        booking.checkOut
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Guests
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-sm font-medium text-gray-800">
                      <Users size={16} />

                      {booking.numberOfGuests}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Guest Names
                    </p>

                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {guestNames.length > 0
                        ? guestNames.join(', ')
                        : 'No guests linked'}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* =====================================================
          BOOKING MODAL
      ====================================================== */}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingBooking
                    ? 'Edit Reservation'
                    : 'New Reservation'}
                </h2>

                <p className="text-sm text-gray-500">
                  Add room, guest and stay information.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false)
                  resetForm()
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* MODAL BODY */}
            <form
              onSubmit={handleSaveBooking}
              className="space-y-6 p-5"
            >
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* =========================
                  BOOKING INFORMATION
              ========================== */}

              <section>
                <h3 className="mb-4 text-base font-bold text-gray-900">
                  Booking Information
                </h3>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Booking Number */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Booking No
                    </label>

                    <input
                      type="text"
                      name="bookingNo"
                      value={form.bookingNo}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* ROOM */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Room *
                    </label>

                    <select
                      name="roomId"
                      value={form.roomId}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">
                        Select Room
                      </option>

                      {selectableRooms.map(
                        (room) => (
                          <option
                            key={room.id}
                            value={room.id}
                          >
                            Room {room.roomNumber}{' '}
                            ({room.type}) - LKR{' '}
                            {Number(
                              room.price || 0
                            ).toLocaleString()}
                          </option>
                        )
                      )}
                    </select>

                    {selectableRooms.length ===
                      0 && (
                      <p className="mt-2 text-xs text-red-500">
                        No available rooms at the moment.
                      </p>
                    )}
                  </div>

                  {/* CHECK IN */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Check-In *
                    </label>

                    <input
                      type="datetime-local"
                      name="checkIn"
                      value={form.checkIn}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* CHECK OUT */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Check-Out *
                    </label>

                    <input
                      type="datetime-local"
                      name="checkOut"
                      value={form.checkOut}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {/* NUMBER OF GUESTS */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Number of Guests *
                    </label>

                    <input
                      type="number"
                      name="numberOfGuests"
                      min="1"
                      max="20"
                      value={form.numberOfGuests}
                      onChange={handleFormChange}
                      required
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <p className="mt-1 text-xs text-gray-500">
                      Selected guests:{' '}
                      {1 +
                        additionalGuests.length}
                    </p>
                  </div>

                  {/* STATUS */}
                  <div>
                    <label className="mb-1 block text-sm font-semibold text-gray-700">
                      Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleFormChange}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="RESERVED">
                        Reserved
                      </option>

                      <option value="CONFIRMED">
                        Confirmed
                      </option>

                      <option value="CANCELLED">
                        Cancelled
                      </option>
                    </select>
                  </div>
                </div>
              </section>

              {/* =========================
                  MAIN GUEST
              ========================== */}

              <section className="rounded-2xl border bg-gray-50 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Main Guest
                    </h3>

                    <p className="text-xs text-gray-500">
                      The primary customer for this booking.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openNewGuestModal('main')
                    }
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <UserPlus size={16} />
                    New Guest
                  </button>
                </div>

                {mainGuest ? (
                  <div className="rounded-xl border bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-bold text-gray-900">
                          {mainGuest.name}
                        </p>

                        <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
                          {mainGuest.nic && (
                            <span>
                              NIC: {mainGuest.nic}
                            </span>
                          )}

                          {mainGuest.telephone && (
                            <span className="flex items-center gap-1">
                              <Phone size={13} />
                              {mainGuest.telephone}
                            </span>
                          )}

                          {mainGuest.vehicleNo && (
                            <span className="flex items-center gap-1">
                              <Car size={13} />
                              {mainGuest.vehicleNo}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setMainGuest(null)
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        value={guestSearch}
                        onChange={(e) =>
                          setGuestSearch(
                            e.target.value
                          )
                        }
                        placeholder="Search by name, NIC, telephone or vehicle..."
                        className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    {guestSearch && (
                      <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border bg-white">
                        {filteredGuests.length ===
                        0 ? (
                          <div className="p-4 text-sm text-gray-500">
                            No guest found.
                          </div>
                        ) : (
                          filteredGuests.map(
                            (guest) => (
                              <button
                                type="button"
                                key={guest.id}
                                onClick={() =>
                                  handleSelectMainGuest(
                                    guest
                                  )
                                }
                                className="block w-full border-b px-4 py-3 text-left last:border-b-0 hover:bg-blue-50"
                              >
                                <p className="font-semibold text-gray-800">
                                  {guest.name}
                                </p>

                                <p className="text-xs text-gray-500">
                                  {guest.nic ||
                                    'No NIC'}{' '}
                                  •{' '}
                                  {guest.telephone ||
                                    'No telephone'}
                                </p>
                              </button>
                            )
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* =========================
                  ADDITIONAL GUESTS
              ========================== */}

              <section className="rounded-2xl border bg-gray-50 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">
                      Additional Guests
                    </h3>

                    <p className="text-xs text-gray-500">
                      Add other guests staying in the same room.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openNewGuestModal(
                        'additional'
                      )
                    }
                    className="flex items-center gap-2 rounded-lg bg-gray-800 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-900"
                  >
                    <UserPlus size={16} />
                    New Guest
                  </button>
                </div>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={guestSearch}
                    onChange={(e) =>
                      setGuestSearch(
                        e.target.value
                      )
                    }
                    placeholder="Search guest to add..."
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {guestSearch && (
                  <div className="mt-2 max-h-48 overflow-y-auto rounded-xl border bg-white">
                    {filteredGuests.length ===
                    0 ? (
                      <div className="p-4 text-sm text-gray-500">
                        No guest found.
                      </div>
                    ) : (
                      filteredGuests.map(
                        (guest) => (
                          <button
                            type="button"
                            key={guest.id}
                            onClick={() =>
                              handleSelectAdditionalGuest(
                                guest
                              )
                            }
                            className="block w-full border-b px-4 py-3 text-left last:border-b-0 hover:bg-blue-50"
                          >
                            <p className="font-semibold text-gray-800">
                              {guest.name}
                            </p>

                            <p className="text-xs text-gray-500">
                              {guest.nic ||
                                'No NIC'}{' '}
                              •{' '}
                              {guest.telephone ||
                                'No telephone'}
                            </p>
                          </button>
                        )
                      )
                    )}
                  </div>
                )}

                {/* SELECTED ADDITIONAL GUESTS */}

                {additionalGuests.length >
                  0 && (
                  <div className="mt-4 space-y-2">
                    {additionalGuests.map(
                      (guest, index) => (
                        <div
                          key={guest.id}
                          className="flex items-center justify-between rounded-xl border bg-white p-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                              {index + 1}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-800">
                                {guest.name}
                              </p>

                              <p className="text-xs text-gray-500">
                                {guest.nic ||
                                  'No NIC'}{' '}
                                •{' '}
                                {guest.telephone ||
                                  'No telephone'}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeAdditionalGuest(
                                guest.id
                              )
                            }
                            className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}

                {additionalGuests.length ===
                  0 && (
                  <p className="mt-3 text-center text-sm text-gray-400">
                    No additional guests added.
                  </p>
                )}
              </section>

              {/* =========================
                  FOOTER
              ========================== */}

              <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={18}
                        className="animate-spin"
                      />

                      Saving...
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} />

                      {editingBooking
                        ? 'Update Reservation'
                        : 'Create Reservation'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================
          NEW GUEST MODAL
      ====================================================== */}

      {showGuestModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            {/* HEADER */}

            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Add New Guest
                </h2>

                <p className="text-sm text-gray-500">
                  Create a guest profile.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowGuestModal(false)
                }
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleCreateNewGuest}
              className="space-y-4 p-5"
            >
              <div className="grid gap-4 md:grid-cols-2">
                {/* NAME */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={newGuest.name}
                    onChange={handleNewGuestChange}
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* NIC */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    NIC
                  </label>

                  <input
                    type="text"
                    name="nic"
                    value={newGuest.nic}
                    onChange={handleNewGuestChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* TELEPHONE */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Telephone
                  </label>

                  <input
                    type="text"
                    name="telephone"
                    value={newGuest.telephone}
                    onChange={handleNewGuestChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* VEHICLE */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Vehicle No
                  </label>

                  <input
                    type="text"
                    name="vehicleNo"
                    value={newGuest.vehicleNo}
                    onChange={handleNewGuestChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* COMPANY */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Company Name
                  </label>

                  <input
                    type="text"
                    name="companyName"
                    value={newGuest.companyName}
                    onChange={handleNewGuestChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* ADDRESS */}

                <div>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    Address
                  </label>

                  <input
                    type="text"
                    name="address"
                    value={newGuest.address}
                    onChange={handleNewGuestChange}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* FOOTER */}

              <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setShowGuestModal(false)
                  }
                  className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : 'Create Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Bookings