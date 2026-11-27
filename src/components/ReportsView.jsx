import { useState } from 'react'
import { BarChart3, CheckCircle2, Download, TrendingUp } from 'lucide-react'
import { useTransport } from '../context/useTransport'

export default function ReportsView() {
  const { routes, vehicles, requests } = useTransport()
  const [chartMetric, setChartMetric] = useState('onTimeRate')

  const totalSeats = vehicles.reduce(
    (sum, v) => (v.status !== 'Maintenance' ? sum + v.capacity : sum),
    0
  )
  const occupiedSeats = vehicles.reduce(
    (sum, v) => (v.status !== 'Maintenance' ? sum + v.occupancy : sum),
    0
  )
  const fleetUtilization =
    totalSeats > 0 ? Math.round((occupiedSeats / totalSeats) * 100) : 0

  const autoCount = requests.filter(
    (r) => r.allocationType === 'Auto-Allocated'
  ).length
  const manualCount = requests.filter(
    (r) => r.allocationType === 'Manual Override'
  ).length
  const pendingCount = requests.filter((r) => r.status === 'Pending').length

  const maxPassengers = Math.max(
    ...routes.map((r) => r.avgDailyPassengers),
    100
  )

  const handleDownloadCsv = () => {
    const header = 'Route ID,Route Name,Shift Timing,On-Time Rate (%),Avg Daily Passengers,Active Units'
    const rows = routes.map((route) => {
      const units = vehicles.filter(
        (v) => v.routeId === route.id && v.status !== 'Maintenance'
      ).length
      return `${route.id},"${route.name}","${route.shiftTiming}",${route.onTimeRate},${route.avgDailyPassengers},${units}`
    })
    const csvContent = [header, ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'logiflow-route-report.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Reports & Analytics
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Route punctuality benchmarks, seat efficiency, and allocation automation ratios.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Export Route CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Fleet Seat Utilization
            </span>
            <TrendingUp className="h-4 w-4 text-[#14B8A6]" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">
            {fleetUtilization}%
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {occupiedSeats} occupied out of {totalSeats} active seats
          </p>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Automation Share
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">
            {autoCount + manualCount > 0
              ? Math.round((autoCount / (autoCount + manualCount)) * 100)
              : 0}
            %
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {autoCount} auto-allocated vs {manualCount} manual overrides
          </p>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Avg Corridor Punctuality
            </span>
            <BarChart3 className="h-4 w-4 text-sky-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">
            {Math.round(
              routes.reduce((sum, r) => sum + r.onTimeRate, 0) / routes.length
            )}
            %
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Across {routes.length} active transit corridors
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-[#263345] border border-slate-700/80 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-semibold text-white">
                Route Performance Bar Chart
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Compare corridor on-time arrival performance or daily passenger volume
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-[#1E293B] p-1 border border-slate-700">
              <button
                type="button"
                onClick={() => setChartMetric('onTimeRate')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  chartMetric === 'onTimeRate'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                On-Time %
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('passengers')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  chartMetric === 'passengers'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Daily Passengers
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {routes.map((route) => {
              const value =
                chartMetric === 'onTimeRate'
                  ? route.onTimeRate
                  : route.avgDailyPassengers
              const widthPercent =
                chartMetric === 'onTimeRate'
                  ? route.onTimeRate
                  : Math.round((route.avgDailyPassengers / maxPassengers) * 100)

              return (
                <div key={route.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-teal-300">
                        {route.id}
                      </span>
                      <span className="font-medium text-white">
                        {route.name}
                      </span>
                    </div>
                    <span className="font-semibold text-white">
                      {chartMetric === 'onTimeRate'
                        ? `${value}%`
                        : `${value} passengers`}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#1E293B] border border-slate-700/70 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        chartMetric === 'onTimeRate'
                          ? route.onTimeRate >= 90
                            ? 'bg-emerald-500'
                            : route.onTimeRate >= 82
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          : 'bg-[#0D9488]'
                      }`}
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-white">
              Fleet & Queue Breakdown
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Distribution by vehicle category and allocation status
            </p>
          </div>

          <div className="space-y-3">
            {['Bus', 'Van', 'Cab'].map((category) => {
              const items = vehicles.filter((v) => v.type === category)
              const occ = items.reduce((s, v) => s + v.occupancy, 0)
              const cap = items.reduce((s, v) => s + v.capacity, 0)
              return (
                <div
                  key={category}
                  className="rounded-xl bg-[#1E293B] border border-slate-700/70 p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {category} Fleet
                    </p>
                    <p className="text-xs text-slate-400">
                      {items.length} vehicle(s) registered
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-teal-300">
                      {occ} / {cap}
                    </p>
                    <p className="text-[11px] text-slate-400">seats filled</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="pt-4 border-t border-slate-700/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Auto-Allocated Requests</span>
              <span className="font-semibold text-emerald-300">{autoCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Manual Override Requests</span>
              <span className="font-semibold text-sky-300">{manualCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Pending Queue</span>
              <span className="font-semibold text-amber-300">
                {pendingCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
