import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../store/AuthContext"

const NavItem = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 active:scale-95 text-sm font-semibold ${
        isActive
          ? "bg-white/10 text-primary-fixed-dim"
          : "text-[#c1c7cf]/70 hover:bg-white/5 hover:text-[#c1c7cf]"
      }`
    }
  >
    {({ isActive }) => (
      <>
        <span
          className="material-symbols-outlined text-xl"
          style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
        >
          {icon}
        </span>
        <span>{label}</span>
      </>
    )}
  </NavLink>
)

const SectionLabel = ({ label }) => (
  <p className="px-4 text-[10px] font-semibold text-[#c1c7cf]/30 uppercase tracking-widest mb-1 mt-3">
    {label}
  </p>
)

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === "ADMIN"

  return (
    <nav className="fixed h-screen w-64 left-0 top-0 bg-[#2f3130]/90 backdrop-blur-xl border-r border-white/5 shadow-xl hidden md:flex flex-col p-4 gap-1 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-6 mt-4 px-2">
        <div className="w-10 h-10 rounded-full bg-[#84d6b9]/20 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[#84d6b9] icon-fill text-xl">hub</span>
        </div>
        <div>
          <h1 className="text-lg font-bold text-[#84d6b9] tracking-tight leading-none">Pointage</h1>
          <p className="text-[10px] text-[#c1c7cf]/50 mt-1">
            {isAdmin ? "Admin Console" : "Employee Portal"}
          </p>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 flex flex-col gap-1">
        {isAdmin ? (
          <>
            <SectionLabel label="Admin" />
            <NavItem to="/admin/dashboard"   icon="dashboard"    label="Dashboard" />
            <NavItem to="/admin/employes"    icon="groups"       label="Liste employés" />
            <NavItem to="/admin/conges"      icon="event_busy"   label="Gestion congés" />
            <NavItem to="/admin/qrcode"      icon="qr_code_2"    label="QR Code" />
            <NavItem to="/admin/rapports"    icon="bar_chart"    label="Rapport pointage" />
            <NavItem to="/admin/filtres"     icon="filter_list"  label="Filtres" />
          </>
        ) : (
          <>
            <NavItem to="/dashboard"   icon="dashboard"        label="Dashboard" />
            <NavItem to="/pointage"    icon="fingerprint"      label="Check-in" />
            <NavItem to="/historique"  icon="calendar_today"   label="Attendance" />
            <NavItem to="/conges"      icon="beach_access"     label="Leave" />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-1 border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 px-4 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-[#84d6b9]/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[#84d6b9] text-sm">person</span>
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-[#84d6b9] truncate">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-[10px] text-[#c1c7cf]/40 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate("/login") }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#c1c7cf]/70 hover:bg-white/5 hover:text-[#c1c7cf] transition-colors text-sm font-semibold"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  )
}
