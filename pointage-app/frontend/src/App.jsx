import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./store/AuthContext"
import { useAuth } from "./store/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute"

import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import Pointage from "./pages/Pointage"
import Historique from "./pages/Historique"
import Conges from "./pages/Conges"
import AdminDashboard from "./pages/admin/AdminDashboard"
import AdminConges from "./pages/admin/AdminConges"
import AdminEmployes from "./pages/admin/AdminEmployes"
import AdminQRCode from "./pages/admin/AdminQRCode"
import AdminRapportPointage from "./pages/admin/AdminRapportPointage"
import AdminFiltres from "./pages/admin/AdminFiltres"
import Layout from "./components/Layout"

// Redirect root "/" based on user role
function IndexRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <ProtectedRoute><Layout /></ProtectedRoute>
          }>
            <Route index element={<IndexRedirect />} />

            {/* Employee-only routes */}
            <Route path="dashboard" element={
              <ProtectedRoute employeeOnly><Dashboard /></ProtectedRoute>
            } />
            <Route path="pointage" element={
              <ProtectedRoute employeeOnly><Pointage /></ProtectedRoute>
            } />
            <Route path="historique" element={
              <ProtectedRoute employeeOnly><Historique /></ProtectedRoute>
            } />
            <Route path="conges" element={
              <ProtectedRoute employeeOnly><Conges /></ProtectedRoute>
            } />

            {/* Admin-only routes */}
            <Route path="admin/dashboard" element={
              <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="admin/conges" element={
              <ProtectedRoute adminOnly><AdminConges /></ProtectedRoute>
            } />
            <Route path="admin/employes" element={
              <ProtectedRoute adminOnly><AdminEmployes /></ProtectedRoute>
            } />
            <Route path="admin/qrcode" element={
              <ProtectedRoute adminOnly><AdminQRCode /></ProtectedRoute>
            } />
            <Route path="admin/rapports" element={
              <ProtectedRoute adminOnly><AdminRapportPointage /></ProtectedRoute>
            } />
            <Route path="admin/filtres" element={
              <ProtectedRoute adminOnly><AdminFiltres /></ProtectedRoute>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}