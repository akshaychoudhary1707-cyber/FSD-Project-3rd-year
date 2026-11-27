import { useState } from 'react'
import {
  CheckCircle2,
  Eye,
  GitBranch,
  RotateCcw,
  Sparkles,
  Truck,
  X,
} from 'lucide-react'
import { useTransport } from '../context/useTransport'
import StatusBadge from './StatusBadge'

const HUB_TABS = ['Pending Requests', 'Auto-Allocated', 'Manual Override']

export default function AllocationHub() {
  const {
    requests,
    vehicles,
    routes,
    autoAllocateAll,
    assignVehicleToRequest,
    unassignRequest,
  } = useTransport()

  const [subTab, setSubTab] = useState('Pending Requests')
  const [assignModalRequest, setAssignModalRequest] = useState(null)
  const [selectedVehicleId, setSelectedVehicleId] = useState('')
  const [detailsRequest, setDetailsRequest] = useState(null)

  const pendingList = requests.filter((r) => r.status === 'Pending')
  const autoAllocatedList = requests.filter(
    (r) => r.status === 'Allocated' && r.allocationType === 'Auto-Allocated'
  )
  const manualOverrideList = requests.filter(
    (r) => r.status === 'Allocated' && r.allocationType === 'Manual Override'
  )

  const currentList =
    subTab === 'Pending Requests'
      ? pendingList
      : subTab === 'Auto-Allocated'
        ? autoAllocatedList
        : manualOverrideList

  const openAssignModal = (request) => {
    const eligible = vehicles.filter((v) => {
      if (v.status === 'Maintenance') return false
      const adjustedOccupancy =
        request.assignedVehicleId === v.id
          ? v.occupancy - request.seatsRequested
          : v.occupancy
      return v.capacity - adjustedOccupancy >= request.seatsRequested
    })

    const preferred =
      eligible.find((v) => v.routeId === request.routeId) || eligible[0]

    setAssignModalRequest(request)
    setSelectedVehicleId(preferred ? preferred.id : '')
  }

  const handleConfirmAssign = (event) => {
    event.preventDefault()
    if (!assignModalRequest || !selectedVehicleId) return
    const ok = assignVehicleToRequest(
      assignModalRequest.id,
      selectedVehicleId,
      'Manual Override'
    )
    if (ok) {
      setAssignModalRequest(null)
      setSelectedVehicleId('')
    }
  }

  const getRouteName = (routeId) => {
    const found = routes.find((r) => r.id === routeId)
    return found ? found.name : routeId
  }

  const eligibleVehiclesForModal = assignModalRequest
    ? vehicles.filter((v) => {
        if (v.status === 'Maintenance') return false
        const adjustedOccupancy =
          assignModalRequest.assignedVehicleId === v.id
            ? v.occupancy - assignModalRequest.seatsRequested
            : v.occupancy
        return (
          v.capacity - adjustedOccupancy >= assignModalRequest.seatsRequested
        )
      })
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Allocation Hub
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Match passenger requests automatically by route & seat availability or override manually.
          </p>
        </div>

        <button
          type="button"
          onClick={autoAllocateAll}
          disabled={pendingList.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-950/40 transition cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>Auto-Allocate All ({pendingList.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-300 font-medium">Pending Queue</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">
              {pendingList.length}
            </p>
          </div>
          <StatusBadge status="Pending" />
        </div>
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-300 font-medium">Auto-Allocated</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">
              {autoAllocatedList.length}
            </p>
          </div>
          <StatusBadge status="Auto-Allocated" />
        </div>
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-300 font-medium">Manual Override</p>
            <p className="text-2xl font-bold text-sky-300 mt-1">
              {manualOverrideList.length}
            </p>
          </div>
          <StatusBadge status="Manual Override" />
        </div>
      </div>

      <div className="bg-[#263345] border border-slate-700/80 rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-6 pt-4 border-b border-slate-700/80 flex flex-wrap gap-2">
          {HUB_TABS.map((tab) => {
            const count =
              tab === 'Pending Requests'
                ? pendingList.length
                : tab === 'Auto-Allocated'
                  ? autoAllocatedList.length
                  : manualOverrideList.length
            const active = subTab === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSubTab(tab)}
                className={`px-4 py-2.5 text-sm font-semibold rounded-t-xl border-b-2 transition cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'border-[#14B8A6] text-white bg-[#1E293B]/60'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab}</span>
                <span className="rounded-full bg-slate-700/80 px-2 py-0.5 text-xs text-slate-200">
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {currentList.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
            <p className="text-base font-semibold text-white">
              No requests in {subTab}
            </p>
            <p className="text-sm text-slate-400 mt-1">
              {subTab === 'Pending Requests'
                ? 'All transport requests have been processed and assigned.'
                : 'Switch tabs or assign a vehicle to populate this view.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#1E293B]/80 text-xs uppercase text-slate-300">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">ID</th>
                  <th className="px-5 py-3.5 font-semibold">Requester</th>
                  <th className="px-5 py-3.5 font-semibold">Route & Pickup</th>
                  <th className="px-5 py-3.5 font-semibold">Seats</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Assignment</th>
                  <th className="px-5 py-3.5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {currentList.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-700/25 transition"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-slate-200">
                      {req.id}
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {req.requestedAt}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {req.requesterName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {req.role} • {req.department}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-100 font-medium">
                        {req.pickupHub}
                      </p>
                      <p className="text-xs text-slate-400">
                        {req.routeId} ({getRouteName(req.routeId)})
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-white">
                      {req.seatsRequested}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={req.priority} />
                    </td>
                    <td className="px-5 py-4">
                      {req.assignedVehicleId ? (
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-teal-300">
                            <Truck className="h-3.5 w-3.5" />
                            {req.assignedVehicleId}
                          </span>
                          <StatusBadge status={req.allocationType} />
                        </div>
                      ) : (
                        <StatusBadge status="Pending" />
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openAssignModal(req)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                          <span>
                            {req.status === 'Pending'
                              ? 'Assign Vehicle'
                              : 'Override'}
                          </span>
                        </button>

                        {req.status === 'Allocated' && (
                          <button
                            type="button"
                            onClick={() => unassignRequest(req.id)}
                            title="Return to Pending"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-600 hover:bg-slate-700/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setDetailsRequest(req)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-600 hover:bg-slate-700/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {assignModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#263345] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-[#1E293B]">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Assign Vehicle — {assignModalRequest.id}
                </h3>
                <p className="text-xs text-slate-400">
                  {assignModalRequest.requesterName} • Needs{' '}
                  {assignModalRequest.seatsRequested} seat(s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalRequest(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/60 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmAssign} className="p-6 space-y-4">
              <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3.5 text-xs space-y-1">
                <p className="text-slate-300">
                  Pickup Hub:{' '}
                  <span className="text-white font-semibold">
                    {assignModalRequest.pickupHub}
                  </span>
                </p>
                <p className="text-slate-300">
                  Preferred Route:{' '}
                  <span className="text-teal-300 font-semibold">
                    {assignModalRequest.routeId} ({getRouteName(assignModalRequest.routeId)})
                  </span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Select Available Vehicle
                </label>
                {eligibleVehiclesForModal.length === 0 ? (
                  <p className="text-sm text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl p-3">
                    No active vehicles currently have enough free seats.
                  </p>
                ) : (
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#0D9488]"
                  >
                    {eligibleVehiclesForModal.map((v) => {
                      const free = v.capacity - v.occupancy
                      const routeTag =
                        v.routeId === assignModalRequest.routeId
                          ? '★ Route Match'
                          : v.routeId
                      return (
                        <option key={v.id} value={v.id}>
                          {v.id} ({v.type}) • {routeTag} • {free} free seats
                        </option>
                      )
                    })}
                  </select>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalRequest(null)}
                  className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedVehicleId}
                  className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailsRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#263345] border border-slate-700 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-[#1E293B]">
              <h3 className="text-base font-semibold text-white">
                Request Details — {detailsRequest.id}
              </h3>
              <button
                type="button"
                onClick={() => setDetailsRequest(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/60 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-white">
                    {detailsRequest.requesterName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {detailsRequest.role} • {detailsRequest.department}
                  </p>
                </div>
                <StatusBadge
                  status={
                    detailsRequest.status === 'Allocated'
                      ? detailsRequest.allocationType
                      : detailsRequest.status
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Route Corridor</span>
                  <span className="text-white font-semibold mt-0.5 block">
                    {detailsRequest.routeId} • {getRouteName(detailsRequest.routeId)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Shift Window</span>
                  <span className="text-white font-semibold mt-0.5 block">
                    {detailsRequest.shiftTiming}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Pickup Hub</span>
                  <span className="text-white font-semibold mt-0.5 block">
                    {detailsRequest.pickupHub}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Drop-Off Point</span>
                  <span className="text-white font-semibold mt-0.5 block">
                    {detailsRequest.dropOff}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Seats Requested</span>
                  <span className="text-white font-semibold mt-0.5 block">
                    {detailsRequest.seatsRequested} seat(s)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Assigned Vehicle</span>
                  <span className="text-teal-300 font-mono font-semibold mt-0.5 block">
                    {detailsRequest.assignedVehicleId || 'Unassigned'}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400 mb-1">
                  Dispatch Notes
                </p>
                <p className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-3 text-xs text-slate-200 leading-relaxed">
                  {detailsRequest.notes}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setDetailsRequest(null)}
                  className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
