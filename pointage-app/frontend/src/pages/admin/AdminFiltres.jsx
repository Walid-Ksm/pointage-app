import { useEffect, useState, useMemo } from "react"
import api from "../../api/axios"

const statusStyle = {
  PRESENT: "bg-[#0f6e56]/10 text-[#005440]",
  RETARD: "bg-[#ffdad6]/70 text-[#ba1a1a]",
  ABSENT: "bg-[#dde3eb] text-[#595f66]",
}
const statusLabel = { PRESENT: "Présent", RETARD: "Retard", ABSENT: "Absent" }

const FilterChip = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${active
        ? "bg-[#005440] text-white shadow-sm"
        : "bg-[#eeeeec] text-[#3f4944] hover:bg-[#e0e0de]"
      }`}
  >
    {label}
  </button>
)

export default function AdminFiltres() {
  const [pointages, setPointages] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Filters
  const [search, setSearch] = useState("")
  const [statusFilter, setStatus] = useState("ALL")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [zoneFilter, setZone] = useState("ALL")
  const [qrFilter, setQr] = useState("ALL")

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

  const userMap = Object.fromEntries(users.map(u => [u.id, u]))

  const filtered = useMemo(() => {
    return pointages.filter(p => {
      const u = userMap[p.userId]
      const name = u ? `${u.prenom} ${u.nom} ${u.poste}`.toLowerCase() : ""

      if (search && !name.includes(search.toLowerCase())) return false

      if (statusFilter !== "ALL" && p.statut !== statusFilter) return false

      if (dateFrom) {
        const from = new Date(dateFrom)
        if (new Date(p.date) < from) return false
      }
      if (dateTo) {
        const to = new Date(dateTo)
        to.setHours(23, 59, 59)
        if (new Date(p.date) > to) return false
      }

      if (zoneFilter === "INVALID" && p.zoneValide) return false
      if (zoneFilter === "VALID" && !p.zoneValide) return false

      if (qrFilter === "INVALID" && p.qrValide) return false
      if (qrFilter === "VALID" && !p.qrValide) return false

      return true
    }).sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [pointages, userMap, search, statusFilter, dateFrom, dateTo, zoneFilter, qrFilter])

  const clearFilters = () => {
    setSearch(""); setStatus("ALL"); setDateFrom(""); setDateTo("")
    setZone("ALL"); setQr("ALL")
  }

  const hasActive = search || statusFilter !== "ALL" || dateFrom || dateTo
    || zoneFilter !== "ALL" || qrFilter !== "ALL"

  return (
    <div className="flex flex-col gap-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#1a1c1b]">Filtres</h2>
          <p className="text-[#3f4944] mt-1">Recherche et filtrage avancé des pointages.</p>
        </div>
        {hasActive && (
          <button onClick={clearFilters}
            className="flex items-center gap-2 px-4 py-2 bg-[#ffdad6] text-[#ba1a1a] rounded-xl text-sm font-semibold hover:bg-[#f7c1c1] transition-colors">
            <span className="material-symbols-outlined text-lg">filter_list_off</span>
            Réinitialiser
          </button>
        )}
      </div>

      {error && (
        <div className="bg-[#ffdad6] text-[#93000a] text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">error</span>
          {error}
        </div>
      )}

      {/* Filter Panel */}
      <div className="bg-white rounded-xl shadow-level-1 p-6 flex flex-col gap-5">
        {/* Row 1: search + dates */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#bec9c3] text-lg">search</span>
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un employé..."
              className="w-full bg-[#f4f4f2] rounded-xl border-none pl-10 pr-4 py-2.5 text-sm text-[#1a1c1b] placeholder:text-[#bec9c3] focus:ring-2 focus:ring-[#84d6b9] outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#3f4944] whitespace-nowrap">Du</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="flex-1 bg-[#f4f4f2] rounded-xl border-none px-4 py-2.5 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none" />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#3f4944] whitespace-nowrap">Au</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="flex-1 bg-[#f4f4f2] rounded-xl border-none px-4 py-2.5 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none" />
          </div>
        </div>

        {/* Row 2: chip filters */}
        <div className="flex flex-wrap gap-5 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#3f4944]">Statut :</span>
            <div className="flex gap-1.5">
              {[["ALL", "Tous"], ["PRESENT", "Présent"], ["RETARD", "Retard"], ["ABSENT", "Absent"]].map(([v, l]) => (
                <FilterChip key={v} label={l} active={statusFilter === v} onClick={() => setStatus(v)} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#3f4944]">Zone :</span>
            <div className="flex gap-1.5">
              {[["ALL", "Tous"], ["VALID", "Valide"], ["INVALID", "Invalide"]].map(([v, l]) => (
                <FilterChip key={v} label={l} active={zoneFilter === v} onClick={() => setZone(v)} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#3f4944]">QR Code :</span>
            <div className="flex gap-1.5">
              {[["ALL", "Tous"], ["VALID", "Valide"], ["INVALID", "Invalide"]].map(([v, l]) => (
                <FilterChip key={v} label={l} active={qrFilter === v} onClick={() => setQr(v)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Summary bar */}
      {!loading && (
        <div className="flex items-center gap-3 text-sm">
          <span className="font-bold text-[#1a1c1b]">{filtered.length}</span>
          <span className="text-[#3f4944]">résultat{filtered.length !== 1 ? "s" : ""} trouvé{filtered.length !== 1 ? "s" : ""}</span>
          <span className="mx-1 text-[#bec9c3]">·</span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#0f6e56]/10 text-[#005440]">
            {filtered.filter(p => p.statut === "PRESENT").length} présents
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ffdad6]/70 text-[#ba1a1a]">
            {filtered.filter(p => p.statut === "RETARD").length} retards
          </span>
        </div>
      )}

      {/* Results table */}
      <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-[#3f4944] text-sm">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <span className="material-symbols-outlined text-4xl text-[#bec9c3]">filter_list</span>
            <p className="text-[#3f4944] mt-3 text-sm">Aucun résultat ne correspond aux filtres.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f4f4f2] text-left">
                  {["Employé", "Poste", "Date", "Entrée", "Sortie", "Statut", "Zone", "QR"].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bec9c3]/20">
                {filtered.map(p => {
                  const u = userMap[p.userId]
                  return (
                    <tr key={p.id} className="hover:bg-[#f4f4f2]/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#005440]/10 flex items-center justify-center text-[#005440] font-bold text-xs shrink-0">
                            {u ? `${u.prenom?.[0]}${u.nom?.[0]}` : "?"}
                          </div>
                          <p className="text-sm font-semibold text-[#1a1c1b] whitespace-nowrap">
                            {u ? `${u.prenom} ${u.nom}` : `ID: ${p.userId?.slice(-6)}`}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-[#3f4944] whitespace-nowrap">{u?.poste || "—"}</td>
                      <td className="px-5 py-3 text-sm text-[#3f4944] whitespace-nowrap">
                        {new Date(p.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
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
