import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconBookmark, IconHome, IconChat, IconBell } from '../icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Topbar() {
  const { employee, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const initial = employee?.name?.trim()?.[0]?.toUpperCase() || '?'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div className="topbar-title">{employee?.name || ''}</div>
      <div className="topbar-actions">
        <div className="brand-mark">1O</div>
        <IconBookmark />
        <IconHome />
        <IconChat />
        <div className="bell-wrap">
          <IconBell />
          <span className="bell-dot"></span>
        </div>
        <div className="employee-switcher">
          <button className="avatar-btn" type="button" onClick={() => setOpen((v) => !v)} title={employee?.name}>
            {initial}
          </button>
          {open && (
            <div className="employee-switcher-menu">
              <div className="employee-switcher-label">{employee?.email}</div>
              <button className="employee-switcher-item" type="button" onClick={handleLogout}>
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
