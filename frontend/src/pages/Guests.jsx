import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  UserRound,
} from 'lucide-react'

const API_URL = 'http://localhost:8080/api/guests'

function Guests() {
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  // GET ALL GUESTS
  const fetchGuests = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axios.get(API_URL)

      setGuests(response.data)
    } catch (err) {
      console.error(err)
      setError('Unable to load guests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGuests()
  }, [])

  // FORM CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value,
    })
  }

  // ADD FORM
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

    setShowForm(true)
  }

  // EDIT FORM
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

    setShowForm(true)
  }

  // ADD / UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editingGuest) {
        await axios.put(
          `${API_URL}/${editingGuest.id}`,
          formData
        )
      } else {
        await axios.post(API_URL, formData)
      }

      setShowForm(false)
      setEditingGuest(null)

      await fetchGuests()

    } catch (err) {
      console.error(err)
      setError('Unable to save guest.')
    }
  }

  // DELETE
  const handleDeleteGuest = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this guest?'
    )

    if (!confirmed) {
      return
    }

    try {
      await axios.delete(`${API_URL}/${id}`)

      await fetchGuests()

    } catch (err) {
      console.error(err)
      setError('Unable to delete guest.')
    }
  }

  // SEARCH
  const filteredGuests = guests.filter((guest) => {
    const searchText = search.toLowerCase()

    return (
      guest.name?.toLowerCase().includes(searchText) ||
      guest.nic?.toLowerCase().includes(searchText) ||
      guest.telephone?.toLowerCase().includes(searchText) ||
      guest.vehicleNo?.toLowerCase().includes(searchText)
    )
  })

  return (
    <div>

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Guests
          </h1>

          <p className="text-gray-500 mt-1">
            Manage guest profiles and contact information.
          </p>
        </div>

        <button
          onClick={handleAddGuest}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-medium transition"
        >
          <Plus size={18} />
          Add Guest
        </button>

      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-5">
          {error}
        </div>
      )}

      {/* SEARCH */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">

        <div className="relative max-w-xl">

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search name, NIC, telephone or vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 outline-none focus:border-blue-500"
          />

        </div>

      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-gray-500">
          Loading guests...
        </p>
      )}

      {/* GUESTS */}
      {!loading && (

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

          {filteredGuests.map((guest) => (

            <div
              key={guest.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >

              {/* PROFILE */}
              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <UserRound size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-800">
                    {guest.name}
                  </h2>

                  <p className="text-sm text-gray-400">
                    Guest #{guest.id}
                  </p>
                </div>

              </div>

              {/* DETAILS */}
              <div className="mt-5 space-y-2">

                <p className="text-sm text-gray-600">
                  <span className="font-medium">
                    NIC:
                  </span>{' '}
                  {guest.nic || '-'}
                </p>

                <p className="text-sm text-gray-600">
                  <span className="font-medium">
                    Telephone:
                  </span>{' '}
                  {guest.telephone || '-'}
                </p>

                <p className="text-sm text-gray-600">
                  <span className="font-medium">
                    Address:
                  </span>{' '}
                  {guest.address || '-'}
                </p>

                <p className="text-sm text-gray-600">
                  <span className="font-medium">
                    Company:
                  </span>{' '}
                  {guest.companyName || '-'}
                </p>

                <p className="text-sm text-gray-600">
                  <span className="font-medium">
                    Vehicle:
                  </span>{' '}
                  {guest.vehicleNo || '-'}
                </p>

              </div>

              {/* ACTIONS */}
              <div className="flex gap-2 mt-5">

                <button
                  onClick={() => handleEditGuest(guest)}
                  className="flex-1 flex items-center justify-center gap-2 border border-blue-200 text-blue-600 hover:bg-blue-50 py-2 rounded-lg text-sm font-medium"
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteGuest(guest.id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 py-2 rounded-lg text-sm font-medium"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* EMPTY */}
      {!loading && filteredGuests.length === 0 && (

        <div className="bg-white rounded-2xl p-10 text-center">

          <UserRound
            size={40}
            className="mx-auto text-gray-300 mb-3"
          />

          <p className="text-gray-500">
            No guests found.
          </p>

        </div>

      )}

      {/* ADD / EDIT MODAL */}
      {showForm && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between px-6 py-4 border-b">

              <h2 className="text-xl font-bold text-gray-800">
                {editingGuest ? 'Edit Guest' : 'Add Guest'}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={22} />
              </button>

            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
            >

              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter guest name"
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* NIC */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  NIC
                </label>

                <input
                  type="text"
                  name="nic"
                  value={formData.nic}
                  onChange={handleChange}
                  placeholder="Enter NIC number"
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* TELEPHONE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telephone
                </label>

                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="0771234567"
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* ADDRESS */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Enter address"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 outline-none focus:border-blue-500 resize-none"
                />
              </div>

              {/* COMPANY */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name
                </label>

                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="Optional"
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* VEHICLE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vehicle Number
                </label>

                <input
                  type="text"
                  name="vehicleNo"
                  value={formData.vehicleNo}
                  onChange={handleChange}
                  placeholder="CAB-1234"
                  className="w-full h-11 px-3 rounded-lg border border-gray-200 outline-none focus:border-blue-500"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-lg font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium"
                >
                  {editingGuest ? 'Update Guest' : 'Save Guest'}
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