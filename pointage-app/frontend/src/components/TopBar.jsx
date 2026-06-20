import { useNavigate } from "react-router-dom"
import { useAuth } from "../store/AuthContext"

export default function TopBar({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <header className="fixed top-0 right-0 w-full md:w-[calc(100%-16rem)] h-14 sm:h-16 bg-[#f9f9f7]/80 backdrop-blur-md shadow-sm z-40 flex justify-between items-center px-4 sm:px-6 md:px-8">
      <div className="min-w-0 flex-1 md:flex-none">
        <h1 className="text-base sm:text-xl font-extrabold text-[#005440] md:hidden truncate">Pointage</h1>
        <p className="hidden md:block text-sm font-semibold text-[#3f4944]">{title}</p>
        <p className="md:hidden text-[11px] sm:text-xs font-semibold text-[#3f4944] truncate">{title}</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="md:hidden flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-[#ba1a1a] hover:bg-[#ffdad6]/50 active:bg-[#ffdad6]/70 transition-colors text-sm font-semibold"
          aria-label="Logout"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span className="sr-only sm:not-sr-only sm:inline">Logout</span>
        </button>

        <button
          type="button"
          className="hidden md:flex text-[#3f4944] hover:text-[#005440] transition-all p-2 rounded-full hover:bg-[#eeeeec]"
          aria-label="Notifications"
        >
          <span className="material-symbols-outlined">notifications</span>
        </button>

        <div className="hidden md:block w-px h-6 bg-[#bec9c3]/30" />

        <div className="w-9 h-9 rounded-full bg-[#0f6e56]/30 flex items-center justify-center border border-[#bec9c3]/30 shrink-0">
          <span className="text-sm font-bold text-[#005440]">
            {user?.prenom?.[0]}{user?.nom?.[0]}
          </span>
        </div>
      </div>
    </header>
  )
}
