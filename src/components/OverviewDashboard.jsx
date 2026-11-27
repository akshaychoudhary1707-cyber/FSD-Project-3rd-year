import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Bus,
  CheckCircle2,
  Clock,
  Info,
  Plus,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { useTransport } from '../context/useTransport'
import StatusBadge from './StatusBadge'

export default function OverviewDashboard({ onOpenNewRequest }) {
  const {
    vehicles,
    requests,
    alerts,
    drivers,
    routes,
    setActiveTab,
    autoAllocateAll,
  } = useTransport()

  const totalVehicles = vehicles.length
  const activeVehicles = vehicles.filter((v) => v.status !== 'Maintenance').length
  const activePercentage =
    totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0

  const pendingRequests = requests.filter((r) => r.status === 'Pending')
  const passengersInTransit = vehicles.reduce(
    (sum, v) => (v.status !== 'Maintenance' ? sum + v.occupancy : sum),
    0
  )
  const delayedCount = vehicles.filter((v) => v.status === 'Delayed').length
  const totalCapacity = vehicles.reduce(
    (sum, v) => (v.status !== 'Maintenance' ? sum + v.capacity : sum),
    0
  )
  const utilizationRate =
    totalCapacity > 0 ? Math.round((passengersInTransit / totalCapacity) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Allocation Overview
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Real-time fleet capacity, pending dispatch queues, and route health.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {pendingRequests.length > 0 && (
            <button
              type="button"
              onClick={autoAllocateAll}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 hover:bg-teal-500/25 px-4 py-2.5 text-sm font-semibold text-teal-200 transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-teal-300" />
              <span>Quick Auto-Allocate</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewRequest}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Allocation Request</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Total Vehicles Active
            </span>
            <div className="h-9 w-9 rounded-xl bg-teal-500/15 flex items-center justify-center">
              <Bus className="h-5 w-5 text-[#14B8A6]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {activeVehicles}/{totalVehicles}
            </span>
            <span className="text-xs font-medium text-emerald-400">
              {activePercentage}% online
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[#1E293B] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0D9488] transition-all duration-500"
              style={{ width: `${activePercentage}%` }}
            />
          </div>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Pending Requests
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-400" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {pendingRequests.length}
            </span>
            <span className="text-xs font-medium text-amber-300">
              Awaiting dispatch
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('allocation')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#14B8A6] hover:text-teal-300 cursor-pointer"
          >
            <span>Open Allocation Hub</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Passengers in Transit
            </span>
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 flex items-center justify-center">
              <Users className="h-5 w-5 text-sky-400" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">
              {passengersInTransit}
            </span>
            <span className="text-xs font-medium text-slate-300">
              of {totalCapacity} seats
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-300">
            Fleet load factor: <span className="text-white font-semibold">{utilizationRate}%</span>
          </p>
        </div>

        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              System Health
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <Activity className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-2xl font-bold text-white">Operational</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="mt-3 text-xs text-slate-300">
            {delayedCount > 0 ? (
              <span className="text-rose-300 font-medium">
                {delayedCount} route unit(s) reporting minor delay
              </span>
            ) : (
              <span className="text-emerald-300">All corridors running on time</span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-[#263345] border border-slate-700/80 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-700/80 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Recent Allocation Queue
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Latest employee and student transport requests
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('allocation')}
                className="text-xs font-semibold text-[#14B8A6] hover:text-teal-300 cursor-pointer"
              >
                Manage All
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#1E293B]/80 text-xs uppercase text-slate-300">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Request</th>
                    <th className="px-5 py-3 font-semibold">Passenger</th>
                    <th className="px-5 py-3 font-semibold">Pickup Hub</th>
                    <th className="px-5 py-3 font-semibold">Seats</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60">
                  {requests.slice(0, 6).map((req) => (
                    <tr
                      key={req.id}
                      className="hover:bg-slate-700/25 transition"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-200">
                        {req.id}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-white">
                          {req.requesterName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {req.role} • {req.department}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-200">
                        <p>{req.pickupHub}</p>
                        <p className="text-xs text-slate-400">{req.routeId}</p>
                      </td>
                      <td className="px-5 py-3.5 text-white font-semibold">
                        {req.seatsRequested}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge
                          status={
                            req.status === 'Allocated'
                              ? req.allocationType
                              : req.status
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Corridor Capacity Snapshot
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Active seat occupancy across scheduled shuttle routes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('routes')}
                className="text-xs font-semibold text-[#14B8A6] hover:text-teal-300 cursor-pointer"
              >
                View Routes
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {routes.map((route) => {
                const routeVehicles = vehicles.filter(
                  (v) => v.routeId === route.id && v.status !== 'Maintenance'
                )
                const occ = routeVehicles.reduce((s, v) => s + v.occupancy, 0)
                const cap = routeVehicles.reduce((s, v) => s + v.capacity, 0)
                const pct = cap > 0 ? Math.round((occ / cap) * 100) : 0

                return (
                  <div
                    key={route.id}
                    className="rounded-xl bg-[#1E293B] border border-slate-700/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        {route.name}
                      </span>
                      <span className="text-xs font-mono text-teal-300">
                        {route.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {routeVehicles.length} active unit(s) • {route.shiftTiming}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-slate-300">
                        {occ} / {cap} seats filled
                      </span>
                      <span className="font-semibold text-white">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct > 90
                            ? 'bg-amber-400'
                            : 'bg-[#0D9488]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#14B8A6]" />
                <h3 className="text-base font-semibold text-white">
                  Recent Alerts
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {alerts.length} updates
              </span>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl bg-[#1E293B] border border-slate-700/70 p-3.5 flex items-start gap-3"
                >
                  <div
                    className={`mt-0.5 rounded-lg p-1.5 shrink-0 ${
                      alert.type === 'delay'
                        ? 'bg-rose-500/15 text-rose-400'
                        : alert.type === 'warning'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-teal-500/15 text-[#14B8A6]'
                    }`}
                  >
                    {alert.type === 'delay' || alert.type === 'warning' ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <Info className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white truncate">
                        {alert.title}
                      </p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {alert.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#14B8A6]" />
                <h3 className="text-base font-semibold text-white">
                  Driver Availability
                </h3>
              </div>
              <span className="text-xs text-emerald-300 font-medium">
                {drivers.filter((d) => d.status === 'Available').length} standby
              </span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {drivers.slice(0, 8).map((driver) => (
                <div
                  key={driver.id}
                  className="flex items-center justify-between rounded-xl bg-[#1E293B] border border-slate-700/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {driver.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {driver.vehicleId} • {driver.id}
                    </p>
                  </div>
                  <StatusBadge status={driver.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
