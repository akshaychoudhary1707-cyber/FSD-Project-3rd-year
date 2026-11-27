import { useState } from 'react'
import { AlertCircle, ArrowRight, Lock, ShieldCheck, Truck, User } from 'lucide-react'
import { useTransport } from '../context/useTransport'

export default function LoginPage() {
  const { login } = useTransport()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = login(username, password)
    if (!result.success) {
      setError(result.error)
      return
    }
    setError('')
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(13,148,136,0.18),_transparent_45%),radial-gradient(circle_at_bottom_left,_rgba(30,41,59,0.9),_transparent_55%)] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-[#263345] border border-slate-700/80 rounded-2xl shadow-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-xl bg-[#0D9488] flex items-center justify-center shadow-lg shadow-teal-900/40">
              <Truck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                LogiFlow Transport
              </h1>
              <p className="text-xs text-slate-300">
                Transport Allocation Automation System
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Operator Sign In</h2>
            <p className="text-sm text-slate-300 mt-1">
              Enter your dispatcher credentials to access fleet control.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter username"
                  autoComplete="username"
                  className="w-full rounded-xl bg-[#1E293B] border border-slate-600/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/30 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-[#1E293B] border border-slate-600/80 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/30 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold py-2.5 px-4 text-sm shadow-lg shadow-teal-950/50 transition cursor-pointer"
            >
              <span>Sign In to Command Center</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-700/70 flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Demo Credentials</span>
            </div>
            <div className="font-mono bg-[#1E293B] px-2.5 py-1 rounded-lg border border-slate-700 text-slate-200">
              admin / 1234
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
