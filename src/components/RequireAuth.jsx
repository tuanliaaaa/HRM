import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function RequireAuth() {
  const { employee, loading } = useAuth()
  const location = useLocation()

  if (loading) return null
  if (!employee) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <Outlet />
}
