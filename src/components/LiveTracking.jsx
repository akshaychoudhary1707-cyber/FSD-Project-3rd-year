import { useState } from 'react'
import {
  Gauge,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radio,
  Users,
} from 'lucide-react'
import { useTransport } from '../context/useTransport'
import StatusBadge from './StatusBadge'

function interpolatePoint(points, progress) {
  if (!points || points.length < 2) return { x: 50, y: 50 }
  const clamped = Math.max(0, Math.min(100, progress)) / 100
  const segments = points.length - 1
  const scaled = clamped * segments
  const index = Math.min(segments - 1, Math.floor(scaled))
  const localT = scaled - index
  const start = points[index]
  const end = points[index + 1]
  return {
    x: start.x + (end.x - start.x) * localT,
    y: start.y + (end.y - start.y) * localT,
  }
}

export default function LiveTracking() {
  const {
    vehicles,
    routes,
    isSimulationRunning,
    setIsSimulationRunning,
  } = useTransport()

  const activeFleet = vehicles.filter((v) => v.status !== 'Maintenance')
  const [routeFilter, setRouteFilter] = useState('All')
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    activeFleet[0]?.id || 'BUS-101'
  )

  const visibleVehicles = activeFleet.filter(
    (v) => routeFilter === 'All' || v.routeId === routeFilter
  )

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) || visibleVehicles[0]
  const selectedRoute = routes.find((r) => r.id === selectedVehicle?.routeId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Simulated Live Tracking
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Simulated GPS corridor telemetry showing En Route and Delayed units moving toward campus hubs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            className="rounded-xl bg-[#263345] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="All">All Corridors</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} - {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsSimulationRunning((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              isSimulationRunning
                ? 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                : 'bg-amber-500/20 border border-amber-500/40 text-amber-200 hover:bg-amber-500/30'
            }`}
          >
            {isSimulationRunning ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Pause Feed</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Resume Feed</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-[#263345] border border-slate-700/80 rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Radio
                className={`h-4 w-4 ${
                  isSimulationRunning
                    ? 'text-emerald-400 animate-pulse'
                    : 'text-slate-400'
                }`}
              />
              <span className="text-sm font-semibold text-white">
                Campus Corridor Radar Map
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                En Route / Active
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                Delayed
              </span>
            </div>
          </div>

          <div className="relative h-[420px] w-full rounded-2xl bg-[#0F172A] border border-slate-700/90 overflow-hidden">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
            >
              {routes.map((route) => {
                const pointsString = route.mapPath
                  .map((p) => `${p.x},${p.y}`)
                  .join(' ')
                const dimmed =
                  routeFilter !== 'All' && routeFilter !== route.id
                return (
                  <g key={route.id} opacity={dimmed ? 0.2 : 0.85}>
                    <polyline
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pointsString}
                    />
                    <polyline
                      fill="none"
                      stroke="#0D9488"
                      strokeWidth="0.7"
                      strokeDasharray="1.8 1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pointsString}
                    />
                    <circle
                      cx={route.mapPath[0].x}
                      cy={route.mapPath[0].y}
                      r="1.3"
                      fill="#94A3B8"
                    />
                  </g>
                )
              })}
            </svg>

            {routes.map((route) => {
              const dimmed = routeFilter !== 'All' && routeFilter !== route.id
              return (
                <div
                  key={`label-${route.id}`}
                  style={{
                    left: `${route.mapPath[0].x}%`,
                    top: `${route.mapPath[0].y}%`,
                    opacity: dimmed ? 0.3 : 1,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-6 pointer-events-none"
                >
                  <span className="rounded-md bg-[#1E293B]/90 border border-slate-700 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 whitespace-nowrap">
                    {route.id} • {route.pickupHubs[0]}
                  </span>
                </div>
              )
            })}

            <div
              style={{ left: '76%', top: '48%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col items-center"
            >
              <div className="h-8 w-8 rounded-full bg-[#0D9488]/25 border-2 border-[#14B8A6] flex items-center justify-center shadow-lg">
                <MapPin className="h-4 w-4 text-[#14B8A6]" />
              </div>
              <span className="mt-1 rounded-md bg-[#1E293B] border border-teal-500/40 px-2 py-0.5 text-[10px] font-semibold text-teal-200 whitespace-nowrap">
                Central Campus Hub
              </span>
            </div>

            {visibleVehicles.map((vehicle) => {
              const route = routes.find((r) => r.id === vehicle.routeId)
              const pos = interpolatePoint(route?.mapPath, vehicle.progress)
              const isSelected = selectedVehicle?.id === vehicle.id
              const isDelayed = vehicle.status === 'Delayed'

              return (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-700 cursor-pointer group ${
                    isSelected ? 'z-30 scale-110' : 'z-20 hover:scale-110'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-mono font-bold shadow-lg border ${
                      isDelayed
                        ? 'bg-rose-600 text-white border-rose-300'
                        : 'bg-emerald-600 text-white border-emerald-300'
                    } ${isSelected ? 'ring-2 ring-white' : ''}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isDelayed ? 'bg-rose-200 animate-ping' : 'bg-white'
                      }`}
                    />
                    <span>{vehicle.id}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-5">
          {selectedVehicle && (
            <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                    Selected Telemetry
                  </span>
                  <h3 className="text-xl font-bold text-white font-mono mt-0.5">
                    {selectedVehicle.id}
                  </h3>
                </div>
                <StatusBadge status={selectedVehicle.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5 text-[#14B8A6]" />
                    Current Speed
                  </span>
                  <p className="text-base font-bold text-white mt-1">
                    {selectedVehicle.speedKmh} km/h
                  </p>
                </div>

                <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#14B8A6]" />
                    Passenger Load
                  </span>
                  <p className="text-base font-bold text-white mt-1">
                    {selectedVehicle.occupancy} / {selectedVehicle.capacity}
                  </p>
                </div>

                <div className="col-span-2 rounded-xl bg-[#1E293B] border border-slate-700/80 p-3">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Navigation className="h-3.5 w-3.5 text-[#14B8A6]" />
                    Corridor Progress
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-white font-semibold">
                      {selectedRoute?.name || selectedVehicle.routeId}
                    </span>
                    <span className="font-mono text-teal-300">
                      {selectedVehicle.progress}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        selectedVehicle.status === 'Delayed'
                          ? 'bg-rose-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: `${selectedVehicle.progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Driver: {selectedVehicle.driverName} • Drop-off:{' '}
                    {selectedRoute?.dropOff}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">
                Active Fleet Feed ({visibleVehicles.length})
              </h3>
              <span className="text-xs text-slate-400">Click to focus</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {visibleVehicles.map((vehicle) => (
                <button
                  key={vehicle.id}
                  type="button"
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`w-full text-left flex items-center justify-between rounded-xl px-3.5 py-2.5 border transition cursor-pointer ${
                    selectedVehicle?.id === vehicle.id
                      ? 'bg-[#0D9488]/20 border-[#14B8A6]'
                      : 'bg-[#1E293B] border-slate-700/70 hover:border-slate-500'
                  }`}
                >
                  <div>
                    <p className="text-xs font-mono font-bold text-white">
                      {vehicle.id}{' '}
                      <span className="font-sans font-normal text-slate-400">
                        • {vehicle.routeId}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {vehicle.driverName} • {vehicle.progress}% complete
                    </p>
                  </div>
                  <StatusBadge status={vehicle.status} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-base font-semibold text-white">
              Route Performance Overview
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              On-time punctuality score (%) by transport corridor
            </p>
          </div>
          <span className="text-xs text-slate-400">Live schedule metrics</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-end h-48 pt-4">
          {routes.map((route) => (
            <div key={route.id} className="flex flex-col items-center h-full">
              <span className="text-xs font-bold text-white mb-1.5">
                {route.onTimeRate}%
              </span>
              <div className="w-full max-w-[44px] flex-1 bg-[#1E293B] rounded-t-xl flex items-end overflow-hidden border border-slate-700/80">
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    route.onTimeRate >= 90
                      ? 'bg-[#0D9488]'
                      : route.onTimeRate >= 82
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  }`}
                  style={{ height: `${route.onTimeRate}%` }}
                />
              </div>
              <span className="mt-2 text-xs font-mono font-semibold text-slate-200">
                {route.id}
              </span>
              <span className="text-[11px] text-slate-400 text-center truncate w-full">
                {route.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
