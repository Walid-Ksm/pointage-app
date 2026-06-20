import { NavLink } from "react-router-dom"
import { useAuth } from "../store/AuthContext"

const EmployeeBottomNav = () => (
  <nav className="md:hidden fixed bottom-0 w-full bg-[#f9f9f7]/90 backdrop-blur-xl border-t border-[#bec9c3]/20 flex justify-around items-center h-16 px-2 z-50 safe-area-pb">
    <NavLink to="/dashboard" className={({ isActive }) =>
      `flex flex-col items-center gap-0.5 min-w-0 px-1 ${isActive ? "text-[#005440]" : "text-[#3f4944]/70"}`}>
      <span className="material-symbols-outlined text-xl">dashboard</span>
      <span className="text-[10px] font-semibold">Home</span>
    </NavLink>
    <NavLink to="/historique" className={({ isActive }) =>
      `flex flex-col items-center gap-0.5 min-w-0 px-1 ${isActive ? "text-[#005440]" : "text-[#3f4944]/70"}`}>
      <span className="material-symbols-outlined text-xl">calendar_today</span>
      <span className="text-[10px] font-semibold">History</span>
    </NavLink>
    <div className="relative -top-4 shrink-0">
      <NavLink to="/pointage">
        <button type="button" className="w-14 h-14 bg-[#005440] text-white rounded-full shadow-level-2 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform btn-pulse">
          <span className="material-symbols-outlined text-2xl">fingerprint</span>
        </button>
      </NavLink>
    </div>
    <NavLink to="/conges" className={({ isActive }) =>
      `flex flex-col items-center gap-0.5 min-w-0 px-1 ${isActive ? "text-[#005440]" : "text-[#3f4944]/70"}`}>
      <span className="material-symbols-outlined text-xl">beach_access</span>
      <span className="text-[10px] font-semibold">Leave</span>
    </NavLink>
  </nav>
)

const AdminBottomNav = () => (
  <nav className="md:hidden fixed bottom-0 w-full bg-[#f9f9f7]/90 backdrop-blur-xl border-t border-[#bec9c3]/20 flex justify-around items-center h-16 px-1 z-50 safe-area-pb">
    {[
      { to: "/admin/dashboard", icon: "dashboard", label: "Home" },
      { to: "/admin/employes", icon: "groups", label: "Staff" },
      { to: "/admin/qrcode", icon: "qr_code_2", label: "QR", highlight: true },
      { to: "/admin/rapports", icon: "bar_chart", label: "Report" },
      { to: "/admin/conges", icon: "event_busy", label: "Leave" },
    ].map(({ to, icon, label, highlight }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 min-w-0 px-1 ${
            highlight ? "relative -top-3" : ""
          } ${isActive ? "text-[#005440]" : "text-[#3f4944]/70"}`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`material-symbols-outlined ${
                highlight
                  ? `text-2xl w-12 h-12 rounded-full flex items-center justify-center shadow-level-2 ${
                      isActive ? "bg-[#005440] text-white" : "bg-[#005440]/90 text-white"
                    }`
                  : "text-xl"
              }`}
              style={isActive && !highlight ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {icon}
            </span>
            <span className="text-[10px] font-semibold truncate max-w-[56px]">{label}</span>
          </>
        )}
      </NavLink>
    ))}
  </nav>
)

export default function BottomNav() {
  const { user } = useAuth()
  return user?.role === "ADMIN" ? <AdminBottomNav /> : <EmployeeBottomNav />
}
