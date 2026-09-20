import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  LogIn,
  CalendarDays,
  BedDouble,
  Users,
  RefreshCw,
  Search,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

const BOOKING_API = 'http://localhost:8080/api/bookings'
const ROOM_API = 'http://localhost:8080/api/rooms'

function CheckIn() {

  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])

  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(null)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')


  // ==========================================
  // LOAD BOOKINGS AND ROOMS
  // ==========================================

  const loadData = async () => {

    try {

      setLoading(true)
      setError('')

      const [bookingResponse, roomResponse] =
        await Promise.all([
          axios.get(BOOKING_API),
          axios.get(ROOM_API),
        ])

      setBookings(bookingResponse.data)
      setRooms(roomResponse.data)

    } catch (err) {

      console.error(err)

      setError(
        'Unable to load booking information.'
      )

    } finally {

      setLoading(false)
    }
  }


  // ==========================================
  // LOAD DATA WHEN PAGE OPENS
  // ==========================================

  useEffect(() => {

    loadData()

  }, [])


  // ==========================================
  // GET ROOM DETAILS
  // ==========================================

  const getRoom = (roomId) => {

    return rooms.find(
      room => room.id === roomId
    )
  }


  // ==========================================
  // CHECK-IN
  // ==========================================

  const handleCheckIn = async (bookingId) => {

    try {

      setCheckingIn(bookingId)
      setMessage('')
      setError('')

      await axios.post(
        `${BOOKING_API}/${bookingId}/check-in`
      )

      setMessage(
        'Guest check-in completed successfully.'
      )

      // Reload bookings and rooms
      await loadData()

    } catch (err) {

      console.error(err)

      const errorMessage =
        err.response?.data ||
        'Check-in failed. Please try again.'

      setError(errorMessage)

    } finally {

      setCheckingIn(null)
    }
  }


  // ==========================================
  // FILTER BOOKINGS
  // ==========================================

  const filteredBookings = bookings.filter(
    booking => {

      const room = getRoom(
        booking.roomId
      )

      const searchText =
        search.toLowerCase()

      return (
        booking.bookingNo
          ?.toLowerCase()
          .includes(searchText)
        ||
        room?.roomNumber
          ?.toLowerCase()
          .includes(searchText)
      )
    }
  )


  // ==========================================
  // ONLY RESERVED / CONFIRMED BOOKINGS
  // ==========================================

  const checkInBookings =
    filteredBookings.filter(
      booking =>
        booking.status === 'RESERVED'
        ||
        booking.status === 'CONFIRMED'
    )


  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDateTime = (dateTime) => {

    if (!dateTime) {
      return '-'
    }

    return new Date(
      dateTime
    ).toLocaleString()
  }


  return (

    <div className="space-y-6">

      {/* ===================================== */}
      {/* PAGE HEADER */}
      {/* ===================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-gray-800">
            Check-in
          </h1>

          <p className="text-gray-500 mt-1">
            Check in guests with reserved bookings.
          </p>

        </div>


        <button
          onClick={loadData}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition"
        >

          <RefreshCw size={18} />

          Refresh

        </button>

      </div>


      {/* ===================================== */}
      {/* SUCCESS MESSAGE */}
      {/* ===================================== */}

      {message && (

        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl">

          <CheckCircle size={20} />

          <span className="text-sm font-medium">
            {message}
          </span>

        </div>

      )}


      {/* ===================================== */}
      {/* ERROR MESSAGE */}
      {/* ===================================== */}

      {error && (

        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">

          <AlertCircle size={20} />

          <span className="text-sm font-medium">
            {error}
          </span>

        </div>

      )}


      {/* ===================================== */}
      {/* SEARCH */}
      {/* ===================================== */}

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">

        <div className="relative">

          <Search
            size={19}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            placeholder="Search booking number or room number..."
            className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

        </div>

      </div>


      {/* ===================================== */}
      {/* LOADING */}
      {/* ===================================== */}

      {loading ? (

        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">

          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="text-gray-500 mt-3">
            Loading bookings...
          </p>

        </div>

      ) : checkInBookings.length === 0 ? (

        /* =================================== */
        /* NO BOOKINGS */
        /* =================================== */

        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">

          <LogIn
            size={40}
            className="mx-auto text-gray-300"
          />

          <h2 className="text-lg font-semibold text-gray-700 mt-4">
            No bookings available for check-in
          </h2>

          <p className="text-gray-400 text-sm mt-1">
            There are currently no RESERVED or CONFIRMED bookings.
          </p>

        </div>

      ) : (

        /* =================================== */
        /* BOOKING LIST */
        /* =================================== */

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {checkInBookings.map((booking) => {

            const room = getRoom(
              booking.roomId
            )

            return (

              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >

                {/* Card Header */}

                <div className="p-5 border-b border-gray-100 flex items-center justify-between">

                  <div>

                    <p className="text-xs text-gray-400 uppercase tracking-wide">
                      Booking Number
                    </p>

                    <h2 className="text-lg font-bold text-gray-800 mt-1">
                      {booking.bookingNo}
                    </h2>

                  </div>


                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                    {booking.status}
                  </span>

                </div>


                {/* Card Body */}

                <div className="p-5 space-y-4">

                  {/* Room */}

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

                      <BedDouble size={20} />

                    </div>

                    <div>

                      <p className="text-xs text-gray-400">
                        Room
                      </p>

                      <p className="font-semibold text-gray-800">
                        Room {room?.roomNumber || booking.roomId}
                      </p>

                    </div>

                  </div>


                  {/* Number of Guests */}

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">

                      <Users size={20} />

                    </div>

                    <div>

                      <p className="text-xs text-gray-400">
                        Guests
                      </p>

                      <p className="font-semibold text-gray-800">
                        {booking.numberOfGuests} guest(s)
                      </p>

                    </div>

                  </div>


                  {/* Check-in Date */}

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">

                      <CalendarDays size={20} />

                    </div>

                    <div>

                      <p className="text-xs text-gray-400">
                        Scheduled Check-in
                      </p>

                      <p className="font-semibold text-gray-800">
                        {formatDateTime(
                          booking.checkIn
                        )}
                      </p>

                    </div>

                  </div>


                  {/* Check-out Date */}

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">

                      <CalendarDays size={20} />

                    </div>

                    <div>

                      <p className="text-xs text-gray-400">
                        Scheduled Check-out
                      </p>

                      <p className="font-semibold text-gray-800">
                        {formatDateTime(
                          booking.checkOut
                        )}
                      </p>

                    </div>

                  </div>


                  {/* Check-in Button */}

                  <button
                    onClick={() =>
                      handleCheckIn(
                        booking.id
                      )
                    }
                    disabled={
                      checkingIn === booking.id
                    }
                    className="w-full mt-2 h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition"
                  >

                    {checkingIn === booking.id ? (

                      <>
                        <RefreshCw
                          size={18}
                          className="animate-spin"
                        />

                        Checking in...

                      </>

                    ) : (

                      <>
                        <LogIn size={18} />

                        Check-in Guest

                      </>

                    )}

                  </button>

                </div>

              </div>

            )
          })}

        </div>

      )}

    </div>
  )
}

export default CheckIn