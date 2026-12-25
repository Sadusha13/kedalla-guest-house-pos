import { useEffect, useState, useCallback } from 'react'
import {
  UserPlus,
  Search,
  Edit,
  Trash2,
  KeyRound,
  Power,
  X,
  ShieldCheck,
  UserCog,
} from 'lucide-react'

import api from '../services/api'
import { useLanguage } from '../context/LanguageContext'

function Users() {
  const { t, locale, getRoleLabel } = useLanguage()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')

  const [search, setSearch] = useState('')

  const [showUserModal, setShowUserModal] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)

  const [editingUser, setEditingUser] = useState(null)
  const [passwordUser, setPasswordUser] = useState(null)

  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'STAFF',
  })

  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/api/users')
      setUsers(response.data)
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.message ||
          t('පරිශීලකයන් පූරණය කිරීමට නොහැකි විය.', 'Failed to load users.')
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const openAddModal = () => {
    setEditingUser(null)
    setForm({
      username: '',
      password: '',
      role: 'STAFF',
    })
    setShowUserModal(true)
    setModalError('')
  }

  const openEditModal = (user) => {
    setEditingUser(user)
    setForm({
      username: user.username,
      password: '',
      role: user.role,
    })
    setShowUserModal(true)
    setModalError('')
  }

  const closeUserModal = () => {
    setShowUserModal(false)
    setEditingUser(null)
    setModalError('')
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSaveUser = async (e) => {
    e.preventDefault()

    if (!form.username.trim()) {
      setModalError(t('පරිශීලක නම අත්‍යවශ්‍ය වේ.', 'Username is required.'))
      return
    }

    if (!editingUser && !form.password) {
      setModalError(t('මුරපදය අත්‍යවශ්‍ය වේ.', 'Password is required.'))
      return
    }

    try {
      setSaving(true)
      setModalError('')

      if (editingUser) {
        await api.put(`/api/users/${editingUser.id}`, {
          username: form.username.trim(),
          role: form.role,
        })
      } else {
        await api.post('/api/users', {
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        })
      }

      await loadUsers()
      closeUserModal()
    } catch (err) {
      console.error(err)
      setModalError(
        err.response?.data?.message ||
          t('පරිශීලකයා සුරැකීමට නොහැකි විය.', 'Failed to save user.')
      )
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (user) => {
    const actionLabel = user.active
      ? t('අක්‍රිය', 'deactivate')
      : t('සක්‍රිය', 'activate')

    const confirmed = window.confirm(
      t(
        `"${user.username}" ${actionLabel} කිරීමට ඔබට විශ්වාසද?`,
        `Are you sure you want to ${actionLabel} "${user.username}"?`
      )
    )
    if (!confirmed) return

    try {
      setError('')
      await api.put(`/api/users/${user.id}/toggle-status`)
      await loadUsers()
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.message ||
          t(
            `පරිශීලකයා ${actionLabel} කිරීමට නොහැකි විය.`,
            `Failed to ${actionLabel} user.`
          )
      )
    }
  }

  const openPasswordModal = (user) => {
    setPasswordUser(user)
    setNewPassword('')
    setShowPasswordModal(true)
    setModalError('')
  }

  const closePasswordModal = () => {
    setShowPasswordModal(false)
    setPasswordUser(null)
    setNewPassword('')
    setModalError('')
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()

    if (!newPassword) {
      setModalError(t('නව මුරපදය අත්‍යවශ්‍ය වේ.', 'New password is required.'))
      return
    }

    if (newPassword.length < 6) {
      setModalError(
        t(
          'මුරපදය අවම වශයෙන් අක්ෂර 6 කින් සමන්විත විය යුතුය.',
          'Password must contain at least 6 characters.'
        )
      )
      return
    }

    try {
      setSaving(true)
      setModalError('')

      await api.put(`/api/users/${passwordUser.id}/password`, {
        newPassword,
      })

      closePasswordModal()
      window.alert(
        t('මුරපදය සාර්ථකව වෙනස් කරන ලදී.', 'Password changed successfully.')
      )
    } catch (err) {
      console.error(err)
      setModalError(
        err.response?.data?.message ||
          t('මුරපදය වෙනස් කිරීමට නොහැකි විය.', 'Failed to change password.')
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      t(
        `"${user.username}" මකා දැමීමට ඔබට විශ්වාසද?`,
        `Are you sure you want to delete "${user.username}"?`
      )
    )
    if (!confirmed) return

    try {
      setError('')
      await api.delete(`/api/users/${user.id}`)
      await loadUsers()
    } catch (err) {
      console.error(err)
      setError(
        err.response?.data?.message ||
          t('පරිශීලකයා මකා දැමීමට නොහැකි විය.', 'Failed to delete user.')
      )
    }
  }

  const filteredUsers = users.filter((user) => {
    const value = search.trim().toLowerCase()
    if (!value) return true

    return (
      user.username.toLowerCase().includes(value) ||
      user.role.toLowerCase().includes(value)
    )
  })

  const ownerCount = users.filter((user) => user.role === 'OWNER').length
  const staffCount = users.filter((user) => user.role === 'STAFF').length
  const activeCount = users.filter((user) => user.active).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {t('පරිශීලක කළමනාකරණය', 'User Management')}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t(
              'පද්ධති පරිශීලකයන්, භූමිකාවන් සහ ගිණුම් ප්‍රවේශයන් කළමනාකරණය කරන්න.',
              'Manage system users, roles and account access.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <UserPlus size={18} />
          {t('පරිශීලකයෙකු එක් කරන්න', 'Add User')}
        </button>
      </div>

      {error && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                {t('මුළු පරිශීලකයන්', 'Total Users')}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {users.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
              <UserCog size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                {t('හිමිකරුවන්', 'Owners')}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {ownerCount}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <ShieldCheck size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                {t('කාර්ය මණ්ඩලය', 'Staff')}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {staffCount}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <UserCog size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">
                {t('සක්‍රීය පරිශීලකයන්', 'Active Users')}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {activeCount}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Power size={22} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              'පරිශීලක නම හෝ භූමිකාව සොයන්න...',
              'Search username or role...'
            )}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="text-sm text-slate-500">
              {t('පරිශීලකයන් පූරණය වෙමින් පවතී...', 'Loading users...')}
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-6 text-center">
            <UserCog size={40} className="text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">
              {t('පරිශීලකයන් හමු නොවීය', 'No users found')}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {t(
                'වෙනත් සෙවුමක් උත්සාහ කරන්න හෝ නව පරිශීලකයෙකු සාදන්න.',
                'Try a different search or create a new user.'
              )}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    {t('පරිශීලකයා', 'User')}
                  </th>
                  <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    {t('භූමිකාව', 'Role')}
                  </th>
                  <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    {t('තත්ත්වය', 'Status')}
                  </th>
                  <th className="px-5 py-4 text-sm font-semibold text-slate-600">
                    {t('සෑදූ දිනය', 'Created')}
                  </th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-600">
                    {t('ක්‍රියා', 'Actions')}
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-700">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {user.username}
                          </p>
                          <p className="text-xs text-slate-500">
                            {t('අංකය:', 'User ID:')} {user.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          user.role === 'OWNER'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          user.active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {user.active
                          ? t('සක්‍රීයයි', 'Active')
                          : t('අක්‍රීයයි', 'Inactive')}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString(locale)
                        : '-'}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          title={t('පරිශීලකයා සංස්කරණය කරන්න', 'Edit user')}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openPasswordModal(user)}
                          title={t('මුරපදය වෙනස් කරන්න', 'Change password')}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                          <KeyRound size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user)}
                          title={
                            user.active
                              ? t('පරිශීලකයා අක්‍රිය කරන්න', 'Deactivate user')
                              : t('පරිශීලකයා සක්‍රිය කරන්න', 'Activate user')
                          }
                          className={`rounded-lg border p-2 transition ${
                            user.active
                              ? 'border-amber-200 text-amber-600 hover:bg-amber-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          title={t('පරිශීලකයා මකන්න', 'Delete user')}
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingUser
                    ? t('පරිශීලකයා සංස්කරණය කරන්න', 'Edit User')
                    : t('නව පරිශීලකයෙකු එක් කරන්න', 'Add User')}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingUser
                    ? t(
                        'පරිශීලක නම සහ භූමිකාව යාවත්කාලීන කරන්න.',
                        'Update username and role.'
                      )
                    : t(
                        'නව පද්ධති පරිශීලකයෙකු සාදන්න.',
                        'Create a new system user.'
                      )}
                </p>
              </div>

              <button
                type="button"
                onClick={closeUserModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-5 p-6">
              {modalError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {modalError}
                </div>
              )}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {t('පරිශීලක නම', 'Username')}
                </label>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-400"
                  placeholder={t(
                    'පරිශීලක නම ඇතුළත් කරන්න',
                    'Enter username'
                  )}
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {t('මුරපදය', 'Password')}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-400"
                    placeholder={t('මුරපදය ඇතුළත් කරන්න', 'Enter password')}
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    {t(
                      'අවම වශයෙන් අක්ෂර 6 ක් තිබිය යුතුය.',
                      'Minimum 6 characters.'
                    )}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {t('භූමිකාව', 'Role')}
                </label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-400"
                >
                  <option value="STAFF">{getRoleLabel('STAFF')}</option>
                  <option value="OWNER">{getRoleLabel('OWNER')}</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeUserModal}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t('අවලංගු කරන්න', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? t('සුරකිමින්...', 'Saving...')
                    : editingUser
                      ? t('යාවත්කාලීන කරන්න', 'Update User')
                      : t('පරිශීලකයා සාදන්න', 'Create User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPasswordModal && passwordUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t('මුරපදය වෙනස් කරන්න', 'Change Password')}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {t(
                    `${passwordUser.username} සඳහා නව මුරපදය`,
                    `Change password for ${passwordUser.username}`
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={closePasswordModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-5 p-6">
              {modalError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {modalError}
                </div>
              )}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {t('නව මුරපදය', 'New Password')}
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-400"
                  placeholder={t(
                    'නව මුරපදය ඇතුළත් කරන්න',
                    'Enter new password'
                  )}
                />
                <p className="mt-1 text-xs text-slate-400">
                  {t(
                    'අවම වශයෙන් අක්ෂර 6 ක් තිබිය යුතුය.',
                    'Minimum 6 characters.'
                  )}
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {t('අවලංගු කරන්න', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? t('වෙනස් කරමින්...', 'Changing...')
                    : t('මුරපදය වෙනස් කරන්න', 'Change Password')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Users
