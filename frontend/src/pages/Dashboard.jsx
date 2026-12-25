import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { getTodayLocalDate } from '../utils/date'
import {
  Search,
  UserPlus,
  RefreshCw,
  Phone,
  Car,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'

const generateBookingNumber = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const time = String(date.getTime()).slice(-5)

  return `BK-${year}${month}${day}-${time}`
}

const getTodayDate = () => getTodayLocalDate()

const getErrorMessage = (err, fallback) => {
  const data = err?.response?.data
  if (typeof data === 'string' && data.trim()) {
    return data
  }
  if (data?.message) {
    return data.message
  }
  return fallback
}

const createInitialGuestForm = () => ({
  guestDate: getTodayDate(),
  name: '',
  nic: '',
  telephone: '',
  vehicleNo: '',
  companyName: '',
  address: '',
})

const createInitialReservationForm = () => ({
  bookingNo: generateBookingNumber(),
  roomId: '',
  roomPrice: '',
  checkIn: '',
  checkOut: '',
  numberOfGuests: 1,
  status: 'RESERVED',
})

function Dashboard() {
  const { t, currencyPrefix, getRoomTypeLabel } = useLanguage()

  const [step, setStep] = useState(1)
  const [rooms, setRooms] = useState([])
  const [guests, setGuests] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  // Step 1: Add New Guest state
  const [newGuest, setNewGuest] = useState(createInitialGuestForm)
  const [guestAssignMode, setGuestAssignMode] = useState('main')
  const [savingGuest, setSavingGuest] = useState(false)
  const [guestError, setGuestError] = useState('')

  // Step 2: New Reservation state
  const [form, setForm] = useState(createInitialReservationForm)
  const [mainGuest, setMainGuest] = useState(null)
  const [additionalGuests, setAdditionalGuests] = useState([])
  const [mainGuestSearch, setMainGuestSearch] = useState('')
  const [additionalGuestSearch, setAdditionalGuestSearch] = useState('')
  const [savingReservation, setSavingReservation] = useState(false)
  const [reservationError, setReservationError] = useState('')
  const [reservationSuccess, setReservationSuccess] = useState('')

  const guestNameInputRef = useRef(null)

  const fetchData = useCallback(async () => {
    try {
      setLoadingData(true)
      const [roomRes, guestRes] = await Promise.all([
        api.get('/api/rooms'),
        api.get('/api/guests'),
      ])
      setRooms(roomRes.data || [])
      setGuests(guestRes.data || [])
    } catch (err) {
      console.error('Failed to load rooms or guests:', err)
      setReservationError(
        getErrorMessage(
          err,
          t(
            'සේවාදායකයෙන් කාමර සහ අමුත්තන්ගේ තොරතුරු ලබාගත නොහැකි විය.',
            'Unable to load rooms and guests from the server.'
          )
        )
      )
    } finally {
      setLoadingData(false)
    }
  }, [t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const selectableRooms = useMemo(() => {
    return rooms
      .filter((room) => room.status === 'AVAILABLE')
      .sort((a, b) => Number(a.roomNumber) - Number(b.roomNumber))
  }, [rooms])

  const staySummary = useMemo(() => {
    if (!form.checkIn || !form.checkOut || form.roomPrice === '') {
      return null
    }
    const start = new Date(form.checkIn)
    const end = new Date(form.checkOut)
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      return null
    }
    const startDay = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate()
    )
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate())
    const nights = Math.max(
      1,
      Math.round((endDay - startDay) / (1000 * 60 * 60 * 24))
    )
    const price = Number(form.roomPrice) || 0
    return {
      nights,
      total: nights * price,
    }
  }, [form.checkIn, form.checkOut, form.roomPrice])

  const filterGuestsByQuery = useCallback(
    (query) => {
      const keyword = query.trim().toLowerCase()
      if (!keyword) {
        return []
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
    },
    [guests]
  )

  const filteredMainGuests = useMemo(
    () => filterGuestsByQuery(mainGuestSearch),
    [filterGuestsByQuery, mainGuestSearch]
  )

  const filteredAdditionalGuests = useMemo(
    () => filterGuestsByQuery(additionalGuestSearch),
    [filterGuestsByQuery, additionalGuestSearch]
  )

  const handleNewGuestChange = (e) => {
    const { name, value } = e.target
    setNewGuest((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const resetGuestForm = () => {
    setNewGuest(createInitialGuestForm())
    setGuestError('')
  }

  const goToAddGuestStep = (mode = 'main') => {
    setGuestAssignMode(mode)
    setGuestError('')
    setStep(1)
    setTimeout(() => {
      guestNameInputRef.current?.focus()
    }, 50)
  }

  const handleCreateNewGuest = async (e) => {
    e.preventDefault()
    setGuestError('')

    if (!newGuest.name.trim()) {
      setGuestError(t('අමුත්තාගේ නම අත්‍යවශ්‍ය වේ.', 'Guest name is required.'))
      return
    }

    try {
      setSavingGuest(true)

      const response = await api.post('/api/guests', {
        guestDate: newGuest.guestDate || null,
        name: newGuest.name.trim(),
        nic: newGuest.nic.trim() || null,
        telephone: newGuest.telephone.trim() || null,
        vehicleNo: newGuest.vehicleNo.trim() || null,
        companyName: newGuest.companyName.trim() || null,
        address: newGuest.address.trim() || null,
      })

      const createdGuest = response.data
      setGuests((prev) => [...prev, createdGuest])

      if (guestAssignMode === 'additional' && mainGuest) {
        setAdditionalGuests((prev) => {
          const next = [...prev, createdGuest]
          setForm((prevForm) => ({
            ...prevForm,
            numberOfGuests: 1 + next.length,
          }))
          return next
        })
        setReservationSuccess(
          t(
            `"${createdGuest.name}" අමුත්තා සාදන ලදී සහ අමතර අමුත්තන්ට එක් කරන ලදී.`,
            `Guest "${createdGuest.name}" created and added to Additional Guests.`
          )
        )
      } else {
        setMainGuest(createdGuest)
        setReservationSuccess(
          t(
            `"${createdGuest.name}" අමුත්තා සාදන ලදී සහ ප්‍රධාන අමුත්තා ලෙස තෝරාගන්නා ලදී.`,
            `Guest "${createdGuest.name}" created and selected as Main Guest.`
          )
        )
      }

      setNewGuest(createInitialGuestForm())
      setGuestAssignMode('main')
      setReservationError('')
      setStep(2)
    } catch (err) {
      console.error('Error creating guest:', err)
      setGuestError(
        getErrorMessage(err, t('අමුත්තා සෑදීමට නොහැකි විය.', 'Failed to create guest.'))
      )
    } finally {
      setSavingGuest(false)
    }
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === 'numberOfGuests' ? Number(value) : value,
    }))
  }

  const handleSelectMainGuest = (guest) => {
    setMainGuest(guest)
    setMainGuestSearch('')
    setReservationError('')
  }

  const handleSelectAdditionalGuest = (guest) => {
    if (!mainGuest) {
      setReservationError(
        t('කරුණාකර පළමුව ප්‍රධාන අමුත්තා තෝරන්න.', 'Please select the main guest first.')
      )
      return
    }

    const alreadyAdded = additionalGuests.some(
      (item) => Number(item.id) === Number(guest.id)
    )

    if (alreadyAdded || Number(mainGuest.id) === Number(guest.id)) {
      setReservationError(
        t('මෙම අමුත්තා දැනටමත් තෝරා ඇත.', 'This guest is already selected.')
      )
      return
    }

    setAdditionalGuests((prev) => {
      const next = [...prev, guest]
      setForm((prevForm) => ({
        ...prevForm,
        numberOfGuests: 1 + next.length,
      }))
      return next
    })
    setAdditionalGuestSearch('')
    setReservationError('')
  }

  const removeAdditionalGuest = (guestId) => {
    setAdditionalGuests((prev) => {
      const next = prev.filter((guest) => Number(guest.id) !== Number(guestId))
      setForm((prevForm) => ({
        ...prevForm,
        numberOfGuests: 1 + next.length,
      }))
      return next
    })
  }

  const resetReservationForm = () => {
    setForm(createInitialReservationForm())
    setMainGuest(null)
    setAdditionalGuests([])
    setMainGuestSearch('')
    setAdditionalGuestSearch('')
    setReservationError('')
  }

  const handleSaveBooking = async (e) => {
    e.preventDefault()
    setReservationError('')
    setReservationSuccess('')

    if (!form.roomId) {
      setReservationError(t('කරුණාකර කාමරයක් තෝරන්න.', 'Please select a room.'))
      return
    }

    if (form.roomPrice === '' || Number(form.roomPrice) < 0) {
      setReservationError(
        t('කරුණාකර වලංගු කාමර මිලක් ඇතුළත් කරන්න.', 'Please enter a valid room price.')
      )
      return
    }

    if (!mainGuest) {
      setReservationError(
        t('කරුණාකර ප්‍රධාන අමුත්තා තෝරන්න.', 'Please select a main guest.')
      )
      return
    }

    if (!form.checkIn) {
      setReservationError(
        t(
          'කරුණාකර පැමිණීමේ දිනය සහ වේලාව තෝරන්න.',
          'Please select check-in date and time.'
        )
      )
      return
    }

    if (!form.checkOut) {
      setReservationError(
        t(
          'කරුණාකර පිටවීමේ දිනය සහ වේලාව තෝරන්න.',
          'Please select check-out date and time.'
        )
      )
      return
    }

    if (new Date(form.checkOut) <= new Date(form.checkIn)) {
      setReservationError(
        t(
          'පිටවීමේ වේලාව පැමිණීමේ වේලාවට පසුව විය යුතුය.',
          'Check-out must be after check-in.'
        )
      )
      return
    }

    const totalSelectedGuests = 1 + additionalGuests.length
    if (Number(form.numberOfGuests) !== totalSelectedGuests) {
      setReservationError(
        t(
          `තෝරාගත් අමුත්තන් අනුව අමුත්තන් ගණන ${totalSelectedGuests} විය යුතුය.`,
          `Number of guests should be ${totalSelectedGuests} based on the selected guests.`
        )
      )
      return
    }

    try {
      setSavingReservation(true)

      const bookingPayload = {
        bookingNo: form.bookingNo.trim(),
        roomId: Number(form.roomId),
        roomPrice: Number(form.roomPrice),
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        numberOfGuests: Number(form.numberOfGuests),
        status: form.status,
      }

      const response = await api.post('/api/bookings', bookingPayload)
      const booking = response.data

      await api.post('/api/booking-guests', {
        bookingId: booking.id,
        guestId: mainGuest.id,
        guestType: 'MAIN',
      })

      for (const guest of additionalGuests) {
        await api.post('/api/booking-guests', {
          bookingId: booking.id,
          guestId: guest.id,
          guestType: 'ADDITIONAL',
        })
      }

      setReservationSuccess(
        t(
          `වෙන්කිරීම (${booking.bookingNo}) සාර්ථකව සුරකින ලදී.`,
          `Reservation ${booking.bookingNo} created successfully.`
        )
      )
      resetReservationForm()
      await fetchData()
    } catch (err) {
      console.error('Error saving booking:', err)
      setReservationError(
        getErrorMessage(
          err,
          t('වෙන්කිරීම සුරැකීමට නොහැකි විය.', 'Failed to save booking.')
        )
      )
    } finally {
      setSavingReservation(false)
    }
  }

  return (
    <div className="w-full space-y-6 pb-10">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-sm">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={`flex flex-1 items-center justify-center gap-3 rounded-xl px-6 py-4 text-base sm:text-lg font-bold transition ${
            step === 1
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
              step === 1
                ? 'bg-white/20 text-white'
                : mainGuest
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 text-slate-700'
            }`}
          >
            {mainGuest && step !== 1 ? <CheckCircle2 size={18} /> : '1'}
          </span>
          <span>{t('නව අමුත්තා එක් කරන්න', 'Add New Guest')}</span>
        </button>

        <ArrowRight size={22} className="shrink-0 text-slate-400" />

        <button
          type="button"
          onClick={() => setStep(2)}
          className={`flex flex-1 items-center justify-center gap-3 rounded-xl px-6 py-4 text-base sm:text-lg font-bold transition ${
            step === 2
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
              step === 2
                ? 'bg-white/20 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            2
          </span>
          <span>{t('නව වෙන්කිරීම', 'New Reservation')}</span>
        </button>
      </div>

      {step === 1 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-200/40">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 rounded-t-2xl">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {t('නව අමුත්තා එක් කරන්න', 'Add New Guest')}
              </h1>
              <p className="mt-1 text-base text-slate-500">
                {t('අමුත්තාගේ පැතිකඩක් සාදන්න.', 'Create a guest profile.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              {t('වෙන්කිරීමට යන්න', 'Skip to Reservation')}
              <ArrowRight size={18} />
            </button>
          </div>

          <form onSubmit={handleCreateNewGuest} className="space-y-6 p-6 sm:p-8">
            {guestError && (
              <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                <span>{guestError}</span>
                <button
                  type="button"
                  onClick={() => setGuestError('')}
                  className="font-bold"
                >
                  ×
                </button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('දිනය', 'Date')}
                </label>
                <input
                  type="date"
                  name="guestDate"
                  value={newGuest.guestDate}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('නම *', 'Name *')}
                </label>
                <input
                  ref={guestNameInputRef}
                  type="text"
                  name="name"
                  value={newGuest.name}
                  onChange={handleNewGuestChange}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('ජාතික හැඳුනුම්පත් අංකය (NIC)', 'NIC')}
                </label>
                <input
                  type="text"
                  name="nic"
                  value={newGuest.nic}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('දුරකථන අංකය', 'Telephone')}
                </label>
                <input
                  type="text"
                  name="telephone"
                  value={newGuest.telephone}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('වාහන අංකය', 'Vehicle No')}
                </label>
                <input
                  type="text"
                  name="vehicleNo"
                  value={newGuest.vehicleNo}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('ආයතනයේ නම', 'Company Name')}
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={newGuest.companyName}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-base font-semibold text-slate-700">
                  {t('ලිපිනය', 'Address')}
                </label>
                <input
                  type="text"
                  name="address"
                  value={newGuest.address}
                  onChange={handleNewGuestChange}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={resetGuestForm}
                className="rounded-xl border border-slate-300 px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {t('අවලංගු කරන්න', 'Cancel')}
              </button>

              <button
                type="submit"
                disabled={savingGuest}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {savingGuest
                  ? t('සුරකිමින්...', 'Saving...')
                  : t('අමුත්තා සාදන්න', 'Create Guest')}
                {!savingGuest && <ArrowRight size={18} />}
              </button>
            </div>
          </form>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-200/40">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 rounded-t-2xl">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {t('නව වෙන්කිරීම', 'New Reservation')}
              </h1>
              <p className="mt-1 text-base text-slate-500">
                {t(
                  'කාමරය, අමුත්තා සහ නවාතැන් තොරතුරු ඇතුළත් කරන්න.',
                  'Add room, guest and stay information.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {loadingData && (
                <RefreshCw size={18} className="animate-spin text-slate-400" />
              )}
              <button
                type="button"
                onClick={() => goToAddGuestStep('main')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
              >
                <ArrowLeft size={18} />
                {t('නව අමුත්තා එක් කරන්න', 'Add New Guest')}
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveBooking} className="space-y-6 p-6 sm:p-8">
            {reservationError && (
              <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                <span>{reservationError}</span>
                <button
                  type="button"
                  onClick={() => setReservationError('')}
                  className="font-bold"
                >
                  ×
                </button>
              </div>
            )}

            {reservationSuccess && (
              <div className="flex items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-700">
                <span>{reservationSuccess}</span>
                <button
                  type="button"
                  onClick={() => setReservationSuccess('')}
                  className="font-bold"
                >
                  ×
                </button>
              </div>
            )}

            <div>
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                {t('වෙන්කිරීම් තොරතුරු', 'Booking Information')}
              </h2>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('වෙන්කිරීම් අංකය', 'Booking No')}
                  </label>
                  <input
                    type="text"
                    name="bookingNo"
                    value={form.bookingNo}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('කාමරය *', 'Room *')}
                  </label>
                  <select
                    name="roomId"
                    value={form.roomId}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{t('කාමරය තෝරන්න', 'Select Room')}</option>
                    {selectableRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {t('කාමර', 'Room')} {room.roomNumber} (
                        {getRoomTypeLabel(room.type)})
                      </option>
                    ))}
                  </select>
                  {!loadingData && selectableRooms.length === 0 && (
                    <p className="mt-1.5 text-sm text-red-500">
                      {t(
                        'දැනට පවතින කාමර නොමැත.',
                        'No available rooms at the moment.'
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('පැමිණීම (Check-In) *', 'Check-In *')}
                  </label>
                  <input
                    type="datetime-local"
                    name="checkIn"
                    value={form.checkIn}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('පිටවීම (Check-Out) *', 'Check-Out *')}
                  </label>
                  <input
                    type="datetime-local"
                    name="checkOut"
                    value={form.checkOut}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t(
                      'කාමර මිල (රු. / රාත්‍රියකට) *',
                      'Room Price (LKR / Night) *'
                    )}
                  </label>
                  <input
                    type="number"
                    name="roomPrice"
                    min="0"
                    step="0.01"
                    value={form.roomPrice}
                    onChange={handleFormChange}
                    placeholder={t('උදා: 7500', 'e.g. 7500')}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                  {staySummary && (
                    <p className="mt-1.5 text-sm font-semibold text-blue-600">
                      {t(
                        `මුළු එකතුව (රාත්‍රී ${staySummary.nights}): ${currencyPrefix} ${staySummary.total.toLocaleString()}`,
                        `Total (${staySummary.nights} ${staySummary.nights === 1 ? 'night' : 'nights'}): ${currencyPrefix} ${staySummary.total.toLocaleString()}`
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('අමුත්තන් ගණන *', 'Number of Guests *')}
                  </label>
                  <input
                    type="number"
                    name="numberOfGuests"
                    min="1"
                    max="20"
                    value={form.numberOfGuests}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="mt-1.5 text-sm text-slate-500">
                    {t('තෝරාගත් අමුත්තන්:', 'Selected guests:')}{' '}
                    {1 + additionalGuests.length}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-base font-semibold text-slate-700">
                    {t('තත්ත්වය', 'Status')}
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 px-4 py-3.5 text-base text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="RESERVED">{t('වෙන්කර ඇත', 'Reserved')}</option>
                    <option value="CONFIRMED">{t('තහවුරු කර ඇත', 'Confirmed')}</option>
                    <option value="CANCELLED">{t('අවලංගු කර ඇත', 'Cancelled')}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t('ප්‍රධාන අමුත්තා', 'Main Guest')}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {t(
                      'මෙම වෙන්කිරීම සඳහා ප්‍රධාන පාරිභෝගිකයා.',
                      'The primary customer for this booking.'
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => goToAddGuestStep('main')}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <UserPlus size={18} />
                  {t('නව අමුත්තා', 'New Guest')}
                </button>
              </div>

              {mainGuest ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {mainGuest.name}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-3 text-sm text-slate-500">
                        {mainGuest.nic && <span>NIC: {mainGuest.nic}</span>}
                        {mainGuest.telephone && (
                          <span className="flex items-center gap-1">
                            <Phone size={14} />
                            {mainGuest.telephone}
                          </span>
                        )}
                        {mainGuest.vehicleNo && (
                          <span className="flex items-center gap-1">
                            <Car size={14} />
                            {mainGuest.vehicleNo}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMainGuest(null)}
                      className="rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      {t('ඉවත් කරන්න', 'Remove')}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={mainGuestSearch}
                      onChange={(e) => setMainGuestSearch(e.target.value)}
                      placeholder={t(
                        'නම, NIC, දුරකථන හෝ වාහන අංකයෙන් සොයන්න...',
                        'Search by name, NIC, telephone or vehicle...'
                      )}
                      className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {mainGuestSearch && (
                    <div className="mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                      {filteredMainGuests.length === 0 ? (
                        <div className="p-4 text-base text-slate-500">
                          {t('අමුත්තෙකු හමු නොවීය.', 'No guest found.')}
                        </div>
                      ) : (
                        filteredMainGuests.map((guest) => (
                          <button
                            type="button"
                            key={guest.id}
                            onClick={() => handleSelectMainGuest(guest)}
                            className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-blue-50"
                          >
                            <p className="text-base font-semibold text-slate-800">
                              {guest.name}
                            </p>
                            <p className="text-sm text-slate-500">
                              {guest.nic || t('NIC නොමැත', 'No NIC')} •{' '}
                              {guest.telephone ||
                                t('දුරකථන අංකයක් නොමැත', 'No telephone')}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {t('අමතර අමුත්තන්', 'Additional Guests')}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {t(
                      'එම කාමරයේ නවාතැන් ගන්නා අනෙකුත් අමුත්තන් එක් කරන්න.',
                      'Add other guests staying in the same room.'
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => goToAddGuestStep('additional')}
                  className="flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900"
                >
                  <UserPlus size={18} />
                  {t('නව අමුත්තා', 'New Guest')}
                </button>
              </div>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={additionalGuestSearch}
                  onChange={(e) => setAdditionalGuestSearch(e.target.value)}
                  placeholder={t(
                    'එක් කිරීමට අමුත්තා සොයන්න...',
                    'Search guest to add...'
                  )}
                  className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {additionalGuestSearch && (
                <div className="mt-2 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                  {filteredAdditionalGuests.length === 0 ? (
                    <div className="p-4 text-base text-slate-500">
                      {t('අමුත්තෙකු හමු නොවීය.', 'No guest found.')}
                    </div>
                  ) : (
                    filteredAdditionalGuests.map((guest) => (
                      <button
                        type="button"
                        key={guest.id}
                        onClick={() => handleSelectAdditionalGuest(guest)}
                        className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-blue-50"
                      >
                        <p className="text-base font-semibold text-slate-800">
                          {guest.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {guest.nic || t('NIC නොමැත', 'No NIC')} •{' '}
                          {guest.telephone ||
                            t('දුරකථන අංකයක් නොමැත', 'No telephone')}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}

              {additionalGuests.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {additionalGuests.map((guest, index) => (
                    <div
                      key={guest.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-base font-semibold text-slate-800">
                            {guest.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {guest.nic || t('NIC නොමැත', 'No NIC')} •{' '}
                            {guest.telephone ||
                              t('දුරකථන අංකයක් නොමැත', 'No telephone')}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeAdditionalGuest(guest.id)}
                        className="rounded-lg px-3.5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        {t('ඉවත් කරන්න', 'Remove')}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-center text-sm text-slate-400">
                  {t(
                    'අමතර අමුත්තන් එක් කර නොමැත.',
                    'No additional guests added.'
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => goToAddGuestStep('main')}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <ArrowLeft size={18} />
                {t('ආපසු', 'Back')}
              </button>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    resetReservationForm()
                    setReservationSuccess('')
                  }}
                  className="rounded-xl border border-slate-300 px-6 py-3.5 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {t('අවලංගු කරන්න', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={savingReservation}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingReservation ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      {t('සුරකිමින්...', 'Saving...')}
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} />
                      {t('වෙන්කිරීම සාදන්න', 'Create Reservation')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}

export default Dashboard
