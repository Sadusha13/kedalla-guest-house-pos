import { useState } from 'react'
import {
  Outlet,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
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
} from 'lucide-react'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const { user, logout } = useAuth()

  const isOwner = user?.role === 'OWNER'

  // =========================================================
  // NAVIGATION GROUPS
  // =========================================================

  const navGroups = [
    {
      group: 'MAIN MENU',

      items: [
        {
          name: 'Dashboard',
          path: '/dashboard',
          icon: LayoutDashboard,
        },

        {
          name: 'Rooms Management',
          path: '/rooms',
          icon: BedDouble,
        },

        {
          name: 'Guest Directory',
          path: '/guests',
          icon: Users,
        },
      ],
    },

    {
      group: 'FRONT DESK POS',

      items: [
        {
          name: 'Reservations & Bookings',
          path: '/bookings',
          icon: CalendarDays,
        },

        {
          name: 'Check-In Desk',
          path: '/check-in',
          icon: LogIn,
          badge: 'Arrivals',
        },

        {
          name: 'Check-Out & Billing',
          path: '/check-out',
          icon: LogOut,
          badge: 'Departures',
        },
      ],
    },

    // =======================================================
    // OWNER ONLY
    // =======================================================

    ...(isOwner
      ? [
          {
            group: 'MANAGEMENT & ADMIN',

            items: [
              {
                name: 'Reports & Analytics',
                path: '/reports',
                icon: BarChart3,
                ownerOnly: true,
              },

              {
                name: 'User Management',
                path: '/users',
                icon: UserCog,
                ownerOnly: true,
              },

              {
                name: 'System Settings',
                path: '/settings',
                icon: Settings,
                ownerOnly: true,
              },
            ],
          },
        ]
      : []),
  ]

  // =========================================================
  // PAGE DETAILS
  // =========================================================

  const getPageDetails = () => {
    switch (location.pathname) {
      case '/dashboard':
        return {
          title: 'Dashboard',
          subtitle:
            'Real-time occupancy & resort performance metrics',
        }

      case '/rooms':
        return {
          title: 'Rooms & Rates',
          subtitle:
            'Manage room inventory, pricing, and housekeeping statuses',
        }

      case '/guests':
        return {
          title: 'Guest Directory',
          subtitle:
            'Registered guest profiles, contact records, and history',
        }

      case '/bookings':
        return {
          title: 'Reservations & Stays',
          subtitle:
            'Create, update, and track guest room bookings',
        }

      case '/check-in':
        return {
          title: 'Guest Check-In',
          subtitle:
            'Process guest arrivals, room assignments, and key handover',
        }

      case '/check-out':
        return {
          title: 'Guest Check-Out',
          subtitle:
            'Process guest departures and clear rooms',
        }

      case '/reports':
        return {
          title: 'Reports & Analytics',
          subtitle:
            'Operational reports, occupancy, bookings, and guest statistics',
        }

      case '/users':
        return {
          title: 'User Management',
          subtitle:
            'Manage system users, staff credentials, and active permissions',
        }

      case '/settings':
        return {
          title: 'System Settings',
          subtitle:
            'Configure resort parameters, check-in schedules, and currencies',
        }

      default:
        return {
          title: 'Kedalla POS',
          subtitle:
            'Management & Reservation System',
        }
    }
  }

  const currentPage = getPageDetails()

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row lg:h-screen lg:overflow-hidden font-sans text-slate-800">

      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          h-screen w-72
          bg-slate-900 text-white
          flex flex-col
          transform
          ${
            sidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          }
          lg:translate-x-0
          transition-transform duration-300 ease-in-out
          shadow-2xl lg:shadow-none
        `}
      >

        {/* =================================================
            BRAND HEADER
        ================================================== */}

        <div className="h-20 shrink-0 px-6 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/40">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-white/10 p-1.5 backdrop-blur-md border border-white/15 flex items-center justify-center">

              <img
                src={logo}
                alt="Kedalla"
                className="w-full h-full object-contain"
              />

            </div>

            <div>

              <h1 className="font-bold text-base tracking-wide text-white flex items-center gap-1.5">

                Kedalla

                <span className="text-xs px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-semibold border border-blue-500/30">
                  POS
                </span>

              </h1>

              <p className="text-xs text-slate-400 font-medium">
                Family Resort POS
              </p>

            </div>

          </div>

          {/* Mobile close button */}

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

        </div>

        {/* =================================================
            NAVIGATION
        ================================================== */}

        <nav className="min-h-0 flex-1 overflow-y-auto scrollbar-none p-4">

          {navGroups.map((group, groupIndex) => (

            <div
              key={groupIndex}
              className="mb-5 last:mb-0"
            >

              {/* Group title */}

              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 flex items-center justify-between">

                <span>
                  {group.group}
                </span>

              </p>

              {/* Group items */}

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
                        px-3 py-2.5
                        rounded-xl
                        text-sm font-medium
                        transition-all duration-200
                        group

                        ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }
                      `}
                    >

                      {/* Left side */}

                      <div className="flex items-center gap-3">

                        <Icon
                          size={19}
                          className="transition-transform group-hover:scale-110"
                        />

                        <span>
                          {item.name}
                        </span>

                      </div>

                      {/* Right side */}

                      {item.ownerOnly ? (

                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                          Owner
                        </span>

                      ) : item.badge ? (

                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/20">
                          {item.badge}
                        </span>

                      ) : (

                        <ChevronRight
                          size={14}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        />

                      )}

                    </NavLink>
                  )
                })}

              </div>

            </div>

          ))}

        </nav>

        {/* =================================================
            SIDEBAR FOOTER
        ================================================== */}

        <div className="shrink-0 border-t border-slate-800/80 bg-slate-950/50 p-4">

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50">

            {/* User information */}

            <div className="flex items-center gap-3 min-w-0">

              <div
                className={`
                  w-9 h-9
                  shrink-0
                  rounded-full
                  flex items-center justify-center
                  text-white
                  font-bold
                  text-sm
                  shadow-md

                  ${
                    isOwner
                      ? 'bg-gradient-to-tr from-amber-500 to-orange-500'
                      : 'bg-gradient-to-tr from-blue-600 to-indigo-500'
                  }
                `}
              >

                {user?.username ? (
                  user.username
                    .charAt(0)
                    .toUpperCase()
                ) : (
                  <User size={18} />
                )}

              </div>

              <div className="min-w-0">

                <p className="text-xs font-semibold text-white capitalize truncate">
                  {user?.username || 'User'}
                </p>

                <p className="text-[11px] text-slate-400 font-medium">
                  {isOwner
                    ? 'Owner (Full Access)'
                    : 'Staff (Operational)'}
                </p>

              </div>

            </div>

            {/* Logout */}

            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
            >
              <LogOut size={16} />
            </button>

          </div>

        </div>

      </aside>

      {/* =====================================================
          MAIN CONTENT WORKSPACE
      ====================================================== */}

      <div className="flex-1 min-w-0 flex min-h-0 flex-col lg:ml-72 lg:h-screen lg:overflow-y-auto">

        {/* =================================================
            TOP HEADER
        ================================================== */}

        <header className="h-20 shrink-0 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm">

          {/* Left */}

          <div className="flex items-center gap-4">

            {/* Mobile menu */}

            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 border border-slate-200"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            {/* Page title */}

            <div>

              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                {currentPage.title}
              </h2>

              <p className="text-xs text-slate-500 hidden sm:block">
                {currentPage.subtitle}
              </p>

            </div>

          </div>

          {/* Right */}

          <div className="flex items-center gap-3 sm:gap-4">

            {/* Live System Indicator */}

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">

              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />

              <span>
                Resort POS Online
              </span>

            </div>

            {/* Role Badge */}

            <div
              className={`
                px-3 py-1.5
                rounded-xl
                border
                text-xs
                font-bold
                flex items-center gap-1.5

                ${
                  isOwner
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-blue-50 text-blue-800 border-blue-200'
                }
              `}
            >

              <ShieldCheck size={15} />

              <span className="capitalize">
                {user?.username || 'User'} ({user?.role || 'STAFF'})
              </span>

            </div>

          </div>

        </header>

        {/* =================================================
            DYNAMIC ROUTE CONTENT
        ================================================== */}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-slate-50/70">

          <div className="max-w-7xl mx-auto">

            <Outlet />

          </div>

        </main>

      </div>

    </div>
  )
}

export default DashboardLayout