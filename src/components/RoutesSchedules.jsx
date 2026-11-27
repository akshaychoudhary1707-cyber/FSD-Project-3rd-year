import { useState } from 'react'
import { Bus, Clock, MapPin, Navigation, Plus, Route, X } from 'lucide-react'
import { useTransport } from '../context/useTransport'
import StatusBadge from './StatusBadge'

export default function RoutesSchedules() {
  const { routes, vehicles, addRoute } = useTransport()
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [pickupHubs, setPickupHubs] = useState('')
  const [dropOff, setDropOff] = useState('Main Academic Block')
  const [shiftTiming, setShiftTiming] = useState('08:30 AM - 09:30 AM')
  const [distanceKm, setDistanceKm] = useState(16)
  const [estimatedMinutes, setEstimatedMinutes] = useState(35)
  const [formError, setFormError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!name.trim() || !pickupHubs.trim()) {
      setFormError('Route name and at least one pickup hub are required.')
      return
    }
    addRoute({
      name,
      pickupHubs,
      dropOff,
      shiftTiming,
      distanceKm,
      estimatedMinutes,
    })
    setName('')
    setPickupHubs('')
    setFormError('')
    setIsAddOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Routes & Schedules
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Active transit corridors, pickup hubs, shift timings, and assigned vehicles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Route</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {routes.map((route) => {
          const assignedVehicles = vehicles.filter((v) => v.routeId === route.id)
          const activeUnits = assignedVehicles.filter(
            (v) => v.status !== 'Maintenance'
          )
          const hasDelay = assignedVehicles.some((v) => v.status === 'Delayed')

          return (
            <div
              key={route.id}
              className="bg-[#263345] border border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center shrink-0">
                      <Route className="h-5 w-5 text-[#14B8A6]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-teal-300 bg-[#1E293B] px-2 py-0.5 rounded-md border border-slate-700">
                          {route.id}
                        </span>
                        <h3 className="text-base font-bold text-white">
                          {route.name}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {route.shiftTiming} • {route.distanceKm} km (~
                        {route.estimatedMinutes} mins)
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={hasDelay ? 'Delayed' : 'Active'} />
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#1E293B] border border-slate-700/70 p-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#14B8A6]" />
                      Pickup Hubs
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {route.pickupHubs.map((hub) => (
                        <span
                          key={hub}
                          className="rounded-lg bg-[#263345] border border-slate-600/70 px-2.5 py-1 text-xs text-slate-200"
                        >
                          {hub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                      <Navigation className="h-3 w-3 text-emerald-400" />
                      Drop-Off Destination
                    </span>
                    <p className="mt-2 text-sm font-semibold text-white">
                      {route.dropOff}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      On-time score: {route.onTimeRate}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-700/70">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">
                    Active Vehicle Assignments ({activeUnits.length})
                  </span>
                  <span className="text-slate-400">
                    {assignedVehicles.length} total assigned
                  </span>
                </div>

                {assignedVehicles.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    No vehicles assigned to this corridor yet.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {assignedVehicles.map((v) => (
                      <div
                        key={v.id}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1E293B] border border-slate-700 px-3 py-1.5 text-xs"
                      >
                        <Bus className="h-3.5 w-3.5 text-[#14B8A6]" />
                        <span className="font-mono font-semibold text-white">
                          {v.id}
                        </span>
                        <span className="text-slate-400">
                          ({v.occupancy}/{v.capacity})
                        </span>
                        <span
                          className={`h-2 w-2 rounded-full ${
                            v.status === 'Delayed' || v.status === 'Maintenance'
                              ? 'bg-rose-400'
                              : 'bg-emerald-400'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#263345] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-[#1E293B]">
              <h3 className="text-base font-semibold text-white">
                Create New Route
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/60 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Route Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setFormError('')
                  }}
                  placeholder="e.g. Airport Ring Shuttle"
                  className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Pickup Hubs (comma-separated)
                </label>
                <input
                  type="text"
                  value={pickupHubs}
                  onChange={(e) => {
                    setPickupHubs(e.target.value)
                    setFormError('')
                  }}
                  placeholder="e.g. Terminal 2, Aero Plaza, Ring Gate"
                  className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Drop-Off Point
                  </label>
                  <input
                    type="text"
                    value={dropOff}
                    onChange={(e) => setDropOff(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Shift Timing
                  </label>
                  <input
                    type="text"
                    value={shiftTiming}
                    onChange={(e) => setShiftTiming(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Distance (km)
                  </label>
                  <input
                    type="number"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
