
import { useEffect, useState, useCallback } from 'react'
import { Save, RefreshCw, Settings as SettingsIcon } from 'lucide-react'
import api from '../services/api'

const initialSettings = {
  resortName: '',
  address: '',
  telephone: '',
  email: '',
  whatsapp: '',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  maxGuests: 10,
  bookingPrefix: 'BK',
  systemName: '',
  systemActive: true,
}

function Settings() {
  const [form, setForm] = useState(initialSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadSettings = useCallback(async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.get('/api/settings')
      const data = response.data

      setForm({
        ...initialSettings,
        ...data,
        address: data.address ?? '',
        telephone: data.telephone ?? '',
        email: data.email ?? '',
        whatsapp: data.whatsapp ?? '',
        checkInTime: data.checkInTime?.slice(0, 5) || '14:00',
        checkOutTime: data.checkOutTime?.slice(0, 5) || '12:00',
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load settings. Please check your connection and login.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? checked
          : name === 'maxGuests'
            ? value === '' ? '' : Number(value)
            : value,
    }))

    setSuccess('')
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        ...form,
        resortName: form.resortName.trim(),
        systemName: form.systemName.trim(),
        bookingPrefix: form.bookingPrefix.trim().toUpperCase(),
        maxGuests: Number(form.maxGuests),
        checkInTime: `${form.checkInTime}:00`,
        checkOutTime: `${form.checkOutTime}:00`,
      }

      const response = await api.put('/api/settings', payload)
      const data = response.data

      setForm({
        ...initialSettings,
        ...data,
        address: data.address ?? '',
        telephone: data.telephone ?? '',
        email: data.email ?? '',
        whatsapp: data.whatsapp ?? '',
        checkInTime: data.checkInTime?.slice(0, 5) || '14:00',
        checkOutTime: data.checkOutTime?.slice(0, 5) || '12:00',
      })

      setSuccess('Settings saved successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to save settings. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'

  const labelClass = 'text-sm font-medium text-gray-700'

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-gray-500">
        <RefreshCw size={20} className="animate-spin" />
        Loading settings...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
          <SettingsIcon size={25} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            System Settings
          </h1>
          <p className="text-sm text-gray-500">
            Manage resort information and system preferences.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Resort Information
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              Resort Name *
              <input
                className={inputClass}
                name="resortName"
                value={form.resortName}
                onChange={handleChange}
                required
                maxLength={150}
              />
            </label>

            <label className={labelClass}>
              Telephone Number
              <input
                className={inputClass}
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
                type="tel"
              />
            </label>

            <label className={labelClass}>
              Email Address
              <input
                className={inputClass}
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
              />
            </label>

            <label className={labelClass}>
              WhatsApp Number
              <input
                className={inputClass}
                name="whatsapp"
                value={form.whatsapp}
                onChange={handleChange}
                type="tel"
              />
            </label>

            <label className={`${labelClass} md:col-span-2`}>
              Resort Address
              <textarea
                className={inputClass}
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Booking Preferences
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              Default Check-in Time *
              <input
                className={inputClass}
                name="checkInTime"
                value={form.checkInTime}
                onChange={handleChange}
                type="time"
                required
              />
            </label>

            <label className={labelClass}>
              Default Check-out Time *
              <input
                className={inputClass}
                name="checkOutTime"
                value={form.checkOutTime}
                onChange={handleChange}
                type="time"
                required
              />
            </label>

            <label className={labelClass}>
              Maximum Guests *
              <input
                className={inputClass}
                name="maxGuests"
                value={form.maxGuests}
                onChange={handleChange}
                type="number"
                min="1"
                max="100"
                required
              />
            </label>

            <label className={labelClass}>
              Booking Number Prefix *
              <input
                className={inputClass}
                name="bookingPrefix"
                value={form.bookingPrefix}
                onChange={handleChange}
                required
                maxLength={10}
              />
            </label>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            These preferences are stored in the database. Existing booking
            numbers and booking workflows will not automatically change
            just because these settings are updated.
          </p>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            System Preferences
          </h2>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="systemActive"
              checked={Boolean(form.systemActive)}
              onChange={handleChange}
              className="mt-1 h-4 w-4 accent-emerald-600"
            />

            <span>
              <span className="block text-sm font-medium text-gray-900">
                System Active
              </span>
              <span className="mt-1 block text-sm text-gray-500">
                Indicates whether the system is marked as active in settings.
                This switch does not yet disable logins or block system access.
              </span>
            </span>
          </label>

          <label className={`${labelClass} mt-5 block`}>
            System Name *
            <input
              className={inputClass}
              name="systemName"
              value={form.systemName}
              onChange={handleChange}
              required
              maxLength={150}
            />
          </label>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={loadSettings}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Reset Changes
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Settings
