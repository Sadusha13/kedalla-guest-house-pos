import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../services/api'

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  BedDouble,
  CheckCircle2,
  Loader2,
  Filter,
  Users,
  CalendarCheck,
  Wrench,
  Sparkles,
} from 'lucide-react'

function Rooms() {
  const { user } = useAuth()
  const { t, getStatusLabel, getRoomTypeLabel } = useLanguage()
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
    type: 'Single',
    capacity: 1,
    status: 'AVAILABLE',
  })

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/rooms')
      setRooms(response.data || [])
    } catch (err) {
      console.error('Error loading rooms:', err)
      setError(
        err.response?.data?.message ||
          t('කාමර තොරතුරු ලබාගැනීමට නොහැකි විය.', 'Unable to load rooms.')
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchRooms()
  }, [fetchRooms])

  const handleAddRoom = () => {
    if (!isOwner) return

    setEditingRoom(null)
    setFormData({
      roomNumber: '',
      type: 'Single',
      capacity: 1,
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
      type: room.type || 'Single',
      capacity: room.capacity || 1,
      status: room.status || 'AVAILABLE',
    })
    setError('')
    setShowForm(true)
  }

  const handleToggleAvailable = async (roomId) => {
    try {
      setError('')
      await api.put(`/api/rooms/${roomId}/available`)
      await fetchRooms()
    } catch (err) {
      console.error('Error marking available:', err)
      setError(
        err.response?.data?.message ||
          t(
            'කාමර තත්ත්වය යාවත්කාලීන කිරීමට නොහැකි විය.',
            'Failed to update room housekeeping status.'
          )
      )
    }
  }

  const handleDeleteRoom = async (roomId) => {
    if (!isOwner) return

    const confirmed = window.confirm(
      t(
        'මෙම කාමරය මකා දැමීමට ඔබට විශ්වාසද?',
        'Are you sure you want to delete this room?'
      )
    )
    if (!confirmed) return

    try {
      setError('')
      await api.delete(`/api/rooms/${roomId}`)
      await fetchRooms()
    } catch (err) {
      console.error('Error deleting room:', err)
      setError(
        err.response?.data?.message ||
          t('කාමරය මකා දැමීමට නොහැකි විය.', 'Unable to delete room.')
      )
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isOwner) return

    if (!formData.roomNumber.trim()) {
      setError(t('කාමර අංකය අත්‍යවශ්‍ය වේ.', 'Room number is required.'))
      return
    }

    if (!formData.type) {
      setError(t('කාමර වර්ගය අත්‍යවශ්‍ය වේ.', 'Room type is required.'))
      return
    }

    if (!formData.capacity || Number(formData.capacity) < 1) {
      setError(
        t('ධාරිතාව අවම වශයෙන් 1ක් විය යුතුය.', 'Capacity must be at least 1.')
      )
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        roomNumber: formData.roomNumber.trim(),
        type: formData.type,
        capacity: Number(formData.capacity),
        price: editingRoom ? (editingRoom.price ?? 0) : 0,
        status: formData.status,
      }

      if (editingRoom) {
        await api.put(`/api/rooms/${editingRoom.id}`, payload)
      } else {
        await api.post('/api/rooms', payload)
      }

      await fetchRooms()
      setShowForm(false)
      setEditingRoom(null)
    } catch (err) {
      console.error('Error saving room:', err)
      setError(
        err.response?.data?.message ||
          t(
            'කාමර තොරතුරු සුරැකීමේදී දෝෂයක් ඇති විය.',
            'Error saving room configuration.'
          )
      )
    } finally {
      setSaving(false)
    }
  }

  const filteredRooms = rooms.filter((room) => {
    const matchesStatus =
      statusFilter === 'ALL' || room.status === statusFilter

    const query = search.toLowerCase().trim()

    const matchesSearch =
      !query ||
      room.roomNumber?.toLowerCase().includes(query) ||
      room.type?.toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  const sortedRooms = [...filteredRooms].sort(
    (a, b) => Number(a.roomNumber) - Number(b.roomNumber)
  )

  const getStatusBadge = (status) => {
    const badgeStyles = {
      AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      RESERVED: 'bg-orange-50 text-orange-700 border-orange-200',
      OCCUPIED: 'bg-blue-50 text-blue-700 border-blue-200',
      CLEANING: 'bg-amber-50 text-amber-700 border-amber-200',
      MAINTENANCE: 'bg-rose-50 text-rose-700 border-rose-200',
    }

    return (
      <span
        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
          badgeStyles[status] ||
          'bg-slate-100 text-slate-600 border-slate-200'
        }`}
      >
        {getStatusLabel(status)}
      </span>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <CheckCircle2 size={16} />
      case 'RESERVED':
        return <CalendarCheck size={16} />
      case 'CLEANING':
        return <Sparkles size={16} />
      case 'MAINTENANCE':
        return <Wrench size={16} />
      default:
        return <BedDouble size={16} />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t('කාමර කළමනාකරණය', 'Rooms Management')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {t(
              'කාමර තොරතුරු සහ පිරිසිදු කිරීමේ තත්ත්වය කළමනාකරණය කරන්න',
              'Manage room inventory and housekeeping availability'
            )}
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleAddRoom}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base shadow-md shadow-blue-600/20 transition active:scale-95"
          >
            <Plus size={18} />
            {t('නව කාමරයක් එක් කරන්න', 'Add New Room')}
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              'කාමර අංකය හෝ වර්ගය සොයන්න...',
              'Search room number or type...'
            )}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-base focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={16} className="text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">{t('සියලුම තත්ත්වයන්', 'All Statuses')}</option>
            <option value="AVAILABLE">{t('පවතී', 'Available')}</option>
            <option value="RESERVED">{t('වෙන්කර ඇත', 'Reserved')}</option>
            <option value="OCCUPIED">{t('නවාතැන් ගෙන ඇත', 'Occupied')}</option>
            <option value="CLEANING">{t('පිරිසිදු කරමින්', 'Cleaning')}</option>
            <option value="MAINTENANCE">{t('නඩත්තු කටයුතු', 'Maintenance')}</option>
          </select>
        </div>
      </div>

      {!loading && (
        <div className="text-sm font-medium text-slate-500">
          {t(
            `මුළු කාමර ${rooms.length} න් ${filteredRooms.length} ක් පෙන්වයි`,
            `Showing ${filteredRooms.length} of ${rooms.length} rooms`
          )}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500 mt-3">
            {t(
              'කාමර තොරතුරු පූරණය වෙමින් පවතී...',
              'Loading room directory...'
            )}
          </p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80 text-center">
          <BedDouble size={40} className="text-slate-300" />
          <h3 className="font-bold text-slate-800 text-base mt-3">
            {t('කාමර හමු නොවීය', 'No rooms found')}
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">
            {t(
              'ඔබේ සෙවුමට ගැලපෙන කාමර නොමැත.',
              'There are no rooms matching your current filter.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedRooms.map((room) => (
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
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {t('කාමර', 'Room')} {room.roomNumber}
                      </h3>
                      <p className="text-sm text-slate-500 font-medium">
                        {getRoomTypeLabel(room.type)}
                      </p>
                    </div>
                  </div>

                  {getStatusBadge(room.status)}
                </div>

                <div className="py-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Users size={14} />
                      {t('ධාරිතාව', 'Capacity')}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {t(
                        `පුද්ගලයින් ${room.capacity || 1}`,
                        `${room.capacity || 1} Persons`
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                {room.status === 'CLEANING' ? (
                  <button
                    onClick={() => handleToggleAvailable(room.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-200 hover:bg-emerald-100 transition flex items-center gap-1"
                  >
                    <CheckCircle2 size={14} />
                    {t('පිරිසිදු ලෙස සලකුණු කරන්න', 'Mark Clean')}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                    {getStatusIcon(room.status)}
                    {room.status === 'AVAILABLE'
                      ? t('වෙන්කිරීමට සූදානම්', 'Ready for booking')
                      : t('කාමර තත්ත්වය', 'Housekeeping status')}
                  </span>
                )}

                {isOwner && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditRoom(room)}
                      className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                      title={t(
                        'කාමර තොරතුරු සංස්කරණය කරන්න',
                        'Edit Room Configuration'
                      )}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDeleteRoom(room.id)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                      title={t('කාමරය මකන්න', 'Delete Room')}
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

      {showForm && isOwner && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingRoom
                  ? t('කාමර තොරතුරු සංස්කරණය', 'Edit Room Configuration')
                  : t('නව කාමරයක් එක් කරන්න', 'Add New Room')}
              </h3>

              <button
                onClick={() => {
                  setShowForm(false)
                  setEditingRoom(null)
                }}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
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
                  {t('කාමර අංකය *', 'Room Number *')}
                </label>
                <input
                  type="text"
                  value={formData.roomNumber}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      roomNumber: e.target.value,
                    })
                  }
                  placeholder={t('උදා: 1', 'e.g. 1')}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('කාමර වර්ගය', 'Room Type')}
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Single">{getRoomTypeLabel('Single')}</option>
                    <option value="Double">{getRoomTypeLabel('Double')}</option>
                    <option value="Couple">{getRoomTypeLabel('Couple')}</option>
                    <option value="Triple">{getRoomTypeLabel('Triple')}</option>
                    <option value="Family">{getRoomTypeLabel('Family')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    {t('ධාරිතාව', 'Capacity')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        capacity: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {t('කාමර තත්ත්වය', 'Room Status')}
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-base font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="AVAILABLE">{t('පවතී', 'Available')}</option>
                  <option value="RESERVED">{t('වෙන්කර ඇත', 'Reserved')}</option>
                  <option value="OCCUPIED">{t('නවාතැන් ගෙන ඇත', 'Occupied')}</option>
                  <option value="CLEANING">{t('පිරිසිදු කරමින්', 'Cleaning')}</option>
                  <option value="MAINTENANCE">{t('නඩත්තු කටයුතු', 'Maintenance')}</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingRoom(null)
                  }}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  {t('අවලංගු කරන්න', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-blue-600/20 flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {t('සුරකිමින්...', 'Saving...')}
                    </>
                  ) : editingRoom ? (
                    t('කාමරය යාවත්කාලීන කරන්න', 'Update Room')
                  ) : (
                    t('කාමරය සුරකින්න', 'Save Room')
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

export default Rooms
