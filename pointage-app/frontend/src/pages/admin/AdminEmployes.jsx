import { useEffect, useState } from "react"
import api from "../../api/axios"

const EMPTY_FORM = { nom: "", prenom: "", email: "", password: "", poste: "", telephone: "", role: "EMPLOYE" }

export default function AdminEmployes() {
  const [employes, setEmployes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterRole, setFilterRole] = useState("ALL")
  const [filterStatus, setFilterStatus] = useState("ALL")

  // Add form
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Edit modal
  const [editTarget, setEditTarget] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [editError, setEditError] = useState("")

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  const fetchEmployes = () => {
    setLoading(true)
    api.get("/admin/users")
      .then(res => setEmployes(res.data))
      .catch(() => setError("Failed to load employees."))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchEmployes() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")
    try {
      await api.post("/auth/register", form)
      setShowForm(false)
      setForm(EMPTY_FORM)
      fetchEmployes()
    } catch (err) {
      setError(err.response?.data || "Failed to add employee.")
    } finally {
      setSubmitting(false)
    }
  }

  const openEdit = (emp) => {
    setEditTarget(emp)
    setEditForm({
      nom: emp.nom || "",
      prenom: emp.prenom || "",
      email: emp.email || "",
      poste: emp.poste || "",
      telephone: emp.telephone || "",
      role: emp.role || "EMPLOYE",
      actif: emp.actif,
    })
    setEditError("")
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setEditSubmitting(true)
    setEditError("")
    try {
      await api.put(`/admin/users/${editTarget.id}`, editForm)
      setEditTarget(null)
      fetchEmployes()
    } catch (err) {
      setEditError(err.response?.data || "Failed to update employee.")
    } finally {
      setEditSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setDeleteSubmitting(true)
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`)
      setDeleteTarget(null)
      fetchEmployes()
    } catch {
      // silent – just close
      setDeleteTarget(null)
    } finally {
      setDeleteSubmitting(false)
    }
  }

  const filtered = employes.filter(emp => {
    const matchSearch = `${emp.nom} ${emp.prenom} ${emp.email}`.toLowerCase().includes(search.toLowerCase())
    const matchRole = filterRole === "ALL" || emp.role === filterRole
    const matchStatus = filterStatus === "ALL"
      || (filterStatus === "ACTIVE" && emp.actif)
      || (filterStatus === "INACTIVE" && !emp.actif)
    return matchSearch && matchRole && matchStatus
  })

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#1a1c1b]">Employees</h2>
          <p className="text-[#3f4944] mt-1">Manage your workforce.</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setError("") }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#005440] text-white rounded-xl text-sm font-semibold hover:bg-[#086b53] transition-colors">
          <span className="material-symbols-outlined text-lg">person_add</span>
          Add Employee
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-level-1 p-6">
          <h3 className="text-lg font-bold text-[#1a1c1b] mb-6">New Employee</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["nom", "Last Name"], ["prenom", "First Name"],
              ["email", "Email"], ["password", "Password"],
              ["poste", "Position"], ["telephone", "Phone"],
            ].map(([field, label]) => (
              <div key={field}>
                <label className="block text-xs font-semibold text-[#3f4944] uppercase tracking-wider mb-2">{label}</label>
                <input
                  type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                  value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                  required={["nom", "prenom", "email", "password"].includes(field)}
                  className="w-full bg-[#f4f4f2] rounded-xl border-none px-4 py-3 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-[#3f4944] uppercase tracking-wider mb-2">Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full bg-[#f4f4f2] rounded-xl border-none px-4 py-3 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none">
                <option value="EMPLOYE">Employee</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="md:col-span-2 flex gap-3 justify-end pt-2">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2.5 bg-[#eeeeec] text-[#1a1c1b] rounded-xl text-sm font-semibold hover:bg-[#e8e8e6] transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={submitting}
                className="px-4 py-2.5 bg-[#005440] text-white rounded-xl text-sm font-semibold hover:bg-[#086b53] transition-colors disabled:opacity-60">
                {submitting ? "Adding..." : "Add Employee"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-xl shadow-level-1 overflow-hidden">
        {/* Filters Bar */}
        <div className="p-6 border-b border-[#bec9c3]/20 flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <h3 className="text-lg font-bold text-[#1a1c1b]">All Employees</h3>
          <div className="flex flex-wrap gap-3 items-center">
            {/* Role filter */}
            <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
              className="bg-[#f4f4f2] rounded-xl border-none px-3 py-2 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none">
              <option value="ALL">All Roles</option>
              <option value="EMPLOYE">Employee</option>
              <option value="ADMIN">Admin</option>
            </select>
            {/* Status filter */}
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="bg-[#f4f4f2] rounded-xl border-none px-3 py-2 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none">
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            {/* Search */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#bec9c3] text-lg">search</span>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search employees..."
                className="bg-[#f4f4f2] rounded-xl border-none pl-10 pr-4 py-2.5 text-sm text-[#1a1c1b] placeholder:text-[#bec9c3] focus:ring-2 focus:ring-[#84d6b9] outline-none w-52" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <p className="text-[#3f4944] text-sm">Loading employees...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <span className="material-symbols-outlined text-4xl text-[#bec9c3]">groups</span>
            <p className="text-[#3f4944] mt-3 text-sm">
              {employes.length === 0 ? "No employees yet. Add one using the form above." : "No employees match your filters."}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-[#f4f4f2] text-left">
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold text-[#3f4944] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#bec9c3]/20">
              {filtered.map(emp => (
                <tr key={emp.id} className="hover:bg-[#f4f4f2]/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#005440]/10 flex items-center justify-center text-[#005440] font-bold text-sm">
                        {emp.prenom?.[0]}{emp.nom?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1a1c1b]">{emp.prenom} {emp.nom}</p>
                        <p className="text-xs text-[#6f7a74]">{emp.telephone || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-[#3f4944]">{emp.email}</td>
                  <td className="px-6 py-4 text-sm text-[#3f4944]">{emp.poste || "—"}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                      emp.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-[#005440]/10 text-[#005440]"
                    }`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                      emp.actif ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {emp.actif ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(emp)}
                        title="Edit employee"
                        className="p-1.5 rounded-lg hover:bg-[#005440]/10 text-[#005440] transition-colors">
                        <span className="material-symbols-outlined text-base">edit</span>
                      </button>
                      <button onClick={() => setDeleteTarget(emp)}
                        title="Delete employee"
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-[#bec9c3]/20">
              <h3 className="text-lg font-bold text-[#1a1c1b]">Edit Employee</h3>
              <button onClick={() => setEditTarget(null)}
                className="p-1 rounded-lg hover:bg-[#f4f4f2] transition-colors text-[#6f7a74]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleEdit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {editError && (
                <div className="md:col-span-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm">{editError}</div>
              )}
              {[
                ["nom", "Last Name"], ["prenom", "First Name"],
                ["email", "Email"], ["poste", "Position"],
                ["telephone", "Phone"],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-[#3f4944] uppercase tracking-wider mb-1.5">{label}</label>
                  <input
                    type={field === "email" ? "email" : "text"}
                    value={editForm[field]} onChange={e => setEditForm({ ...editForm, [field]: e.target.value })}
                    className="w-full bg-[#f4f4f2] rounded-xl border-none px-4 py-2.5 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[#3f4944] uppercase tracking-wider mb-1.5">Role</label>
                <select value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full bg-[#f4f4f2] rounded-xl border-none px-4 py-2.5 text-sm text-[#1a1c1b] focus:ring-2 focus:ring-[#84d6b9] outline-none">
                  <option value="EMPLOYE">Employee</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#3f4944] uppercase tracking-wider mb-1.5">Status</label>
                <div className="flex gap-3">
                  {[true, false].map(val => (
                    <button key={String(val)} type="button"
                      onClick={() => setEditForm({ ...editForm, actif: val })}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-colors ${
                        editForm.actif === val
                          ? val ? "bg-green-50 border-green-400 text-green-700" : "bg-red-50 border-red-400 text-red-700"
                          : "bg-[#f4f4f2] border-transparent text-[#6f7a74]"
                      }`}>
                      {val ? "Active" : "Inactive"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="md:col-span-2 flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setEditTarget(null)}
                  className="px-4 py-2.5 bg-[#eeeeec] text-[#1a1c1b] rounded-xl text-sm font-semibold hover:bg-[#e8e8e6] transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={editSubmitting}
                  className="px-4 py-2.5 bg-[#005440] text-white rounded-xl text-sm font-semibold hover:bg-[#086b53] transition-colors disabled:opacity-60">
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-red-600">person_remove</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1a1c1b]">Delete Employee</h3>
                <p className="text-sm text-[#6f7a74]">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-[#3f4944]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#1a1c1b]">{deleteTarget.prenom} {deleteTarget.nom}</span>?
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 bg-[#eeeeec] text-[#1a1c1b] rounded-xl text-sm font-semibold hover:bg-[#e8e8e6] transition-colors">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleteSubmitting}
                className="px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-60">
                {deleteSubmitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
