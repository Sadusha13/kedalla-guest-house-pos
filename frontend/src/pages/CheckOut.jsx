import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import {
  LogOut,
  BedDouble,
  Users,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react'

const BOOKING_API = '/api/bookings'
const ROOM_API = '/api/rooms'

function CheckOut() {
  const { t, locale, getRoomTypeLabel } = useLanguage()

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
      setError(
        t(
          'දැනට නවාතැන් ගෙන සිටින අමුත්තන්ගේ තොරතුරු ලබාගත නොහැකි විය.',
          'Unable to load active stays.'
        )
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleCheckOut = async (bookingId) => {
    try {
      setCheckingOut(bookingId)
      setMessage('')
      setError('')

      await api.put(`${BOOKING_API}/${bookingId}/check-out`)
      setMessage(
        t(
          'පිටවීම සාර්ථකව සිදු කරන ලදී! කාමරය පිරිසිදු කිරීම සඳහා සකසන ලදී.',
          'Guest checked out successfully! Room status set to CLEANING.'
        )
      )
      await loadData()
    } catch (err) {
      console.error('Error checking out:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          t('පිටවීම සිදු කිරීමට නොහැකි විය.', 'Failed to process check-out.')
      )
    } finally {
      setCheckingOut(null)
    }
  }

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t('අමුත්තන් පිටවීම් (Check-Out)', 'Front Desk Check-Out')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              'නවාතැන් කාලය අවසන් කර යතුරු ලබාගෙන කාමර පිරිසිදු කිරීමට යොමු කරන්න',
              'Finalize active stays, receive room keys, and set rooms for housekeeping cleaning'
            )}
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />{' '}
          {t('නැවුම් කරන්න', 'Refresh Stays')}
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 size={18} className="text-emerald-600" /> {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center gap-2">
          <AlertCircle size={18} className="text-rose-600" /> {error}
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              'වෙන්කිරීම හෝ කාමර අංකය සොයන්න...',
              'Search reservation or room...'
            )}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <span className="text-sm font-semibold text-slate-500 hidden sm:inline">
          {t('දැනට නවාතැන් ගෙන ඇති කාමර:', 'Active Occupied Rooms:')}{' '}
          <span className="text-blue-600 font-bold">{activeStays.length}</span>
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500 mt-3">
            {t('තොරතුරු පූරණය වෙමින් පවතී...', 'Loading active stays...')}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <LogOut size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-base mt-3">
            {t(
              'දැනට නවාතැන් ගෙන ඇති කාමර නොමැත',
              'No active occupied rooms'
            )}
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">
            {t(
              'දැනට Check-Out කිරීමට නියමිත අමුත්තන් කිසිවෙකු නොමැත.',
              'There are currently no checked-in guests awaiting check-out.'
            )}
          </p>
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
                      <span className="text-xs font-bold tracking-wider text-slate-400">
                        {t('දැනට නවාතැන් ගෙන ඇත', 'Occupied Stay')}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {booking.bookingNo}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {t('කාමරයේ රැඳී සිටී', 'In House')}
                    </span>
                  </div>

                  <div className="py-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <BedDouble size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          {t('ලබා දී ඇති කාමරය', 'Occupied Room')}
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {room
                            ? `${t('කාමර', 'Room')} ${room.roomNumber} (${getRoomTypeLabel(room.type)})`
                            : t('තෝරා නොමැත', 'Unassigned')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                        <Users size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          {t('අමුත්තන් ගණන', 'Guests Count')}
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {t(
                            `අමුත්තන් ${booking.numberOfGuests || 1}`,
                            `${booking.numberOfGuests || 1} Guests`
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-sm">
                      <span className="text-xs font-bold text-slate-400">
                        {t('පිටවීමට නියමිත වේලාව', 'Check-Out Schedule')}
                      </span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {booking.checkOut
                          ? new Date(booking.checkOut).toLocaleString(locale)
                          : t('පිටවීමට නියමිතයි', 'Pending Checkout')}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleCheckOut(booking.id)}
                  disabled={checkingOut === booking.id}
                  className="w-full py-3.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 transition active:scale-95"
                >
                  {checkingOut === booking.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <LogOut size={16} />{' '}
                      {t(
                        'පිටවීම අවසන් කර කාමරය නිදහස් කරන්න',
                        'Finalize Check-Out & Release Room'
                      )}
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
