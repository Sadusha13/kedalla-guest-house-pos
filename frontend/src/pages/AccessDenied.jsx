import { useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

function AccessDenied() {
  const navigate = useNavigate()
  const { t } = useLanguage()

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-xl border border-slate-200/80 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-sm">
          <ShieldAlert size={36} />
        </div>

        <div>
          <span className="px-3.5 py-1 rounded-full bg-rose-50 text-rose-700 text-sm font-bold border border-rose-200 inline-flex items-center gap-1.5">
            <Lock size={14} /> {t('ප්‍රවේශය තහනම් (403)', 'HTTP 403 Forbidden')}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-3">
            {t('ප්‍රවේශය ප්‍රතික්ෂේප විය', 'Access Denied')}
          </h1>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            {t(
              'මෙම අංශය බැලීමට හෝ කළමනාකරණය කිරීමට ඔබට අවසර නොමැත. මෙම පිටුව හිමිකරු ගිණුම් සඳහා පමණක් සීමා වේ.',
              'You do not have permission to view or manage this section. This page and its APIs are restricted to Owner accounts.'
            )}
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition active:scale-95"
        >
          <ArrowLeft size={18} />{' '}
          {t('මුල් පිටුවට ආපසු යන්න', 'Back to Dashboard')}
        </button>
      </div>
    </div>
  )
}

export default AccessDenied
