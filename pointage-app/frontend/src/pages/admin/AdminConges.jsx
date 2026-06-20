import { useEffect, useState } from "react"
import api from "../../api/axios"

export default function AdminConges() {
  const [conges, setConges] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = () => {
    api.get("/conge/admin/tous").then(r => setConges(r.data)).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { fetch() }, [])

  const traiter = async (id, statut) => {
    await api.put(`/conge/admin/${id}/traiter`, { statut, commentaire: "" })
    fetch()
  }

  const statusStyle = (s) => ({
    EN_ATTENTE: "bg-[#dde3eb] text-[#595f66]",
    VALIDE: "bg-[#0f6e56]/20 text-[#005440]",
    REFUSE: "bg-[#ffdad6]/70 text-[#ba1a1a]",
  }[s] || "bg-[#eeeeec] text-[#3f4944]")

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h2 className="text-3xl font-bold text-[#1a1c1b]">Leave Management</h2>
        <p className="text-[#3f4944] mt-1">Review and process employee leave requests.</p>
      </div>

      <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
        <div className="p-6 border-b border-[#bec9c3]/20 flex justify-between items-center">
          <h3 className="text-lg font-bold text-[#1a1c1b]">All Requests</h3>
          <span className="text-xs font-semibold text-[#3f4944] bg-[#eeeeec] px-3 py-1 rounded-full">
            {conges.filter(c => c.statut === "EN_ATTENTE").length} pending
          </span>
        </div>
        {loading ? (
          <div className="py-16 text-center text-[#3f4944] text-sm">Loading...</div>
        ) : conges.length === 0 ? (
          <div className="py-16 text-center">
            <span className="material-symbols-outlined text-4xl text-[#bec9c3]">event_busy</span>
            <p className="text-[#3f4944] mt-3 text-sm">No requests found</p>
          </div>
        ) : (
          <div className="divide-y divide-[#bec9c3]/10">
            {conges.map(c => (
              <div key={c.id} className="p-6 flex items-center justify-between gap-4 hover:bg-[#f4f4f2]/30 transition-colors">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#eeeeec] flex items-center justify-center text-[#3f4944] shrink-0">
                    <span className="material-symbols-outlined text-lg">person</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1a1c1b] truncate">
                      {c.userPrenom || c.userNom ? `${c.userPrenom ?? ""} ${c.userNom ?? ""}`.trim() : `User ID: ${c.userId?.slice(-6)}`}
                    </p>
                    <p className="text-xs text-[#3f4944] mt-0.5">
                      {new Date(c.dateDebut).toLocaleDateString("en-US", { month: "short", day: "numeric" })} —{" "}
                      {new Date(c.dateFin).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {" · "}{c.type}
                    </p>
                    {c.motif && <p className="text-xs text-[#6f7a74] mt-0.5 truncate">{c.motif}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(c.statut)}`}>
                    {c.statut === "EN_ATTENTE" ? "Pending" : c.statut === "VALIDE" ? "Approved" : "Refused"}
                  </span>
                  {c.statut === "EN_ATTENTE" && (
                    <>
                      <button onClick={() => traiter(c.id, "VALIDE")}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#005440] text-white rounded-lg text-xs font-semibold hover:bg-[#086b53] transition-colors">
                        <span className="material-symbols-outlined text-sm">check</span>
                        Approve
                      </button>
                      <button onClick={() => traiter(c.id, "REFUSE")}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ffdad6] text-[#ba1a1a] rounded-lg text-xs font-semibold hover:bg-[#f7c1c1] transition-colors">
                        <span className="material-symbols-outlined text-sm">close</span>
                        Refuse
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
