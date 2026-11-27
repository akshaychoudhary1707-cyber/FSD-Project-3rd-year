import { createContext, useContext } from 'react'

export const TransportContext = createContext(null)

export function useTransport() {
  const context = useContext(TransportContext)
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider')
  }
  return context
}
