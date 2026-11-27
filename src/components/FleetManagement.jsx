import { useState } from 'react'
import { Bus, Plus, Search, Wrench, X } from 'lucide-react'
import { useTransport } from '../context/useTransport'
import StatusBadge from './StatusBadge'

export default function FleetManagement() {
  const {
    vehicles,
    routes,
    addVehicle,
    toggleMaintenance,
    updateVehicleStatus,
  } = useTransport()

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [isAddOpen, setIsAddOpen] = useState(false)

  const [vehicleId, setVehicleId] = useState('')
  const [vehicleType, setVehicleType] = useState('Bus')
  const [driverName, setDriverName] = useState('')
  const [routeId, setRouteId] = useState(routes[0]?.id || 'R-01')
  const [capacity, setCapacity] = useState(50)
  const [formError, setFormError] = useState('')

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.routeId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'All' || v.type === typeFilter
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const handleAddSubmit = (event) => {
    event.preventDefault()
    if (!vehicleId.trim() || !driverName.trim()) {
      setFormError('Vehicle ID and Driver Name are required.')
      return
    }
    const created = addVehicle({
      id: vehicleId,
      type: vehicleType,
      driverName,
      routeId,
      capacity,
    })
    if (created) {
      setVehicleId('')
      setDriverName('')
      setVehicleType('Bus')
      setCapacity(50)
      setFormError('')
      setIsAddOpen(false)
    } else {
      setFormError('A vehicle with that ID already exists.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Fleet Management
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Monitor vehicle capacities, driver assignments, and toggle maintenance windows.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Vehicle</span>
        </button>
      </div>

      <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Vehicle ID, Driver, or Route..."
            className="w-full rounded-xl bg-[#1E293B] border border-slate-600/80 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl bg-[#1E293B] border border-slate-600/80 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="All">All Types</option>
            <option value="Bus">Bus</option>
            <option value="Van">Van</option>
            <option value="Cab">Cab</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#1E293B] border border-slate-600/80 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="All">All Statuses</option>
            <option value="En Route">En Route</option>
            <option value="Active">Active</option>
            <option value="Delayed">Delayed</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      <div className="bg-[#263345] border border-slate-700/80 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#1E293B]/80 text-xs uppercase text-slate-300">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Vehicle ID</th>
                <th className="px-5 py-3.5 font-semibold">Type</th>
                <th className="px-5 py-3.5 font-semibold">Driver Name</th>
                <th className="px-5 py-3.5 font-semibold">Route</th>
                <th className="px-5 py-3.5 font-semibold">Occupancy / Capacity</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {filteredVehicles.map((vehicle) => {
                const loadPct =
                  vehicle.capacity > 0
                    ? Math.round((vehicle.occupancy / vehicle.capacity) * 100)
                    : 0
                const isMaintenance = vehicle.status === 'Maintenance'

                return (
                  <tr
                    key={vehicle.id}
                    className="hover:bg-slate-700/25 transition"
                  >
                    <td className="px-5 py-4 font-mono text-sm font-semibold text-white">
                      {vehicle.id}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200">
                        <Bus className="h-3.5 w-3.5 text-[#14B8A6]" />
                        {vehicle.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-100 font-medium">
                      {vehicle.driverName}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-teal-300">
                      {vehicle.routeId}
                    </td>
                    <td className="px-5 py-4 min-w-[170px]">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-white font-semibold">
                          {vehicle.occupancy} / {vehicle.capacity}
                        </span>
                        <span className="text-slate-400">{loadPct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#1E293B] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            loadPct >= 95
                              ? 'bg-rose-400'
                              : loadPct >= 80
                                ? 'bg-amber-400'
                                : 'bg-[#0D9488]'
                          }`}
                          style={{ width: `${loadPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={vehicle.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          aria-label={`Change status for ${vehicle.id}`}
                          value={vehicle.status}
                          onChange={(e) =>
                            updateVehicleStatus(vehicle.id, e.target.value)
                          }
                          className="rounded-lg bg-[#1E293B] border border-slate-600 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#0D9488]"
                        >
                          <option value="Active">Active</option>
                          <option value="En Route">En Route</option>
                          <option value="Delayed">Delayed</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => toggleMaintenance(vehicle.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                            isMaintenance
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                              : 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                          }`}
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          <span>
                            {isMaintenance ? 'Restore' : 'Maintenance'}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#263345] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-[#1E293B]">
              <h3 className="text-base font-semibold text-white">
                Add Fleet Vehicle
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/60 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Vehicle ID
                  </label>
                  <input
                    type="text"
                    value={vehicleId}
                    onChange={(e) => {
                      setVehicleId(e.target.value)
                      setFormError('')
                    }}
                    placeholder="e.g. BUS-114"
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => {
                      const nextType = e.target.value
                      setVehicleType(nextType)
                      setCapacity(
                        nextType === 'Bus' ? 50 : nextType === 'Van' ? 18 : 4
                      )
                    }}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  >
                    <option value="Bus">Bus</option>
                    <option value="Van">Van</option>
                    <option value="Cab">Cab</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Assigned Driver Name
                </label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => {
                    setDriverName(e.target.value)
                    setFormError('')
                  }}
                  placeholder="e.g. Mahesh Verma"
                  className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Assigned Route
                  </label>
                  <select
                    value={routeId}
                    onChange={(e) => setRouteId(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  >
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} - {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Seat Capacity
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="70"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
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
                  Add Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
