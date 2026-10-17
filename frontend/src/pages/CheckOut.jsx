import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import {
  LogOut,
  BedDouble,
  Users,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react'

const BOOKING_API = '/api/bookings'
const ROOM_API = '/api/rooms'

function CheckOut() {
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const [bRes, rRes] = await Promise.all([
        api.get(BOOKING_API).catch(() => ({ data: [] })),
        api.get(ROOM_API).catch(() => ({ data: [] })),
      ])
      setBookings(bRes.data || [])
      setRooms(rRes.data || [])
    } catch (err) {
      console.error('Error loading check-out data:', err)
      setError('Unable to load active stays.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleCheckOut = async (bookingId) => {
    try {
      setCheckingOut(bookingId)
      setMessage('')
      setError('')

      await api.put(`${BOOKING_API}/${bookingId}/check-out`)
      setMessage('Guest checked out successfully! Room status set to CLEANING.')
      await loadData()
    } catch (err) {
      console.error('Error checking out:', err)
      setError(err.response?.data?.message || err.response?.data || 'Failed to process check-out.')
    } finally {
      setCheckingOut(null)
    }
  }

  // Currently checked-in active stays
  const activeStays = bookings.filter((b) => b.status === 'CHECKED_IN')

  const filtered = activeStays.filter((b) => {
    const q = search.toLowerCase()
    const room = rooms.find((r) => r.id === b.roomId)
    return (
      !q ||
      b.bookingNo?.toLowerCase().includes(q) ||
      room?.roomNumber?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Front Desk Check-Out</h1>
          <p className="text-xs text-slate-500 mt-0.5">Finalize active stays, receive room keys, and set rooms for housekeeping cleaning</p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh Stays
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-600" /> {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={18} className="text-rose-600" /> {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reservation or room..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
          Active Occupied Rooms: <span className="text-blue-600 font-bold">{activeStays.length}</span>
        </span>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-xs font-medium text-slate-500 mt-3">Loading active stays...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <LogOut size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-sm mt-3">No active occupied rooms</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">There are currently no checked-in guests awaiting check-out.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((booking) => {
            const room = rooms.find((r) => r.id === booking.roomId)

            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Occupied Stay</span>
                      <h3 className="text-base font-extrabold text-slate-900">{booking.bookingNo}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      In House
                    </span>
                  </div>

                  <div className="py-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <BedDouble size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Occupied Room</p>
                        <p className="text-xs font-bold text-slate-800">
                          {room ? `Room ${room.roomNumber} (${room.type || 'Standard'})` : 'Unassigned'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                        <Users size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Guests Count</p>
                        <p className="text-xs font-bold text-slate-800">{booking.numberOfGuests || 1} Guests</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Check-Out Schedule</span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {booking.checkOut ? new Date(booking.checkOut).toLocaleString() : 'Pending Checkout'}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleCheckOut(booking.id)}
                  disabled={checkingOut === booking.id}
                  className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 transition active:scale-95"
                >
                  {checkingOut === booking.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <LogOut size={16} /> Finalize Check-Out & Release Room
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}

export default CheckOut