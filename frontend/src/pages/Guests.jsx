import { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  Phone,
  MapPin,
  Car,
  Building2,
  Users,
  Loader2,
  UserPlus,
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const API_URL = '/api/guests'

function Guests() {
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  // =========================
  // STATE
  // =========================

  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    nic: '',
    address: '',
    telephone: '',
    companyName: '',
    vehicleNo: '',
  })

  // =========================
  // FETCH ALL GUESTS
  // =========================

  const fetchGuests = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(API_URL)

      setGuests(response.data || [])
    } catch (err) {
      console.error('Error loading guests:', err)

      if (err.response?.status === 401) {
        setError('Authentication expired. Please login again.')
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view guests.')
      } else {
        setError('Unable to load guest directory.')
      }

      setGuests([])
    } finally {
      setLoading(false)
    }
  }

  // =========================
  // SEARCH GUESTS
  // =========================

  const searchGuests = async (query) => {
    const q = query.trim()

    // If search is empty, load all guests
    if (!q) {
      await fetchGuests()
      return
    }

    try {
      setLoading(true)
      setError('')

      const searchTypes = [
        'name',
        'nic',
        'telephone',
        'vehicle',
      ]

      const results = await Promise.all(
        searchTypes.map(async (type) => {
          try {
            const response = await api.get(`${API_URL}/search`, {
              params: {
                type,
                value: q,
              },
            })

            return response.data || []
          } catch (err) {
            // A single search type failing should not
            // stop the other search types.
            console.error(`Search error for ${type}:`, err)
            return []
          }
        })
      )

      // Combine all results
      const combinedResults = results.flat()

      // Remove duplicate guests
      const uniqueGuests = Array.from(
        new Map(
          combinedResults.map((guest) => [
            guest.id,
            guest,
          ])
        ).values()
      )

      setGuests(uniqueGuests)
    } catch (err) {
      console.error('Error searching guests:', err)
      setError('Unable to search guests.')
      setGuests([])
    } finally {
      setLoading(false)
    }
  }

  // =========================
  // INITIAL LOAD + SEARCH
  // =========================

  useEffect(() => {
    const timer = setTimeout(() => {
      searchGuests(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  // =========================
  // ADD GUEST
  // =========================

  const handleAddGuest = () => {
    setEditingGuest(null)

    setFormData({
      name: '',
      nic: '',
      address: '',
      telephone: '',
      companyName: '',
      vehicleNo: '',
    })

    setError('')
    setShowForm(true)
  }

  // =========================
  // EDIT GUEST
  // =========================

  const handleEditGuest = (guest) => {
    setEditingGuest(guest)

    setFormData({
      name: guest.name || '',
      nic: guest.nic || '',
      address: guest.address || '',
      telephone: guest.telephone || '',
      companyName: guest.companyName || '',
      vehicleNo: guest.vehicleNo || '',
    })

    setError('')
    setShowForm(true)
  }

  // =========================
  // DELETE GUEST
  // =========================

  const handleDeleteGuest = async (guestId) => {
    if (!isOwner) {
      setError('Only the owner can delete guest profiles.')
      return
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this guest profile?'
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      await api.delete(`${API_URL}/${guestId}`)

      await searchGuests(search)
    } catch (err) {
      console.error('Error deleting guest:', err)

      if (err.response?.status === 403) {
        setError(
          'You do not have permission to delete this guest.'
        )
      } else if (err.response?.status === 404) {
        setError('Guest profile was not found.')
      } else {
        setError('Unable to delete guest.')
      }
    }
  }

  // =========================
  // FORM INPUT CHANGE
  // =========================

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // =========================
  // SAVE / UPDATE GUEST
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      setError('Guest name is required.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        name: formData.name.trim(),
        nic: formData.nic.trim() || null,
        address: formData.address.trim() || null,
        telephone: formData.telephone.trim() || null,
        companyName: formData.companyName.trim() || null,
        vehicleNo: formData.vehicleNo.trim() || null,
      }

      if (editingGuest) {
        await api.put(
          `${API_URL}/${editingGuest.id}`,
          payload
        )
      } else {
        await api.post(API_URL, payload)
      }

      setShowForm(false)
      setEditingGuest(null)

      setFormData({
        name: '',
        nic: '',
        address: '',
        telephone: '',
        companyName: '',
        vehicleNo: '',
      })

      await searchGuests(search)
    } catch (err) {
      console.error('Error saving guest:', err)

      if (err.response?.status === 400) {
        const message =
          err.response?.data?.message ||
          'Invalid guest information.'

        setError(message)
      } else if (err.response?.status === 403) {
        setError(
          'You do not have permission to save guest details.'
        )
      } else if (err.response?.status === 409) {
        setError(
          'A guest with this NIC already exists.'
        )
      } else {
        setError('Error saving guest details.')
      }
    } finally {
      setSaving(false)
    }
  }

  // =========================
  // CLOSE FORM
  // =========================

  const closeForm = () => {
    if (saving) {
      return
    }

    setShowForm(false)
    setEditingGuest(null)

    setFormData({
      name: '',
      nic: '',
      address: '',
      telephone: '',
      companyName: '',
      vehicleNo: '',
    })

    setError('')
  }

  // =========================
  // UI
  // =========================

  return (
    <div className="space-y-6">

      {/* =========================================
          HEADER
      ========================================= */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Guest Directory
          </h1>

          <p className="text-xs text-slate-500 mt-0.5">
            Manage guest profile records, contact numbers,
            and vehicle details
          </p>
        </div>

        <button
          onClick={handleAddGuest}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition active:scale-95"
        >
          <UserPlus size={18} />
          Register New Guest
        </button>

      </div>


      {/* =========================================
          ERROR MESSAGE
      ========================================= */}

      {error && !showForm && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}


      {/* =========================================
          SEARCH BAR
      ========================================= */}

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div className="relative w-full max-w-md">

          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, NIC, phone or vehicle..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              title="Clear search"
            >
              <X size={16} />
            </button>
          )}

        </div>


        <span className="text-xs font-semibold text-slate-500">
          {search
            ? `Search Results: ${guests.length}`
            : (
              <>
                Total Registered:{' '}
                <span className="text-slate-900 font-bold">
                  {guests.length}
                </span>
              </>
            )}
        </span>

      </div>


      {/* =========================================
          GUEST LIST
      ========================================= */}

      {loading ? (

        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">

          <Loader2
            size={32}
            className="animate-spin text-blue-600"
          />

          <p className="text-xs font-medium text-slate-500 mt-3">
            {search
              ? 'Searching guest directory...'
              : 'Loading guest directory...'}
          </p>

        </div>

      ) : guests.length === 0 ? (

        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">

          <Users
            size={40}
            className="text-slate-300"
          />

          <h3 className="font-bold text-slate-800 text-sm mt-3">
            No guests found
          </h3>

          <p className="text-xs text-slate-500 max-w-sm mt-1">
            {search
              ? 'No guest profiles match your search.'
              : 'There are no registered guest profiles yet.'}
          </p>

        </div>

      ) : (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {guests.map((guest) => (

            <div
              key={guest.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
            >

              {/* =========================================
                  GUEST INFORMATION
              ========================================= */}

              <div>

                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">

                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">

                    {guest.name
                      ?.charAt(0)
                      ?.toUpperCase() || 'G'}

                  </div>

                  <div className="min-w-0">

                    <h3 className="text-base font-extrabold text-slate-900 truncate">
                      {guest.name}
                    </h3>

                    <p className="text-xs text-slate-400 font-medium">
                      NIC: {guest.nic || 'Not provided'}
                    </p>

                  </div>

                </div>


                {/* DETAILS */}

                <div className="py-4 space-y-2.5 text-xs text-slate-600">

                  {/* Telephone */}

                  <div className="flex items-center gap-2">

                    <Phone
                      size={14}
                      className="text-slate-400 shrink-0"
                    />

                    <span>
                      {guest.telephone ||
                        'No phone number'}
                    </span>

                  </div>


                  {/* Address */}

                  <div className="flex items-center gap-2">

                    <MapPin
                      size={14}
                      className="text-slate-400 shrink-0"
                    />

                    <span className="truncate">
                      {guest.address ||
                        'No address record'}
                    </span>

                  </div>


                  {/* Company */}

                  {guest.companyName && (

                    <div className="flex items-center gap-2">

                      <Building2
                        size={14}
                        className="text-slate-400 shrink-0"
                      />

                      <span className="truncate">
                        {guest.companyName}
                      </span>

                    </div>

                  )}


                  {/* Vehicle */}

                  {guest.vehicleNo && (

                    <div className="flex items-center gap-2">

                      <Car
                        size={14}
                        className="text-slate-400 shrink-0"
                      />

                      <span className="font-semibold text-slate-800">
                        Vehicle: {guest.vehicleNo}
                      </span>

                    </div>

                  )}

                </div>

              </div>


              {/* =========================================
                  ACTION BUTTONS
              ========================================= */}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">

                {/* Edit - Owner + Staff */}

                <button
                  onClick={() =>
                    handleEditGuest(guest)
                  }
                  className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                  title="Edit Profile"
                >
                  <Pencil size={16} />
                </button>


                {/* Delete - Owner Only */}

                {isOwner && (

                  <button
                    onClick={() =>
                      handleDeleteGuest(guest.id)
                    }
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete Profile"
                  >
                    <Trash2 size={16} />
                  </button>

                )}

              </div>

            </div>

          ))}

        </div>

      )}


      {/* =========================================
          ADD / EDIT GUEST MODAL
      ========================================= */}

      {showForm && (

        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">

            {/* =====================================
                MODAL HEADER
            ===================================== */}

            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">

              <div>

                <h3 className="font-bold text-base">
                  {editingGuest
                    ? 'Edit Guest Profile'
                    : 'Register New Guest'}
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  {editingGuest
                    ? 'Update guest information'
                    : 'Create a new guest profile'}
                </p>

              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-50"
              >
                <X size={18} />
              </button>

            </div>


            {/* =====================================
                FORM
            ===================================== */}

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
            >

              {/* Error */}

              {error && (

                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {error}
                </div>

              )}


              {/* NAME */}

              <div>

                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Guest Full Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Saman Perera"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* NIC + TELEPHONE */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>

                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    NIC / Passport
                  </label>

                  <input
                    type="text"
                    name="nic"
                    value={formData.nic}
                    onChange={handleInputChange}
                    placeholder="e.g. 901234567V"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>


                <div>

                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Telephone
                  </label>

                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    placeholder="e.g. 0771234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

              </div>


              {/* ADDRESS */}

              <div>

                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Home Address
                </label>

                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g. Ampara"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>


              {/* COMPANY + VEHICLE */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>

                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Company Name
                  </label>

                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    placeholder="e.g. ABC Pvt Ltd"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>


                <div>

                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Vehicle Number
                  </label>

                  <input
                    type="text"
                    name="vehicleNo"
                    value={formData.vehicleNo}
                    onChange={handleInputChange}
                    placeholder="e.g. CAB-1234"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

              </div>


              {/* =====================================
                  FORM BUTTONS
              ===================================== */}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2 disabled:opacity-60"
                >

                  {saving ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />

                      Saving...
                    </>
                  ) : (
                    editingGuest
                      ? 'Update Profile'
                      : 'Save Profile'
                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default Guests