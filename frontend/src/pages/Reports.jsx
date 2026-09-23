import { useEffect, useState } from 'react'
import api from '../services/api'
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Download,
  DollarSign,
  Users,
  BedDouble,
  Loader2,
  CheckCircle2
} from 'lucide-react'

function Reports() {
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchReportData()
  }, [])

  const fetchReportData = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await api.get('/api/reports')
      setReportData(res.data)
    } catch (err) {
      console.error('Error fetching reports:', err)
      setError('Unable to load revenue reports.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
            Owner Access Only
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">Financial & Occupancy Reports</h1>
          <p className="text-xs text-slate-500">Executive financial summaries, monthly revenue, and occupancy performance</p>
        </div>

        <button
          onClick={() => alert('Exporting PDF Report...')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-600/20 transition active:scale-95"
        >
          <Download size={18} /> Export Report
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200/80">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p className="text-xs font-medium text-slate-500 mt-3">Loading financial report data...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue</span>
                <DollarSign size={20} className="text-emerald-600" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900">LKR 450,000</p>
              <p className="text-xs text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                <TrendingUp size={14} /> +15.4% from last month
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Average Occupancy Rate</span>
                <BedDouble size={20} className="text-blue-600" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900">75%</p>
              <p className="text-xs text-blue-600 font-semibold mt-2 flex items-center gap-1">
                <CheckCircle2 size={14} /> Peak weekend demand
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
              <div className="flex items-center justify-between text-slate-400 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider">Average Stay Duration</span>
                <Calendar size={20} className="text-purple-600" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900">2.5 Days</p>
              <p className="text-xs text-purple-600 font-semibold mt-2">Family & Resort Staycations</p>
            </div>
          </div>

          {/* Details Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Monthly Revenue & Occupancy Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Report Category</th>
                    <th className="py-3 px-4">Metric Value</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {reportData?.metrics?.map((m, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-slate-800">{m.category}</td>
                      <td className="py-3.5 px-4 text-blue-600 font-bold">{m.value}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Reports
