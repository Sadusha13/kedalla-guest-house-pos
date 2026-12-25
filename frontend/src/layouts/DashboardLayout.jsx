import { useState } from 'react'
import {
  Outlet,
  NavLink,
  useLocation,
} from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import logo from '../assets/kedalla-logo.svg'

import {
  LayoutDashboard,
  BedDouble,
  Users,
  CalendarDays,
  LogIn,
  LogOut,
  Menu,
  X,
  User,
  ChevronRight,
  BarChart3,
  UserCog,
  Settings,
  ShieldCheck,
  Lock,
  Unlock,
  Languages,
} from 'lucide-react'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()

  const { user, adminUnlocked, lockAdmin } = useAuth()
  const { language, setLanguage, t } = useLanguage()

  const isOwner = user?.role === 'OWNER'

  const navGroups = [
    {
      group: t('ප්‍රධාන මෙනුව', 'MAIN MENU'),
      key: 'main',

      items: [
        {
          name: t('මුල් පිටුව', 'Dashboard'),
          path: '/dashboard',
          icon: LayoutDashboard,
        },
        {
          name: t('කාමර කළමනාකරණය', 'Rooms Management'),
          path: '/rooms',
          icon: BedDouble,
        },
        {
          name: t('අමුත්තන්ගේ නාමාවලිය', 'Guest Directory'),
          path: '/guests',
          icon: Users,
        },
      ],
    },

    {
      group: t('පිළිගැනීමේ අංශය (POS)', 'FRONT DESK POS'),
      key: 'frontdesk',

      items: [
        {
          name: t('වෙන්කිරීම්', 'Reservations & Bookings'),
          path: '/bookings',
          icon: CalendarDays,
        },
        {
          name: t('පැමිණීම් (Check-In)', 'Check-In Desk'),
          path: '/check-in',
          icon: LogIn,
          badge: t('පැමිණීම්', 'Arrivals'),
        },
        {
          name: t('පිටවීම් (Check-Out)', 'Check-Out & Billing'),
          path: '/check-out',
          icon: LogOut,
          badge: t('පිටවීම්', 'Departures'),
        },
      ],
    },

    ...(isOwner
      ? [
          {
            group: t('කළමනාකරණය සහ පරිපාලනය', 'MANAGEMENT & ADMIN'),
            key: 'admin',

            items: [
              {
                name: t('වාර්තා සහ විශ්ලේෂණ', 'Reports & Analytics'),
                path: '/reports',
                icon: BarChart3,
                ownerOnly: true,
              },
              {
                name: t('පරිශීලක කළමනාකරණය', 'User Management'),
                path: '/users',
                icon: UserCog,
                ownerOnly: true,
              },
              {
                name: t('පද්ධති සැකසුම්', 'System Settings'),
                path: '/settings',
                icon: Settings,
                ownerOnly: true,
              },
            ],
          },
        ]
      : []),
  ]

  const getPageDetails = () => {
    switch (location.pathname) {
      case '/dashboard':
        return {
          title: t('මුල් පිටුව', 'Dashboard'),
          subtitle: t(
            'නව අමුත්තෙකු එක් කර කාමර වෙන්කිරීම සිදු කරන්න',
            'Add a guest profile and create a room reservation'
          ),
        }

      case '/rooms':
        return {
          title: t('කාමර කළමනාකරණය', 'Rooms Management'),
          subtitle: t(
            'කාමර තොරතුරු සහ පිරිසිදු කිරීමේ තත්ත්වය කළමනාකරණය කරන්න',
            'Manage room inventory and housekeeping availability'
          ),
        }

      case '/guests':
        return {
          title: t('අමුත්තන්ගේ නාමාවලිය', 'Guest Directory'),
          subtitle: t(
            'ලියාපදිංචි අමුත්තන්ගේ තොරතුරු, දුරකථන සහ වාහන විස්තර',
            'Registered guest profiles, contact records, and history'
          ),
        }

      case '/bookings':
        return {
          title: t('වෙන්කිරීම් සහ නවාතැන්', 'Reservations & Stays'),
          subtitle: t(
            'කාමර වෙන්කිරීම් සෑදීම, යාවත්කාලීන කිරීම සහ නිරීක්ෂණය',
            'Create, update, and track guest room bookings'
          ),
        }

      case '/check-in':
        return {
          title: t('අමුත්තන් පැමිණීම් (Check-In)', 'Guest Check-In'),
          subtitle: t(
            'පැමිණෙන අමුත්තන් ඇතුළත් කිරීම සහ කාමර යතුරු භාරදීම',
            'Process guest arrivals, room assignments, and key handover'
          ),
        }

      case '/check-out':
        return {
          title: t('අමුත්තන් පිටවීම් (Check-Out)', 'Guest Check-Out'),
          subtitle: t(
            'පිටවන අමුත්තන්ගේ කටයුතු අවසන් කර කාමර නිදහස් කිරීම',
            'Process guest departures and clear rooms'
          ),
        }

      case '/reports':
        return {
          title: t('වාර්තා සහ විශ්ලේෂණ', 'Reports & Analytics'),
          subtitle: t(
            'ආදායම්, කාමර භාවිතය, වෙන්කිරීම් සහ අමුත්තන්ගේ වාර්තා',
            'Operational reports, earnings, occupancy, and guest statistics'
          ),
        }

      case '/users':
        return {
          title: t('පරිශීලක කළමනාකරණය', 'User Management'),
          subtitle: t(
            'පද්ධති පරිශීලකයන්, මුරපද සහ අවසර කළමනාකරණය',
            'Manage system users, staff credentials, and active permissions'
          ),
        }

      case '/settings':
        return {
          title: t('පද්ධති සැකසුම්', 'System Settings'),
          subtitle: t(
            'නිකේතන තොරතුරු, පැමිණීම්/පිටවීම් වේලාවන් සහ සැකසුම්',
            'Configure resort parameters, check-in schedules, and system preferences'
          ),
        }

      default:
        return {
          title: t('කැදැල්ල POS', 'Kedalla POS'),
          subtitle: t(
            'කළමනාකරණ සහ වෙන්කිරීම් පද්ධතිය',
            'Management & Reservation System'
          ),
        }
    }
  }

  const currentPage = getPageDetails()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row lg:h-screen lg:overflow-hidden font-sans text-slate-800">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          h-screen w-80
          bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white
          border-r border-slate-800/80
          flex flex-col
          transform
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          transition-transform duration-300 ease-in-out
          shadow-2xl lg:shadow-none
        `}
      >
        <div className="h-20 shrink-0 px-6 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 p-1.5 backdrop-blur-md border border-white/15 flex items-center justify-center">
              <img
                src={logo}
                alt={t('කැදැල්ල', 'Kedalla')}
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h1 className="font-bold text-lg tracking-wide text-white flex items-center gap-2">
                {t('කැදැල්ල', 'Kedalla')}
                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-semibold border border-blue-500/30">
                  POS
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                {t('ගෙස්ට් හවුස් පද්ධතිය', 'Family Resort POS')}
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label={t('මෙනුව වසන්න', 'Close menu')}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto scrollbar-none p-4">
          {navGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-5 last:mb-0">
              <div className="mb-2.5 px-3 text-xs font-bold tracking-wide text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  {group.key === 'admin' &&
                    (adminUnlocked ? (
                      <Unlock size={13} className="text-emerald-400" />
                    ) : (
                      <Lock size={13} className="text-amber-400" />
                    ))}
                  {group.group}
                </span>

                {group.key === 'admin' && adminUnlocked && (
                  <button
                    type="button"
                    onClick={lockAdmin}
                    className="rounded-md px-2 py-0.5 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                    title={t(
                      'කළමනාකරණ අංශය අගුළු දමන්න',
                      'Lock Management & Admin section'
                    )}
                  >
                    {t('අගුළු දමන්න', 'Lock')}
                  </button>
                )}
              </div>

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) => `
                        flex items-center justify-between
                        px-3.5 py-3
                        rounded-xl
                        text-[15px] font-medium
                        transition-all duration-200
                        group
                        ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/50 ring-1 ring-blue-400/30 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          size={19}
                          className="shrink-0 transition-transform group-hover:scale-110"
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      {item.ownerOnly ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                          {!adminUnlocked && <Lock size={11} />}
                          {t('හිමිකරු', 'Owner')}
                        </span>
                      ) : item.badge ? (
                        <span className="shrink-0 text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
                          {item.badge}
                        </span>
                      ) : (
                        <ChevronRight
                          size={14}
                          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-slate-800/80 bg-slate-950/50 p-4">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`
                  w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md
                  ${
                    isOwner
                      ? 'bg-gradient-to-tr from-amber-500 to-orange-500'
                      : 'bg-gradient-to-tr from-blue-600 to-indigo-500'
                  }
                `}
              >
                {user?.username ? (
                  user.username.charAt(0).toUpperCase()
                ) : (
                  <User size={18} />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-white capitalize truncate">
                  {user?.username || t('පරිශීලක', 'User')}
                </p>
                <p className="text-xs text-slate-400 font-medium">
                  {isOwner
                    ? t('හිමිකරු (සම්පූර්ණ ප්‍රවේශය)', 'Owner (Full Access)')
                    : t('කාර්ය මණ්ඩලය', 'Staff (Operational)')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex min-h-0 flex-col lg:ml-80 lg:h-screen lg:overflow-y-auto">
        <header className="min-h-20 shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 py-3 sm:px-8 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-slate-200"
              aria-label={t('මෙනුව විවෘත කරන්න', 'Open menu')}
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight truncate">
                {currentPage.title}
              </h2>
              <p className="text-sm text-slate-500 hidden sm:block mt-0.5 truncate">
                {currentPage.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Language Switcher (සිංහල / English) */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1 shadow-xs"
              role="group"
              aria-label={t('භාෂාව තෝරන්න', 'Select language')}
            >
              <span className="hidden sm:inline-flex items-center pl-2 pr-1 text-slate-500">
                <Languages size={16} />
              </span>
              <button
                type="button"
                onClick={() => setLanguage('si')}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  language === 'si'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                සිංහල
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  language === 'en'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t('පද්ධතිය සක්‍රීයයි', 'System Online')}</span>
            </div>

            <div
              className={`
                hidden sm:flex px-3.5 py-2 rounded-xl border text-sm font-bold items-center gap-2
                ${
                  isOwner
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-blue-50 text-blue-800 border-blue-200'
                }
              `}
            >
              <ShieldCheck size={17} />
              <span>
                {isOwner
                  ? t('හිමිකරු', 'Owner')
                  : t('කාර්ය මණ්ඩලය', 'Staff')}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50/70">
          <div className="w-full max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
