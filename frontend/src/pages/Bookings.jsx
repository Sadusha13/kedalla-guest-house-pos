import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  CalendarDays,
  BedDouble,
  Users,
  UserPlus,
  CheckCircle2,
  LogOut,
  Loader2,
  UserRound,
  Phone,
  CreditCard,
  MapPin,
  Car,
  Building2,
  LogIn,
  AlertCircle,
  Clock,
  Sparkles,
  Filter
} from 'lucide-react'

const BOOKING_API = '/api/bookings'
const ROOM_API = '/api/rooms'
const GUEST_API = '/api/guests'
const BOOKING_GUEST_API = '/api/booking-guests'

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [guests, setGuests] = useState([])
  const [bookingGuests, setBookingGuests] = useState({})

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [showGuestSearch, setShowGuestSearch] = useState(false)
  const [showNewGuestForm, setShowNewGuestForm] = useState(false)

  const [editingBooking, setEditingBooking] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [guestSearch, setGuestSearch] = useState('')
  const [guestSearchType, setGuestSearchType] = useState('name')
  const [guestSelectionMode, setGuestSelectionMode] = useState(null)

  const [mainGuest, setMainGuest] = useState(null)
  const [additionalGuests, setAdditionalGuests] = useState([])
  const [existingBookingGuests, setExistingBookingGuests] = useState([])

  const [newGuestData, setNewGuestData] = useState({
    name: '',
    nic: '',
    address: '',
    telephone: '',
    companyName: '',
    vehicleNo: '',
  })

  const [formData, setFormData] = useState({
    bookingNo: '',
    roomId: '',
    checkIn: '',
    checkOut: '',
    numberOfGuests: 1,
    status: 'RESERVED',
  })

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError('')

      const [bookingsResponse, roomsResponse, guestsResponse] = await Promise.all([
        api.get(BOOKING_API).catch(() => ({ data: [] })),
        api.get(ROOM_API).catch(() => ({ data: [] })),
        api.get(GUEST_API).catch(() => ({ data: [] })),
      ])

      const bookingData = bookingsResponse.data || []
      const roomData = roomsResponse.data || []
      const guestData = guestsResponse.data || []

      setBookings(bookingData)
      setRooms(roomData)
      setGuests(guestData)

      const bookingGuestMap = {}
      await Promise.all(
        bookingData.map(async (booking) => {
          try {
            const res = await api.get(`${BOOKING_GUEST_API}/booking/${booking.id}`)
            bookingGuestMap[booking.id] = res.data || []
          } catch {
            bookingGuestMap[booking.id] = []
          }
        })
      )
      setBookingGuests(bookingGuestMap)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Unable to load booking data.')
    } finally {
      setLoading(false)
    }
  }

  const generateBookingNumber = () => {
    let maxNum = 0
    bookings.forEach((b) => {
      const match = b.bookingNo?.match(/BK-(\d+)/i)
      if (match) {
        const num = parseInt(match[1], 10)
        if (num > maxNum) maxNum = num
      }
    })
    return `BK-${String(maxNum + 1).padStart(5, '0')}`
  }

  const resetForm = () => {
    setFormData({
      bookingNo: generateBookingNumber(),
      roomId: '',
      checkIn: '',
      checkOut: '',
      numberOfGuests: 1,
      status: 'RESERVED',
    })
    setMainGuest(null)
    setAdditionalGuests([])
    setExistingBookingGuests([])
    setEditingBooking(null)
    setGuestSearch('')
    setGuestSelectionMode(null)
    setError('')
  }

  const handleAddBooking = () => {
    resetForm()
    setShowForm(true)
  }

  const handleEditBooking = async (booking) => {
    setEditingBooking(booking)
    setFormData({
      bookingNo: booking.bookingNo || '',
      roomId: booking.roomId || '',
      checkIn: booking.checkIn ? booking.checkIn.slice(0, 16) : '',
      checkOut: booking.checkOut ? booking.checkOut.slice(0, 16) : '',
      numberOfGuests: booking.numberOfGuests || 1,
      status: booking.status || 'RESERVED',
    })
    setMainGuest(null)
    setAdditionalGuests([])
    setError('')

    try {
      const res = await api.get(`${BOOKING_GUEST_API}/booking/${booking.id}`)
      const links = res.data || []
      setExistingBookingGuests(links)

      const mainLink = links.find((item) => item.guestType === 'MAIN')
      if (mainLink) {
        const g = guests.find((item) => item.id === mainLink.guestId)
        if (g) setMainGuest(g)
      }

      const additionalLinks = links.filter((item) => item.guestType === 'ADDITIONAL')
      const addData = additionalLinks
        .map((item) => guests.find((g) => g.id === item.guestId))
        .filter(Boolean)
      setAdditionalGuests(addData)
    } catch (err) {
      console.error('Error fetching booking guests:', err)
    }
    setShowForm(true)
  }

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return
    try {
      await api.delete(`${BOOKING_API}/${bookingId}`)
      await fetchAllData()
    } catch (err) {
      console.error('Error deleting booking:', err)
      setError('Unable to delete booking.')
    }
  }

  const handleSelectGuest = (guest) => {
    if (guestSelectionMode === 'main') {
      setMainGuest(guest)
    } else if (guestSelectionMode === 'additional') {
      if (additionalGuests.some((g) => g.id === guest.id) || mainGuest?.id === guest.id) {
        setError('Guest already added to this booking.')
        return
      }
      setAdditionalGuests((prev) => [...prev, guest])
    }
    setShowGuestSearch(false)
    setGuestSelectionMode(null)
  }

  const handleCreateNewGuest = async (e) => {
    e.preventDefault()
    if (!newGuestData.name.trim()) {
      setError('Guest name is required.')
      return
    }
    try {
      setError('')
      const res = await api.post(GUEST_API, {
        name: newGuestData.name.trim(),
        nic: newGuestData.nic.trim() || null,
        address: newGuestData.address.trim() || null,
        telephone: newGuestData.telephone.trim() || null,
        companyName: newGuestData.companyName.trim() || null,
        vehicleNo: newGuestData.vehicleNo.trim() || null,
      })
      const newGuest = res.data
      setGuests((prev) => [...prev, newGuest])

      if (guestSelectionMode === 'main' || !mainGuest) {
        setMainGuest(newGuest)
      } else if (guestSelectionMode === 'additional') {
        setAdditionalGuests((prev) => [...prev, newGuest])
      }

      setShowNewGuestForm(false)
      setGuestSelectionMode(null)
      setNewGuestData({
        name: '',
        nic: '',
        address: '',
        telephone: '',
        companyName: '',
        vehicleNo: '',
      })
    } catch (err) {
      console.error('Error creating guest:', err)
      setError('Unable to create new guest.')
    }
  }

  const handleSubmitBooking = async (e) => {
    e.preventDefault()
    if (!mainGuest) {
      setError('Please select a main guest.')
      return
    }
    if (!formData.roomId) {
      setError('Please select a room.')
      return
    }
    if (!formData.checkIn) {
      setError('Please select check-in date/time.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        bookingNo: formData.bookingNo,
        roomId: Number(formData.roomId),
        checkIn: formData.checkIn,
        checkOut: formData.checkOut || null,
        numberOfGuests: Number(formData.numberOfGuests),
        status: formData.status,
      }

      if (!editingBooking) {
        const res = await api.post(BOOKING_API, payload)
        const newBooking = res.data
        await api.post(BOOKING_GUEST_API, {
          bookingId: newBooking.id,
          guestId: mainGuest.id,
          guestType: 'MAIN',
        })
        for (const addG of additionalGuests) {
          await api.post(BOOKING_GUEST_API, {
            bookingId: newBooking.id,
            guestId: addG.id,
            guestType: 'ADDITIONAL',
          })
        }
      } else {
        await api.put(`${BOOKING_API}/${editingBooking.id}`, payload)
        for (const link of existingBookingGuests) {
          await api.delete(`${BOOKING_GUEST_API}/${link.id}`).catch(() => {})
        }
        await api.post(BOOKING_GUEST_API, {
          bookingId: editingBooking.id,
          guestId: mainGuest.id,
          guestType: 'MAIN',
        })
        for (const addG of additionalGuests) {
          await api.post(BOOKING_GUEST_API, {
            bookingId: editingBooking.id,
            guestId: addG.id,
            guestType: 'ADDITIONAL',
          })
        }
      }

      await fetchAllData()
      setShowForm(false)
      resetForm()
    } catch (err) {
      console.error('Error saving booking:', err)
      setError('Error saving booking. Check room availability.')
    } finally {
      setSaving(false)
    }
  }

  // Filtered bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter
    const room = rooms.find((r) => r.id === b.roomId)
    const links = bookingGuests[b.id] || []
    const mainGLink = links.find((l) => l.guestType === 'MAIN')
    const mainG = guests.find((g) => g.id === mainGLink?.guestId)

    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      b.bookingNo?.toLowerCase().includes(q) ||
      room?.roomNumber?.toLowerCase().includes(q) ||
      mainG?.name?.toLowerCase().includes(q) ||
      b.status?.toLowerCase().includes(q)

    return matchesStatus && matchesSearch
  })

  // Status stats
  const totalCount = bookings.length
  const reservedCount = bookings.filter((b) => b.status === 'RESERVED').length
  const checkedInCount = bookings.filter((b) => b.status === 'CHECKED_IN').length
  const checkedOutCount = bookings.filter((b) => b.status === 'CHECKED_OUT').length

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESERVED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">Reserved</span>
      case 'CHECKED_IN':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Checked In</span>
      case 'CHECKED_OUT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">Checked Out</span>
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">Cancelled</span>
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reservations & Stays</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage resort bookings, room allocations, and guest assignments</p>
        </div>

        <button
          onClick={handleAddBooking}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition active:scale-95"
        >
          <Plus size={18} /> New Reservation
        </button>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div 
          onClick={() => setStatusFilter('ALL')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${statusFilter === 'ALL' ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20' : 'bg-white text-slate-800 border-slate-200/80 hover:border-blue-300'}`}
        >
          <p className={`text-xs font-semibold ${statusFilter === 'ALL' ? 'text-blue-100' : 'text-slate-400'}`}>Total Bookings</p>
          <p className="text-2xl font-extrabold mt-1">{totalCount}</p>
        </div>

        <div 
          onClick={() => setStatusFilter('RESERVED')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${statusFilter === 'RESERVED' ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20' : 'bg-white text-slate-800 border-slate-200/80 hover:border-blue-300'}`}
        >
          <p className={`text-xs font-semibold ${statusFilter === 'RESERVED' ? 'text-blue-100' : 'text-slate-400'}`}>Reserved</p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1" style={{ color: statusFilter === 'RESERVED' ? 'white' : '' }}>{reservedCount}</p>
        </div>

        <div 
          onClick={() => setStatusFilter('CHECKED_IN')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${statusFilter === 'CHECKED_IN' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20' : 'bg-white text-slate-800 border-slate-200/80 hover:border-emerald-300'}`}
        >
          <p className={`text-xs font-semibold ${statusFilter === 'CHECKED_IN' ? 'text-emerald-100' : 'text-slate-400'}`}>Checked In</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1" style={{ color: statusFilter === 'CHECKED_IN' ? 'white' : '' }}>{checkedInCount}</p>
        </div>

        <div 
          onClick={() => setStatusFilter('CHECKED_OUT')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${statusFilter === 'CHECKED_OUT' ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white text-slate-800 border-slate-200/80 hover:border-slate-300'}`}
        >
          <p className={`text-xs font-semibold ${statusFilter === 'CHECKED_OUT' ? 'text-slate-300' : 'text-slate-400'}`}>Checked Out</p>
          <p className="text-2xl font-extrabold text-slate-700 mt-1" style={{ color: statusFilter === 'CHECKED_OUT' ? 'white' : '' }}>{checkedOutCount}</p>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking no, room, guest..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={16} className="text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="RESERVED">Reserved</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="CHECKED_OUT">Checked Out</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings Card Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-xs font-medium text-slate-500 mt-3">Loading reservation stays...</p>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <CalendarDays size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-sm mt-3">No bookings found</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">There are no reservation stays matching your active filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((booking) => {
            const room = rooms.find((r) => r.id === booking.roomId)
            const links = bookingGuests[booking.id] || []
            const mainGLink = links.find((l) => l.guestType === 'MAIN')
            const mainG = guests.find((g) => g.id === mainGLink?.guestId)

            return (
              <div 
                key={booking.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Booking No</span>
                      <h3 className="text-base font-extrabold text-slate-900">{booking.bookingNo}</h3>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="py-4 space-y-3">
                    {/* Room */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <BedDouble size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Room Allocated</p>
                        <p className="text-xs font-bold text-slate-800">
                          {room ? `Room ${room.roomNumber} • ${room.type || 'Standard'}` : 'Unassigned'}
                        </p>
                      </div>
                    </div>

                    {/* Main Guest */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                          <Users size={16} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium">Main Guest</p>
                          <p className="text-xs font-bold text-slate-800">{mainG ? mainG.name : 'Not assigned'}</p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        {booking.numberOfGuests || 1} Guests
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Check-In</span>
                        <p className="font-semibold text-slate-800 mt-0.5">
                          {booking.checkIn ? new Date(booking.checkIn).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Check-Out</span>
                        <p className="font-semibold text-slate-800 mt-0.5">
                          {booking.checkOut ? new Date(booking.checkOut).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditBooking(booking)}
                      className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="Edit Stay"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteBooking(booking.id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Stay"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {booking.status === 'RESERVED' && (
                    <button
                      onClick={() => handleEditBooking(booking)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs border border-emerald-200 transition"
                    >
                      <LogIn size={14} /> Process Stay
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Booking Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-100 my-8">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{editingBooking ? 'Edit Reservation' : 'New Reservation'}</h3>
                <p className="text-xs text-slate-400">{formData.bookingNo}</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitBooking} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {/* Main Guest Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Main Guest *</label>
                {mainGuest ? (
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                        {mainGuest.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{mainGuest.name}</p>
                        <p className="text-[11px] text-slate-500">NIC: {mainGuest.nic || 'N/A'} • {mainGuest.telephone || 'No Phone'}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setMainGuest(null)} className="text-xs text-rose-600 font-semibold hover:underline">
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setGuestSelectionMode('main')
                        setShowGuestSearch(true)
                      }}
                      className="flex-1 py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-500 text-slate-600 text-xs font-semibold flex items-center justify-center gap-2 transition"
                    >
                      <Search size={16} /> Select Main Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGuestSelectionMode('main')
                        setShowNewGuestForm(true)
                      }}
                      className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <UserPlus size={16} /> Add New
                    </button>
                  </div>
                )}
              </div>

              {/* Room & Guests */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Room *</label>
                  <select
                    value={formData.roomId}
                    onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Room</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Room {r.roomNumber} ({r.type || 'Standard'}) - LKR {r.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Number of Guests</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.numberOfGuests}
                    onChange={(e) => setFormData({ ...formData, numberOfGuests: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Checkin & Checkout Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Check-In Date *</label>
                  <input
                    type="datetime-local"
                    value={formData.checkIn}
                    onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Check-Out Date</label>
                  <input
                    type="datetime-local"
                    value={formData.checkOut}
                    onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Booking Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="RESERVED">Reserved</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="CHECKED_OUT">Checked Out</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Guest Search Modal */}
      {showGuestSearch && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Select Registered Guest</h3>
              <button onClick={() => setShowGuestSearch(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={guestSearch}
                onChange={(e) => setGuestSearch(e.target.value)}
                placeholder="Search guest name or NIC..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {guests
                .filter((g) => g.name?.toLowerCase().includes(guestSearch.toLowerCase()) || g.nic?.toLowerCase().includes(guestSearch.toLowerCase()))
                .map((g) => (
                  <div
                    key={g.id}
                    onClick={() => handleSelectGuest(g)}
                    className="p-3 rounded-xl border border-slate-100 hover:border-blue-400 hover:bg-blue-50/50 transition cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800">{g.name}</p>
                      <p className="text-[11px] text-slate-500">NIC: {g.nic || 'N/A'} • {g.telephone || 'No Phone'}</p>
                    </div>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">Select</span>
                  </div>
                ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">Not in the directory?</span>
              <button
                type="button"
                onClick={() => {
                  setShowGuestSearch(false)
                  setShowNewGuestForm(true)
                }}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <UserPlus size={14} /> Register New Guest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Guest Registration Modal */}
      {showNewGuestForm && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">Register & Assign New Guest</h3>
              <button onClick={() => setShowNewGuestForm(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewGuest} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Guest Full Name *</label>
                <input
                  type="text"
                  value={newGuestData.name}
                  onChange={(e) => setNewGuestData({ ...newGuestData, name: e.target.value })}
                  placeholder="e.g. Jane Doe"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">NIC / Passport</label>
                  <input
                    type="text"
                    value={newGuestData.nic}
                    onChange={(e) => setNewGuestData({ ...newGuestData, nic: e.target.value })}
                    placeholder="e.g. 199384756V"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Telephone</label>
                  <input
                    type="text"
                    value={newGuestData.telephone}
                    onChange={(e) => setNewGuestData({ ...newGuestData, telephone: e.target.value })}
                    placeholder="e.g. 0771234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address</label>
                <input
                  type="text"
                  value={newGuestData.address}
                  onChange={(e) => setNewGuestData({ ...newGuestData, address: e.target.value })}
                  placeholder="e.g. Colombo, Sri Lanka"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Company</label>
                  <input
                    type="text"
                    value={newGuestData.companyName}
                    onChange={(e) => setNewGuestData({ ...newGuestData, companyName: e.target.value })}
                    placeholder="Company name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Vehicle No</label>
                  <input
                    type="text"
                    value={newGuestData.vehicleNo}
                    onChange={(e) => setNewGuestData({ ...newGuestData, vehicleNo: e.target.value })}
                    placeholder="e.g. WP CAA-1234"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewGuestForm(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2"
                >
                  <UserPlus size={16} /> Save & Assign Guest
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