import { useState } from 'react'
import { CheckCircle2, Menu, ShieldCheck, X } from 'lucide-react'
import { useTransport } from '../context/useTransport'
import AllocationHub from './AllocationHub'
import FleetManagement from './FleetManagement'
import Footer from './Footer'
import LiveTracking from './LiveTracking'
import NewRequestModal from './NewRequestModal'
import OverviewDashboard from './OverviewDashboard'
import ReportsView from './ReportsView'
import RoutesSchedules from './RoutesSchedules'
import Sidebar from './Sidebar'

const VIEW_TITLES = {
  overview: 'Dashboard Overview',
  fleet: 'Fleet Management',
  routes: 'Routes & Schedules',
  allocation: 'Allocation Hub',
  tracking: 'Live Tracking',
  reports: 'Reports & Analytics',
}

export default function DashboardShell() {
  const { activeTab, toast, setToast } = useTransport()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [newRequestOpen, setNewRequestOpen] = useState(false)

  const renderContent = () => {
    switch (activeTab) {
      case 'fleet':
        return <FleetManagement />
      case 'routes':
        return <RoutesSchedules />
      case 'allocation':
        return <AllocationHub />
      case 'tracking':
        return <LiveTracking />
      case 'reports':
        return <ReportsView />
      case 'overview':
      default:
        return (
          <OverviewDashboard
            onOpenNewRequest={() => setNewRequestOpen(true)}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 bg-[#1E293B]/90 border-b border-slate-700/80 flex items-center justify-between sticky top-0 z-20 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-300 hover:text-white hover:bg-slate-700/60 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold truncate">
                LogiFlow Enterprise Portal • <span className="text-[#14B8A6]">ABESEC Ghaziabad</span>
              </p>
              <h1 className="text-sm sm:text-base font-bold text-white truncate">
                {VIEW_TITLES[activeTab] || 'Dashboard Overview'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Client-Side Simulation Active
            </span>
            <div className="h-9 w-9 rounded-full bg-[#0D9488] flex items-center justify-center text-xs font-bold text-white shadow">
              AD
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {renderContent()}
        </main>

        <Footer />
      </div>

      <NewRequestModal
        isOpen={newRequestOpen}
        onClose={() => setNewRequestOpen(false)}
      />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl ${
            toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
              : toast.type === 'warning'
                ? 'bg-amber-950/95 border-amber-500/50 text-amber-100'
                : 'bg-[#1E293B] border-teal-500/50 text-white'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-[#14B8A6] shrink-0" />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
