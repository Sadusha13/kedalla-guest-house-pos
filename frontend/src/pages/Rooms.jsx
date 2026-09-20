import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  CheckCircle,
} from 'lucide-react'

const API_URL = 'http://localhost:8080/api/rooms'

function Rooms() {
  // ========================================
  // STATE
  // ========================================

  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)

  const [search, setSearch] = useState('')

  const [formData, setFormData] = useState({
    roomNumber: '',
    type: '',
    capacity: '',
    price: '',
    status: 'AVAILABLE',
  })

  // ========================================
  // GET ALL ROOMS
  // ========================================

  const fetchRooms = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(API_URL)

      setRooms(response.data)
    } catch (err) {
      console.error('Error loading rooms:', err)

      setError('Unable to load rooms.')
    } finally {
      setLoading(false)
    }
  }

  // ========================================
  // LOAD ROOMS WHEN PAGE OPENS
  // ========================================

  useEffect(() => {
    fetchRooms()
  }, [])

  // ========================================
  // HANDLE FORM INPUT
  // ========================================

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  // ========================================
  // OPEN ADD ROOM FORM
  // ========================================

  const handleAddRoom = () => {
    setEditingRoom(null)

    setFormData({
      roomNumber: '',
      type: '',
      capacity: '',
      price: '',
      status: 'AVAILABLE',
    })

    setError('')
    setShowForm(true)
  }

  // ========================================
  // OPEN EDIT ROOM FORM
  // ========================================

  const handleEditRoom = (room) => {
    setEditingRoom(room)

    setFormData({
      roomNumber: room.roomNumber,
      type: room.type,
      capacity: room.capacity,
      price: room.price,
      status: room.status,
    })

    setError('')
    setShowForm(true)
  }

  // ========================================
  // ADD / UPDATE ROOM
  // ========================================

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setError('')

      const roomData = {
        roomNumber: formData.roomNumber.trim(),
        type: formData.type.trim(),
        capacity: Number(formData.capacity),
        price: Number(formData.price),
        status: formData.status,
      }

      // UPDATE EXISTING ROOM
      if (editingRoom) {
        await axios.put(
          `${API_URL}/${editingRoom.id}`,
          roomData
        )
      }

      // CREATE NEW ROOM
      else {
        await axios.post(
          API_URL,
          roomData
        )
      }

      // Close modal
      setShowForm(false)
      setEditingRoom(null)

      // Reload rooms
      await fetchRooms()

    } catch (err) {
      console.error('Error saving room:', err)

      if (err.response?.data) {
        const message =
          typeof err.response.data === 'string'
            ? err.response.data
            : 'Unable to save room.'

        setError(message)
      } else {
        setError('Unable to save room.')
      }
    }
  }

  // ========================================
  // DELETE ROOM
  // ========================================

  const handleDeleteRoom = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this room?'
    )

    if (!confirmed) {
      return
    }

    try {
      setError('')

      await axios.delete(
        `${API_URL}/${id}`
      )

      await fetchRooms()

    } catch (err) {
      console.error('Error deleting room:', err)

      if (err.response?.data) {
        const message =
          typeof err.response.data === 'string'
            ? err.response.data
            : 'Unable to delete room.'

        setError(message)
      } else {
        setError('Unable to delete room.')
      }
    }
  }

  // ========================================
  // MARK ROOM AS AVAILABLE
  // ========================================

  const handleMarkAvailable = async (id) => {
    try {
      setError('')

      await axios.put(
        `${API_URL}/${id}/available`
      )

      await fetchRooms()

    } catch (err) {
      console.error(
        'Error changing room status:',
        err
      )

      if (err.response?.status === 409) {
        const message =
          typeof err.response.data === 'string'
            ? err.response.data
            : 'Room cannot be marked as available.'

        setError(message)
      } else {
        setError(
          'Unable to change room status.'
        )
      }
    }
  }

  // ========================================
  // SEARCH ROOMS
  // ========================================

  const filteredRooms = rooms.filter((room) => {
    const searchText =
      search.toLowerCase().trim()

    return (
      room.roomNumber
        ?.toLowerCase()
        .includes(searchText) ||

      room.type
        ?.toLowerCase()
        .includes(searchText) ||

      room.status
        ?.toLowerCase()
        .includes(searchText)
    )
  })

  // ========================================
  // STATUS COLOR
  // ========================================

  const getStatusStyle = (status) => {
    switch (status) {

      case 'AVAILABLE':
        return 'bg-green-100 text-green-700'

      case 'RESERVED':
        return 'bg-blue-100 text-blue-700'

      case 'OCCUPIED':
        return 'bg-purple-100 text-purple-700'

      case 'CLEANING':
        return 'bg-yellow-100 text-yellow-700'

      case 'MAINTENANCE':
        return 'bg-red-100 text-red-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  // ========================================
  // PAGE
  // ========================================

  return (
    <div>

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

        <div>

          <h1 className="text-2xl font-bold text-gray-800">
            Rooms
          </h1>

          <p className="text-gray-500 mt-1">
            Manage resort rooms and availability.
          </p>

        </div>

        <button
          onClick={handleAddRoom}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-medium transition"
        >
          <Plus size={18} />

          Add Room
        </button>

      </div>


      {/* ======================================
          ERROR MESSAGE
      ====================================== */}

      {error && (

        <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-5">

          {error}

        </div>

      )}


      {/* ======================================
          SEARCH
      ====================================== */}

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">

        <div className="relative max-w-md">

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search room number, type or status..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

      </div>


      {/* ======================================
          LOADING
      ====================================== */}

      {loading && (

        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">

          <p className="text-gray-500">
            Loading rooms...
          </p>

        </div>

      )}


      {/* ======================================
          ROOM CARDS
      ====================================== */}

      {!loading && (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {filteredRooms.map((room) => (

            <div
              key={room.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition"
            >

              {/* ROOM HEADER */}

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm text-gray-500">
                    Room
                  </p>

                  <h2 className="text-3xl font-bold text-gray-800">
                    {room.roomNumber}
                  </h2>

                </div>


                {/* STATUS */}

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                    room.status
                  )}`}
                >
                  {room.status}
                </span>

              </div>


              {/* ROOM DETAILS */}

              <div className="mt-5 space-y-2">

                <p className="text-sm text-gray-600">

                  Type:

                  <strong className="ml-1 text-gray-800">
                    {room.type}
                  </strong>

                </p>


                <p className="text-sm text-gray-600">

                  Capacity:

                  <strong className="ml-1 text-gray-800">
                    {room.capacity}
                  </strong>

                  <span className="ml-1 text-gray-400">
                    person(s)
                  </span>

                </p>


                <p className="text-sm text-gray-600">

                  Price:

                  <strong className="ml-1 text-gray-800">
                    Rs.{' '}
                    {Number(room.price).toLocaleString()}
                  </strong>

                </p>

              </div>


              {/* ==================================
                  CLEANING → AVAILABLE
              ================================== */}

              {room.status === 'CLEANING' && (

                <button
                  onClick={() =>
                    handleMarkAvailable(
                      room.id
                    )
                  }
                  className="w-full mt-5 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-semibold transition"
                >

                  <CheckCircle size={17} />

                  Mark as Available

                </button>

              )}


              {/* ==================================
                  ACTION BUTTONS
              ================================== */}

              <div className="flex gap-2 mt-5">

                {/* EDIT */}

                <button
                  onClick={() =>
                    handleEditRoom(room)
                  }
                  className="flex-1 flex items-center justify-center gap-2 border border-blue-200 text-blue-600 hover:bg-blue-50 py-2 rounded-lg text-sm font-medium transition"
                >

                  <Pencil size={16} />

                  Edit

                </button>


                {/* DELETE */}

                <button
                  onClick={() =>
                    handleDeleteRoom(
                      room.id
                    )
                  }
                  className="flex-1 flex items-center justify-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm font-medium transition"
                >

                  <Trash2 size={16} />

                  Delete

                </button>

              </div>

            </div>

          ))}

        </div>

      )}


      {/* ======================================
          EMPTY
      ====================================== */}

      {!loading &&
        filteredRooms.length === 0 && (

          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">

            <p className="text-gray-500">
              No rooms found.
            </p>

          </div>

        )}


      {/* ======================================
          ADD / EDIT MODAL
      ====================================== */}

      {showForm && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">


            {/* MODAL HEADER */}

            <div className="flex items-center justify-between px-6 py-4 border-b">

              <h2 className="text-xl font-bold text-gray-800">

                {editingRoom
                  ? 'Edit Room'
                  : 'Add Room'}

              </h2>


              <button
                type="button"
                onClick={() =>
                  setShowForm(false)
                }
                className="text-gray-400 hover:text-gray-700 transition"
              >

                <X size={22} />

              </button>

            </div>


            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
            >

              {/* ROOM NUMBER */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Number
                </label>

                <input
                  type="text"
                  name="roomNumber"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  placeholder="e.g. 1"
                  required
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* ROOM TYPE */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Type
                </label>

                <input
                  type="text"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  placeholder="e.g. Single, Double, Family"
                  required
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* CAPACITY */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity
                </label>

                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  min="1"
                  placeholder="e.g. 2"
                  required
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* PRICE */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price per Night
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g. 7500"
                  required
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>


              {/* STATUS */}

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >

                  <option value="AVAILABLE">
                    Available
                  </option>

                  <option value="RESERVED">
                    Reserved
                  </option>

                  <option value="OCCUPIED">
                    Occupied
                  </option>

                  <option value="CLEANING">
                    Cleaning
                  </option>

                  <option value="MAINTENANCE">
                    Maintenance
                  </option>

                </select>

              </div>


              {/* BUTTONS */}

              <div className="flex gap-3 pt-3">

                {/* CANCEL */}

                <button
                  type="button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition"
                >
                  Cancel
                </button>


                {/* SAVE / UPDATE */}

                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition"
                >

                  {editingRoom
                    ? 'Update Room'
                    : 'Save Room'}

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