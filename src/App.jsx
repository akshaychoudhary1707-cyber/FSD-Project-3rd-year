import DashboardShell from './components/DashboardShell'
import LoginPage from './components/LoginPage'
import { TransportProvider } from './context/TransportContext'
import { useTransport } from './context/useTransport'

function AppContent() {
  const { isAuthenticated } = useTransport()
  return isAuthenticated ? <DashboardShell /> : <LoginPage />
}

function App() {
  return (
    <TransportProvider>
      <AppContent />
    </TransportProvider>
  )
}

export default App
