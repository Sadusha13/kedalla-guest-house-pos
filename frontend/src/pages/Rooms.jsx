import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  BedDouble,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Filter,
  DollarSign,
  Users
} from 'lucide-react'

function Rooms() {
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [formData, setFormData] = useState({
    roomNumber: '',
    type: 'SINGLE',
    capacity: 2,
    price: '',
    status: 'AVAILABLE',
  })

  const fetchRooms = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api.get('/api/rooms').catch(() => ({ data: [] }))
      setRooms(response.data || [])
    } catch (err) {
      console.error('Error loading rooms:', err)
      setError('Unable to load rooms.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  const handleAddRoom = () => {
    if (!isOwner) return
    setEditingRoom(null)
    setFormData({
      roomNumber: '',
      type: 'SINGLE',
      capacity: 2,
      price: '',
      status: 'AVAILABLE',
    })
    setError('')
    setShowForm(true)
  }

  const handleEditRoom = (room) => {
    if (!isOwner) return
    setEditingRoom(room)
    setFormData({
      roomNumber: room.roomNumber || '',
      type: room.type || 'SINGLE',
      capacity: room.capacity || 2,
      price: room.price || '',
      status: room.status || 'AVAILABLE',
    })
    setError('')
    setShowForm(true)
  }

  const handleToggleAvailable = async (roomId) => {
    try {
      await api.put(`/api/rooms/${roomId}/available`)
      await fetchRooms()
    } catch (err) {
      console.error('Error marking available:', err)
      setError('Failed to update room housekeeping status.')
    }
  }

  const handleDeleteRoom = async (roomId) => {
    if (!isOwner) return
    if (!window.confirm('Are you sure you want to delete this room?')) return
    try {
      await api.delete(`/api/rooms/${roomId}`)
      await fetchRooms()
    } catch (err) {
      console.error('Error deleting room:', err)
      setError(err.response?.data?.message || 'Unable to delete room. Endpoint restricted to Owner.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isOwner) return
    if (!formData.roomNumber) {
      setError('Room number is required.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        roomNumber: formData.roomNumber,
        type: formData.type,
        capacity: Number(formData.capacity),
        price: Number(formData.price),
        status: formData.status,
      }

      if (editingRoom) {
        await api.put(`/api/rooms/${editingRoom.id}`, payload)
      } else {
        await api.post('/api/rooms', payload)
      }

      await fetchRooms()
      setShowForm(false)
    } catch (err) {
      console.error('Error saving room:', err)
      setError(err.response?.data?.message || 'Error saving room configuration. 403 Forbidden for Staff.')
    } finally {
      setSaving(false)
    }
  }

  const filteredRooms = rooms.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      r.roomNumber?.toLowerCase().includes(q) ||
      r.type?.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Available</span>
      case 'OCCUPIED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">Occupied</span>
      case 'CLEANING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">Cleaning</span>
      case 'MAINTENANCE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">Maintenance</span>
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Rooms & Rates</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage room inventory, night pricing, and housekeeping availability</p>
        </div>

        {isOwner && (
          <button
            onClick={handleAddRoom}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition active:scale-95"
          >
            <Plus size={18} /> Add New Room
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search room number or type..."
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
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="CLEANING">Cleaning</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-xs font-medium text-slate-500 mt-3">Loading room directory...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <BedDouble size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-sm mt-3">No rooms found</h3>
          <p className="text-xs text-slate-500 max-w-sm mt-1">There are no rooms matching your current filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <BedDouble size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Room {room.roomNumber}</h3>
                      <p className="text-xs text-slate-400 font-medium">{room.type || 'Standard'}</p>
                    </div>
                  </div>
                  {getStatusBadge(room.status)}
                </div>

                <div className="py-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><Users size={14} /> Capacity</span>
                    <span className="font-semibold text-slate-800">{room.capacity || 2} Persons</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><DollarSign size={14} /> Rate Per Night</span>
                    <span className="font-extrabold text-blue-600 text-sm">LKR {room.price || 0}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                {room.status === 'CLEANING' ? (
                  <button
                    onClick={() => handleToggleAvailable(room.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-200 hover:bg-emerald-100 transition flex items-center gap-1"
                  >
                    <CheckCircle2 size={14} /> Mark Clean
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400 font-medium">Housekeeping OK</span>
                )}

                {isOwner && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditRoom(room)}
                      className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title="Edit Room Price & Configuration (Owner)"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteRoom(room.id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Room (Owner)"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Modal (OWNER ONLY) */}
      {showForm && isOwner && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">{editingRoom ? 'Edit Room Configuration (Owner)' : 'Add New Room (Owner)'}</h3>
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
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Room Number *</label>
                <input
                  type="text"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  placeholder="e.g. 101"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Room Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="SINGLE">Single</option>
                    <option value="DOUBLE">Double</option>
                    <option value="DELUXE">Deluxe</option>
                    <option value="FAMILY">Family Suite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Rate Per Night (LKR) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g. 7500"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Housekeeping Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="OCCUPIED">Occupied</option>
                  <option value="CLEANING">Cleaning</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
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
                  {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default Rooms