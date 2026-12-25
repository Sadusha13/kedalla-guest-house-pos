import { useEffect, useState, useCallback } from 'react'
import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import {
  LogIn,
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

function CheckIn() {
  const { t, locale, getRoomTypeLabel } = useLanguage()

  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(null)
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
      console.error('Error loading check-in data:', err)
      setError(
        t(
          'පැමිණීමේ ලැයිස්තුව ලබාගැනීමට නොහැකි විය.',
          'Unable to load pending check-ins.'
        )
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleCheckIn = async (bookingId) => {
    try {
      setCheckingIn(bookingId)
      setMessage('')
      setError('')

      await api.put(`${BOOKING_API}/${bookingId}/check-in`)
      setMessage(
        t(
          'අමුත්තා සාර්ථකව ඇතුළත් කරන ලදී!',
          'Guest checked in successfully! Room status set to OCCUPIED.'
        )
      )
      await loadData()
    } catch (err) {
      console.error('Error checking in:', err)
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          t('පැමිණීම සිදු කිරීමට නොහැකි විය.', 'Failed to process check-in.')
      )
    } finally {
      setCheckingIn(null)
    }
  }

  const pendingCheckIns = bookings.filter((b) => b.status === 'RESERVED')

  const filtered = pendingCheckIns.filter((b) => {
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
            {t('අමුත්තන් පැමිණීම් (Check-In)', 'Front Desk Check-In')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              'පැමිණෙන අමුත්තන් ඇතුළත් කිරීම සහ කාමර යතුරු භාරදීම සිදු කරන්න',
              'Process arriving guests, hand over room access, and update occupancy'
            )}
          </p>
        </div>

        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />{' '}
          {t('නැවුම් කරන්න', 'Refresh Arrivals')}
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
              'වෙන්කිරීම් අංකය හෝ කාමර අංකය සොයන්න...',
              'Search reservation number or room number...'
            )}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <span className="text-sm font-semibold text-slate-500 hidden sm:inline">
          {t('පැමිණීමට නියමිත:', 'Pending Arrivals:')}{' '}
          <span className="text-amber-600 font-bold">
            {pendingCheckIns.length}
          </span>
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500 mt-3">
            {t('පැමිණීම් පූරණය වෙමින් පවතී...', 'Loading pending arrivals...')}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <LogIn size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-base mt-3">
            {t('පැමිණීමට නියමිත අමුත්තන් නොමැත', 'No pending arrivals')}
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">
            {t(
              'දැනට Check-In සඳහා වෙන්කිරීම් කිසිවක් නොමැත.',
              'There are currently no reserved stays awaiting check-in.'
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
                        {t('වෙන්කිරීම', 'Reservation')}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {booking.bookingNo}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      {t('පැමිණීමට නියමිතයි', 'Awaiting Check-In')}
                    </span>
                  </div>

                  <div className="py-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <BedDouble size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">
                          {t('වෙන්කළ කාමරය', 'Allocated Room')}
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
                          {t('අමුත්තන් ගණන', 'Guest Capacity')}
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
                        {t('පැමිණීමට නියමිත වේලාව', 'Expected Arrival')}
                      </span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {booking.checkIn
                          ? new Date(booking.checkIn).toLocaleString(locale)
                          : t('අද', 'Today')}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleCheckIn(booking.id)}
                  disabled={checkingIn === booking.id}
                  className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition active:scale-95"
                >
                  {checkingIn === booking.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <LogIn size={16} />{' '}
                      {t(
                        'පැමිණීම තහවුරු කර යතුර භාරදෙන්න',
                        'Complete Check-In & Issue Key'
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

export default CheckIn
