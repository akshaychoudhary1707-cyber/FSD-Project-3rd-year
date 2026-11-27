import { useEffect, useState } from 'react'
import {
  INITIAL_ALERTS,
  INITIAL_DRIVERS,
  INITIAL_REQUESTS,
  INITIAL_ROUTES,
  INITIAL_VEHICLES,
} from '../data/mockData'
import { TransportContext } from './useTransport'

export function TransportProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES)
  const [drivers] = useState(INITIAL_DRIVERS)
  const [routes, setRoutes] = useState(INITIAL_ROUTES)
  const [requests, setRequests] = useState(INITIAL_REQUESTS)
  const [alerts, setAlerts] = useState(INITIAL_ALERTS)
  const [isSimulationRunning, setIsSimulationRunning] = useState(true)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    const id = Date.now()
    setToast({ id, message, type })
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => {
      setToast(null)
    }, 3500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!isAuthenticated || !isSimulationRunning) return

    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((vehicle) => {
          if (vehicle.status === 'Maintenance') return vehicle
          const step = vehicle.status === 'Delayed' ? 2 : vehicle.status === 'En Route' ? 6 : 4
          const nextProgress = vehicle.progress + step
          return {
            ...vehicle,
            progress: nextProgress > 96 ? 8 : nextProgress,
          }
        })
      )
    }, 2000)

    return () => clearInterval(interval)
  }, [isAuthenticated, isSimulationRunning])

  const login = (username, password) => {
    if (username.trim() === 'admin' && password === '1234') {
      setIsAuthenticated(true)
      setActiveTab('overview')
      return { success: true }
    }
    return {
      success: false,
      error: 'Invalid username or password. Please enter "admin" and "1234".',
    }
  }

  const logout = () => {
    setIsAuthenticated(false)
    setActiveTab('overview')
    setToast(null)
  }

  const addAlert = (type, title, message) => {
    const newAlert = {
      id: `ALT-${Date.now()}`,
      type,
      title,
      message,
      time: 'Just now',
    }
    setAlerts((prev) => [newAlert, ...prev.slice(0, 9)])
  }

  const addRequest = (formData) => {
    const selectedRoute = routes.find((r) => r.id === formData.routeId)
    const nextNumber = 407 + requests.length
    const newRequest = {
      id: `REQ-${nextNumber}`,
      requesterName: formData.requesterName.trim(),
      role: formData.role,
      department: formData.department.trim() || 'General Operations',
      routeId: formData.routeId,
      pickupHub: formData.pickupHub,
      dropOff: selectedRoute ? selectedRoute.dropOff : 'Main Academic Block',
      shiftTiming: selectedRoute ? selectedRoute.shiftTiming : '08:00 AM - 09:00 AM',
      seatsRequested: Number(formData.seatsRequested) || 1,
      priority: formData.priority,
      status: 'Pending',
      allocationType: null,
      assignedVehicleId: null,
      requestedAt: 'Just now',
      notes: formData.notes.trim() || 'Submitted via LogiFlow Dispatch Portal.',
    }

    setRequests((prev) => [newRequest, ...prev])
    addAlert(
      'info',
      `New Request ${newRequest.id}`,
      `${newRequest.requesterName} requested ${newRequest.seatsRequested} seat(s) from ${newRequest.pickupHub}.`
    )
    showToast(`Allocation request ${newRequest.id} added to queue.`)
  }

  const assignVehicleToRequest = (requestId, vehicleId, mode = 'Manual Override') => {
    const targetRequest = requests.find((r) => r.id === requestId)
    const targetVehicle = vehicles.find((v) => v.id === vehicleId)

    if (!targetRequest || !targetVehicle) {
      showToast('Unable to locate request or vehicle.', 'error')
      return false
    }

    if (targetVehicle.status === 'Maintenance') {
      showToast(`${vehicleId} is currently in Maintenance.`, 'error')
      return false
    }

    const previousVehicleId = targetRequest.assignedVehicleId
    const isSameVehicle = previousVehicleId === vehicleId
    const effectiveOccupancy = isSameVehicle
      ? targetVehicle.occupancy - targetRequest.seatsRequested
      : targetVehicle.occupancy

    if (effectiveOccupancy + targetRequest.seatsRequested > targetVehicle.capacity) {
      showToast(`${vehicleId} does not have enough free seats.`, 'error')
      return false
    }

    setVehicles((prev) =>
      prev.map((vehicle) => {
        if (vehicle.id === previousVehicleId && !isSameVehicle) {
          return {
            ...vehicle,
            occupancy: Math.max(0, vehicle.occupancy - targetRequest.seatsRequested),
          }
        }
        if (vehicle.id === vehicleId) {
          const baseOccupancy = isSameVehicle
            ? vehicle.occupancy - targetRequest.seatsRequested
            : vehicle.occupancy
          return {
            ...vehicle,
            occupancy: baseOccupancy + targetRequest.seatsRequested,
            status: vehicle.status === 'Active' ? 'En Route' : vehicle.status,
          }
        }
        return vehicle
      })
    )

    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'Allocated',
              allocationType: mode,
              assignedVehicleId: vehicleId,
            }
          : req
      )
    )

    addAlert(
      'info',
      `${mode}: ${requestId}`,
      `Assigned ${targetRequest.seatsRequested} seat(s) for ${targetRequest.requesterName} to ${vehicleId}.`
    )
    showToast(`Assigned ${requestId} to ${vehicleId} (${mode}).`)
    return true
  }

  const autoAllocateAll = () => {
    const pendingRequests = requests.filter((r) => r.status === 'Pending')
    if (pendingRequests.length === 0) {
      showToast('No pending requests available to allocate.', 'warning')
      return
    }

    const sortedPending = [...pendingRequests].sort((a, b) => {
      if (a.priority === 'High' && b.priority !== 'High') return -1
      if (a.priority !== 'High' && b.priority === 'High') return 1
      return 0
    })

    const workingVehicles = vehicles.map((v) => ({ ...v }))
    const assignments = {}
    let allocatedCount = 0

    for (const req of sortedPending) {
      const matchingRouteIds = routes
        .filter((route) => route.id === req.routeId || route.pickupHubs.includes(req.pickupHub))
        .map((route) => route.id)

      const candidates = workingVehicles
        .filter(
          (v) =>
            v.status !== 'Maintenance' &&
            matchingRouteIds.includes(v.routeId) &&
            v.capacity - v.occupancy >= req.seatsRequested
        )
        .sort((a, b) => {
          const aExact = a.routeId === req.routeId ? 0 : 1
          const bExact = b.routeId === req.routeId ? 0 : 1
          if (aExact !== bExact) return aExact - bExact
          return a.capacity - a.occupancy - (b.capacity - b.occupancy)
        })

      if (candidates.length > 0) {
        const chosen = candidates[0]
        chosen.occupancy += req.seatsRequested
        if (chosen.status === 'Active') {
          chosen.status = 'En Route'
        }
        assignments[req.id] = chosen.id
        allocatedCount += 1
      }
    }

    if (allocatedCount === 0) {
      showToast('No vehicles with matching route and free seats found.', 'warning')
      return
    }

    setVehicles(workingVehicles)
    setRequests((prev) =>
      prev.map((req) =>
        assignments[req.id]
          ? {
              ...req,
              status: 'Allocated',
              allocationType: 'Auto-Allocated',
              assignedVehicleId: assignments[req.id],
            }
          : req
      )
    )

    const unmatchedCount = pendingRequests.length - allocatedCount
    addAlert(
      'info',
      `Auto-Allocated ${allocatedCount} Request(s)`,
      unmatchedCount > 0
        ? `${allocatedCount} matched automatically; ${unmatchedCount} remain pending due to seat capacity.`
        : `All ${allocatedCount} pending transport requests matched to available vehicles.`
    )
    showToast(
      unmatchedCount > 0
        ? `Auto-allocated ${allocatedCount} request(s); ${unmatchedCount} need manual review.`
        : `Successfully auto-allocated all ${allocatedCount} pending request(s).`
    )
  }

  const unassignRequest = (requestId) => {
    const targetRequest = requests.find((r) => r.id === requestId)
    if (!targetRequest || !targetRequest.assignedVehicleId) return

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === targetRequest.assignedVehicleId
          ? { ...v, occupancy: Math.max(0, v.occupancy - targetRequest.seatsRequested) }
          : v
      )
    )

    setRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: 'Pending',
              allocationType: null,
              assignedVehicleId: null,
            }
          : req
      )
    )
    showToast(`Returned ${requestId} to Pending queue.`, 'warning')
  }

  const addVehicle = (vehicleData) => {
    const cleanId = vehicleData.id.trim().toUpperCase()
    if (vehicles.some((v) => v.id === cleanId)) {
      showToast(`Vehicle ${cleanId} already exists.`, 'error')
      return false
    }

    const newVehicle = {
      id: cleanId,
      type: vehicleData.type,
      driverName: vehicleData.driverName.trim() || 'Standby Driver',
      routeId: vehicleData.routeId,
      capacity: Number(vehicleData.capacity) || 20,
      occupancy: 0,
      status: 'Active',
      progress: 12,
      speedKmh: 38,
    }

    setVehicles((prev) => [newVehicle, ...prev])
    addAlert('info', `Fleet Unit Added: ${cleanId}`, `${newVehicle.type} assigned to route ${newVehicle.routeId}.`)
    showToast(`Added vehicle ${cleanId} to the fleet.`)
    return true
  }

  const toggleMaintenance = (vehicleId) => {
    const target = vehicles.find((v) => v.id === vehicleId)
    if (!target) return
    const nextStatus = target.status === 'Maintenance' ? 'Active' : 'Maintenance'

    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              status: nextStatus,
              speedKmh: nextStatus === 'Maintenance' ? 0 : 38,
            }
          : v
      )
    )

    addAlert(
      nextStatus === 'Maintenance' ? 'warning' : 'info',
      `${vehicleId} ${nextStatus === 'Maintenance' ? 'Moved to Maintenance' : 'Restored to Service'}`,
      nextStatus === 'Maintenance'
        ? `Unit ${vehicleId} paused from active dispatch.`
        : `Unit ${vehicleId} cleared for route operations.`
    )
    showToast(`${vehicleId} status set to ${nextStatus}.`)
  }

  const updateVehicleStatus = (vehicleId, newStatus) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              status: newStatus,
              speedKmh: newStatus === 'Maintenance' ? 0 : newStatus === 'Delayed' ? 16 : 42,
            }
          : v
      )
    )
    showToast(`${vehicleId} marked as ${newStatus}.`)
  }

  const addRoute = (routeData) => {
    const nextId = `R-0${routes.length + 1}`
    const hubs = routeData.pickupHubs
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const newRoute = {
      id: nextId,
      name: routeData.name.trim(),
      pickupHubs: hubs.length > 0 ? hubs : ['Central Junction'],
      dropOff: routeData.dropOff.trim(),
      shiftTiming: routeData.shiftTiming.trim(),
      distanceKm: Number(routeData.distanceKm) || 14.0,
      estimatedMinutes: Number(routeData.estimatedMinutes) || 30,
      onTimeRate: 95,
      avgDailyPassengers: 90,
      mapPath: [
        { x: 24, y: 24 },
        { x: 44, y: 36 },
        { x: 60, y: 42 },
        { x: 76, y: 48 },
      ],
    }

    setRoutes((prev) => [...prev, newRoute])
    addAlert('info', `New Route ${nextId} Created`, `${newRoute.name} added to daily schedules.`)
    showToast(`Route ${nextId} (${newRoute.name}) created.`)
  }

  const value = {
    isAuthenticated,
    activeTab,
    setActiveTab,
    vehicles,
    drivers,
    routes,
    requests,
    alerts,
    isSimulationRunning,
    setIsSimulationRunning,
    toast,
    setToast,
    login,
    logout,
    addRequest,
    assignVehicleToRequest,
    autoAllocateAll,
    unassignRequest,
    addVehicle,
    toggleMaintenance,
    updateVehicleStatus,
    addRoute,
  }

  return <TransportContext.Provider value={value}>{children}</TransportContext.Provider>
}
