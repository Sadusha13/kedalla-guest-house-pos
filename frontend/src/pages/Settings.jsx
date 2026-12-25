import { useEffect, useState, useCallback } from 'react'
import { Save, RefreshCw, Settings as SettingsIcon } from 'lucide-react'
import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'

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
  const { t } = useLanguage()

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
          t(
            'සැකසුම් පූරණය කිරීමට නොහැකි විය. කරුණාකර සම්බන්ධතාවය පරීක්ෂා කරන්න.',
            'Unable to load settings. Please check your connection.'
          )
      )
    } finally {
      setLoading(false)
    }
  }, [t])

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
            ? value === ''
              ? ''
              : Number(value)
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

      setSuccess(
        t('සැකසුම් සාර්ථකව සුරකින ලදී.', 'Settings saved successfully.')
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
          t(
            'සැකසුම් සුරැකීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.',
            'Failed to save settings. Please try again.'
          )
      )
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'

  const labelClass = 'text-base font-semibold text-gray-700'

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-gray-500">
        <RefreshCw size={20} className="animate-spin" />
        {t('සැකසුම් පූරණය වෙමින් පවතී...', 'Loading settings...')}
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
            {t('පද්ධති සැකසුම්', 'System Settings')}
          </h1>
          <p className="text-sm text-gray-500">
            {t(
              'නිකේතන තොරතුරු සහ පද්ධති සැකසුම් කළමනාකරණය කරන්න.',
              'Manage resort information and system preferences.'
            )}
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
            {t('නිකේතන තොරතුරු', 'Resort Information')}
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              {t('නිකේතනයේ නම *', 'Resort Name *')}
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
              {t('දුරකථන අංකය', 'Telephone Number')}
              <input
                className={inputClass}
                name="telephone"
                value={form.telephone}
                onChange={handleChange}
                type="tel"
              />
            </label>

            <label className={labelClass}>
              {t('විද්‍යුත් තැපෑල (Email)', 'Email Address')}
              <input
                className={inputClass}
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
              />
            </label>

            <label className={labelClass}>
              {t('WhatsApp අංකය', 'WhatsApp Number')}
              <input
                className={inputClass}
                name="whatsapp"
                value={form.whatsapp}
                onChange={handleChange}
                type="tel"
              />
            </label>

            <label className={`${labelClass} md:col-span-2`}>
              {t('නිකේතනයේ ලිපිනය', 'Resort Address')}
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
            {t('වෙන්කිරීම් සැකසුම්', 'Booking Preferences')}
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className={labelClass}>
              {t('පැමිණීමේ වේලාව (Check-in) *', 'Default Check-in Time *')}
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
              {t('පිටවීමේ වේලාව (Check-out) *', 'Default Check-out Time *')}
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
              {t('උපරිම අමුත්තන් ගණන *', 'Maximum Guests *')}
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
              {t('වෙන්කිරීම් අංක උපසර්ගය *', 'Booking Number Prefix *')}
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

          <p className="mt-4 text-sm text-gray-500">
            {t(
              'මෙම සැකසුම් දත්ත සමුදායේ සුරැකේ. මෙම සැකසුම් යාවත්කාලීන කිරීමෙන් දැනටමත් පවතින වෙන්කිරීම් අංක ස්වයංක්‍රීයව වෙනස් නොවේ.',
              'These preferences are stored in the database. Existing booking numbers will not automatically change when updated.'
            )}
          </p>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            {t('පද්ධති මනාපයන්', 'System Preferences')}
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
                {t('පද්ධතිය සක්‍රීයයි', 'System Active')}
              </span>
              <span className="mt-1 block text-sm text-gray-500">
                {t(
                  'සැකසුම් තුළ පද්ධතිය සක්‍රීය ලෙස සලකුණු කර ඇති බව පෙන්වයි.',
                  'Indicates whether the system is marked as active in settings.'
                )}
              </span>
            </span>
          </label>

          <label className={`${labelClass} mt-5 block`}>
            {t('පද්ධතියේ නම *', 'System Name *')}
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
            {t('වෙනස්කම් යළි සකසන්න', 'Reset Changes')}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Save size={17} />
            {saving
              ? t('සුරකිමින්...', 'Saving...')
              : t('සැකසුම් සුරකින්න', 'Save Settings')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Settings
