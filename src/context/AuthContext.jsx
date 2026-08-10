import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../api.js'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadMe = useCallback(async () => {
    if (!getToken()) {
      setEmployee(null)
      setLoading(false)
      return
    }
    try {
      const me = await api.auth.me()
      setEmployee(me)
    } catch {
      setToken('')
      setEmployee(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadMe() }, [loadMe])

  async function login(email, password) {
    const { token, employee: emp } = await api.auth.login(email, password)
    setToken(token)
    setEmployee(emp)
    return emp
  }

  function logout() {
    setToken('')
    setEmployee(null)
  }

  function hasPermission(keyOrKeys) {
    if (!employee) return false
    const keys = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys]
    return keys.some((k) => employee.permissions.includes(k))
  }

  return (
    <Ctx.Provider value={{ employee, loading, login, logout, refresh: loadMe, hasPermission }}>
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() {
  return useContext(Ctx)
}
