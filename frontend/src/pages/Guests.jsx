import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  UserRound,
  Phone,
  MapPin,
  Car,
  Building2,
  Users,
  Loader2,
  UserPlus,
  CreditCard
} from 'lucide-react'

const API_URL = '/api/guests'

function Guests() {
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingGuest, setEditingGuest] = useState(null)
  const [search, setSearch] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    nic: '',
    address: '',
    telephone: '',
    companyName: '',
    vehicleNo: '',
  })

  const fetchGuests = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get(API_URL).catch(() => ({ data: [] }))
      setGuests(response.data || [])
    } catch (err) {
      console.error('Error loading guests:', err)
      setError('Unable to load guest directory.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGuests()
  }, [])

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

  const handleDeleteGuest = async (guestId) => {
    if (!window.confirm('Are you sure you want to delete this guest profile?')) return
    try {
      await api.delete(`${API_URL}/${guestId}`)
      await fetchGuests()
    } catch (err) {
      console.error('Error deleting guest:', err)
      setError('Unable to delete guest.')
    }
  }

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
        await api.put(`${API_URL}/${editingGuest.id}`, payload)
      } else {
        await api.post(API_URL, payload)
      }

      await fetchGuests()
      setShowForm(false)
    } catch (err) {
      console.error('Error saving guest:', err)
      setError('Error saving guest details.')
    } finally {
      setSaving(false)
    }
  }

  const filteredGuests = guests.filter((g) => {
    const q = search.toLowerCase()
    return (
      !q ||
      g.name?.toLowerCase().includes(q) ||
      g.nic?.toLowerCase().includes(q) ||
      g.telephone?.toLowerCase().includes(q) ||
      g.companyName?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Guest Directory</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage guest profile records, contact numbers, and vehicle details</p>
        </div>

        <button
          onClick={handleAddGuest}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition active:scale-95"
        >
          <UserPlus size={18} /> Register New Guest
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest name, NIC, phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
          Total Registered: <span className="text-slate-900 font-bold">{guests.length}</span>
        </span>
      </div>

      {/* Guest Card Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-xs font-medium text-slate-500 mt-3">Loading guest directory...</p>
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <Users size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-sm mt-3">No guests found</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">There are no guest profiles matching your search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGuests.map((guest) => (
            <div
              key={guest.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                    {guest.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{guest.name}</h3>
                    <p className="text-xs text-slate-400 font-medium">NIC: {guest.nic || 'Not provided'}</p>
                  </div>
                </div>

                <div className="py-4 space-y-2.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <span>{guest.telephone || 'No phone number'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400" />
                    <span className="truncate">{guest.address || 'No address record'}</span>
                  </div>

                  {guest.companyName && (
                    <div className="flex items-center gap-2">
                      <Building2 size={14} className="text-slate-400" />
                      <span>{guest.companyName}</span>
                    </div>
                  )}

                  {guest.vehicleNo && (
                    <div className="flex items-center gap-2">
                      <Car size={14} className="text-slate-400" />
                      <span className="font-semibold text-slate-800">Vehicle: {guest.vehicleNo}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => handleEditGuest(guest)}
                  className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                  title="Edit Profile"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDeleteGuest(guest.id)}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Delete Profile"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guest Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">{editingGuest ? 'Edit Guest Profile' : 'Register New Guest'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Guest Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">NIC / Passport</label>
                  <input
                    type="text"
                    value={formData.nic}
                    onChange={(e) => setFormData({ ...formData, nic: e.target.value })}
                    placeholder="e.g. 199283746V"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Telephone</label>
                  <input
                    type="text"
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="e.g. 0771234567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Home Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. 123 Beach Road, Galle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Company Name</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. ABC Pvt Ltd"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Vehicle Number</label>
                  <input
                    type="text"
                    value={formData.vehicleNo}
                    onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value })}
                    placeholder="e.g. WP CAB-1234"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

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
                  {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Profile'}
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