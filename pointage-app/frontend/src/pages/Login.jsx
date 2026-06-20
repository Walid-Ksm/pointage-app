import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../store/AuthContext"
import api from "../api/axios"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const { data } = await api.post("/auth/login", { email, password })
      login(data)
      navigate(data.role === "ADMIN" ? "/admin/dashboard" : "/dashboard")
    } catch {
      setError("Invalid email or password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[#f9f9f7] antialiased px-4 relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="fixed top-0 right-0 -z-10 w-[50vw] h-[50vw] max-w-[700px] bg-[#a0f3d4] opacity-20 blur-[100px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="fixed bottom-0 left-0 -z-10 w-[40vw] h-[40vw] max-w-[500px] bg-[#84d6b9] opacity-15 blur-[80px] rounded-full pointer-events-none -translate-x-1/3 translate-y-1/3" />

      {/* Brand */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold text-[#005440] tracking-tight">Pointage</h1>
        <p className="text-[#3f4944] mt-2 text-base">Admin Console</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-level-1 p-10 w-full max-w-md">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-[#ffdad6] text-[#93000a] text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold tracking-widest text-[#1a1c1b] mb-2 uppercase">
              Email Address
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#bec9c3] text-xl">mail</span>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@company.com"
                required
                className="w-full bg-[#f4f4f2] rounded-xl border-none pl-11 pr-4 py-3 text-[#1a1c1b] placeholder:text-[#bec9c3] focus:ring-2 focus:ring-[#84d6b9] outline-none text-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-semibold tracking-widest text-[#1a1c1b] uppercase">Password</label>
              <a href="#" className="text-xs font-semibold text-[#005440] hover:text-[#086b53] transition-colors">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#bec9c3] text-xl">lock</span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#f4f4f2] rounded-xl border-none pl-11 pr-12 py-3 text-[#1a1c1b] placeholder:text-[#bec9c3] focus:ring-2 focus:ring-[#84d6b9] outline-none text-sm"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#bec9c3] hover:text-[#3f4944] transition-colors">
                <span className="material-symbols-outlined text-xl">
                  {showPassword ? "visibility" : "visibility_off"}
                </span>
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            className="w-full flex justify-center items-center gap-2 py-3 px-6 rounded-xl bg-[#005440] text-white font-semibold text-sm shadow-md hover:bg-[#086b53] transition-all active:scale-[0.98] disabled:opacity-60">
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <span className="material-symbols-outlined text-lg">arrow_forward</span>}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="flex-1 border-t border-[#e2e3e1]" />
          <span className="text-sm text-[#3f4944]">Or continue with</span>
          <div className="flex-1 border-t border-[#e2e3e1]" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[["Google", "account_circle"], ["Microsoft", "window"]].map(([label, icon]) => (
            <button key={label} className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f4f4f2] hover:bg-[#eeeeec] transition-colors text-sm font-semibold text-[#1a1c1b] shadow-sm active:scale-[0.98]">
              <span className="material-symbols-outlined text-[#3f4944] text-lg">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-[#3f4944]">
        Need an account?{" "}
        <a href="#" className="font-semibold text-[#005440] hover:text-[#086b53] transition-colors">
          Contact Administrator
        </a>
      </p>
    </div>
  )
}
