import { useAuth } from "../store/AuthContext"
import { useEffect, useMemo, useState } from "react"
import api from "../api/axios"
import { useNavigate } from "react-router-dom"

import { toDateKey, todayKey, formatDisplayDate } from "../utils/date"

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [pointages, setPointages] = useState([])
  const [selectedDate, setSelectedDate] = useState(() => todayKey())
  const heure = new Date().getHours()
  const salut = heure < 12 ? "Good morning" : heure < 18 ? "Good afternoon" : "Good evening"
  const isToday = selectedDate === todayKey()

  useEffect(() => {
    api.get("/pointage/historique").then(r => setPointages(r.data)).catch(() => {})
  }, [])

  const selectedPointage = useMemo(
    () => pointages.find(p => toDateKey(p.date) === selectedDate),
    [pointages, selectedDate]
  )

  const selectedDateRecords = useMemo(
    () => pointages.filter(p => toDateKey(p.date) === selectedDate),
    [pointages, selectedDate]
  )

  const recentForDate = useMemo(() => {
    if (selectedDateRecords.length > 0) return selectedDateRecords
    return pointages
      .filter(p => toDateKey(p.date) <= selectedDate)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5)
  }, [pointages, selectedDate, selectedDateRecords])

  const totalDaysWorked = useMemo(
    () => pointages.filter(p => p.heureEntree).length,
    [pointages]
  )

  const lateDays = useMemo(
    () => pointages.filter(p => p.statut === "RETARD").length,
    [pointages]
  )

  const statusStyle = (statut) => ({
    PRESENT: "bg-[#0f6e56]/20 text-[#005440]",
    RETARD: "bg-[#ffdad6]/70 text-[#ba1a1a]",
    ABSENT: "bg-[#eeeeec] text-[#3f4944]",
  }[statut] || "bg-[#eeeeec] text-[#3f4944]")

  const shiftDuration = () => {
    if (!selectedPointage?.heureEntree || !selectedPointage?.heureSortie) return null
    const diff = (new Date(selectedPointage.heureSortie) - new Date(selectedPointage.heureEntree)) / 3600000
    return `${Math.floor(diff)}h ${Math.round((diff % 1) * 60)}m`
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#1a1c1b]">{salut}, {user?.prenom} 👋</h2>
          <p className="text-[#3f4944] mt-1">{formatDisplayDate(selectedDate)}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <label className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-[#bec9c3]/30 text-sm text-[#3f4944]">
            <span className="material-symbols-outlined text-lg">calendar_today</span>
            <input
              type="date"
              value={selectedDate}
              max={todayKey()}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent border-none outline-none text-sm text-[#1a1c1b]"
            />
          </label>
          {!isToday && (
            <button
              onClick={() => setSelectedDate(todayKey())}
              className="px-4 py-2 bg-[#f4f4f2] rounded-xl text-sm font-semibold text-[#005440] hover:bg-[#eeeeec] transition-colors"
            >
              Today
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: isToday ? "Today's Status" : "Status",
            value: selectedPointage?.statut || "No record",
            icon: "event_available",
            color: selectedPointage ? "bg-[#0f6e56]/20 text-[#005440]" : "bg-[#eeeeec] text-[#3f4944]",
          },
          {
            label: "Check-in",
            value: selectedPointage?.heureEntree
              ? new Date(selectedPointage.heureEntree).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
              : "--:--",
            icon: "login",
            color: "bg-[#0f6e56]/20 text-[#005440]",
          },
          {
            label: "Check-out",
            value: selectedPointage?.heureSortie
              ? new Date(selectedPointage.heureSortie).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
              : "--:--",
            icon: "logout",
            color: "bg-[#dde3eb] text-[#595f66]",
          },
          {
            label: "Shift Duration",
            value: shiftDuration() || (selectedPointage?.heureEntree ? "Active" : "--"),
            icon: "schedule",
            color: "bg-[#dde3eb] text-[#595f66]",
          },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="bg-white rounded-xl shadow-level-1 p-5 flex items-start gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <span className="material-symbols-outlined text-xl">{icon}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#3f4944] uppercase tracking-wider">{label}</p>
              <p className="text-xl font-bold text-[#1a1c1b] mt-1 truncate">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 bg-white rounded-xl shadow-level-1 p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-[#0f6e56]/20 rounded-full blur-3xl group-hover:bg-[#0f6e56]/30 transition-colors" />
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-semibold text-[#3f4944] uppercase tracking-wider">
                {isToday ? "Current Status" : "Day Summary"}
              </h3>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center gap-1 ${
                selectedPointage?.statut === "PRESENT" ? "bg-[#0f6e56]/20 text-[#005440]" :
                selectedPointage?.statut === "RETARD" ? "bg-[#ffdad6]/70 text-[#ba1a1a]" :
                "bg-[#eeeeec] text-[#3f4944]"
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  selectedPointage?.heureEntree ? "bg-[#005440]" : "bg-[#bec9c3]"
                }`} />
                {selectedPointage?.statut || "No data"}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-5xl font-extrabold text-[#1a1c1b]">
                {selectedPointage?.heureEntree
                  ? new Date(selectedPointage.heureEntree).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
                  : "--:--"}
              </span>
            </div>
            <p className="text-[#3f4944] text-sm">
              {selectedPointage
                ? selectedPointage.heureSortie ? "Shift completed" : "Checked in"
                : "No attendance recorded for this date"}
            </p>
          </div>
          {isToday && (
            <button onClick={() => navigate("/pointage")}
              className="mt-8 w-full py-3 bg-[#eeeeec] rounded-xl text-sm font-semibold text-[#1a1c1b] hover:bg-[#e8e8e6] transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-lg">fingerprint</span>
              {selectedPointage?.heureEntree && !selectedPointage?.heureSortie ? "Clock Out" : "Clock In"}
            </button>
          )}
        </div>

        <div className="md:col-span-4 bg-white rounded-xl shadow-level-1 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Overall Stats</h3>
            <button onClick={() => navigate("/historique")} className="text-[#005440] hover:bg-[#005440]/10 p-1.5 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-lg">open_in_new</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#f4f4f2] rounded-lg p-4 border border-[#bec9c3]/20">
              <p className="text-xs text-[#3f4944] mb-1">Days Worked</p>
              <p className="text-2xl font-bold text-[#1a1c1b]">{totalDaysWorked}</p>
            </div>
            <div className="bg-[#f4f4f2] rounded-lg p-4 border border-[#bec9c3]/20">
              <p className="text-xs text-[#3f4944] mb-1">Late Days</p>
              <p className="text-2xl font-bold text-[#ba1a1a]">{lateDays}</p>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            {[["Sick", "4"], ["Vacation", "8"]].map(([label, val]) => (
              <div key={label} className="flex-1 bg-[#f4f4f2] rounded-lg p-3 text-center border border-[#bec9c3]/20">
                <p className="text-xs text-[#3f4944] mb-1">{label}</p>
                <p className="text-lg font-semibold text-[#1a1c1b]">{val}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col gap-4">
          <div onClick={() => navigate("/conges")}
            className="bg-[#005440] text-white rounded-xl shadow-level-2 p-6 flex-1 flex flex-col justify-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 cursor-pointer">
            <div className="absolute inset-0 opacity-10 pointer-events-none"
              style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "16px 16px" }} />
            <h3 className="text-xl font-bold mb-2 relative z-10">Request Leave</h3>
            <p className="text-[#84d6b9] text-sm mb-4 relative z-10">Plan your next time off quickly.</p>
            <span className="bg-white text-[#005440] text-xs font-semibold px-4 py-2 rounded-lg w-max flex items-center gap-2 relative z-10">
              New Request <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
          {selectedPointage?.statut === "RETARD" && (
            <div className="bg-[#ffdad6]/50 rounded-xl p-4 flex items-start gap-3 border border-[#ba1a1a]/10">
              <span className="material-symbols-outlined text-[#ba1a1a] mt-0.5">schedule</span>
              <div>
                <p className="text-sm font-semibold text-[#1a1c1b]">Late Arrival</p>
                <p className="text-xs text-[#3f4944] mt-1">
                  {isToday ? "You were marked late today." : "Late arrival recorded on this date."}
                </p>
              </div>
            </div>
          )}
          {!selectedPointage && (
            <div className="bg-[#f4f4f2] rounded-xl p-4 flex items-start gap-3 border border-[#bec9c3]/20">
              <span className="material-symbols-outlined text-[#3f4944] mt-0.5">info</span>
              <div>
                <p className="text-sm font-semibold text-[#1a1c1b]">No attendance data</p>
                <p className="text-xs text-[#3f4944] mt-1">
                  No check-in was recorded for {formatDisplayDate(selectedDate)}.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
        <div className="p-6 border-b border-[#bec9c3]/20 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <div>
            <h3 className="text-xl font-bold text-[#1a1c1b]">
              {selectedDateRecords.length > 0 ? "Activity for Selected Date" : "Recent Activity"}
            </h3>
            <p className="text-sm text-[#3f4944] mt-1">{formatDisplayDate(selectedDate)}</p>
          </div>
          <button onClick={() => navigate("/historique")} className="text-sm font-semibold text-[#005440] hover:text-[#086b53] transition-colors">
            View All
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#f4f4f2]/50">
                {["Date", "Type", "Status", ""].map(h => (
                  <th key={h} className="py-4 px-6 text-xs font-semibold text-[#3f4944] uppercase tracking-wider border-b border-[#bec9c3]/20">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#bec9c3]/10">
              {recentForDate.map((p) => (
                <tr key={p.id} className="hover:bg-[#f4f4f2]/30 transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#eeeeec] flex items-center justify-center text-[#3f4944] group-hover:bg-[#005440]/10 group-hover:text-[#005440] transition-colors">
                        <span className="material-symbols-outlined text-lg">login</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{new Date(p.date).toLocaleDateString("en-US")}</p>
                        <p className="text-xs text-[#3f4944]">
                          {p.heureEntree ? new Date(p.heureEntree).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "--"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm">{p.heureSortie ? "Completed Shift" : "Clock In"}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${statusStyle(p.statut)}`}>
                      {p.statut}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button className="text-[#3f4944] hover:text-[#005440] transition-colors opacity-0 group-hover:opacity-100 p-2">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </td>
                </tr>
              ))}
              {recentForDate.length === 0 && (
                <tr><td colSpan={4} className="py-12 text-center text-[#3f4944] text-sm">No activity for this date</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
