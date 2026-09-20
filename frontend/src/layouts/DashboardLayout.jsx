import { Outlet, NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BedDouble,
  Users,
  CalendarDays,
  LogIn,
  LogOut,
  BarChart3,
  Settings,
  UserCog,
} from 'lucide-react'

function DashboardLayout() {

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Rooms',
      path: '/rooms',
      icon: BedDouble,
    },
    {
      name: 'Guests',
      path: '/guests',
      icon: Users,
    },
    {
      name: 'Bookings',
      path: '/bookings',
      icon: CalendarDays,
    },
    {
      name: 'Check-in',
      path: '/check-in',
      icon: LogIn,
    },
    {
      name: 'Check-out',
      path: '/check-out',
      icon: LogOut,
    },
    {
      name: 'Reports',
      path: '/reports',
      icon: BarChart3,
    },
    {
      name: 'Users',
      path: '/users',
      icon: UserCog,
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: Settings,
    },
  ]

  return (
    <div className="min-h-screen bg-gray-100 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col">

        {/* Logo */}
        <div className="h-20 flex items-center justify-center border-b border-gray-200 px-5">

          <h1 className="text-xl font-bold text-blue-700">
            Kedalla
          </h1>

        </div>


        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">

          {menuItems.map((item) => {

            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                  }`
                }
              >

                <Icon size={19} />

                <span>
                  {item.name}
                </span>

              </NavLink>
            )

          })}

        </nav>


        {/* User */}
        <div className="p-4 border-t border-gray-200">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <UserCog size={20} />
            </div>

            <div>

              <p className="text-sm font-semibold text-gray-800">
                Owner
              </p>

              <p className="text-xs text-gray-400">
                Administrator
              </p>

            </div>

          </div>

        </div>

      </aside>


      {/* Main Area */}
      <main className="flex-1 min-w-0">

        {/* Topbar */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6">

          <div>

            <h2 className="text-xl font-bold text-gray-800">
              Kedalla Family Resort
            </h2>

            <p className="text-sm text-gray-400">
              Management Dashboard
            </p>

          </div>

          <div className="text-sm text-gray-500">
            Welcome, Owner
          </div>

        </header>


        {/* Page Content */}
        <section className="p-6">

          <Outlet />

        </section>

      </main>

    </div>
  )
}

export default DashboardLayout