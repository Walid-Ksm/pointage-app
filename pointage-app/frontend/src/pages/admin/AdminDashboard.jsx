import { useEffect, useMemo, useState } from "react"
import api from "../../api/axios"
import {
  toDateKey,
  todayKey,
  formatDisplayDate,
  getWeekDaysEndingOn,
  countPresentOnDate,
} from "../../utils/date"

const statusStyle = {
  PRESENT: "bg-[#0f6e56]/10 text-[#005440]",
  RETARD: "bg-[#ffdad6]/70 text-[#ba1a1a]",
  ABSENT: "bg-[#dde3eb] text-[#595f66]",
}

export default function AdminDashboard() {
  const [pointages, setPointages] = useState([])
  const [users, setUsers] = useState([])
  const [conges, setConges] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(() => todayKey())
  const isToday = selectedDate === todayKey()

  useEffect(() => {
    Promise.all([
      api.get("/pointage/admin/tous"),
      api.get("/admin/users"),
      api.get("/conge/admin/tous"),
    ])
      .then(([pRes, uRes, cRes]) => {
        setPointages(pRes.data)
        setUsers(uRes.data)
        setConges(cRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const activeEmployees = useMemo(
    () => users.filter(u => u.role === "EMPLOYE" && u.actif !== false),
    [users]
  )

  const dayPointages = useMemo(
    () => pointages.filter(p => toDateKey(p.date) === selectedDate),
    [pointages, selectedDate]
  )

  const userMap = useMemo(
    () => Object.fromEntries(users.map(u => [u.id, u])),
    [users]
  )

  const presentIds = useMemo(
    () => new Set(dayPointages.filter(p => p.heureEntree).map(p => p.userId)),
    [dayPointages]
  )

  const retards = dayPointages.filter(p => p.statut === "RETARD").length
  const checkedOut = dayPointages.filter(p => p.heureSortie).length
  const stillIn = dayPointages.filter(p => p.heureEntree && !p.heureSortie).length
  const absentCount = Math.max(activeEmployees.length - presentIds.size, 0)
  const attendanceRate = activeEmployees.length
    ? Math.round((presentIds.size / activeEmployees.length) * 100)
    : 0
  const enAttente = conges.filter(c => c.statut === "EN_ATTENTE").length
  const approvedToday = conges.filter(c =>
    c.statut === "VALIDE" &&
    c.dateDebut && c.dateFin &&
    selectedDate >= toDateKey(c.dateDebut) &&
    selectedDate <= toDateKey(c.dateFin)
  ).length

  const absentEmployees = useMemo(
    () => activeEmployees.filter(u => !presentIds.has(u.id)),
    [activeEmployees, presentIds]
  )

  const weekDays = useMemo(() => getWeekDaysEndingOn(selectedDate), [selectedDate])

  const weeklyData = useMemo(() => {
    const total = activeEmployees.length
    return weekDays.map(({ key, label, shortLabel, dayNum }) => {
      const present = countPresentOnDate(pointages, key)
      const rate = total ? Math.round((present / total) * 100) : 0
      return { key, label, shortLabel, dayNum, present, total, rate }
    })
  }, [weekDays, pointages, activeEmployees.length])

  const chartMax = Math.max(activeEmployees.length, ...weeklyData.map(d => d.present), 1)

  const dayActivity = useMemo(
    () => [...dayPointages].sort((a, b) => {
      const ta = a.heureEntree ? new Date(a.heureEntree) : new Date(a.createdAt)
      const tb = b.heureEntree ? new Date(b.heureEntree) : new Date(b.createdAt)
      return tb - ta
    }),
    [dayPointages]
  )

  const kpis = [
    { label: "Active Employees", value: activeEmployees.length, icon: "groups", color: "bg-[#005440]/10 text-[#005440]", sub: "Workforce total" },
    { label: isToday ? "Present Today" : "Present", value: presentIds.size, icon: "how_to_reg", color: "bg-[#0f6e56]/20 text-[#005440]", sub: `${attendanceRate}% attendance` },
    { label: isToday ? "Late Today" : "Late", value: retards, icon: "timer", color: "bg-[#ffdad6]/70 text-[#ba1a1a]", sub: `${absentCount} absent` },
    { label: "On Leave", value: approvedToday, icon: "beach_access", color: "bg-[#dde3eb] text-[#595f66]", sub: `${enAttente} pending requests` },
    { label: isToday ? "Still In Office" : "Incomplete Shifts", value: isToday ? stillIn : dayPointages.filter(p => p.heureEntree && !p.heureSortie).length, icon: "login", color: "bg-[#0f6e56]/20 text-[#005440]", sub: `${checkedOut} checked out` },
    { label: "Avg Check-in", value: (() => {
      const withEntry = dayPointages.filter(p => p.heureEntree)
      if (!withEntry.length) return "—"
      const avg = withEntry.reduce((acc, p) =>
        acc + new Date(p.heureEntree).getHours() + new Date(p.heureEntree).getMinutes() / 60, 0) / withEntry.length
      return `${String(Math.floor(avg)).padStart(2, "0")}:${String(Math.round((avg % 1) * 60)).padStart(2, "0")}`
    })(), icon: "schedule", color: "bg-[#dde3eb] text-[#595f66]", sub: "For selected date" },
  ]

  return (
    <div className="flex flex-col gap-4 sm:gap-6 w-full max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1a1c1b]">Overview</h2>
          <p className="text-sm sm:text-base text-[#3f4944] mt-1">
            {isToday ? "Today's" : "Daily"} attendance and workforce status.
          </p>
          <p className="text-xs sm:text-sm text-[#6f7a74] mt-1">{formatDisplayDate(selectedDate, "en-US")}</p>
        </div>
        <div className="flex flex-col xs:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <label className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white rounded-xl border border-[#bec9c3]/30 text-sm text-[#3f4944] w-full sm:w-auto">
            <span className="material-symbols-outlined text-lg shrink-0">calendar_today</span>
            <input
              type="date"
              value={selectedDate}
              max={todayKey()}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-[#1a1c1b] w-full min-w-0"
            />
          </label>
          {!isToday && (
            <button
              onClick={() => setSelectedDate(todayKey())}
              className="px-4 py-2 bg-[#eeeeec] rounded-xl text-sm font-semibold text-[#005440] hover:bg-[#e8e8e6] transition-colors"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-16 sm:py-20 text-center text-[#3f4944] text-sm">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {kpis.map(k => (
              <div key={k.label} className="glass-panel rounded-xl p-4 sm:p-5 shadow-level-1 hover-scale flex flex-col justify-between min-w-0">
                <div className="flex justify-between items-start mb-3 sm:mb-4">
                  <div className={`p-2 rounded-lg ${k.color}`}>
                    <span className="material-symbols-outlined icon-fill text-xl sm:text-2xl">{k.icon}</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold text-[#3f4944] mb-1 truncate">{k.label}</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#1a1c1b]">{k.value}</h3>
                  {k.sub && <p className="text-[10px] sm:text-xs text-[#6f7a74] mt-1 truncate">{k.sub}</p>}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="lg:col-span-2 glass-panel rounded-xl p-4 sm:p-6 shadow-level-1 flex flex-col">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-4 sm:mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#1a1c1b]">7-Day Attendance</h3>
                  <p className="text-xs sm:text-sm text-[#3f4944] mt-1">Tap a day to view details</p>
                </div>
                <span className="text-xs font-semibold text-[#005440] bg-[#0f6e56]/10 px-3 py-1 rounded-full self-start">
                  {activeEmployees.length} active
                </span>
              </div>

              <div className="overflow-x-auto -mx-1 px-1 pb-1">
                <div className="flex items-end gap-1.5 sm:gap-2 min-w-[340px] h-44 sm:h-48">
                  {weeklyData.map(({ key, label, shortLabel, dayNum, present, total, rate }) => {
                    const barHeight = present > 0
                      ? Math.max((present / chartMax) * 100, 14)
                      : 0
                    const isSelected = key === selectedDate

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedDate(key)}
                        className="flex flex-col items-center flex-1 min-w-[40px] gap-1 focus:outline-none group"
                        title={`${present}/${total} present (${rate}%)`}
                      >
                        <span className="text-[10px] sm:text-xs font-bold text-[#1a1c1b]">{present}</span>
                        <div className="w-full flex-1 min-h-[100px] sm:min-h-[120px] bg-[#eeeeec] rounded-t-lg flex flex-col justify-end overflow-hidden">
                          <div
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              isSelected
                                ? "bg-[#005440]"
                                : "bg-[#005440]/50 group-hover:bg-[#086b53]/80"
                            }`}
                            style={{
                              height: `${barHeight}%`,
                              minHeight: present > 0 ? "6px" : "0",
                            }}
                          />
                        </div>
                        <div className="text-center leading-tight">
                          <span className={`block text-[10px] sm:text-xs font-semibold ${
                            isSelected ? "text-[#005440]" : "text-[#3f4944]"
                          }`}>
                            <span className="sm:hidden">{shortLabel}</span>
                            <span className="hidden sm:inline">{label}</span>
                          </span>
                          <span className="block text-[9px] text-[#6f7a74]">{dayNum}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[#bec9c3]/20 flex flex-wrap gap-3 text-xs text-[#3f4944]">
                {weeklyData.map(({ key, present, total }) => (
                  <span key={key} className={key === selectedDate ? "font-semibold text-[#005440]" : ""}>
                    {formatDisplayDate(key, "en-US").split(",")[0]}: {present}/{total}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-xl p-4 sm:p-6 shadow-level-1 flex flex-col min-h-[280px] sm:min-h-[320px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#1a1c1b]">
                  {isToday ? "Today's Activity" : "Day Activity"}
                </h3>
                <span className="text-xs font-semibold bg-[#eeeeec] px-2 py-1 rounded-full text-[#3f4944]">
                  {dayActivity.length}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 max-h-64 lg:max-h-none">
                {dayActivity.map(p => {
                  const u = userMap[p.userId]
                  return (
                    <div key={p.id} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#0f6e56]/10 flex items-center justify-center shrink-0 text-[#005440] font-bold text-xs">
                        {u ? `${u.prenom?.[0]}${u.nom?.[0]}` : "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-[#1a1c1b] truncate">
                          <span className="font-semibold">{u ? `${u.prenom} ${u.nom}` : "Unknown"}</span>
                          {" "}{p.heureSortie ? "checked out" : "checked in"}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-[#6f7a74]">
                            {p.heureEntree
                              ? new Date(p.heureEntree).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
                              : "—"}
                            {p.heureSortie
                              ? ` → ${new Date(p.heureSortie).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
                              : ""}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusStyle[p.statut] || "bg-[#eeeeec] text-[#3f4944]"}`}>
                            {p.statut}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {dayActivity.length === 0 && (
                  <p className="text-sm text-[#3f4944] text-center mt-8">No check-ins recorded for this date</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-[#bec9c3]/20">
                <h3 className="text-base sm:text-lg font-bold text-[#1a1c1b]">Present Employees</h3>
                <p className="text-xs sm:text-sm text-[#3f4944] mt-1">{presentIds.size} of {activeEmployees.length} checked in</p>
              </div>
              <div className="divide-y divide-[#bec9c3]/20 max-h-56 sm:max-h-64 overflow-y-auto">
                {dayPointages.filter(p => p.heureEntree).map(p => {
                  const u = userMap[p.userId]
                  return (
                    <div key={p.id} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#005440]/10 flex items-center justify-center text-[#005440] font-bold text-xs shrink-0">
                          {u ? `${u.prenom?.[0]}${u.nom?.[0]}` : "?"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1a1c1b] truncate">{u ? `${u.prenom} ${u.nom}` : "Unknown"}</p>
                          <p className="text-xs text-[#6f7a74] truncate">{u?.poste || "—"}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-semibold shrink-0 ${statusStyle[p.statut]}`}>
                        {p.statut}
                      </span>
                    </div>
                  )
                })}
                {presentIds.size === 0 && (
                  <p className="py-10 text-center text-sm text-[#3f4944]">No employees present on this date</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-[#bec9c3]/20">
                <h3 className="text-base sm:text-lg font-bold text-[#1a1c1b]">Absent Employees</h3>
                <p className="text-xs sm:text-sm text-[#3f4944] mt-1">{absentCount} without check-in</p>
              </div>
              <div className="divide-y divide-[#bec9c3]/20 max-h-56 sm:max-h-64 overflow-y-auto">
                {absentEmployees.map(u => (
                  <div key={u.id} className="px-4 sm:px-6 py-3 flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#dde3eb] flex items-center justify-center text-[#595f66] font-bold text-xs shrink-0">
                      {u.prenom?.[0]}{u.nom?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1a1c1b] truncate">{u.prenom} {u.nom}</p>
                      <p className="text-xs text-[#6f7a74] truncate">{u.poste || u.email}</p>
                    </div>
                  </div>
                ))}
                {absentEmployees.length === 0 && (
                  <p className="py-10 text-center text-sm text-[#005440]">Full attendance — everyone checked in</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
