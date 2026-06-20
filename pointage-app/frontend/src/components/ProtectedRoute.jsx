import { Navigate } from "react-router-dom"
import { useAuth } from "../store/AuthContext"

export default function ProtectedRoute({ children, adminOnly = false, employeeOnly = false }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/dashboard" replace />
  if (employeeOnly && user.role === "ADMIN") return <Navigate to="/admin/dashboard" replace />
  return children
}
