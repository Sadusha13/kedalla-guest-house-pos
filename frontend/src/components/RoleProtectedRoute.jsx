import { useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { Loader2, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck } from 'lucide-react'

function RoleProtectedRoute({ allowedRoles }) {
  const navigate = useNavigate()
  const { user, loading, isAuthenticated, adminUnlocked, unlockAdmin } = useAuth()
  const { t } = useLanguage()

  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <Loader2 className="animate-spin text-blue-500" size={36} />
      </div>
    )
  }

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/access-denied" replace />
  }

  if (allowedRoles.includes('OWNER') && !adminUnlocked) {
    const handleUnlock = async (e) => {
      e.preventDefault()
      setError('')

      if (!password.trim()) {
        setError(
          t(
            'කරුණාකර පරිපාලක මුරපදය ඇතුළත් කරන්න.',
            'Please enter the admin password.'
          )
        )
        return
      }

      setVerifying(true)
      const result = await unlockAdmin(password)
      setVerifying(false)

      if (!result.success) {
        setError(
          t('ඇතුළත් කළ මුරපදය වැරදිය.', 'Incorrect password.')
        )
      } else {
        setPassword('')
      }
    }

    return (
      <div className="flex min-h-[65vh] items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200/90 bg-white shadow-lg overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-900 px-7 py-5 text-white">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Lock size={22} />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {t('කළමනාකරණය සහ පරිපාලනය', 'Management & Admin')}
                </h2>
                <p className="text-sm text-slate-300 mt-0.5">
                  {t(
                    'මෙම අංශයට පිවිසීමට හිමිකරුගේ මුරපදය ඇතුළත් කරන්න',
                    'Enter owner password to access this section'
                  )}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="space-y-5 p-7">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-base font-semibold text-slate-700">
                {t('පරිපාලක මුරපදය', 'Admin Password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t(
                    'හිමිකරුගේ මුරපදය ඇතුළත් කරන්න',
                    'Enter owner password'
                  )}
                  autoFocus
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3.5 pr-12 text-base outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={
                    showPassword
                      ? t('මුරපදය සඟවන්න', 'Hide password')
                      : t('මුරපදය පෙන්වන්න', 'Show password')
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft size={17} />
                {t('ආපසු', 'Back')}
              </button>

              <button
                type="submit"
                disabled={verifying}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {verifying ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {t('පරීක්ෂා කරමින්...', 'Verifying...')}
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    {t('විවෘත කරන්න', 'Unlock Section')}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return <Outlet />
}

export default RoleProtectedRoute
