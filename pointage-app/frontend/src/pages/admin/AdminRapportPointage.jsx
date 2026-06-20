import { useEffect, useMemo, useState } from "react"
import api from "../../api/axios"
import { toDateKey, todayKey, formatDisplayDate } from "../../utils/date"

const statusStyle = {
  PRESENT: "bg-[#0f6e56]/10 text-[#005440]",
  RETARD:  "bg-[#ffdad6]/70 text-[#ba1a1a]",
  ABSENT:  "bg-[#dde3eb] text-[#595f66]",
}

const statusLabel = { PRESENT: "Present", RETARD: "Late", ABSENT: "Absent" }

const KpiCard = ({ icon, label, value, sub, color }) => (
  <div className="glass-panel rounded-xl p-5 shadow-level-1 hover-scale flex flex-col justify-between">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color}`}>
      <span className="material-symbols-outlined icon-fill">{icon}</span>
    </div>
    <div>
      <p className="text-xs font-semibold text-[#3f4944] mb-1">{label}</p>
      <h3 className="text-3xl font-bold text-[#1a1c1b]">{value}</h3>
      {sub && <p className="text-xs text-[#6f7a74] mt-1">{sub}</p>}
    </div>
  </div>
)

export default function AdminRapportPointage() {
  const [pointages, setPointages] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedDate, setSelectedDate] = useState(() => todayKey())
  const isToday = selectedDate === todayKey()

  useEffect(() => {
    Promise.all([
      api.get("/pointage/admin/tous"),
      api.get("/admin/users"),
    ]).then(([pRes, uRes]) => {
      setPointages(pRes.data)
      setUsers(uRes.data)
    }).catch(err => {
      setError("Impossible de charger les données. Vérifiez votre connexion.")
      console.error(err)
    }).finally(() => setLoading(false))
  }, [])

  const userMap = useMemo(
    () => Object.fromEntries(users.map(u => [u.id, u])),
    [users]
  )

  const activeEmployees = useMemo(
    () => users.filter(u => u.role === "EMPLOYE" && u.actif !== false),
    [users]
  )

  const filtered = useMemo(
    () => pointages.filter(p => toDateKey(p.date) === selectedDate),
    [pointages, selectedDate]
  )

  const presentIds = useMemo(
    () => new Set(filtered.filter(p => p.heureEntree).map(p => p.userId)),
    [filtered]
  )

  const retards = filtered.filter(p => p.statut === "RETARD").length
  const checkedOut = filtered.filter(p => p.heureSortie).length
  const absentCount = Math.max(activeEmployees.length - presentIds.size, 0)
  const attendanceRate = activeEmployees.length
    ? Math.round((presentIds.size / activeEmployees.length) * 100)
    : 0

  const withEntry = filtered.filter(p => p.heureEntree)
  const avgHour = withEntry.length
    ? withEntry.reduce((acc, p) => acc + new Date(p.heureEntree).getHours() +
        new Date(p.heureEntree).getMinutes() / 60, 0) / withEntry.length
    : null
  const avgHourStr = avgHour != null
    ? `${String(Math.floor(avgHour)).padStart(2, "0")}h${String(Math.round((avgHour % 1) * 60)).padStart(2, "0")}`
    : "—"

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => {
      const ta = a.heureEntree ? new Date(a.heureEntree) : new Date(a.createdAt)
      const tb = b.heureEntree ? new Date(b.heureEntree) : new Date(b.createdAt)
      return tb - ta
    }),
    [filtered]
  )

  const absentEmployees = useMemo(
    () => activeEmployees.filter(u => !presentIds.has(u.id)),
    [activeEmployees, presentIds]
  )

  return (
    <div className="flex flex-col gap-6 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#1a1c1b]">Rapport Pointage</h2>
          <p className="text-[#3f4944] mt-1">
            {isToday ? "Pointages du jour" : "Pointages pour la date sélectionnée"}.
          </p>
          <p className="text-sm text-[#6f7a74] mt-1">{formatDisplayDate(selectedDate)}</p>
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
              className="px-4 py-2 bg-[#eeeeec] rounded-xl text-sm font-semibold text-[#005440] hover:bg-[#e8e8e6] transition-colors"
            >
              Aujourd'hui
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-[#ffdad6] text-[#93000a] text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">error</span>
          {error}
        </div>
      )}

      <div className="bg-[#0f6e56]/10 border border-[#005440]/20 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#005440] text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-fill text-2xl">groups</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#005440]">Présence du {formatDisplayDate(selectedDate)}</p>
            <p className="text-2xl font-bold text-[#1a1c1b] mt-0.5">
              {presentIds.size} / {activeEmployees.length} employés présents
            </p>
          </div>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="text-center">
            <p className="font-bold text-[#1a1c1b] text-xl">{attendanceRate}%</p>
            <p className="text-[#3f4944]">Taux</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-[#ba1a1a] text-xl">{retards}</p>
            <p className="text-[#3f4944]">Retards</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-[#595f66] text-xl">{absentCount}</p>
            <p className="text-[#3f4944]">Absents</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon="how_to_reg" label="Présents" value={presentIds.size} sub={`${presentIds.size - retards} à l'heure · ${retards} en retard`} color="bg-[#0f6e56]/20 text-[#005440]" />
        <KpiCard icon="timer" label="En retard" value={retards} sub={presentIds.size ? `${Math.round(retards / presentIds.size * 100)}% des présents` : "—"} color="bg-[#ffdad6]/70 text-[#ba1a1a]" />
        <KpiCard icon="person_off" label="Absents" value={absentCount} sub={`Sur ${activeEmployees.length} employés actifs`} color="bg-[#dde3eb] text-[#595f66]" />
        <KpiCard icon="schedule" label="Heure moy. entrée" value={avgHourStr} sub={`${checkedOut} sortie${checkedOut !== 1 ? "s" : ""} enregistrée${checkedOut !== 1 ? "s" : ""}`} color="bg-[#005440]/10 text-[#005440]" />
      </div>

      {absentEmployees.length > 0 && (
        <div className="bg-white rounded-xl shadow-level-1 p-6">
          <h3 className="text-lg font-bold text-[#1a1c1b] mb-4">
            Employés absents ({absentEmployees.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {absentEmployees.map(u => (
              <span key={u.id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#f4f4f2] rounded-full text-sm text-[#3f4944]">
                <span className="w-6 h-6 rounded-full bg-[#dde3eb] flex items-center justify-center text-xs font-bold text-[#595f66]">
                  {u.prenom?.[0]}{u.nom?.[0]}
                </span>
                {u.prenom} {u.nom}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
        <div className="p-6 border-b border-[#bec9c3]/20 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
          <h3 className="text-lg font-bold text-[#1a1c1b]">Pointages du {formatDisplayDate(selectedDate)}</h3>
          <span className="text-xs font-semibold text-[#3f4944] bg-[#eeeeec] px-3 py-1 rounded-full">
            {filtered.length} entrée{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-[#3f4944] text-sm">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <span className="material-symbols-outlined text-4xl text-[#bec9c3]">bar_chart</span>
            <p className="text-[#3f4944] mt-3 text-sm">Aucun pointage enregistré pour cette date.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f4f4f2] text-left">
                  {["Employé", "Poste", "Entrée", "Sortie", "Statut", "Zone", "QR"].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bec9c3]/20">
                {sorted.map(p => {
                  const u = userMap[p.userId]
                  return (
                    <tr key={p.id} className="hover:bg-[#f4f4f2]/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#005440]/10 flex items-center justify-center text-[#005440] font-bold text-xs shrink-0">
                            {u ? `${u.prenom?.[0]}${u.nom?.[0]}` : "?"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#1a1c1b] whitespace-nowrap">
                              {u ? `${u.prenom} ${u.nom}` : `ID: ${p.userId?.slice(-6)}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-[#3f4944] whitespace-nowrap">{u?.poste || "—"}</td>
                      <td className="px-5 py-3 text-sm text-[#3f4944] whitespace-nowrap">
                        {p.heureEntree ? new Date(p.heureEntree).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "—"}
                      </td>
                      <td className="px-5 py-3 text-sm text-[#3f4944] whitespace-nowrap">
                        {p.heureSortie ? new Date(p.heureSortie).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusStyle[p.statut] || "bg-[#eeeeec] text-[#3f4944]"}`}>
                          {statusLabel[p.statut] || p.statut}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`flex items-center gap-1 text-xs font-semibold ${p.zoneValide ? "text-[#005440]" : "text-[#ba1a1a]"}`}>
                          <span className="material-symbols-outlined text-sm">{p.zoneValide ? "check_circle" : "cancel"}</span>
                          {p.zoneValide ? "OK" : "Invalide"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`flex items-center gap-1 text-xs font-semibold ${p.qrValide ? "text-[#005440]" : "text-[#ba1a1a]"}`}>
                          <span className="material-symbols-outlined text-sm">{p.qrValide ? "check_circle" : "cancel"}</span>
                          {p.qrValide ? "OK" : "Invalide"}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
