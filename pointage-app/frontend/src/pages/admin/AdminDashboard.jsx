import { useEffect, useRef, useState } from "react"
import api from "../../api/axios"

const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
const toISO = (d) => d.toISOString().split("T")[0]

export default function AdminDashboard() {
  const [selectedDate, setSelectedDate] = useState(toISO(new Date()))
  const [stats, setStats] = useState(null)
  const [pointages, setPointages] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPicker, setShowPicker] = useState(false)
  const pickerRef = useRef(null)

  const fetchStats = (date) => {
    setLoading(true)
    api.get(`/admin/stats?date=${date}`)
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchStats(selectedDate)
    // Also fetch recent activity (all pointages, sorted)
    api.get("/pointage/admin/tous").then(r => setPointages(r.data)).catch(() => {})
  }, [selectedDate])

  // Close date picker on outside click
  useEffect(() => {
    const handler = (e) => { if (pickerRef.current && !pickerRef.current.contains(e.target)) setShowPicker(false) }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value)
    setShowPicker(false)
  }

  const isToday = selectedDate === toISO(new Date())

  const kpis = stats ? [
    {
      label: "Pointages on Day",
      value: stats.totalPointagesOnDate,
      icon: "groups",
      color: "bg-[#0f6e56]/20 text-[#005440]",
    },
    {
      label: isToday ? "Present Today" : "Present on Day",
      value: stats.presentOnDate,
      icon: "how_to_reg",
      color: "bg-[#0f6e56]/20 text-[#005440]",
    },
    {
      label: isToday ? "Late Today" : "Late on Day",
      value: stats.lateOnDate,
      icon: "timer",
      color: "bg-[#ffdad6]/70 text-[#ba1a1a]",
    },
    {
      label: "Pending Leave",
      value: stats.pendingLeave,
      icon: "event_busy",
      color: "bg-[#dde3eb] text-[#595f66]",
    },
  ] : []

  const weekly = stats?.weeklyAttendance ?? []
  const maxCount = Math.max(...weekly.map(d => d.count), 1)

  const recentActivity = [...pointages]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 8)

  const TOTAL_DAYS = 30
  const leaveStats = stats?.leaveStats
  const leaveUsed = leaveStats?.daysUsed ?? 0
  const leaveRemaining = leaveStats?.daysRemaining ?? TOTAL_DAYS
  const leaveByType = leaveStats?.byType ?? {}
  const leaveUsedPct = TOTAL_DAYS > 0 ? (leaveUsed / TOTAL_DAYS) * 100 : 0
  const leaveColor = leaveUsedPct > 80 ? "#ba1a1a" : leaveUsedPct > 50 ? "#e6850e" : "#005440"
  const typeLabels = { ANNUEL: "Annual", MALADIE: "Sick", EXCEPTIONNEL: "Exceptional" }

  return (
    <div className="flex flex-col gap-6 max-w-7xl">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#1a1c1b]">Overview</h2>
          <p className="text-[#3f4944] mt-1">
            {isToday ? "Today's attendance and workforce status." : `Attendance and workforce status for ${fmt(selectedDate)}.`}
          </p>
        </div>

        {/* Date picker trigger */}
        <div className="relative" ref={pickerRef}>
          <button
            id="date-picker-btn"
            onClick={() => setShowPicker(v => !v)}
            className="flex items-center gap-2 px-4 py-2 bg-[#eeeeec] hover:bg-[#dde3eb] text-[#1a1c1b] text-sm font-semibold rounded-xl transition-colors"
          >
            <span className="material-symbols-outlined text-lg">calendar_month</span>
            {fmt(selectedDate)}
            <span className="material-symbols-outlined text-base text-[#3f4944]">expand_more</span>
          </button>

          {showPicker && (
            <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-[#bec9c3]/30 p-4 z-50 min-w-[220px]">
              <p className="text-xs font-semibold text-[#3f4944] mb-3">Select a date</p>
              <input
                type="date"
                id="dashboard-date-input"
                value={selectedDate}
                max={toISO(new Date())}
                onChange={handleDateChange}
                className="w-full border border-[#bec9c3]/40 rounded-lg px-3 py-2 text-sm text-[#1a1c1b] bg-[#f4f4f2] focus:outline-none focus:ring-2 focus:ring-[#005440]/30"
              />
              <button
                onClick={() => { setSelectedDate(toISO(new Date())); setShowPicker(false) }}
                className="mt-3 w-full text-xs font-semibold text-[#005440] hover:text-[#086b53] transition-colors text-center"
              >
                Jump to Today
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-xl p-5 shadow-level-1 h-28 animate-pulse bg-[#eeeeec]/60" />
            ))
          : kpis.map(k => (
              <div key={k.label} className="glass-panel rounded-xl p-5 shadow-level-1 hover-scale flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg ${k.color}`}>
                    <span className="material-symbols-outlined icon-fill">{k.icon}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#3f4944] mb-1">{k.label}</p>
                  <h3 className="text-3xl font-bold text-[#1a1c1b]">{k.value}</h3>
                </div>
              </div>
            ))
        }
      </div>

      {/* Leave Balance Panel */}
      <div className="glass-panel rounded-xl p-6 shadow-level-1">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#1a1c1b]">Organisation Leave Usage</h3>
            <p className="text-xs text-[#6f7a74] mt-0.5">Approved leave days used across all employees (30 days per person)</p>
          </div>
          {!loading && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ backgroundColor: `${leaveColor}20`, color: leaveColor }}>
              {leaveUsed} days used
            </span>
          )}
        </div>

        {loading ? (
          <div className="h-3 bg-[#eeeeec] rounded-full animate-pulse" />
        ) : (
          <>
            {/* Progress bar */}
            <div className="h-3 bg-[#e2e3e1] rounded-full overflow-hidden mb-3">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(leaveUsedPct, 100)}%`, backgroundColor: leaveColor }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#6f7a74] mb-4">
              <span>0</span>
              <span>{TOTAL_DAYS} days total</span>
            </div>

            {/* Breakdown by type */}
            {Object.keys(leaveByType).length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {Object.entries(leaveByType).map(([type, days]) => (
                  <div key={type} className="flex items-center gap-2 px-3 py-2 bg-[#f4f4f2] rounded-lg border border-[#bec9c3]/20">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: leaveColor }} />
                    <span className="text-xs text-[#3f4944]">{typeLabels[type] ?? type}</span>
                    <span className="text-xs font-bold text-[#1a1c1b]">{days}d</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6f7a74]">No approved leave requests yet.</p>
            )}
          </>
        )}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Weekly Attendance Chart */}
        <div className="lg:col-span-2 glass-panel rounded-xl p-6 shadow-level-1 flex flex-col" style={{ minHeight: "320px" }}>
          <div className="flex justify-between items-center mb-2">
            <div>
              <h3 className="text-xl font-bold text-[#1a1c1b]">Weekly Attendance</h3>
              {weekly.length > 0 && (
                <p className="text-xs text-[#6f7a74] mt-0.5">
                  Week of {fmt(weekly[0]?.date)} – {fmt(weekly[6]?.date)}
                </p>
              )}
            </div>
            {!loading && (
              <span className="text-xs font-semibold text-[#3f4944] bg-[#eeeeec] px-3 py-1 rounded-full">
                {weekly.reduce((s, d) => s + d.count, 0)} total
              </span>
            )}
          </div>

          <div className="flex-1 flex items-end justify-around gap-2 pt-4 pb-2">
            {loading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1">
                    <div className="w-full bg-[#eeeeec] rounded-t-lg animate-pulse" style={{ height: "160px" }} />
                    <span className="text-xs font-semibold text-[#bec9c3] w-8 text-center">...</span>
                  </div>
                ))
              : weekly.map(d => {
                  const heightPct = maxCount > 0 ? Math.max((d.count / maxCount) * 100, d.count === 0 ? 0 : 4) : 0
                  const isSelected = d.isSelected
                  const isFuture = d.date > toISO(new Date())
                  return (
                    <button
                      key={d.date}
                      onClick={() => { setSelectedDate(d.date) }}
                      disabled={isFuture}
                      title={`${d.day} ${fmt(d.date)}: ${d.count} pointage(s)`}
                      className="flex flex-col items-center gap-2 flex-1 group focus:outline-none"
                    >
                      <span className={`text-xs font-bold transition-colors ${isSelected ? "text-[#005440]" : "text-[#3f4944] opacity-0 group-hover:opacity-100"}`}>
                        {d.count}
                      </span>
                      <div className="w-full bg-[#eeeeec] rounded-t-lg relative" style={{ height: "140px" }}>
                        <div
                          className={`absolute bottom-0 w-full rounded-t-lg transition-all duration-500 ${
                            isSelected
                              ? "bg-[#005440]"
                              : isFuture
                              ? "bg-[#bec9c3]/40"
                              : "bg-[#005440]/60 group-hover:bg-[#005440]"
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                        {isSelected && (
                          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#005440]" />
                        )}
                      </div>
                      <span className={`text-xs font-semibold ${isSelected ? "text-[#005440]" : "text-[#3f4944]"}`}>
                        {d.day}
                      </span>
                    </button>
                  )
                })
            }
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-panel rounded-xl p-6 shadow-level-1 flex flex-col" style={{ minHeight: "320px" }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-[#1a1c1b]">Recent Activity</h3>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3">
            {recentActivity.map(p => (
              <div key={p.id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#0f6e56]/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[#086b53] text-sm">
                    {p.heureSortie ? "logout" : "login"}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-[#1a1c1b]">
                    <span className="font-semibold">
                      {p.userPrenom ? `${p.userPrenom} ${p.userNom ?? ""}`.trim() : "Employee"}
                    </span>{" "}
                    checked {p.heureSortie ? "out" : "in"}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-[#6f7a74]">
                      {new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      p.statut === "RETARD" ? "bg-[#ffdad6]/70 text-[#ba1a1a]" : "bg-[#0f6e56]/10 text-[#005440]"
                    }`}>{p.statut}</span>
                  </div>
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <p className="text-sm text-[#3f4944] text-center mt-8">No activity yet</p>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
