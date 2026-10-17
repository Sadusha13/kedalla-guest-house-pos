import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  CreditCard,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react'

function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  const [loading, setLoading] = useState(true)
  const [operational, setOperational] = useState({
    totalRooms: 0,
    availableRooms: 0,
    reservedRooms: 0,
    occupiedRooms: 0,
    cleaningRooms: 0,
    maintenanceRooms: 0,
    todayBookings: 0,
    todayCheckIns: 0,
    todayCheckOuts: 0,
  })
  const [financial, setFinancial] = useState(null)

  const loadDashboardData = useCallback(async () => {
    setLoading(true)
    try {
      const operationalResponse = await api.get('/api/dashboard/operational').catch(() => null)
      if (operationalResponse?.data) {
        setOperational(operationalResponse.data)
      }

      if (isOwner) {
        const financialResponse = await api.get('/api/dashboard/financial').catch(() => null)
        if (financialResponse?.data) {
          setFinancial(financialResponse.data)
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }, [isOwner])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  const totalRooms = operational.totalRooms || 0
  const availableRooms = operational.availableRooms || 0
  const reservedRooms = operational.reservedRooms || 0
  const occupiedRooms = operational.occupiedRooms || 0
  const cleaningRooms = operational.cleaningRooms || 0
  const maintenanceRooms = operational.maintenanceRooms || 0
  const occupancyPercentage = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0

  const roomStatuses = [
    { label: 'Available', value: availableRooms, detail: 'Ready to sell', color: 'text-emerald-600', icon: CheckCircle2 },
    { label: 'Reserved', value: reservedRooms, detail: 'Awaiting check-in', color: 'text-amber-600', icon: CalendarDays },
    { label: 'Occupied', value: occupiedRooms, detail: 'Guest in room', color: 'text-blue-600', icon: Users },
    { label: 'Cleaning', value: cleaningRooms, detail: 'Housekeeping', color: 'text-amber-600', icon: Sparkles },
    { label: 'Maintenance', value: maintenanceRooms, detail: 'Out of order', color: 'text-rose-600', icon: Wrench },
  ]

  const quickActions = [
    { label: 'New reservation', detail: 'Create a guest stay', icon: CalendarDays, path: '/bookings', tone: 'bg-emerald-600 text-white hover:bg-emerald-700' },
    { label: 'Check in guest', detail: `${operational.todayCheckIns || 0} arrivals waiting`, icon: LogIn, path: '/check-in', tone: 'bg-slate-900 text-white hover:bg-slate-800' },
    { label: 'Check out guest', detail: `${operational.todayCheckOuts || 0} departures waiting`, icon: LogOut, path: '/check-out', tone: 'bg-white text-slate-800 border border-slate-200 hover:bg-slate-50' },
  ]

  return (
    <div className="space-y-6 pb-8">
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Operations overview
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Good morning, <span className="capitalize">{user?.username || 'there'}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isOwner ? "A clear view of today's revenue, rooms, and front desk workload." : 'Keep arrivals, departures, and room readiness moving smoothly.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={loadDashboardData} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50" title="Refresh dashboard">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button onClick={() => navigate('/bookings')} className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700">
            <Plus size={17} />
            New reservation
          </button>
        </div>
      </section>

      {isOwner && (
        <section className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Today's revenue" value={`LKR ${financial?.dailyRevenue?.toLocaleString() || '0'}`} detail="Booked room value" icon={CircleDollarSign} tone="emerald" />
          <MetricCard label="Payments processed" value={financial?.todayPayments || 0} detail="Checked-in and checked-out stays" icon={CreditCard} tone="blue" />
          <MetricCard label="Revenue to date" value={`LKR ${financial?.totalRevenue?.toLocaleString() || '0'}`} detail="Estimated portfolio total" icon={ShieldCheck} tone="amber" />
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Property pulse</p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">Room occupancy</h2>
              <p className="mt-1 text-sm text-slate-500">Live status across {totalRooms} rooms</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <BedDouble size={23} />
            </div>
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-bold tracking-tight text-slate-950">{occupancyPercentage}%</p>
              <p className="mt-1 text-sm text-slate-500">{occupiedRooms} of {totalRooms} rooms occupied</p>
            </div>
            <button onClick={() => navigate('/rooms')} className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
              Open rooms <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${occupancyPercentage}%` }} />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {roomStatuses.map(({ label, value, detail, color, icon: Icon }) => (
              <div key={label} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <div className={`flex items-center gap-1.5 ${color}`}>
                  <Icon size={14} />
                  <span className="text-[11px] font-bold uppercase tracking-wide">{label}</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Front desk queue</p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">Today at a glance</h2>
            </div>
            <Activity size={20} className="text-emerald-600" />
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            <QueueRow icon={CalendarDays} label="Reservations" value={operational.todayBookings || 0} detail="Total bookings" />
            <QueueRow icon={LogIn} label="Arrivals" value={operational.todayCheckIns || 0} detail="Need check-in" action="Process" onClick={() => navigate('/check-in')} />
            <QueueRow icon={LogOut} label="Departures" value={operational.todayCheckOuts || 0} detail="Need checkout" action="Process" onClick={() => navigate('/check-out')} />
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-800">
            <Clock3 size={15} />
            <span>System synced {loading ? 'now' : 'just now'}</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Quick actions</h2>
            <p className="text-sm text-slate-500">Common tasks for the front desk team</p>
          </div>
          <button onClick={() => navigate('/bookings')} className="hidden items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 sm:flex">
            View bookings <ChevronRight size={15} />
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {quickActions.map(({ label, detail, icon: Icon, path, tone }) => (
            <button key={label} onClick={() => navigate(path)} className={`flex items-center gap-4 rounded-xl px-4 py-4 text-left shadow-sm transition ${tone}`}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-0.5 block truncate text-xs opacity-75">{detail}</span>
              </span>
              <ArrowUpRight size={17} className="shrink-0 opacity-70" />
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function MetricCard({ label, value, detail, icon: Icon, tone }) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}><Icon size={18} /></span>
      </div>
      <p className="mt-4 truncate text-2xl font-bold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function QueueRow({ icon: Icon, label, value, detail, action, onClick }) {
  return (
    <div className="flex items-center gap-3 py-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><Icon size={17} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-500">{detail}</p>
      </div>
      <span className="text-xl font-bold text-slate-950">{value}</span>
      {action && <button onClick={onClick} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">{action}</button>}
    </div>
  )
}

export default Dashboard
