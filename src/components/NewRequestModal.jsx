import { useState } from 'react'
import { PlusCircle, X } from 'lucide-react'
import { useTransport } from '../context/useTransport'

export default function NewRequestModal({ isOpen, onClose }) {
  const { routes, addRequest } = useTransport()
  const firstRoute = routes[0]

  const [requesterName, setRequesterName] = useState('')
  const [role, setRole] = useState('Student')
  const [department, setDepartment] = useState('')
  const [routeId, setRouteId] = useState(firstRoute?.id || 'R-01')
  const [pickupHub, setPickupHub] = useState(firstRoute?.pickupHubs[0] || '')
  const [seatsRequested, setSeatsRequested] = useState(1)
  const [priority, setPriority] = useState('Normal')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')

  if (!isOpen) return null

  const activeRoute = routes.find((r) => r.id === routeId) || firstRoute

  const handleRouteChange = (newRouteId) => {
    setRouteId(newRouteId)
    const found = routes.find((r) => r.id === newRouteId)
    if (found && found.pickupHubs.length > 0) {
      setPickupHub(found.pickupHubs[0])
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!requesterName.trim()) {
      setFormError('Please enter the employee or student name.')
      return
    }
    addRequest({
      requesterName,
      role,
      department,
      routeId,
      pickupHub,
      seatsRequested,
      priority,
      notes,
    })
    setRequesterName('')
    setDepartment('')
    setSeatsRequested(1)
    setPriority('Normal')
    setNotes('')
    setFormError('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#263345] border border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/80 bg-[#1E293B]">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="h-5 w-5 text-[#14B8A6]" />
            <h3 className="text-base font-semibold text-white">
              New Allocation Request
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Passenger Name
              </label>
              <input
                type="text"
                value={requesterName}
                onChange={(e) => {
                  setRequesterName(e.target.value)
                  setFormError('')
                }}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
              >
                <option value="Student">Student</option>
                <option value="Employee">Employee</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Department / Batch
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. B.Tech CSE / Admin"
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Seats Needed
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={seatsRequested}
                onChange={(e) => setSeatsRequested(e.target.value)}
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Route Corridor
              </label>
              <select
                value={routeId}
                onChange={(e) => handleRouteChange(e.target.value)}
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
              >
                {routes.map((route) => (
                  <option key={route.id} value={route.id}>
                    {route.id} - {route.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Pickup Hub
              </label>
              <select
                value={pickupHub}
                onChange={(e) => setPickupHub(e.target.value)}
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
              >
                {activeRoute?.pickupHubs.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#0D9488]"
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 px-3.5 py-2 flex flex-col justify-center">
              <span className="text-[11px] text-slate-400">Drop-Off & Shift</span>
              <span className="text-xs font-medium text-slate-200 truncate">
                {activeRoute?.dropOff} • {activeRoute?.shiftTiming}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Trip Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional pickup instructions or equipment details..."
              className="w-full rounded-xl bg-[#1E293B] border border-slate-600 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0D9488] hover:bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white shadow-md cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
