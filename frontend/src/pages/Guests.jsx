import { useEffect, useState, useCallback } from 'react'
import {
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
  CalendarDays,
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { getTodayLocalDate } from '../utils/date'

const API_URL = '/api/guests'

function Guests() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const isOwner = user?.role === 'OWNER'

  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)

  const [formData, setFormData] = useState({
    guestDate: getTodayLocalDate(),
    name: '',
    nic: '',
    address: '',
    telephone: '',
    companyName: '',
    vehicleNo: '',
  })

  const fetchGuests = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get(API_URL)
      setGuests(response.data || [])
    } catch (err) {
      console.error('Error loading guests:', err)
      setError(
        t(
          'අමුත්තන්ගේ නාමාවලිය ලබාගැනීමට නොහැකි විය.',
          'Unable to load guest directory.'
        )
      )
      setGuests([])
    } finally {
      setLoading(false)
    }
  }, [t])

  const searchGuests = useCallback(
    async (query) => {
      const q = query ? query.trim() : ''

      if (!q) {
        await fetchGuests()
        return
      }

      try {
        setLoading(true)
        setError('')

        const searchTypes = ['name', 'nic', 'telephone', 'vehicle']

        const results = await Promise.all(
          searchTypes.map(async (type) => {
            try {
              const response = await api.get(`${API_URL}/search`, {
                params: { type, value: q },
              })
              return response.data || []
            } catch (err) {
              console.error(`Search error for ${type}:`, err)
              return []
            }
          })
        )

        const combinedResults = results.flat()
        const uniqueGuests = Array.from(
          new Map(combinedResults.map((guest) => [guest.id, guest])).values()
        )
        setGuests(uniqueGuests)
      } catch (err) {
        console.error('Error searching guests:', err)
        setError(
          t('අමුත්තන් සෙවීමේදී දෝෂයක් ඇති විය.', 'Unable to search guests.')
        )
        setGuests([])
      } finally {
        setLoading(false)
      }
    },
    [fetchGuests, t]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      searchGuests(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search, searchGuests])

  const handleAddGuest = () => {
    setEditingGuest(null)
    setFormData({
      guestDate: getTodayLocalDate(),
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

  const handleEditGuest = (guest) => {
    setEditingGuest(guest)
    setFormData({
      guestDate: guest.guestDate || getTodayLocalDate(),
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

  const handleDeleteGuest = async (guestId) => {
    if (!isOwner) {
      setError(
        t(
          'අමුත්තන්ගේ පැතිකඩ මැකිය හැක්කේ හිමිකරුට පමණි.',
          'Only the owner can delete guest profiles.'
        )
      )
      return
    }

    const confirmed = window.confirm(
      t(
        'මෙම අමුත්තාගේ පැතිකඩ මකා දැමීමට ඔබට විශ්වාසද?',
        'Are you sure you want to delete this guest profile?'
      )
    )
    if (!confirmed) return

    try {
      setError('')
      await api.delete(`${API_URL}/${guestId}`)
      await searchGuests(search)
    } catch (err) {
      console.error('Error deleting guest:', err)
      if (err.response?.status === 404) {
        setError(
          t('අමුත්තාගේ පැතිකඩ හමු නොවීය.', 'Guest profile was not found.')
        )
      } else {
        setError(
          err.response?.data?.message ||
            t('අමුත්තා මකා දැමීමට නොහැකි විය.', 'Unable to delete guest.')
        )
      }
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      setError(
        t('අමුත්තාගේ නම අත්‍යවශ්‍ය වේ.', 'Guest name is required.')
      )
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        guestDate: formData.guestDate || null,
        name: formData.name.trim(),
        nic: formData.nic.trim() || null,
        address: formData.address.trim() || null,
        telephone: formData.telephone.trim() || null,
        companyName: formData.companyName.trim() || null,
        vehicleNo: formData.vehicleNo.trim() || null,
      }

      if (editingGuest) {
        await api.put(`${API_URL}/${editingGuest.id}`, payload)
      } else {
        await api.post(API_URL, payload)
      }

      setShowForm(false)
      setEditingGuest(null)
      setFormData({
        guestDate: getTodayLocalDate(),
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
        setError(
          err.response?.data?.message ||
            t('වලංගු නොවන අමුත්තන්ගේ තොරතුරු.', 'Invalid guest information.')
        )
      } else if (err.response?.status === 409) {
        setError(
          t(
            'මෙම NIC අංකය සහිත අමුත්තෙකු දැනටමත් සිටී.',
            'A guest with this NIC already exists.'
          )
        )
      } else {
        setError(
          t(
            'අමුත්තාගේ තොරතුරු සුරැකීමේදී දෝෂයක් ඇති විය.',
            'Error saving guest details.'
          )
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const closeForm = () => {
    if (saving) return

    setShowForm(false)
    setEditingGuest(null)
    setFormData({
      guestDate: getTodayLocalDate(),
      name: '',
      nic: '',
      address: '',
      telephone: '',
      companyName: '',
      vehicleNo: '',
    })
    setError('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t('අමුත්තන්ගේ නාමාවලිය', 'Guest Directory')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              'අමුත්තන්ගේ පැතිකඩ, දුරකථන අංක සහ වාහන තොරතුරු කළමනාකරණය කරන්න',
              'Manage guest profile records, contact numbers, and vehicle details'
            )}
          </p>
        </div>

        <button
          onClick={handleAddGuest}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-md shadow-blue-600/20 transition active:scale-95"
        >
          <UserPlus size={18} />
          {t('නව අමුත්තෙකු ලියාපදිංචි කරන්න', 'Register New Guest')}
        </button>
      </div>

      {error && !showForm && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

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
            placeholder={t(
              'නම, NIC, දුරකථන හෝ වාහන අංකය සොයන්න...',
              'Search name, NIC, phone or vehicle...'
            )}
            className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-50 border border-slate-200 text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              title={t('සෙවුම මකන්න', 'Clear search')}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <span className="text-sm font-semibold text-slate-500">
          {search ? (
            t(
              `සෙවුම් ප්‍රතිඵල: ${guests.length}`,
              `Search Results: ${guests.length}`
            )
          ) : (
            <>
              {t('මුළු ලියාපදිංචි ගණන:', 'Total Registered:')}{' '}
              <span className="text-slate-900 font-bold">{guests.length}</span>
            </>
          )}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500 mt-3">
            {search
              ? t('අමුත්තන් සොයමින් පවතී...', 'Searching guest directory...')
              : t(
                  'අමුත්තන්ගේ නාමාවලිය පූරණය වෙමින් පවතී...',
                  'Loading guest directory...'
                )}
          </p>
        </div>
      ) : guests.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <Users size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-base mt-3">
            {t('අමුත්තන් හමු නොවීය', 'No guests found')}
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">
            {search
              ? t(
                  'ඔබේ සෙවුමට ගැලපෙන අමුත්තන් නොමැත.',
                  'No guest profiles match your search.'
                )
              : t(
                  'තවම ලියාපදිංචි කළ අමුත්තන් නොමැත.',
                  'There are no registered guest profiles yet.'
                )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guests.map((guest) => (
            <div
              key={guest.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                    {guest.name?.charAt(0)?.toUpperCase() || 'G'}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold text-slate-900 truncate">
                      {guest.name}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      NIC: {guest.nic || t('ලබා දී නොමැත', 'Not provided')}
                    </p>
                  </div>
                </div>

                <div className="py-4 space-y-2.5 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400 shrink-0" />
                    <span>
                      {guest.telephone ||
                        t('දුරකථන අංකයක් නොමැත', 'No phone number')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate">
                      {guest.address ||
                        t('ලිපිනයක් නොමැත', 'No address record')}
                    </span>
                  </div>

                  {guest.companyName && (
                    <div className="flex items-center gap-2">
                      <Building2
                        size={14}
                        className="text-slate-400 shrink-0"
                      />
                      <span className="truncate">{guest.companyName}</span>
                    </div>
                  )}

                  {guest.vehicleNo && (
                    <div className="flex items-center gap-2">
                      <Car size={14} className="text-slate-400 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        {t('වාහනය:', 'Vehicle:')} {guest.vehicleNo}
                      </span>
                    </div>
                  )}

                  {guest.guestDate && (
                    <div className="flex items-center gap-2">
                      <CalendarDays
                        size={14}
                        className="text-slate-400 shrink-0"
                      />
                      <span>
                        {t('දිනය:', 'Date:')} {guest.guestDate}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleEditGuest(guest)}
                  className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                  title={t('පැතිකඩ සංස්කරණය කරන්න', 'Edit Profile')}
                >
                  <Pencil size={16} />
                </button>

                {isOwner && (
                  <button
                    onClick={() => handleDeleteGuest(guest.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                    title={t('පැතිකඩ මකන්න', 'Delete Profile')}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">
                  {editingGuest
                    ? t('අමුත්තාගේ පැතිකඩ සංස්කරණය', 'Edit Guest Profile')
                    : t('නව අමුත්තා ලියාපදිංචි කරන්න', 'Register New Guest')}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {editingGuest
                    ? t('අමුත්තාගේ තොරතුරු යාවත්කාලීන කරන්න', 'Update guest information')
                    : t(
                        'නව අමුත්තෙකුගේ පැතිකඩක් සාදන්න',
                        'Create a new guest profile'
                      )}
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

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {t('දිනය', 'Date')}
                </label>
                <input
                  type="date"
                  name="guestDate"
                  value={formData.guestDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {t('සම්පූර්ණ නම *', 'Guest Full Name *')}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder={t('උදා: සමන් පෙරේරා', 'e.g. Saman Perera')}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('NIC / විදේශ ගමන් බලපත්‍රය', 'NIC / Passport')}
                  </label>
                  <input
                    type="text"
                    name="nic"
                    value={formData.nic}
                    onChange={handleInputChange}
                    placeholder={t('උදා: 901234567V', 'e.g. 901234567V')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('දුරකථන අංකය', 'Telephone')}
                  </label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    placeholder={t('උදා: 0771234567', 'e.g. 0771234567')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {t('ලිපිනය', 'Home Address')}
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder={t('උදා: අම්පාර', 'e.g. Ampara')}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('ආයතනයේ නම', 'Company Name')}
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    placeholder={t('උදා: ABC පුද්ගලික සමාගම', 'e.g. ABC Pvt Ltd')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('වාහන අංකය', 'Vehicle Number')}
                  </label>
                  <input
                    type="text"
                    name="vehicleNo"
                    value={formData.vehicleNo}
                    onChange={handleInputChange}
                    placeholder={t('උදා: CAB-1234', 'e.g. CAB-1234')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  {t('අවලංගු කරන්න', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 flex items-center gap-2 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {t('සුරකිමින්...', 'Saving...')}
                    </>
                  ) : editingGuest ? (
                    t('පැතිකඩ යාවත්කාලීන කරන්න', 'Update Profile')
                  ) : (
                    t('පැතිකඩ සුරකින්න', 'Save Profile')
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
